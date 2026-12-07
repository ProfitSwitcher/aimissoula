/**
 * Tells the browser whether a live voice demo is allowed.
 * The Vapi public key is returned only when live spend is explicitly enabled.
 * Preview responses never include it, so the preview bundle cannot place a call.
 */

import { liveAiAllowed, paidAiDecision, voicePublicKey } from "../lib/spend-guard.js";

export default function handler(req, res) {
  if (req.method !== "GET" && req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }
  const decision = paidAiDecision();
  const live = liveAiAllowed();
  return res.status(200).json({
    live,
    mock: decision === "mock",
    killed: decision === "killed",
    publicKey: live ? voicePublicKey() : null,
  });
}
