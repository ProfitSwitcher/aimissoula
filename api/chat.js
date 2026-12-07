/**
 * /api/chat — website chat demo.
 * Non-production returns a mock reply and does not call OpenAI.
 */

import {
  checkRequestGuards,
  mockChatReply,
  paidAiBlock,
  paidAiDecision,
  readBody,
} from "../lib/spend-guard.js";

const GUARD = { bucket: "chat", limit: 30, windowMs: 10 * 60 * 1000 };

function sanitizeMessages(messages) {
  if (!Array.isArray(messages) || messages.length === 0 || messages.length > 20) return null;
  const clean = [];
  for (const message of messages) {
    const role = message?.role === "assistant" ? "assistant" : "user";
    const content = String(message?.content || "").slice(0, 2000);
    if (!content.trim()) return null;
    clean.push({ role, content });
  }
  return clean;
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const body = readBody(req);
  const blocked = checkRequestGuards(req, body, GUARD);
  if (blocked) return res.status(blocked.status).json(blocked.body);

  const messages = sanitizeMessages(body.messages);
  if (!messages) {
    return res.status(400).json({ error: "A short messages array is required." });
  }

  if (paidAiDecision() === "mock") {
    return res.status(200).json({ reply: mockChatReply(messages), mock: true });
  }

  const refused = paidAiBlock();
  if (refused) return res.status(refused.status).json(refused.body);

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: "Chat is not configured." });
  }

  const system = String(body.system || "").slice(0, 4000) ||
    "You are the AI receptionist demo for AI Missoula in Missoula, Montana. Keep replies to 2-4 sentences. The launch price is $149 per month per location after a 14-day free trial, billed by Alvis Wave Services. Do not invent reviews or statistics.";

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
        temperature: 0.7,
        messages: [{ role: "system", content: system }, ...messages],
      }),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      console.error("[chat] OpenAI request failed", response.status);
      return res.status(502).json({ error: "Chat is unavailable right now." });
    }
    const reply = data.choices?.[0]?.message?.content || "Sorry, I hit a snag. Try again?";
    return res.status(200).json({ reply, mock: false });
  } catch (err) {
    console.error("[chat] Request failed", err?.message || err);
    return res.status(500).json({ error: "Chat is unavailable right now." });
  }
}
