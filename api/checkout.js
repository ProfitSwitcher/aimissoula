/**
 * Stripe Checkout stub.
 * Creates a Checkout Session only when STRIPE_SECRET_KEY starts with sk_test_.
 * Live keys, missing keys, and the kill switch leave checkout disabled.
 * No live secret is read from the repo.
 */

import {
  checkRequestGuards,
  isKillSwitchOn,
  readBody,
  safeReturnOrigin,
  stripeTestKeyAllowed,
} from "../lib/spend-guard.js";
import { checkoutAmount, findPlan, SITE } from "../lib/plans.js";

const GUARD = { bucket: "checkout", limit: 10, windowMs: 60 * 60 * 1000 };

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const body = readBody(req);
  const blocked = checkRequestGuards(req, body, GUARD);
  if (blocked) return res.status(blocked.status).json(blocked.body);

  if (isKillSwitchOn()) {
    return res.status(503).json({
      disabled: true,
      error: "Checkout is paused by the kill switch.",
      code: "kill_switch",
    });
  }

  const key = process.env.STRIPE_SECRET_KEY || "";
  if (!stripeTestKeyAllowed(key)) {
    return res.status(503).json({
      disabled: true,
      error: "Card checkout is off. It runs only with a Stripe test key (sk_test_), never a live key.",
      code: "stripe_disabled",
    });
  }

  const found = findPlan(String(body.plan || "receptionist-location"));
  const billing = "monthly";
  const price = found ? checkoutAmount(found.plan, billing, body.locations) : null;
  if (!price) {
    return res.status(400).json({
      disabled: false,
      error: "That plan does not have a test checkout. Ask for a quote instead.",
    });
  }

  const origin = safeReturnOrigin(req);
  const params = new URLSearchParams();
  params.set("mode", price.mode);
  params.set("success_url", `${origin}/?checkout=success`);
  params.set("cancel_url", `${origin}/?checkout=cancel#pricing`);
  params.set("line_items[0][quantity]", String(price.quantity));
  params.set("line_items[0][price_data][currency]", "usd");
  params.set("line_items[0][price_data][unit_amount]", String(price.amount));
  params.set("line_items[0][price_data][product_data][name]", price.name);
  params.set(
    "line_items[0][price_data][product_data][description]",
    `$149 per month per location after a ${price.trialDays}-day free trial. Billed by ${SITE.biller}. Stripe test mode.`,
  );
  params.set("line_items[0][price_data][recurring][interval]", "month");
  params.set("subscription_data[trial_period_days]", String(price.trialDays));
  params.set("subscription_data[description]", `Billed by ${SITE.biller}`);
  params.set("metadata[plan]", found.plan.id);
  params.set("metadata[biller]", SITE.biller);
  params.set("metadata[trial_days]", String(price.trialDays));
  params.set("metadata[locations]", String(price.quantity));

  try {
    const response = await fetch("https://api.stripe.com/v1/checkout/sessions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: params.toString(),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || !data.url) {
      console.error("[checkout] Stripe test session failed", response.status);
      return res.status(502).json({ disabled: false, error: "Stripe test checkout did not start." });
    }
    return res.status(200).json({ disabled: false, url: data.url });
  } catch (err) {
    console.error("[checkout] Request failed", err?.message || err);
    return res.status(500).json({ disabled: false, error: "Stripe test checkout did not start." });
  }
}
