/**
 * Lead storage through the Supabase REST API (plain fetch, no new dependency).
 *
 * Off by default. A lead is stored only when ALL of these are true:
 *   - AI_KILL_SWITCH is not "true"
 *   - VERCEL_ENV === "production" (previews log only, same as email)
 *   - LEAD_STORE_ENABLED === "true"
 *   - LEAD_STORE_URL and LEAD_STORE_KEY are set (a project URL and a service-role key)
 *
 * The table is defined in supabase/leads.sql. It is not applied by this repo.
 */

import { isKillSwitchOn, isProduction } from "./spend-guard.js";

export function leadStoreDecision(env = process.env) {
  if (isKillSwitchOn(env)) return "killed";
  if (!isProduction(env)) return "preview";
  if (env.LEAD_STORE_ENABLED !== "true") return "disabled";
  if (!env.LEAD_STORE_URL || !env.LEAD_STORE_KEY) return "unconfigured";
  return "store";
}

export function leadRow(lead) {
  return {
    name: lead.name,
    email: lead.email,
    phone: lead.phone || null,
    business: lead.business || null,
    message: lead.message || null,
    source: lead.source,
  };
}

/** Returns { stored: boolean, reason?: string }. Never throws and never logs the key. */
export async function storeLead(lead, env = process.env) {
  const decision = leadStoreDecision(env);
  if (decision !== "store") return { stored: false, reason: decision };
  const base = String(env.LEAD_STORE_URL).replace(/\/+$/, "");
  const table = env.LEAD_STORE_TABLE || "website_leads";
  try {
    const response = await fetch(`${base}/rest/v1/${encodeURIComponent(table)}`, {
      method: "POST",
      headers: {
        apikey: env.LEAD_STORE_KEY,
        Authorization: `Bearer ${env.LEAD_STORE_KEY}`,
        "Content-Type": "application/json",
        Prefer: "return=minimal",
      },
      body: JSON.stringify(leadRow(lead)),
    });
    if (!response.ok) {
      console.error("[lead] store request failed", response.status);
      return { stored: false, reason: "error" };
    }
    return { stored: true };
  } catch (err) {
    console.error("[lead] store request threw", err?.message || err);
    return { stored: false, reason: "error" };
  }
}
