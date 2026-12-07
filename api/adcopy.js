/**
 * /api/adcopy — sample ad demo.
 * Non-production returns a fixed sample and does not call OpenAI.
 */

import {
  checkRequestGuards,
  mockAdCopy,
  paidAiBlock,
  paidAiDecision,
  readBody,
} from "../lib/spend-guard.js";

const GUARD = { bucket: "adcopy", limit: 8, windowMs: 60 * 60 * 1000 };

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const body = readBody(req);
  const blocked = checkRequestGuards(req, body, GUARD);
  if (blocked) return res.status(blocked.status).json(blocked.body);

  const businessName = String(body.businessName || "").slice(0, 120);
  const businessType = String(body.businessType || "").slice(0, 120);

  if (paidAiDecision() === "mock") {
    return res.status(200).json({
      copy: mockAdCopy({ businessName, businessType }),
      mock: true,
    });
  }

  const refused = paidAiBlock();
  if (refused) return res.status(refused.status).json(refused.body);

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: "Ad copy is not configured." });
  }

  try {
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        max_tokens: 400,
        temperature: 0.8,
        messages: [
          {
            role: "system",
            content:
              "Write one short Facebook ad for a western Montana business. Under 80 words. Output only the ad. Do not invent reviews, star ratings, or statistics.",
          },
          {
            role: "user",
            content: `Business name: ${businessName || "a local business"}\nBusiness type: ${businessType || "local service"}\nLocation: Missoula, Montana area`,
          },
        ],
      }),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      console.error("[adcopy] OpenAI request failed", response.status);
      return res.status(502).json({ error: "Ad copy is unavailable right now." });
    }
    const copy = data.choices?.[0]?.message?.content || "Couldn't generate a sample just now.";
    return res.status(200).json({ copy, mock: false });
  } catch (err) {
    console.error("[adcopy] Request failed", err?.message || err);
    return res.status(500).json({ error: "Ad copy is unavailable right now." });
  }
}
