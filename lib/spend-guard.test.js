import assert from "node:assert/strict";
import test from "node:test";
import {
  checkRequestGuards,
  emailDeliveryDecision,
  mockAdCopy,
  mockChatReply,
  paidAiDecision,
  resetRateLimits,
  stripeTestKeyAllowed,
} from "./spend-guard.js";
import { checkoutAmount, findPlan } from "./plans.js";
import callHandler from "../api/call.js";
import chatHandler from "../api/chat.js";
import adcopyHandler from "../api/adcopy.js";
import leadHandler from "../api/lead.js";
import checkoutHandler from "../api/checkout.js";
import statusHandler from "../api/ai-status.js";
import { leadStoreDecision } from "./lead-store.js";

const ORIGINAL_ENV = { ...process.env };
const ORIGINAL_FETCH = globalThis.fetch;

function restoreEnv() {
  for (const key of Object.keys(process.env)) {
    if (!(key in ORIGINAL_ENV)) delete process.env[key];
  }
  Object.assign(process.env, ORIGINAL_ENV);
  resetRateLimits();
  globalThis.fetch = ORIGINAL_FETCH;
}

function mockRes() {
  return {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    },
  };
}

function post(body, ip = "203.0.113.10") {
  return {
    method: "POST",
    headers: { "x-forwarded-for": ip },
    body,
    socket: {},
  };
}

function human(extra = {}) {
  return {
    consent: true,
    formStartedAt: Date.now() - 5000,
    hp_field: "",
    ...extra,
  };
}

test("paid AI stays mock off production even if the live flag and keys are set", () => {
  assert.equal(paidAiDecision({ VERCEL_ENV: "preview", LIVE_AI_ENABLED: "true", AI_KILL_SWITCH: "false" }), "mock");
  assert.equal(paidAiDecision({ VERCEL_ENV: "development", LIVE_AI_ENABLED: "true" }), "mock");
  assert.equal(paidAiDecision({ LIVE_AI_ENABLED: "true" }), "mock");
});

test("production refuses live calls unless LIVE_AI_ENABLED is exactly true", () => {
  assert.equal(paidAiDecision({ VERCEL_ENV: "production" }), "disabled");
  assert.equal(paidAiDecision({ VERCEL_ENV: "production", LIVE_AI_ENABLED: "1" }), "disabled");
  assert.equal(paidAiDecision({ VERCEL_ENV: "production", LIVE_AI_ENABLED: "true" }), "live");
});

test("kill switch blocks production even when live AI is enabled", () => {
  assert.equal(
    paidAiDecision({ VERCEL_ENV: "production", LIVE_AI_ENABLED: "true", AI_KILL_SWITCH: "true" }),
    "killed",
  );
  assert.equal(paidAiDecision({ VERCEL_ENV: "preview", AI_KILL_SWITCH: "true", LIVE_AI_ENABLED: "true" }), "killed");
});

test("stripe accepts only test secret keys", () => {
  assert.equal(stripeTestKeyAllowed("sk_test_123"), true);
  assert.equal(stripeTestKeyAllowed("sk_live_123"), false);
  assert.equal(stripeTestKeyAllowed("rk_test_123"), false);
  assert.equal(stripeTestKeyAllowed(""), false);
  assert.equal(stripeTestKeyAllowed(undefined), false);
});

test("email is logged off production and refused by the kill switch", () => {
  assert.equal(emailDeliveryDecision({ VERCEL_ENV: "preview", RESEND_API_KEY: "re_live" }), "preview");
  assert.equal(emailDeliveryDecision({ VERCEL_ENV: "production", AI_KILL_SWITCH: "true", RESEND_API_KEY: "re_live" }), "killed");
  assert.equal(emailDeliveryDecision({ VERCEL_ENV: "production" }), "unconfigured");
  assert.equal(emailDeliveryDecision({ VERCEL_ENV: "production", RESEND_API_KEY: "re_live" }), "send");
});

test("bot checks reject a fast submit, a missing consent box, and a filled honeypot", () => {
  const req = post({});
  const fast = checkRequestGuards(req, { consent: true, formStartedAt: Date.now(), hp_field: "" }, {
    bucket: "t-fast",
    limit: 5,
    windowMs: 1000,
  });
  assert.equal(fast.status, 400);
  assert.equal(fast.body.code, "bot_check");

  const consent = checkRequestGuards(req, { consent: false, formStartedAt: Date.now() - 5000, hp_field: "" }, {
    bucket: "t-consent",
    limit: 5,
    windowMs: 1000,
  });
  assert.equal(consent.body.code, "consent");

  const honey = checkRequestGuards(req, { consent: true, formStartedAt: Date.now() - 5000, hp_field: "http://spam" }, {
    bucket: "t-honey",
    limit: 5,
    windowMs: 1000,
  });
  assert.equal(honey.status, 200);
  assert.equal(honey.body.ignored, true);
});

test("per-IP rate limit trips on the third call in the window", () => {
  resetRateLimits();
  const opts = { bucket: "t-rate", limit: 2, windowMs: 60_000, now: 1_000_000 };
  const body = { consent: true, formStartedAt: 1_000_000 - 5000, hp_field: "" };
  assert.equal(checkRequestGuards(post(body, "198.51.100.8"), body, opts), null);
  assert.equal(checkRequestGuards(post(body, "198.51.100.8"), body, opts), null);
  const limited = checkRequestGuards(post(body, "198.51.100.8"), body, opts);
  assert.equal(limited.status, 429);
  assert.equal(checkRequestGuards(post(body, "198.51.100.9"), body, opts), null);
});

test("preview /api/call returns a mock and does not call Vapi", async () => {
  process.env.VERCEL_ENV = "preview";
  process.env.LIVE_AI_ENABLED = "true";
  process.env.VAPI_API_KEY = "live-key-must-not-be-used";
  process.env.AI_KILL_SWITCH = "false";
  let called = false;
  globalThis.fetch = async () => {
    called = true;
    throw new Error("network should not be used");
  };
  const res = mockRes();
  await callHandler(post(human({ phone: "4065550100", name: "Ada" }), "203.0.113.21"), res);
  assert.equal(called, false);
  assert.equal(res.statusCode, 200);
  assert.equal(res.body.mock, true);
  assert.equal(res.body.success, true);
  restoreEnv();
});

test("production /api/call refuses when LIVE_AI_ENABLED is not true", async () => {
  process.env.VERCEL_ENV = "production";
  delete process.env.LIVE_AI_ENABLED;
  process.env.VAPI_API_KEY = "live-key-must-not-be-used";
  delete process.env.AI_KILL_SWITCH;
  let called = false;
  globalThis.fetch = async () => {
    called = true;
    throw new Error("network should not be used");
  };
  const res = mockRes();
  await callHandler(post(human({ phone: "4065550100" }), "203.0.113.22"), res);
  assert.equal(called, false);
  assert.equal(res.statusCode, 403);
  assert.equal(res.body.code, "live_ai_disabled");
  restoreEnv();
});

test("kill switch refuses /api/chat before any model call", async () => {
  process.env.VERCEL_ENV = "production";
  process.env.LIVE_AI_ENABLED = "true";
  process.env.AI_KILL_SWITCH = "true";
  process.env.OPENAI_API_KEY = "sk-live-must-not-be-used";
  let called = false;
  globalThis.fetch = async () => {
    called = true;
    throw new Error("network should not be used");
  };
  const res = mockRes();
  await chatHandler(post(human({ messages: [{ role: "user", content: "Hello" }] }), "203.0.113.23"), res);
  assert.equal(called, false);
  assert.equal(res.statusCode, 503);
  assert.equal(res.body.code, "kill_switch");
  restoreEnv();
});

test("preview chat and ad copy are mocks", async () => {
  process.env.VERCEL_ENV = "preview";
  process.env.OPENAI_API_KEY = "sk-live-must-not-be-used";
  delete process.env.AI_KILL_SWITCH;
  let called = false;
  globalThis.fetch = async () => {
    called = true;
    throw new Error("network should not be used");
  };
  const chat = mockRes();
  await chatHandler(post(human({ messages: [{ role: "user", content: "I miss calls" }] }), "203.0.113.24"), chat);
  assert.match(chat.body.reply, /Preview mode/);
  assert.equal(chat.body.mock, true);
  const ad = mockRes();
  await adcopyHandler(post(human({ businessName: "Ridge Plumbing", businessType: "plumber" }), "203.0.113.25"), ad);
  assert.match(ad.body.copy, /Preview sample/);
  assert.equal(called, false);
  restoreEnv();
});

test("preview /api/lead logs and does not call Resend", async () => {
  process.env.VERCEL_ENV = "preview";
  process.env.RESEND_API_KEY = "re_live_must_not_send";
  delete process.env.AI_KILL_SWITCH;
  let called = false;
  globalThis.fetch = async () => {
    called = true;
    throw new Error("network should not be used");
  };
  const res = mockRes();
  await leadHandler(post(human({
    name: "Ada Lovelace",
    email: "ada@example.com",
    business: "Ridge Plumbing",
    message: "Need someone to catch calls",
    source: "contact",
  }), "203.0.113.26"), res);
  assert.equal(called, false);
  assert.equal(res.statusCode, 200);
  assert.equal(res.body.preview, true);
  assert.equal(res.body.delivered, false);
  restoreEnv();
});

test("checkout is disabled without a test key and ignores a live key", async () => {
  delete process.env.AI_KILL_SWITCH;
  process.env.VERCEL_ENV = "production";
  process.env.STRIPE_SECRET_KEY = "sk_live_must_not_charge";
  let called = false;
  globalThis.fetch = async () => {
    called = true;
    throw new Error("network should not be used");
  };
  const live = mockRes();
  await checkoutHandler(post(human({ plan: "receptionist-location", billing: "monthly", locations: 1 }), "203.0.113.27"), live);
  assert.equal(called, false);
  assert.equal(live.statusCode, 503);
  assert.equal(live.body.code, "stripe_disabled");

  delete process.env.STRIPE_SECRET_KEY;
  const missing = mockRes();
  await checkoutHandler(post(human({ plan: "receptionist-location", billing: "monthly" }), "203.0.113.28"), missing);
  assert.equal(missing.body.disabled, true);
  assert.equal(called, false);
  restoreEnv();
});

test("checkout with a test key posts to Stripe and never uses a live key", async () => {
  delete process.env.AI_KILL_SWITCH;
  process.env.VERCEL_ENV = "preview";
  process.env.STRIPE_SECRET_KEY = "sk_test_example";
  let auth = "";
  let url = "";
  let body = "";
  globalThis.fetch = async (input, init) => {
    url = String(input);
    auth = init.headers.Authorization;
    body = String(init.body);
    return {
      ok: true,
      json: async () => ({ id: "cs_test_123", url: "https://checkout.stripe.com/c/pay/cs_test_123" }),
    };
  };
  const res = mockRes();
  await checkoutHandler(post(human({ plan: "receptionist-location", billing: "monthly", locations: 2 }), "203.0.113.29"), res);
  assert.equal(url, "https://api.stripe.com/v1/checkout/sessions");
  assert.equal(auth, "Bearer sk_test_example");
  assert.equal(res.statusCode, 200);
  assert.match(res.body.url, /^https:\/\/checkout\.stripe\.com\//);
  const decoded = decodeURIComponent(body).replaceAll("+", " ");
  assert.match(decoded, /unit_amount\]=14900/);
  assert.match(decoded, /trial_period_days\]=14/);
  assert.match(decoded, /quantity\]=2/);
  assert.match(decoded, /Alvis Wave Services/);
  restoreEnv();
});

test("quote-only plans have no checkout amount", () => {
  assert.equal(checkoutAmount(findPlan("website-quote").plan, "monthly"), null);
  assert.equal(checkoutAmount(findPlan("automation-quote").plan, "monthly"), null);
  assert.equal(checkoutAmount(findPlan("receptionist-location").plan, "monthly", 1).amount, 14900);
  assert.equal(checkoutAmount(findPlan("receptionist-location").plan, "monthly", 1).trialDays, 14);
  assert.equal(checkoutAmount(findPlan("receptionist-location").plan, "setup"), null);
});

test("ai-status hides the voice key unless live spend is on", () => {
  process.env.VERCEL_ENV = "preview";
  process.env.LIVE_AI_ENABLED = "true";
  process.env.VAPI_PUBLIC_KEY = "public-key";
  delete process.env.AI_KILL_SWITCH;
  const preview = mockRes();
  statusHandler({ method: "GET", headers: {} }, preview);
  assert.equal(preview.body.mock, true);
  assert.equal(preview.body.publicKey, null);

  process.env.VERCEL_ENV = "production";
  const live = mockRes();
  statusHandler({ method: "GET", headers: {} }, live);
  assert.equal(live.body.live, true);
  assert.equal(live.body.publicKey, "public-key");
  restoreEnv();
});

test("mock copy does not invent a measured statistic", () => {
  assert.doesNotMatch(mockChatReply([{ role: "user", content: "hours" }]), /80%|3×|40%/);
  assert.doesNotMatch(mockAdCopy({ businessName: "A", businessType: "B" }), /80%|3×|40%/);
});

const DUMMY_LEAD = { name: "Test Lead", email: "dummy@example.invalid", phone: "0000000000", business: "Dummy Plumbing", message: "dummy test only", source: "contact" };

function useProduction() {
  process.env.VERCEL_ENV = "production";
  delete process.env.AI_KILL_SWITCH;
  process.env.RESEND_API_KEY = "re_dummy_test_key";
  process.env.NOTIFICATION_EMAIL = "internal-test@example.invalid";
}

test("lead store is off unless production, enabled, and configured", () => {
  assert.equal(leadStoreDecision({ VERCEL_ENV: "preview", LEAD_STORE_ENABLED: "true", LEAD_STORE_URL: "https://x.test", LEAD_STORE_KEY: "k" }), "preview");
  assert.equal(leadStoreDecision({ VERCEL_ENV: "production" }), "disabled");
  assert.equal(leadStoreDecision({ VERCEL_ENV: "production", LEAD_STORE_ENABLED: "true" }), "unconfigured");
  assert.equal(leadStoreDecision({ VERCEL_ENV: "production", LEAD_STORE_ENABLED: "true", LEAD_STORE_URL: "https://x.test", LEAD_STORE_KEY: "k", AI_KILL_SWITCH: "true" }), "killed");
  assert.equal(leadStoreDecision({ VERCEL_ENV: "production", LEAD_STORE_ENABLED: "true", LEAD_STORE_URL: "https://x.test", LEAD_STORE_KEY: "k" }), "store");
});

test("preview /api/lead never touches the store even when it is configured", async () => {
  process.env.VERCEL_ENV = "preview";
  process.env.LEAD_STORE_ENABLED = "true";
  process.env.LEAD_STORE_URL = "https://store.example.invalid";
  process.env.LEAD_STORE_KEY = "dummy-key";
  let called = false;
  globalThis.fetch = async () => { called = true; throw new Error("no network in preview"); };
  const res = mockRes();
  await leadHandler(post(human(DUMMY_LEAD), "203.0.113.40"), res);
  assert.equal(called, false);
  assert.equal(res.body.preview, true);
  restoreEnv();
});

test("production /api/lead stores the lead, then emails only the internal test address", async () => {
  useProduction();
  process.env.LEAD_STORE_ENABLED = "true";
  process.env.LEAD_STORE_URL = "https://store.example.invalid";
  process.env.LEAD_STORE_KEY = "dummy-key";
  const calls = [];
  globalThis.fetch = async (url, init) => {
    calls.push({ url: String(url), body: JSON.parse(init.body) });
    if (String(url).includes("/rest/v1/")) return { ok: true, status: 201, json: async () => ({}) };
    return { ok: true, status: 200, json: async () => ({ id: "mock_email_1" }) };
  };
  const res = mockRes();
  await leadHandler(post(human(DUMMY_LEAD), "203.0.113.41"), res);
  assert.equal(res.statusCode, 200);
  assert.equal(res.body.delivered, true);
  assert.equal(res.body.stored, true);
  assert.equal(calls.length, 2);
  assert.match(calls[0].url, /^https:\/\/store\.example\.invalid\/rest\/v1\/website_leads$/);
  assert.equal(calls[0].body.email, DUMMY_LEAD.email);
  assert.match(calls[1].url, /api\.resend\.com\/emails/);
  assert.equal(calls[1].body.to, "internal-test@example.invalid");
  restoreEnv();
});

test("production /api/lead keeps the lead when the email step fails, and fails loudly when nothing was kept", async () => {
  useProduction();
  process.env.LEAD_STORE_ENABLED = "true";
  process.env.LEAD_STORE_URL = "https://store.example.invalid";
  process.env.LEAD_STORE_KEY = "dummy-key";
  globalThis.fetch = async (url) => (String(url).includes("/rest/v1/")
    ? { ok: true, status: 201, json: async () => ({}) }
    : { ok: false, status: 500, json: async () => ({}) });
  const kept = mockRes();
  await leadHandler(post(human(DUMMY_LEAD), "203.0.113.42"), kept);
  assert.equal(kept.statusCode, 200);
  assert.equal(kept.body.stored, true);
  assert.equal(kept.body.delivered, false);

  delete process.env.LEAD_STORE_ENABLED;
  const lost = mockRes();
  await leadHandler(post(human(DUMMY_LEAD), "203.0.113.43"), lost);
  assert.equal(lost.statusCode, 502);
  restoreEnv();
});
