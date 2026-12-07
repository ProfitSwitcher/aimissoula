import { useEffect, useRef, useState } from "react";

export function useFormGuard() {
  const startedAt = useRef(0);
  const [consent, setConsent] = useState(false);
  const [honeypot, setHoneypot] = useState("");

  useEffect(() => {
    startedAt.current = Date.now();
  }, []);

  function payload() {
    return {
      consent,
      formStartedAt: startedAt.current,
      hp_field: honeypot,
    };
  }

  return { consent, setConsent, honeypot, setHoneypot, payload };
}
