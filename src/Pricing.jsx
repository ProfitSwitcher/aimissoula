import { useState } from "react";
import { SERVICES, SITE, planPriceLabel } from "../lib/plans.js";
import { postJson, guardError } from "./api-client.js";
import { GuardFields } from "./guard-fields.jsx";
import { useFormGuard } from "./use-form-guard.js";

function scrollTo(id) {
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
}

function askAbout(planName, serviceTitle) {
  window.dispatchEvent(new CustomEvent("prefill-contact", {
    detail: {
      message: `I'm asking about the proposed ${serviceTitle} — ${planName} plan. I know the price is not approved yet.`,
    },
  }));
  scrollTo("direct-contact");
}

export default function Pricing() {
  const guard = useFormGuard();
  const [pending, setPending] = useState("");
  const [error, setError] = useState("");
  const [note, setNote] = useState("");

  async function startCheckout(plan, billing) {
    setError("");
    setNote("");
    if (!guard.consent) {
      setError("Check the consent box before opening test checkout.");
      return;
    }
    const key = `${plan.id}:${billing}`;
    setPending(key);
    const { data } = await postJson("/api/checkout", {
      plan: plan.id,
      billing,
      ...guard.payload(),
    });
    setPending("");
    if (typeof data.url === "string" && data.url.startsWith("https://checkout.stripe.com/")) {
      window.location.assign(data.url);
      return;
    }
    setNote(data.disabled ? data.error : "");
    setError(data.disabled ? "" : guardError(data));
  }

  return (
    <section id="pricing" style={{ padding: "120px 32px", borderTop: "1px solid rgba(255,255,255,0.03)" }}>
      <div style={{ maxWidth: 1100, margin: "0 auto" }}>
        <div style={{ textAlign: "center", marginBottom: 28 }}>
          <span style={{
            fontFamily: "'JetBrains Mono', monospace",
            fontSize: 12,
            color: "#f5c16c",
            letterSpacing: "3px",
            textTransform: "uppercase",
          }}>
            Proposed pricing
          </span>
          <h2 style={{
            fontFamily: "'Outfit', sans-serif",
            fontSize: "clamp(32px, 4.5vw, 52px)",
            fontWeight: 800,
            color: "#fff",
            margin: "16px 0 0",
            letterSpacing: "-1.5px",
            lineHeight: 1.1,
          }}>
            Draft prices for review
          </h2>
        </div>
        <p style={{
          fontFamily: "'IBM Plex Sans', sans-serif",
          fontSize: 16,
          color: "rgba(255,255,255,0.72)",
          background: "rgba(245,193,108,0.08)",
          border: "1px solid rgba(245,193,108,0.45)",
          borderRadius: 12,
          padding: "16px 18px",
          lineHeight: 1.6,
          margin: "0 auto 36px",
          maxWidth: 760,
        }}>
          These prices are proposed and not approved. {SITE.owner} has not signed off.
          This is not a quote, an invoice, or a contract. A 7-day free trial is not confirmed.
        </p>

        <div style={{ display: "grid", gap: 28 }}>
          {SERVICES.map((service) => (
            <article key={service.slug} style={{
              background: "rgba(255,255,255,0.02)",
              border: "1px solid rgba(255,255,255,0.06)",
              borderRadius: 18,
              padding: "28px 24px",
            }}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 16, flexWrap: "wrap", marginBottom: 8 }}>
                <h3 style={{ fontFamily: "'Outfit', sans-serif", fontSize: 26, color: "#fff", margin: 0 }}>
                  {service.title}
                </h3>
                <a href={service.path} style={{ color: "#7ee7ff", fontFamily: "'IBM Plex Sans', sans-serif", fontSize: 14 }}>
                  Service page
                </a>
              </div>
              <p style={{ fontFamily: "'IBM Plex Sans', sans-serif", color: "rgba(255,255,255,0.5)", lineHeight: 1.7, marginTop: 0 }}>
                {service.summary}
              </p>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 14 }}>
                {service.plans.map((plan) => (
                  <div key={plan.id} style={{
                    border: "1px solid rgba(255,255,255,0.08)",
                    borderRadius: 14,
                    padding: 16,
                    display: "flex",
                    flexDirection: "column",
                    gap: 10,
                  }}>
                    <div style={{ fontFamily: "'Outfit', sans-serif", color: "#fff", fontWeight: 700 }}>{plan.name}</div>
                    <div style={{ fontFamily: "'Outfit', sans-serif", fontSize: 22, color: "#7ee7ff" }}>{planPriceLabel(plan)}</div>
                    <p style={{ fontFamily: "'IBM Plex Sans', sans-serif", fontSize: 13, color: "rgba(255,255,255,0.45)", lineHeight: 1.6, margin: 0, flex: 1 }}>
                      {plan.detail}
                    </p>
                    <button
                      type="button"
                      onClick={() => askAbout(plan.name, service.title)}
                      style={{
                        border: "1px solid rgba(255,255,255,0.12)",
                        background: "transparent",
                        color: "#fff",
                        borderRadius: 8,
                        padding: "10px 12px",
                        cursor: "pointer",
                        fontFamily: "'Outfit', sans-serif",
                      }}
                    >
                      Ask about this draft
                    </button>
                    {plan.checkout && Number.isInteger(plan.setup) && (
                      <button
                        type="button"
                        disabled={pending === `${plan.id}:setup`}
                        onClick={() => startCheckout(plan, "setup")}
                        style={checkoutButton}
                      >
                        {pending === `${plan.id}:setup` ? "Starting…" : "Test checkout — setup"}
                      </button>
                    )}
                    {plan.checkout && Number.isInteger(plan.monthly) && (
                      <button
                        type="button"
                        disabled={pending === `${plan.id}:monthly`}
                        onClick={() => startCheckout(plan, "monthly")}
                        style={checkoutButton}
                      >
                        {pending === `${plan.id}:monthly` ? "Starting…" : "Test checkout — monthly"}
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </article>
          ))}
        </div>

        <div style={{ position: "relative", marginTop: 22 }}>
          <GuardFields
            {...guard}
            label="I understand these prices are proposed, and a test checkout uses a Stripe test key only. It is not a live charge and it is not an approved purchase."
          />
        </div>
        {error && <p role="alert" style={messageStyle}>{error}</p>}
        {note && <p role="status" style={messageStyle}>{note}</p>}
      </div>
    </section>
  );
}

const checkoutButton = {
  border: "none",
  borderRadius: 8,
  padding: "10px 12px",
  cursor: "pointer",
  fontFamily: "'Outfit', sans-serif",
  background: "rgba(0,210,255,0.12)",
  color: "#7ee7ff",
};

const messageStyle = {
  fontFamily: "'IBM Plex Sans', sans-serif",
  color: "rgba(255,255,255,0.7)",
  marginTop: 14,
};
