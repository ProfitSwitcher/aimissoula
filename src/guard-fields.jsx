export function GuardFields({ consent, setConsent, honeypot, setHoneypot, label }) {
  return (
    <>
      <div
        aria-hidden="true"
        style={{ position: "absolute", left: "-10000px", top: "auto", width: 1, height: 1, overflow: "hidden" }}
      >
        <label>
          Leave this field blank
          <input
            tabIndex={-1}
            autoComplete="off"
            value={honeypot}
            onChange={(e) => setHoneypot(e.target.value)}
            name="hp_field"
          />
        </label>
      </div>
      <label
        style={{
          display: "flex",
          gap: 10,
          alignItems: "flex-start",
          fontFamily: "'IBM Plex Sans', sans-serif",
          fontSize: 13,
          color: "rgba(255,255,255,0.62)",
          lineHeight: 1.5,
          cursor: "pointer",
        }}
      >
        <input
          type="checkbox"
          checked={consent}
          onChange={(e) => setConsent(e.target.checked)}
          style={{ marginTop: 3 }}
        />
        <span>{label}</span>
      </label>
    </>
  );
}
