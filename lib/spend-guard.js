/**
 * Spend gates for preview deployments.
 *
 * Live Vapi and OpenAI calls run only when ALL of these are true:
 *   - AI_KILL_SWITCH is not "true"
 *   - VERCEL_ENV === "production"
 *   - LIVE_AI_ENABLED === "true"
 *
 * Any other environment gets a mock and must not call a paid API.
 */

export const MIN_SUBMIT_MS = 3000;
export const MAX_SUBMIT_MS = 6 * 60 * 60 * 1000;

const buckets = new Map();

export function resetRateLimits() {
  buckets.clear();
}

export function clientIp(req) {
  const forwarded = req?.headers?.["x-forwarded-for"] || req?.headers?.["X-Forwarded-For"] || "";
  const raw = Array.isArray(forwarded) ? forwarded[0] : String(forwarded);
  const ip = raw.split(",")[0].trim();
  return ip || req?.socket?.remoteAddress || "unknown";
}

export function readBody(req) {
  if (req?.body && typeof req.body === "object") return req.body;
  if (typeof req?.body === "string" && req.body.trim()) {
    try {
      return JSON.parse(req.body);
    } catch {
      return {};
    }
  }
  return {};
}

export function isKillSwitchOn(env = process.env) {
  return env.AI_KILL_SWITCH === "true";
}

export function isProduction(env = process.env) {
  return env.VERCEL_ENV === "production";
}

/**
 * killed: emergency stop, even in production
 * mock: anything that is not production
 * disabled: production without an explicit live flag
 * live: production and LIVE_AI_ENABLED=true and the kill switch is off
 */
export function paidAiDecision(env = process.env) {
  if (isKillSwitchOn(env)) return "killed";
  if (!isProduction(env)) return "mock";
  if (env.LIVE_AI_ENABLED !== "true") return "disabled";
  return "live";
}

export function liveAiAllowed(env = process.env) {
  return paidAiDecision(env) === "live";
}

/** Stripe Checkout is allowed only for a test secret. Live keys are refused. */
export function stripeTestKeyAllowed(key) {
  return typeof key === "string" && key.startsWith("sk_test_");
}

export function emailDeliveryDecision(env = process.env) {
  if (isKillSwitchOn(env)) return "killed";
  if (!isProduction(env)) return "preview";
  if (!env.RESEND_API_KEY) return "unconfigured";
  return "send";
}

export function checkHoneypot(body) {
  const value = body?.hp_field;
  if (typeof value === "string" && value.trim() !== "") {
    return { status: 200, body: { success: true, ignored: true } };
  }
  return null;
}

export function checkTiming(body, now = Date.now()) {
  const started = Number(body?.formStartedAt);
  if (!Number.isFinite(started)) {
    return {
      status: 400,
      body: { error: "Please wait a moment and try again.", code: "bot_check" },
    };
  }
  const elapsed = now - started;
  if (elapsed < MIN_SUBMIT_MS || elapsed > MAX_SUBMIT_MS) {
    return {
      status: 400,
      body: { error: "Please wait a moment and try again.", code: "bot_check" },
    };
  }
  return null;
}

export function checkConsent(body) {
  if (body?.consent !== true) {
    return {
      status: 400,
      body: { error: "Consent is required before this can be sent.", code: "consent" },
    };
  }
  return null;
}

export function rateLimit(ip, bucket, limit, windowMs, now = Date.now()) {
  const key = `${bucket}:${ip}`;
  const recent = (buckets.get(key) || []).filter((ts) => now - ts < windowMs);
  if (recent.length >= limit) {
    buckets.set(key, recent);
    return {
      status: 429,
      body: { error: "Too many requests from this network. Try again later.", code: "rate_limit" },
    };
  }
  recent.push(now);
  buckets.set(key, recent);
  return null;
}

/**
 * Shared form gate: honeypot, time-to-submit, consent, then per-IP limit.
 * A filled honeypot returns a fake success and does not call a paid API.
 */
export function checkRequestGuards(req, body, { bucket, limit, windowMs, now } = {}) {
  const honeypot = checkHoneypot(body);
  if (honeypot) return honeypot;
  const timing = checkTiming(body, now);
  if (timing) return timing;
  const consent = checkConsent(body);
  if (consent) return consent;
  return rateLimit(clientIp(req), bucket, limit, windowMs, now);
}

export function paidAiBlock(env = process.env) {
  const decision = paidAiDecision(env);
  if (decision === "killed") {
    return {
      status: 503,
      body: {
        success: false,
        error: "AI calls are turned off by the kill switch.",
        code: "kill_switch",
      },
    };
  }
  if (decision === "disabled") {
    return {
      status: 403,
      body: {
        success: false,
        error: "Live AI is disabled until LIVE_AI_ENABLED is set to true.",
        code: "live_ai_disabled",
      },
    };
  }
  return null;
}

export function mockChatReply(messages) {
  const list = Array.isArray(messages) ? messages : [];
  const lastUser = [...list].reverse().find((m) => m?.role === "user");
  const asked = String(lastUser?.content || "").slice(0, 180);
  const heard = asked
    ? ` You wrote: “${asked}”.`
    : "";
  return `Preview mode: no live model was called.${heard} An AI receptionist for a Montana trade can answer when the crew is on a job and text you the caller's name, number, and what they need. This preview does not place a paid call.`;
}

export function mockAdCopy({ businessName, businessType } = {}) {
  const name = String(businessName || "your Missoula business").slice(0, 80);
  const type = String(businessType || "local trade").slice(0, 80);
  return [
    "Preview sample — not written by a live model.",
    "",
    `${name} — ${type} in western Montana`,
    "On a job and the phone rings? Ask AI Missoula about a proposed AI receptionist that texts you the missed call.",
    "Call (406) 703-7627 or use the contact form. Prices on the site are proposed and not yet approved.",
  ].join("\n");
}

export function safeReturnOrigin(req) {
  const hostHeader = req?.headers?.["x-forwarded-host"] || req?.headers?.host || "";
  const host = String(Array.isArray(hostHeader) ? hostHeader[0] : hostHeader)
    .split(",")[0]
    .trim()
    .toLowerCase();
  const hostname = host.replace(/:\d+$/, "");
  const allowed =
    hostname === "aimissoula.com" ||
    hostname === "www.aimissoula.com" ||
    hostname === "localhost" ||
    hostname === "127.0.0.1" ||
    hostname.endsWith(".vercel.app");
  if (!allowed) return "https://aimissoula.com";
  const proto = hostname === "localhost" || hostname === "127.0.0.1" ? "http" : "https";
  return `${proto}://${host}`;
}

export function voicePublicKey(env = process.env) {
  if (!liveAiAllowed(env)) return null;
  return env.VAPI_PUBLIC_KEY || env.VITE_VAPI_PUBLIC_KEY || null;
}
