import { useState } from "react";
import { SERVICES, SITE, TRIAL_DAYS, planPriceLabel } from "../lib/plans.js";
import { postJson, guardError } from "./api-client.js";
import { GuardFields } from "./guard-fields.jsx";
import { useFormGuard } from "./use-form-guard.js";

function scrollTo(id) {
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
}

function askAbout(serviceTitle) {
  window.dispatchEvent(new CustomEvent("prefill-contact", {
    detail: {
      message: `I'm asking about ${serviceTitle}. I know the receptionist is $149 per month per location after a ${TRIAL_DAYS}-day free trial, billed by ${SITE.biller}.`,
    },
  }));
  scrollTo("direct-contact");
}

export default function Pricing() {
  const guard = useFormGuard();
  const [locations, setLocations] = useState(1);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [note, setNote] = useState("");
  const launch = SERVICES[0];
  const plan = launch.plans[0];
  const others = SERVICES.slice(1);

  async function startCheckout() {
    setError("");
    setNote("");
    if (!guard.consent) {
      setError("Check the consent box before opening test checkout.");
      return;
    }
    setPending(true);
    const { data } = await postJson("/api/checkout", {
      plan: plan.id,
      billing: "monthly",
      locations,
      ...guard.payload(),
    });
    setPending(false);
    if (typeof data.url === "string" && data.url.startsWith("https://checkout.stripe.com/")) {
      window.location.assign(data.url);
      return;
    }
    setNote(data.disabled ? data.error : "");
    setError(data.disabled ? "" : guardError(data));
  }

  return (
    <section id="pricing" style={{ padding: "120px 32px", borderTop: "1px solid rgba(255,255,255,0.03)" }}>
      <div style={{ maxWidth: 860, margin: "0 auto" }}>
        <div style={{ textAlign: "center", marginBottom: 28 }}>
          <span style={{
            fontFamily: "'JetBrains Mono', monospace",
            fontSize: 12,
            color: "#00d2ff",
            letterSpacing: "3px",
            textTransform: "uppercase",
          }}>
            Launch price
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
            {planPriceLabel(plan)}
          </h2>
        </div>
        <p style={{
          fontFamily: "'IBM Plex Sans', sans-serif",
          fontSize: 16,
          color: "rgba(255,255,255,0.78)",
          background: "rgba(0,210,255,0.06)",
          border: "1px solid rgba(0,210,255,0.28)",
          borderRadius: 12,
          padding: "16px 18px",
          lineHeight: 1.6,
          margin: "0 auto 28px",
        }}>
          {TRIAL_DAYS}-day free trial, then $149 per month for each location.
          Billed by {SITE.biller}. Founding customers in western Montana are welcome.
          We don't have published reviews yet.
        </p>

        <article style={{
          background: "rgba(255,255,255,0.02)",
          border: "1px solid rgba(255,255,255,0.06)",
          borderRadius: 18,
          padding: "28px 24px",
        }}>
          <div style={{ display: "flex", justifyContent: "space-between", gap: 16, flexWrap: "wrap" }}>
            <h3 style={{ fontFamily: "'Outfit', sans-serif", fontSize: 26, color: "#fff", margin: 0 }}>
              {launch.title}
            </h3>
            <a href={launch.path} style={{ color: "#7ee7ff", fontFamily: "'IBM Plex Sans', sans-serif", fontSize: 14 }}>
              Service page
            </a>
          </div>
          <p style={{ fontFamily: "'IBM Plex Sans', sans-serif", color: "rgba(255,255,255,0.5)", lineHeight: 1.7 }}>
            {launch.summary} {plan.detail}
          </p>
          <label style={{ display: "block", fontFamily: "'IBM Plex Sans', sans-serif", color: "rgba(255,255,255,0.7)", fontSize: 14, marginBottom: 8 }}>
            Locations
          </label>
          <input
            type="number"
            min="1"
            max="20"
            value={locations}
            onChange={(e) => setLocations(Math.min(20, Math.max(1, Number(e.target.value) || 1)))}
            style={{
              width: 120,
              padding: "12px 14px",
              borderRadius: 10,
              border: "1px solid rgba(255,255,255,0.12)",
              background: "rgba(255,255,255,0.04)",
              color: "#fff",
              fontFamily: "'Outfit', sans-serif",
              fontSize: 16,
              marginBottom: 16,
            }}
          />
          <p style={{ fontFamily: "'IBM Plex Sans', sans-serif", color: "rgba(255,255,255,0.55)", marginTop: 0 }}>
            {locations} × $149 = ${locations * 149}/month after the {TRIAL_DAYS}-day trial.
          </p>
          <div style={{ position: "relative", margin: "12px 0 16px" }}>
            <GuardFields
              {...guard}
              label={`I agree to a ${TRIAL_DAYS}-day free trial, then $149 per month per location, billed by ${SITE.biller}. This button opens Stripe test checkout and does not charge a live card.`}
            />
          </div>
          <button type="button" disabled={pending} onClick={startCheckout} style={checkoutButton}>
            {pending ? "Starting…" : "Test checkout — 14-day trial"}
          </button>
          <p style={{ fontFamily: "'IBM Plex Sans', sans-serif", fontSize: 13, color: "rgba(255,255,255,0.4)", lineHeight: 1.6 }}>
            Card checkout on this preview runs only with a Stripe test key. The price and trial are the ones {SITE.owner} set. Charges are billed by {SITE.biller}. <a href="/terms" style={{ color: "#7ee7ff" }}>Billing terms</a>.
          </p>
        </article>

        <div style={{ display: "grid", gap: 14, marginTop: 22 }}>
          {others.map((service) => (
            <article key={service.slug} style={{
              border: "1px solid rgba(255,255,255,0.06)",
              borderRadius: 14,
              padding: "18px 18px",
            }}>
              <h3 style={{ fontFamily: "'Outfit', sans-serif", fontSize: 18, color: "#fff", margin: "0 0 8px" }}>
                {service.title}
              </h3>
              <p style={{ fontFamily: "'IBM Plex Sans', sans-serif", color: "rgba(255,255,255,0.5)", lineHeight: 1.6, margin: "0 0 12px" }}>
                {service.summary}
              </p>
              <button type="button" onClick={() => askAbout(service.title)} style={quoteButton}>
                Ask for a quote
              </button>
            </article>
          ))}
        </div>

        {error && <p role="alert" style={messageStyle}>{error}</p>}
        {note && <p role="status" style={messageStyle}>{note}</p>}
      </div>
    </section>
  );
}

const checkoutButton = {
  border: "none",
  borderRadius: 10,
  padding: "14px 18px",
  cursor: "pointer",
  fontFamily: "'Outfit', sans-serif",
  fontWeight: 700,
  background: "linear-gradient(135deg, #00d2ff, #7b2ff7)",
  color: "#fff",
  marginBottom: 12,
};

const quoteButton = {
  border: "1px solid rgba(255,255,255,0.12)",
  background: "transparent",
  color: "#fff",
  borderRadius: 8,
  padding: "10px 12px",
  cursor: "pointer",
  fontFamily: "'Outfit', sans-serif",
};

const messageStyle = {
  fontFamily: "'IBM Plex Sans', sans-serif",
  color: "rgba(255,255,255,0.7)",
  marginTop: 14,
};
