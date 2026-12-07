export function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => (
    { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]
  ));
}

export function clip(value, max) {
  return String(value ?? "").trim().slice(0, max);
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateLead(body) {
  const lead = {
    name: clip(body?.name, 120),
    email: clip(body?.email, 160),
    phone: clip(body?.phone, 40),
    business: clip(body?.business, 160),
    message: clip(body?.message, 4000),
    source: clip(body?.source, 40) || "contact",
  };

  if (!lead.name) return { error: "Name is required." };
  if (!EMAIL_RE.test(lead.email)) return { error: "A valid email is required." };
  const sources = new Set(["contact", "chat", "roi", "adcopy", "pricing"]);
  if (!sources.has(lead.source)) lead.source = "contact";
  return { lead };
}

export function buildLeadEmail(lead) {
  const rows = [
    ["Name", lead.name],
    ["Email", lead.email],
    ["Phone", lead.phone || "—"],
    ["Business", lead.business || "—"],
    ["Source", lead.source],
    ["Message", lead.message || "—"],
  ];
  const text = rows.map(([label, value]) => `${label}: ${value}`).join("\n");
  const htmlRows = rows
    .map(
      ([label, value]) =>
        `<tr><td style="padding:4px 12px 4px 0;color:#94a3b8;vertical-align:top;">${escapeHtml(label)}</td><td style="padding:4px 0;color:#f1f5f9;">${escapeHtml(value).replace(/\n/g, "<br/>")}</td></tr>`,
    )
    .join("");
  const html = `<div style="font-family:sans-serif;background:#0f172a;color:#e2e8f0;padding:24px;border-radius:12px;">
    <h1 style="color:#22d3ee;font-size:18px;margin:0 0 12px;">New website lead</h1>
    <p style="color:#94a3b8;font-size:13px;margin:0 0 16px;">AI Missoula contact form. Receptionist price is $149/month per location after a 14-day trial, billed by Alvis Wave Services.</p>
    <table style="border-collapse:collapse;font-size:14px;">${htmlRows}</table>
  </div>`;
  return {
    subject: `Website lead: ${lead.name}${lead.business ? ` (${lead.business})` : ""}`,
    text,
    html,
  };
}
