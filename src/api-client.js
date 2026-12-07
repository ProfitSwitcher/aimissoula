export async function postJson(url, body) {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  let data = {};
  try {
    data = await res.json();
  } catch {
    data = {};
  }
  return { ok: res.ok, status: res.status, data };
}

export function guardError(data) {
  if (data?.ignored) return "That submission was ignored.";
  if (data?.code === "bot_check") return "Wait a couple of seconds, then send it again.";
  if (data?.code === "consent") return "Check the consent box before sending.";
  if (data?.code === "rate_limit") return "Too many tries from this network. Wait and try again.";
  if (data?.code === "kill_switch") return "This is paused by the kill switch.";
  if (data?.code === "stripe_disabled") return data.error;
  return data?.error || "Something went wrong. Try again.";
}
