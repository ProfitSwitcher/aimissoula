/**
 * /api/lead — contact and chat-demo leads.
 * Production stores the lead (when LEAD_STORE_ENABLED) and sends one email through Resend.
 * Every other environment logs the lead and calls neither Supabase nor Resend.
 */

import { checkRequestGuards, emailDeliveryDecision, readBody } from "../lib/spend-guard.js";
import { buildLeadEmail, validateLead } from "../lib/lead-mail.js";
import { storeLead } from "../lib/lead-store.js";

const GUARD = { bucket: "lead", limit: 8, windowMs: 60 * 60 * 1000 };

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const body = readBody(req);
  const blocked = checkRequestGuards(req, body, GUARD);
  if (blocked) return res.status(blocked.status).json(blocked.body);

  const validated = validateLead(body);
  if (validated.error) return res.status(400).json({ error: validated.error });
  const { lead } = validated;

  const decision = emailDeliveryDecision();
  if (decision === "preview") {
    console.log("[lead] preview log only (no Resend send)", JSON.stringify(lead));
    return res.status(200).json({
      ok: true,
      delivered: false,
      preview: true,
      message: "Preview only. The lead was logged and no email was sent.",
    });
  }
  if (decision === "killed") {
    console.log("[lead] kill switch, not sent", JSON.stringify(lead));
    return res.status(503).json({
      ok: false,
      delivered: false,
      error: "Lead delivery is paused by the kill switch.",
      code: "kill_switch",
    });
  }
  // Store first, so a lead is kept even if the email step fails.
  const { stored } = await storeLead(lead);
  const keptOnly = { ok: true, delivered: false, stored: true, preview: false };

  if (decision === "unconfigured") {
    console.error("[lead] RESEND_API_KEY missing in production");
    if (stored) return res.status(200).json(keptOnly);
    return res.status(503).json({
      ok: false,
      delivered: false,
      error: "Email delivery is not configured.",
    });
  }

  const mail = buildLeadEmail(lead);
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: process.env.RESEND_FROM_EMAIL || "AI Missoula Leads <onboarding@resend.dev>",
        to: process.env.NOTIFICATION_EMAIL || "hello@aimissoula.com",
        reply_to: lead.email,
        subject: mail.subject,
        html: mail.html,
        text: mail.text,
      }),
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) {
      console.error("[lead] Resend request failed", response.status);
      if (stored) return res.status(200).json(keptOnly);
      return res.status(502).json({ ok: false, delivered: false, error: "The message could not be sent." });
    }
    return res.status(200).json({ ok: true, delivered: true, stored, preview: false, id: result.id || null });
  } catch (err) {
    console.error("[lead] Request failed", err?.message || err);
    if (stored) return res.status(200).json(keptOnly);
    return res.status(500).json({ ok: false, delivered: false, error: "The message could not be sent." });
  }
}
