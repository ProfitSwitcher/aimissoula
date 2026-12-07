/**
 * /api/call — outbound demo call via Vapi.
 * Preview and any non-production deploy return a mock and do not call Vapi.
 * Production calls Vapi only when LIVE_AI_ENABLED === "true" and AI_KILL_SWITCH is not "true".
 */

import { checkRequestGuards, paidAiBlock, paidAiDecision, readBody } from "../lib/spend-guard.js";

const GUARD = { bucket: "call", limit: 3, windowMs: 60 * 60 * 1000 };

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const body = readBody(req);
  const blocked = checkRequestGuards(req, body, GUARD);
  if (blocked) return res.status(blocked.status).json(blocked.body);

  const phone = String(body.phone || "");
  const digits = phone.replace(/\D/g, "");
  if (digits.length < 10) {
    return res.status(400).json({ error: "A phone number is required." });
  }

  const decision = paidAiDecision();
  if (decision === "mock") {
    return res.status(200).json({
      success: true,
      mock: true,
      callId: null,
      message: "Preview mode: no phone call was placed.",
    });
  }

  const refused = paidAiBlock();
  if (refused) return res.status(refused.status).json(refused.body);

  const apiKey = process.env.VAPI_API_KEY;
  const phoneNumberId = process.env.VAPI_PHONE_NUMBER_ID;
  const assistantId = process.env.VAPI_ASSISTANT_ID;
  if (!apiKey || !phoneNumberId || !assistantId) {
    console.error("[call] Missing Vapi configuration");
    return res.status(500).json({ success: false, error: "Calling is not configured." });
  }

  const name = String(body.name || "").slice(0, 80);
  const business = String(body.business || "").slice(0, 120);
  const e164 = digits.startsWith("1") && digits.length === 11 ? `+${digits}` : `+1${digits.slice(-10)}`;

  try {
    const response = await fetch("https://api.vapi.ai/call", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        assistantId,
        assistantOverrides: {
          firstMessage: name
            ? `Hey ${name}! This is the AI assistant from AI Missoula. You asked for a demo call from the website. What kind of work ${business ? `does ${business}` : "do you"} do?`
            : "Hey there! This is the AI assistant from AI Missoula. You asked for a demo call from the website. What kind of work do you do?",
        },
        phoneNumberId,
        customer: {
          number: e164,
          name: name || undefined,
        },
      }),
    });

    const data = await response.json().catch(() => ({}));
    if (response.ok) {
      return res.status(200).json({ success: true, mock: false, callId: data.id || null });
    }
    console.error("[call] Vapi request failed", response.status);
    return res.status(502).json({ success: false, error: "The call could not be placed." });
  } catch (err) {
    console.error("[call] Request failed", err?.message || err);
    return res.status(500).json({ success: false, error: "The call could not be placed." });
  }
}
