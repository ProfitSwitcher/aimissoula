import { useState, useEffect, useRef } from "react";
import Pricing from "./Pricing.jsx";
import { GuardFields } from "./guard-fields.jsx";
import { useFormGuard } from "./use-form-guard.js";
import { postJson, guardError } from "./api-client.js";

/* ─── Helpers ─── */
function scrollTo(id) {
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
}

/* ─── Data ─── */
const SERVICES = [
  {
    icon: "📞",
    title: "AI receptionist",
    desc: "For plumbers, electricians, HVAC, and other western Montana businesses that miss calls while they're with a customer. The line takes the name, number, and what the caller needs, then sends that to you.",
    features: ["Missed-call text", "Job notes", "$149/mo per location", "14-day free trial"],
    href: "/services/ai-receptionist",
  },
  {
    icon: "🌐",
    title: "Website and local SEO",
    desc: "A site people can find, plus an optional monthly SEO add-on. The page list is agreed before any work starts.",
    features: ["Launch site", "Local pages", "SEO help", "Quoted separately"],
    href: "/services/website-seo",
  },
  {
    icon: "📍",
    title: "Google Business Profile",
    desc: "An audit and setup of the Google listing Missoula customers actually see, with an optional monthly managed plan.",
    features: ["Audit", "Setup", "Monthly help", "Quoted separately"],
    href: "/services/google-business-profile",
  },
  {
    icon: "🛠️",
    title: "Custom automation",
    desc: "A quoted workflow for the repetitive office work around booking, follow-up, and handoff. There is no set checkout for this.",
    features: ["Quoted per job", "Written scope", "Not the $149 plan", "No card button"],
    href: "/services/custom-automation",
  },
];

const PROCESS = [
  {
    step: "01",
    title: "Discovery Call",
    desc: "We sit down (or hop on a call) and learn how your business actually runs — the bottlenecks, the repetitive stuff, the opportunities you don't have time to chase.",
    color: "#00d2ff",
  },
  {
    step: "02",
    title: "Strategy & Blueprint",
    desc: "We map out exactly which AI tools and automations will move the needle for you. No fluff — just a clear plan with realistic timelines and expected ROI.",
    color: "#7b2ff7",
  },
  {
    step: "03",
    title: "Build & Deploy",
    desc: "We build your AI systems, test them thoroughly, and deploy them into your existing workflow. We handle the tech so you can keep running your business.",
    color: "#00d2ff",
  },
  {
    step: "04",
    title: "Optimize & Grow",
    desc: "AI gets smarter over time. We monitor performance, fine-tune your systems, and identify new opportunities to automate as your business scales.",
    color: "#7b2ff7",
  },
];

const RESULTS = [
  { stat: "Text back", label: "Caller name, number, and what they need" },
  { stat: "On the job", label: "The phone is covered while you are with a customer" },
  { stat: "Missoula", label: "Built for trades and other local businesses" },
  { stat: "$149", label: "Per month, per location, after a 14-day free trial" },
];

const INDUSTRIES = [
  "Trades & Construction",
  "Restaurants & Hospitality",
  "Retail & E-Commerce",
  "Real Estate & Property Management",
  "Professional Services",
  "Healthcare & Wellness",
  "Nonprofits & Community Orgs",
  "Tourism & Outfitters",
];

const FAQS = [
  {
    q: "How much does it cost?",
    a: "The AI receptionist is $149 per month per location after a 14-day free trial. Alvis Wave Services bills it. Website, Google Business Profile, and custom automation work are quoted separately.",
  },
  {
    q: "I'm not tech-savvy. Is that a problem?",
    a: "Not at all — that's exactly why we exist. We handle all the technical work and give you simple tools you can actually use. If you can send an email, you can use what we build.",
  },
  {
    q: "How long does it take to get up and running?",
    a: "Simple automations and chatbots can be live within 1-2 weeks. Custom AI tools and larger projects typically take 3-6 weeks. We'll give you a clear timeline during the discovery call.",
  },
  {
    q: "Do I need to sign a long-term contract?",
    a: "Nope. Build projects are one-time. If you want ongoing optimization and management, we offer flexible monthly plans you can cancel anytime.",
  },
  {
    q: "Will AI replace my employees?",
    a: "That's not the goal. AI handles the tedious, repetitive stuff so your team can focus on the work that actually requires a human touch — customer relationships, creative decisions, and growing the business.",
  },
];

/* ─── Utility Components ─── */
function AnimatedSection({ children, className = "", delay = 0, style = {} }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setTimeout(() => setVisible(true), delay);
          obs.unobserve(el);
        }
      },
      { threshold: 0.12 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [delay]);
  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? "translateY(0)" : "translateY(40px)",
        transition: `opacity 0.7s cubic-bezier(.22,1,.36,1) ${delay}ms, transform 0.7s cubic-bezier(.22,1,.36,1) ${delay}ms`,
        ...style,
      }}
    >
      {children}
    </div>
  );
}

function SectionLabel({ color = "#00d2ff", children }) {
  return (
    <span
      style={{
        fontFamily: "'JetBrains Mono', monospace",
        fontSize: 12,
        color,
        letterSpacing: "3px",
        textTransform: "uppercase",
        display: "inline-block",
      }}
    >
      {children}
    </span>
  );
}

function SectionTitle({ children }) {
  return (
    <h2
      style={{
        fontFamily: "'Outfit', sans-serif",
        fontSize: "clamp(32px, 4.5vw, 52px)",
        fontWeight: 800,
        color: "#fff",
        margin: "16px 0 0",
        letterSpacing: "-1.5px",
        lineHeight: 1.1,
      }}
    >
      {children}
    </h2>
  );
}

function GradientText({ children, gradient = "linear-gradient(135deg, #00d2ff, #7b2ff7)" }) {
  return (
    <span
      style={{
        background: gradient,
        WebkitBackgroundClip: "text",
        WebkitTextFillColor: "transparent",
      }}
    >
      {children}
    </span>
  );
}

/* ─── Navbar ─── */
const NAV = [
  { label: "Services", id: "services" },
  { label: "Pricing", id: "pricing" },
  { label: "Process", id: "process" },
  { label: "About", id: "about" },
  { label: "FAQ", id: "faq" },
  { label: "Contact", id: "direct-contact" },
];

function Navbar({ scrolled }) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <nav
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        zIndex: 100,
        padding: scrolled ? "12px 0" : "20px 0",
        background: scrolled ? "rgba(8,10,18,0.95)" : "transparent",
        backdropFilter: scrolled ? "blur(24px)" : "none",
        borderBottom: scrolled ? "1px solid rgba(0,210,255,0.06)" : "none",
        transition: "all 0.4s ease",
      }}
    >
      <div
        style={{
          maxWidth: 1200,
          margin: "0 auto",
          padding: "0 32px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <a href="#" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: "smooth" }); }} style={{ display: "flex", alignItems: "center", gap: 10, textDecoration: "none", cursor: "pointer" }}>
          <div
            style={{
              width: 38,
              height: 38,
              borderRadius: 10,
              background: "linear-gradient(135deg, #00d2ff, #7b2ff7)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontWeight: 800,
              fontSize: 15,
              color: "#fff",
              fontFamily: "'Outfit', sans-serif",
              letterSpacing: "-0.5px",
            }}
          >
            AI
          </div>
          <span
            style={{
              fontFamily: "'Outfit', sans-serif",
              fontWeight: 700,
              fontSize: 20,
              color: "#fff",
              letterSpacing: "-0.5px",
            }}
          >
            AI Missoula
          </span>
        </a>

        <button
          type="button"
          className="nav-toggle"
          aria-expanded={menuOpen}
          aria-label="Menu"
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? "Close" : "Menu"}
        </button>

        <div className={`nav-links${menuOpen ? " open" : ""}`}>
          {NAV.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              onClick={(e) => { e.preventDefault(); setMenuOpen(false); scrollTo(item.id); }}
              style={{
                color: "rgba(255,255,255,0.55)",
                textDecoration: "none",
                fontFamily: "'Outfit', sans-serif",
                fontSize: 14,
                fontWeight: 500,
                letterSpacing: "0.5px",
                transition: "color 0.3s",
                cursor: "pointer",
              }}
              onMouseEnter={(e) => (e.target.style.color = "#00d2ff")}
              onMouseLeave={(e) => (e.target.style.color = "rgba(255,255,255,0.55)")}
            >
              {item.label}
            </a>
          ))}
          <a
            href="#pricing"
            onClick={(e) => { e.preventDefault(); setMenuOpen(false); scrollTo("pricing"); }}
            style={{
              background: "linear-gradient(135deg, #00d2ff, #7b2ff7)",
              color: "#fff",
              padding: "10px 26px",
              borderRadius: 9,
              textDecoration: "none",
              fontFamily: "'Outfit', sans-serif",
              fontSize: 14,
              fontWeight: 600,
              letterSpacing: "0.3px",
              transition: "transform 0.2s, box-shadow 0.3s",
              boxShadow: "0 4px 20px rgba(0,210,255,0.2)",
              cursor: "pointer",
            }}
            onMouseEnter={(e) => {
              e.target.style.transform = "translateY(-2px)";
              e.target.style.boxShadow = "0 8px 30px rgba(0,210,255,0.35)";
            }}
            onMouseLeave={(e) => {
              e.target.style.transform = "translateY(0)";
              e.target.style.boxShadow = "0 4px 20px rgba(0,210,255,0.2)";
            }}
          >
            See the price
          </a>
        </div>
      </div>
    </nav>
  );
}

/* ─── Hero ─── */
function Hero() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setTimeout(() => setMounted(true), 100);
  }, []);

  const fadeIn = (d) => ({
    opacity: mounted ? 1 : 0,
    transform: mounted ? "translateY(0)" : "translateY(35px)",
    transition: `all 0.8s cubic-bezier(.22,1,.36,1) ${d}s`,
  });

  return (
    <section
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        position: "relative",
        overflow: "hidden",
        padding: "140px 32px 100px",
      }}
    >
      {/* Grid */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage:
            "linear-gradient(rgba(0,210,255,0.025) 1px, transparent 1px), linear-gradient(90deg, rgba(0,210,255,0.025) 1px, transparent 1px)",
          backgroundSize: "64px 64px",
        }}
      />
      {/* Orbs */}
      <div
        style={{
          position: "absolute",
          top: "-15%",
          right: "-8%",
          width: 700,
          height: 700,
          background: "radial-gradient(circle, rgba(123,47,247,0.12) 0%, transparent 65%)",
          borderRadius: "50%",
          filter: "blur(80px)",
          animation: "float 9s ease-in-out infinite",
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: "-10%",
          left: "-12%",
          width: 600,
          height: 600,
          background: "radial-gradient(circle, rgba(0,210,255,0.08) 0%, transparent 65%)",
          borderRadius: "50%",
          filter: "blur(80px)",
          animation: "float 11s ease-in-out infinite reverse",
        }}
      />
      {/* Ring decoration */}
      <div
        style={{
          position: "absolute",
          top: "15%",
          left: "8%",
          width: 200,
          height: 200,
          border: "1px solid rgba(0,210,255,0.06)",
          borderRadius: "50%",
          animation: "spin-slow 30s linear infinite",
        }}
      />

      <div style={{ maxWidth: 920, textAlign: "center", position: "relative", zIndex: 1 }}>
        <div style={fadeIn(0)}>
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              padding: "7px 20px",
              borderRadius: 100,
              border: "1px solid rgba(0,210,255,0.15)",
              background: "rgba(0,210,255,0.04)",
              marginBottom: 32,
            }}
          >
            <span
              style={{
                width: 6,
                height: 6,
                borderRadius: "50%",
                background: "#00d2ff",
                animation: "pulse-glow 2s ease-in-out infinite",
              }}
            />
            <span
              style={{
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: 12,
                color: "#00d2ff",
                letterSpacing: "2px",
                textTransform: "uppercase",
              }}
            >
              AI receptionist · Western Montana
            </span>
          </div>
        </div>

        <h1
          style={{
            fontFamily: "'Outfit', sans-serif",
            fontSize: "clamp(42px, 7vw, 80px)",
            fontWeight: 900,
            lineHeight: 1.04,
            color: "#fff",
            margin: "0 0 28px",
            letterSpacing: "-3px",
            ...fadeIn(0.15),
          }}
        >
          Missed the call
          <br />
          <GradientText gradient="linear-gradient(135deg, #00d2ff 0%, #7b2ff7 50%, #c471f5 100%)">
            while you were on the job?
          </GradientText>
        </h1>

        <p
          style={{
            fontFamily: "'IBM Plex Sans', sans-serif",
            fontSize: "clamp(16px, 2.2vw, 20px)",
            color: "rgba(255,255,255,0.48)",
            lineHeight: 1.75,
            maxWidth: 620,
            margin: "0 auto 48px",
            ...fadeIn(0.3),
          }}
        >
          AI Missoula picks up for plumbers, electricians, HVAC, and other local
          businesses around Missoula. You get a text with who called and what
          they need. $149 a month per location after a 14-day free trial, billed by Alvis Wave Services.
        </p>

        <div
          style={{
            display: "flex",
            gap: 16,
            justifyContent: "center",
            flexWrap: "wrap",
            ...fadeIn(0.45),
          }}
        >
          <a
            href="#pricing"
            onClick={(e) => { e.preventDefault(); scrollTo("pricing"); }}
            style={{
              background: "linear-gradient(135deg, #00d2ff, #7b2ff7)",
              color: "#fff",
              padding: "17px 40px",
              borderRadius: 11,
              textDecoration: "none",
              fontFamily: "'Outfit', sans-serif",
              fontSize: 16,
              fontWeight: 700,
              letterSpacing: "0.2px",
              boxShadow: "0 8px 36px rgba(0,210,255,0.28)",
              transition: "transform 0.25s, box-shadow 0.3s",
              cursor: "pointer",
            }}
            onMouseEnter={(e) => {
              e.target.style.transform = "translateY(-3px)";
              e.target.style.boxShadow = "0 14px 44px rgba(0,210,255,0.4)";
            }}
            onMouseLeave={(e) => {
              e.target.style.transform = "translateY(0)";
              e.target.style.boxShadow = "0 8px 36px rgba(0,210,255,0.28)";
            }}
          >
            See the price
          </a>
          <a
            href="#direct-contact"
            onClick={(e) => { e.preventDefault(); scrollTo("direct-contact"); }}
            style={{
              border: "1px solid rgba(255,255,255,0.12)",
              background: "rgba(255,255,255,0.03)",
              color: "rgba(255,255,255,0.8)",
              padding: "17px 40px",
              borderRadius: 11,
              textDecoration: "none",
              fontFamily: "'Outfit', sans-serif",
              fontSize: 16,
              fontWeight: 500,
              transition: "all 0.25s",
            }}
            onMouseEnter={(e) => {
              e.target.style.borderColor = "rgba(0,210,255,0.3)";
              e.target.style.background = "rgba(0,210,255,0.05)";
              e.target.style.color = "#00d2ff";
            }}
            onMouseLeave={(e) => {
              e.target.style.borderColor = "rgba(255,255,255,0.12)";
              e.target.style.background = "rgba(255,255,255,0.03)";
              e.target.style.color = "rgba(255,255,255,0.8)";
            }}
          >
            Ask about a receptionist
          </a>
        </div>

        {/* Trust bar */}
        <div style={{ marginTop: 64, ...fadeIn(0.6) }}>
          <p
            style={{
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: 11,
              color: "rgba(255,255,255,0.2)",
              letterSpacing: "2px",
              textTransform: "uppercase",
              marginBottom: 16,
            }}
          >
            Serving Western Montana
          </p>
          <div
            style={{
              display: "flex",
              justifyContent: "center",
              gap: 32,
              flexWrap: "wrap",
            }}
          >
            {["Missoula", "Bonner", "Seeley Lake", "Potomac", "Greenough", "Hamilton"].map((town) => (
              <span
                key={town}
                style={{
                  fontFamily: "'IBM Plex Sans', sans-serif",
                  fontSize: 13,
                  color: "rgba(255,255,255,0.22)",
                  letterSpacing: "0.5px",
                }}
              >
                {town}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ─── Services ─── */
function ServiceCard({ service, index }) {
  const [hovered, setHovered] = useState(false);
  return (
    <AnimatedSection delay={index * 100}>
      <div
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        style={{
          background: hovered
            ? "linear-gradient(145deg, rgba(0,210,255,0.07), rgba(123,47,247,0.05))"
            : "rgba(255,255,255,0.018)",
          border: `1px solid ${hovered ? "rgba(0,210,255,0.2)" : "rgba(255,255,255,0.05)"}`,
          borderRadius: 18,
          padding: "38px 32px",
          transition: "all 0.4s ease",
          transform: hovered ? "translateY(-6px)" : "translateY(0)",
          boxShadow: hovered ? "0 24px 60px rgba(0,0,0,0.35)" : "0 4px 20px rgba(0,0,0,0.1)",
          height: "100%",
          display: "flex",
          flexDirection: "column",
        }}
      >
        <div
          style={{
            width: 56,
            height: 56,
            borderRadius: 14,
            background: hovered ? "rgba(0,210,255,0.08)" : "rgba(255,255,255,0.03)",
            border: `1px solid ${hovered ? "rgba(0,210,255,0.15)" : "rgba(255,255,255,0.05)"}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 28,
            marginBottom: 24,
            transition: "all 0.3s",
          }}
        >
          {service.icon}
        </div>
        <h3
          style={{
            fontFamily: "'Outfit', sans-serif",
            fontSize: 22,
            fontWeight: 700,
            color: "#fff",
            marginBottom: 12,
            letterSpacing: "-0.5px",
          }}
        >
          {service.title}
        </h3>
        <p
          style={{
            fontFamily: "'IBM Plex Sans', sans-serif",
            fontSize: 15,
            color: "rgba(255,255,255,0.45)",
            lineHeight: 1.75,
            marginBottom: 28,
            flex: 1,
          }}
        >
          {service.desc}
        </p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          {service.features.map((f) => (
            <span
              key={f}
              style={{
                padding: "5px 14px",
                borderRadius: 7,
                background: "rgba(0,210,255,0.05)",
                border: "1px solid rgba(0,210,255,0.08)",
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: 11,
                color: "rgba(0,210,255,0.6)",
                letterSpacing: "0.3px",
              }}
            >
              {f}
            </span>
          ))}
        </div>
        {service.href && (
          <a href={service.href} style={{ marginTop: 18, color: "#7ee7ff", fontFamily: "'IBM Plex Sans', sans-serif", fontSize: 14 }}>
            Read the service page
          </a>
        )}
      </div>
    </AnimatedSection>
  );
}

function Services() {
  return (
    <section id="services" style={{ padding: "120px 32px", position: "relative" }}>
      <div style={{ maxWidth: 1200, margin: "0 auto" }}>
        <AnimatedSection>
          <div style={{ textAlign: "center", marginBottom: 72 }}>
            <SectionLabel color="#7b2ff7">What We Do</SectionLabel>
            <SectionTitle>
              For the calls you <GradientText>can't take</GradientText>
            </SectionTitle>
            <p
              style={{
                fontFamily: "'IBM Plex Sans', sans-serif",
                fontSize: 17,
                color: "rgba(255,255,255,0.4)",
                marginTop: 20,
                maxWidth: 560,
                margin: "20px auto 0",
                lineHeight: 1.7,
              }}
            >
              The first offer is an AI receptionist for Montana trades and other local businesses.
              The receptionist is $149 a month per location after a 14-day free trial. Other work is quoted.
            </p>
          </div>
        </AnimatedSection>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
            gap: 24,
          }}
        >
          {SERVICES.map((s, i) => (
            <ServiceCard key={s.title} service={s} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─── Process ─── */
function ProcessSection() {
  return (
    <section
      id="process"
      style={{
        padding: "120px 32px",
        borderTop: "1px solid rgba(255,255,255,0.03)",
        position: "relative",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "radial-gradient(ellipse at 30% 50%, rgba(0,210,255,0.03) 0%, transparent 60%)",
        }}
      />
      <div style={{ maxWidth: 1000, margin: "0 auto", position: "relative" }}>
        <AnimatedSection>
          <div style={{ textAlign: "center", marginBottom: 72 }}>
            <SectionLabel color="#00d2ff">How It Works</SectionLabel>
            <SectionTitle>
              From Idea to <GradientText gradient="linear-gradient(135deg, #7b2ff7, #00d2ff)">Automation</GradientText>
            </SectionTitle>
          </div>
        </AnimatedSection>

        <div style={{ display: "grid", gap: 0 }}>
          {PROCESS.map((p, i) => (
            <AnimatedSection key={p.step} delay={i * 120}>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "80px 1fr",
                  gap: 32,
                  padding: "40px 0",
                  borderBottom:
                    i < PROCESS.length - 1 ? "1px solid rgba(255,255,255,0.04)" : "none",
                  alignItems: "start",
                }}
              >
                <div
                  style={{
                    fontFamily: "'Outfit', sans-serif",
                    fontSize: 48,
                    fontWeight: 900,
                    color: "rgba(255,255,255,0.04)",
                    letterSpacing: "-2px",
                    lineHeight: 1,
                    position: "relative",
                  }}
                >
                  {p.step}
                  <div
                    style={{
                      position: "absolute",
                      top: 4,
                      left: 0,
                      fontFamily: "'Outfit', sans-serif",
                      fontSize: 48,
                      fontWeight: 900,
                      background: `linear-gradient(135deg, ${p.color}, transparent)`,
                      WebkitBackgroundClip: "text",
                      WebkitTextFillColor: "transparent",
                      opacity: 0.3,
                      letterSpacing: "-2px",
                      lineHeight: 1,
                    }}
                  >
                    {p.step}
                  </div>
                </div>
                <div>
                  <h3
                    style={{
                      fontFamily: "'Outfit', sans-serif",
                      fontSize: 24,
                      fontWeight: 700,
                      color: "#fff",
                      marginBottom: 10,
                      letterSpacing: "-0.5px",
                    }}
                  >
                    {p.title}
                  </h3>
                  <p
                    style={{
                      fontFamily: "'IBM Plex Sans', sans-serif",
                      fontSize: 16,
                      color: "rgba(255,255,255,0.42)",
                      lineHeight: 1.75,
                      maxWidth: 540,
                    }}
                  >
                    {p.desc}
                  </p>
                </div>
              </div>
            </AnimatedSection>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─── Results ─── */
function ResultsSection() {
  return (
    <section
      id="results"
      style={{
        padding: "100px 32px",
        borderTop: "1px solid rgba(255,255,255,0.03)",
        borderBottom: "1px solid rgba(255,255,255,0.03)",
        position: "relative",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "radial-gradient(ellipse at center, rgba(123,47,247,0.04) 0%, transparent 65%)",
        }}
      />
      <div style={{ maxWidth: 1200, margin: "0 auto", position: "relative" }}>
        <AnimatedSection>
          <div style={{ textAlign: "center", marginBottom: 64 }}>
            <SectionLabel>What it does</SectionLabel>
            <SectionTitle>
              A receptionist you can{" "}
              <GradientText gradient="linear-gradient(135deg, #7b2ff7, #c471f5)">describe</GradientText>
            </SectionTitle>
          </div>
        </AnimatedSection>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
            gap: 24,
          }}
        >
          {RESULTS.map((r, i) => (
            <AnimatedSection key={r.label} delay={i * 100}>
              <div
                style={{
                  textAlign: "center",
                  padding: "36px 24px",
                  borderRadius: 16,
                  background: "rgba(255,255,255,0.015)",
                  border: "1px solid rgba(255,255,255,0.04)",
                }}
              >
                <div
                  style={{
                    fontFamily: "'Outfit', sans-serif",
                    fontSize: "clamp(28px, 4vw, 40px)",
                    fontWeight: 900,
                    background: "linear-gradient(135deg, #00d2ff, #7b2ff7)",
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                    lineHeight: 1,
                    marginBottom: 14,
                    letterSpacing: "-2px",
                  }}
                >
                  {r.stat}
                </div>
                <div
                  style={{
                    fontFamily: "'IBM Plex Sans', sans-serif",
                    fontSize: 15,
                    color: "rgba(255,255,255,0.42)",
                    letterSpacing: "0.3px",
                  }}
                >
                  {r.label}
                </div>
              </div>
            </AnimatedSection>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─── Industries ─── */
function IndustriesSection() {
  return (
    <section style={{ padding: "100px 32px" }}>
      <div style={{ maxWidth: 1200, margin: "0 auto" }}>
        <AnimatedSection>
          <div style={{ textAlign: "center", marginBottom: 48 }}>
            <SectionLabel color="#7b2ff7">Who We Serve</SectionLabel>
            <SectionTitle>
              Built for <GradientText>Montana Business</GradientText>
            </SectionTitle>
          </div>
        </AnimatedSection>
        <AnimatedSection delay={150}>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "center",
              gap: 12,
              maxWidth: 800,
              margin: "0 auto",
            }}
          >
            {INDUSTRIES.map((ind) => (
              <span
                key={ind}
                style={{
                  padding: "13px 26px",
                  borderRadius: 100,
                  border: "1px solid rgba(255,255,255,0.06)",
                  background: "rgba(255,255,255,0.02)",
                  fontFamily: "'IBM Plex Sans', sans-serif",
                  fontSize: 14,
                  color: "rgba(255,255,255,0.5)",
                  transition: "all 0.3s",
                  cursor: "default",
                }}
                onMouseEnter={(e) => {
                  e.target.style.borderColor = "rgba(0,210,255,0.25)";
                  e.target.style.background = "rgba(0,210,255,0.05)";
                  e.target.style.color = "#00d2ff";
                }}
                onMouseLeave={(e) => {
                  e.target.style.borderColor = "rgba(255,255,255,0.06)";
                  e.target.style.background = "rgba(255,255,255,0.02)";
                  e.target.style.color = "rgba(255,255,255,0.5)";
                }}
              >
                {ind}
              </span>
            ))}
          </div>
        </AnimatedSection>
      </div>
    </section>
  );
}

/* ─── About ─── */
function About() {
  return (
    <section
      id="about"
      style={{
        padding: "120px 32px",
        borderTop: "1px solid rgba(255,255,255,0.03)",
        position: "relative",
      }}
    >
      <div
        style={{
          position: "absolute",
          top: 0,
          right: "10%",
          width: 400,
          height: 400,
          background: "radial-gradient(circle, rgba(0,210,255,0.04) 0%, transparent 70%)",
          borderRadius: "50%",
          filter: "blur(60px)",
        }}
      />
      <div style={{ maxWidth: 820, margin: "0 auto", position: "relative" }}>
        <AnimatedSection>
          <div style={{ textAlign: "center" }}>
            <SectionLabel color="#00d2ff">About</SectionLabel>
            <SectionTitle>
              Local Roots.{" "}
              <GradientText gradient="linear-gradient(135deg, #7b2ff7, #c471f5)">Future Tech.</GradientText>
            </SectionTitle>
          </div>
        </AnimatedSection>

        <AnimatedSection delay={150}>
          <div style={{ marginTop: 40 }}>
            <p
              style={{
                fontFamily: "'IBM Plex Sans', sans-serif",
                fontSize: 17,
                color: "rgba(255,255,255,0.48)",
                lineHeight: 1.85,
                marginBottom: 24,
                textAlign: "center",
              }}
            >
              AI Missoula is owned by Alvis Miller in Missoula. He started it after
              running a company in the Blackfoot corridor and watching local shops
              lose calls while they were with a customer. The agency builds the
              answering line, the site, and the follow-up around that work.
            </p>
            <p
              style={{
                fontFamily: "'IBM Plex Sans', sans-serif",
                fontSize: 17,
                color: "rgba(255,255,255,0.48)",
                lineHeight: 1.85,
                marginBottom: 24,
                textAlign: "center",
              }}
            >
              This is a local shop, not a remote call center. The work is scoped
              in writing before extra work is billed. The receptionist price is
              $149 a month per location. Founding customers in western Montana
              are welcome. There are no published reviews yet.
            </p>
            <p
              style={{
                fontFamily: "'IBM Plex Sans', sans-serif",
                fontSize: 17,
                color: "rgba(255,255,255,0.48)",
                lineHeight: 1.85,
                textAlign: "center",
              }}
            >
              We build the line, turn it on, and stay available after it is live.
              What is included is the written scope, not a slogan.
            </p>
          </div>
        </AnimatedSection>

        <AnimatedSection delay={300}>
          <div
            className="about-stats"
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(3, 1fr)",
              gap: 24,
              marginTop: 56,
            }}
          >
            {[
              { label: "Based in", value: "Missoula, MT" },
              { label: "Approach", value: "Build, Deploy, Manage" },
              { label: "Owner", value: "Alvis Miller" },
            ].map((item) => (
              <div
                key={item.label}
                style={{
                  textAlign: "center",
                  padding: "28px 16px",
                  borderRadius: 14,
                  background: "rgba(255,255,255,0.015)",
                  border: "1px solid rgba(255,255,255,0.04)",
                }}
              >
                <div
                  style={{
                    fontFamily: "'JetBrains Mono', monospace",
                    fontSize: 11,
                    color: "rgba(0,210,255,0.5)",
                    letterSpacing: "2px",
                    textTransform: "uppercase",
                    marginBottom: 8,
                  }}
                >
                  {item.label}
                </div>
                <div
                  style={{
                    fontFamily: "'Outfit', sans-serif",
                    fontSize: 16,
                    fontWeight: 700,
                    color: "#fff",
                  }}
                >
                  {item.value}
                </div>
              </div>
            ))}
          </div>
        </AnimatedSection>
      </div>
    </section>
  );
}

/* ─── FAQ ─── */
function FAQItem({ faq, index }) {
  const [open, setOpen] = useState(false);
  return (
    <AnimatedSection delay={index * 80}>
      <div
        onClick={() => setOpen(!open)}
        style={{
          padding: "24px 0",
          borderBottom: "1px solid rgba(255,255,255,0.04)",
          cursor: "pointer",
          userSelect: "none",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 24,
          }}
        >
          <h3
            style={{
              fontFamily: "'Outfit', sans-serif",
              fontSize: 18,
              fontWeight: 600,
              color: open ? "#00d2ff" : "#fff",
              letterSpacing: "-0.3px",
              transition: "color 0.3s",
            }}
          >
            {faq.q}
          </h3>
          <span
            style={{
              fontFamily: "'Outfit', sans-serif",
              fontSize: 24,
              color: open ? "#00d2ff" : "rgba(255,255,255,0.2)",
              transition: "all 0.3s",
              transform: open ? "rotate(45deg)" : "rotate(0)",
              flexShrink: 0,
            }}
          >
            +
          </span>
        </div>
        <div
          style={{
            maxHeight: open ? 200 : 0,
            overflow: "hidden",
            transition: "max-height 0.4s ease",
          }}
        >
          <p
            style={{
              fontFamily: "'IBM Plex Sans', sans-serif",
              fontSize: 15,
              color: "rgba(255,255,255,0.42)",
              lineHeight: 1.75,
              marginTop: 14,
              paddingRight: 48,
            }}
          >
            {faq.a}
          </p>
        </div>
      </div>
    </AnimatedSection>
  );
}

function FAQSection() {
  return (
    <section
      id="faq"
      style={{
        padding: "120px 32px",
        borderTop: "1px solid rgba(255,255,255,0.03)",
      }}
    >
      <div style={{ maxWidth: 760, margin: "0 auto" }}>
        <AnimatedSection>
          <div style={{ textAlign: "center", marginBottom: 56 }}>
            <SectionLabel color="#7b2ff7">FAQ</SectionLabel>
            <SectionTitle>
              Questions? <GradientText>Answered.</GradientText>
            </SectionTitle>
          </div>
        </AnimatedSection>
        {FAQS.map((faq, i) => (
          <FAQItem key={faq.q} faq={faq} index={i} />
        ))}
      </div>
    </section>
  );
}

/* ─── Shared Form Styles ─── */
const inputStyle = {
  width: "100%",
  padding: "12px 16px",
  borderRadius: 10,
  border: "1px solid rgba(255,255,255,0.08)",
  background: "rgba(255,255,255,0.04)",
  color: "#fff",
  fontFamily: "'IBM Plex Sans', sans-serif",
  fontSize: 14,
  outline: "none",
  transition: "border-color 0.3s",
};

const btnStyle = {
  width: "100%",
  padding: "14px 24px",
  borderRadius: 10,
  border: "none",
  background: "linear-gradient(135deg, #00d2ff, #7b2ff7)",
  color: "#fff",
  fontFamily: "'Outfit', sans-serif",
  fontSize: 15,
  fontWeight: 700,
  cursor: "pointer",
  transition: "transform 0.2s, box-shadow 0.3s",
  boxShadow: "0 4px 20px rgba(0,210,255,0.2)",
  letterSpacing: "0.3px",
};

const cardStyle = {
  background: "rgba(255,255,255,0.018)",
  border: "1px solid rgba(255,255,255,0.05)",
  borderRadius: 20,
  padding: "36px 28px",
  display: "flex",
  flexDirection: "column",
  height: "100%",
  transition: "all 0.4s ease",
};

/* ─── AI Chat Demo ─── */
function ChatDemo() {
  const [messages, setMessages] = useState([
    { role: "assistant", text: "I'm the AI Missoula receptionist demo. Tell me what kind of work you do in western Montana, and I'll describe how a missed-call text would look. This preview does not call a live model unless the owner has turned that on." },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [leadCaptured, setLeadCaptured] = useState(false);
  const [leadNote, setLeadNote] = useState("");
  const [lead, setLead] = useState({ name: "", email: "", phone: "", business: "" });
  const [msgCount, setMsgCount] = useState(0);
  const chatRef = useRef(null);
  const chatGuard = useFormGuard();
  const leadGuard = useFormGuard();
  const showLeadForm = msgCount >= 3 && !leadCaptured;

  useEffect(() => {
    if (chatRef.current) chatRef.current.scrollTop = chatRef.current.scrollHeight;
  }, [messages]);

  async function sendMessage() {
    if (!input.trim() || loading) return;
    if (!chatGuard.consent) {
      setMessages((prev) => [...prev, { role: "assistant", text: "Check the consent box under the chat before sending." }]);
      return;
    }
    const userMsg = input.trim();
    const nextCount = msgCount + 1;
    setInput("");
    setMessages((prev) => {
      const next = [...prev, { role: "user", text: userMsg }];
      if (nextCount === 3) {
        next.push({
          role: "assistant",
          text: "If you want a person to follow up, leave your name and email below. On this preview the lead is logged and no email is sent unless this is production.",
        });
      }
      return next;
    });
    setMsgCount(nextCount);
    setLoading(true);

    try {
      const history = [...messages, { role: "user", text: userMsg }].map((m) => ({
        role: m.role === "assistant" ? "assistant" : "user",
        content: m.text,
      }));

      const { ok, data } = await postJson("/api/chat", {
        system: `You are the AI receptionist demo for AI Missoula in Missoula, Montana. Keep replies to 2-4 sentences. Talk about missed-call text-back for trades and local businesses. If asked about price, say it is $149 per month per location after a 14-day free trial, billed by Alvis Wave Services. Do not invent reviews or statistics.`,
        messages: history,
        ...chatGuard.payload(),
      });
      const reply = ok && data.reply ? data.reply : guardError(data);
      setMessages((prev) => [...prev, { role: "assistant", text: reply }]);
    } catch {
      setMessages((prev) => [...prev, { role: "assistant", text: "The demo didn't respond. Try again in a moment." }]);
    }
    setLoading(false);
  }

  async function handleLeadSubmit() {
    if (!lead.name || !lead.email) return;
    setLeadNote("");
    const { ok, data } = await postJson("/api/lead", {
      ...lead,
      source: "chat",
      message: "Asked for follow-up from the chat demo.",
      ...leadGuard.payload(),
    });
    if (!ok || data.ignored) {
      setLeadNote(guardError(data));
      return;
    }
    setLeadCaptured(true);
    const thanks = data.preview
      ? `Thanks ${lead.name}. This preview logged your note and did not email anyone.`
      : `Thanks ${lead.name}. Your note was sent. Someone will reply by email.`;
    setMessages((prev) => [...prev, { role: "assistant", text: thanks }]);
  }

  return (
    <div style={cardStyle}>
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20 }}>
        <div style={{
          width: 44, height: 44, borderRadius: 12,
          background: "linear-gradient(135deg, #00d2ff, #7b2ff7)",
          display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22,
        }}>💬</div>
        <div>
          <h3 style={{ fontFamily: "'Outfit', sans-serif", fontSize: 18, fontWeight: 700, color: "#fff", margin: 0 }}>
            Chat with AI
          </h3>
          <p style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 10, color: "rgba(0,210,255,0.5)", margin: 0, letterSpacing: "1px", textTransform: "uppercase" }}>
            Preview
          </p>
        </div>
        <div style={{
          marginLeft: "auto", width: 8, height: 8, borderRadius: "50%",
          background: "#00d2ff", animation: "pulse-glow 2s ease-in-out infinite",
        }} />
      </div>

      {/* Chat window */}
      <div ref={chatRef} style={{
        flex: 1, minHeight: 280, maxHeight: 360, overflowY: "auto",
        borderRadius: 12, background: "rgba(0,0,0,0.25)",
        border: "1px solid rgba(255,255,255,0.04)",
        padding: 16, marginBottom: 12,
        display: "flex", flexDirection: "column", gap: 12,
      }}>
        {messages.map((m, i) => (
          <div key={i} style={{
            alignSelf: m.role === "user" ? "flex-end" : "flex-start",
            maxWidth: "85%",
            padding: "10px 14px",
            borderRadius: m.role === "user" ? "14px 14px 4px 14px" : "14px 14px 14px 4px",
            background: m.role === "user"
              ? "linear-gradient(135deg, rgba(0,210,255,0.15), rgba(123,47,247,0.15))"
              : "rgba(255,255,255,0.04)",
            border: `1px solid ${m.role === "user" ? "rgba(0,210,255,0.15)" : "rgba(255,255,255,0.04)"}`,
            fontFamily: "'IBM Plex Sans', sans-serif",
            fontSize: 13,
            color: m.role === "user" ? "rgba(255,255,255,0.85)" : "rgba(255,255,255,0.65)",
            lineHeight: 1.6,
          }}>
            {m.text}
          </div>
        ))}
        {loading && (
          <div style={{
            alignSelf: "flex-start", padding: "10px 18px",
            borderRadius: "14px 14px 14px 4px",
            background: "rgba(255,255,255,0.04)",
            fontFamily: "'IBM Plex Sans', sans-serif",
            fontSize: 13, color: "rgba(255,255,255,0.3)",
          }}>
            Thinking...
          </div>
        )}

        {/* Lead capture inline */}
        {showLeadForm && !leadCaptured && (
          <div style={{
            background: "rgba(0,210,255,0.04)",
            border: "1px solid rgba(0,210,255,0.12)",
            borderRadius: 14, padding: 16,
            display: "flex", flexDirection: "column", gap: 8,
          }}>
            <input placeholder="Your name *" value={lead.name} onChange={(e) => setLead({ ...lead, name: e.target.value })}
              style={{ ...inputStyle, padding: "10px 12px", fontSize: 13 }} onFocus={(e) => e.target.style.borderColor = "rgba(0,210,255,0.3)"} onBlur={(e) => e.target.style.borderColor = "rgba(255,255,255,0.08)"} />
            <input placeholder="Email *" type="email" value={lead.email} onChange={(e) => setLead({ ...lead, email: e.target.value })}
              style={{ ...inputStyle, padding: "10px 12px", fontSize: 13 }} onFocus={(e) => e.target.style.borderColor = "rgba(0,210,255,0.3)"} onBlur={(e) => e.target.style.borderColor = "rgba(255,255,255,0.08)"} />
            <input placeholder="Phone (optional)" value={lead.phone} onChange={(e) => setLead({ ...lead, phone: e.target.value })}
              style={{ ...inputStyle, padding: "10px 12px", fontSize: 13 }} onFocus={(e) => e.target.style.borderColor = "rgba(0,210,255,0.3)"} onBlur={(e) => e.target.style.borderColor = "rgba(255,255,255,0.08)"} />
            <input placeholder="Business name (optional)" value={lead.business} onChange={(e) => setLead({ ...lead, business: e.target.value })}
              style={{ ...inputStyle, padding: "10px 12px", fontSize: 13 }} onFocus={(e) => e.target.style.borderColor = "rgba(0,210,255,0.3)"} onBlur={(e) => e.target.style.borderColor = "rgba(255,255,255,0.08)"} />
            <div style={{ position: "relative" }}>
              <GuardFields
                {...leadGuard}
                label="I agree that AI Missoula may contact me about this chat. On a preview, this is logged and not emailed."
              />
            </div>
            {leadNote && <p role="alert" style={{ color: "#f5c16c", fontSize: 12, margin: 0 }}>{leadNote}</p>}
            <button onClick={handleLeadSubmit} style={{ ...btnStyle, padding: "10px 16px", fontSize: 13 }}>
              Send & Keep Chatting →
            </button>
          </div>
        )}
      </div>

      {/* Input */}
      <div style={{ display: "flex", gap: 8 }}>
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && sendMessage()}
          placeholder="Ask about AI for your business..."
          style={{ ...inputStyle, flex: 1 }}
          onFocus={(e) => (e.target.style.borderColor = "rgba(0,210,255,0.3)")}
          onBlur={(e) => (e.target.style.borderColor = "rgba(255,255,255,0.08)")}
        />
        <button
          onClick={sendMessage}
          disabled={loading}
          style={{
            padding: "12px 20px", borderRadius: 10, border: "none",
            background: "linear-gradient(135deg, #00d2ff, #7b2ff7)",
            color: "#fff", fontWeight: 700, cursor: loading ? "wait" : "pointer",
            fontSize: 16, transition: "transform 0.2s",
            opacity: loading ? 0.6 : 1,
          }}
        >
          ↑
        </button>
      </div>
      <div style={{ position: "relative", marginTop: 10 }}>
        <GuardFields
          {...chatGuard}
          label="I agree to send this chat to the demo. A preview answers with a script and does not place a paid AI call."
        />
      </div>
    </div>
  );
}

/* ─── AI Phone Demo ─── */
function PhoneDemo() {
  const [phone, setPhone] = useState("");
  const [name, setName] = useState("");
  const [status, setStatus] = useState("idle"); // idle | calling | success | mock | error
  const [errorText, setErrorText] = useState("");
  const guard = useFormGuard();

  async function handleSubmit() {
    if (!phone) return;
    setErrorText("");
    setStatus("calling");

    try {
      const { ok, data } = await postJson("/api/call", { phone, name, ...guard.payload() });
      if (data.mock) setStatus("mock");
      else if (ok && data.success) setStatus("success");
      else {
        setErrorText(guardError(data));
        setStatus("error");
      }
    } catch {
      setErrorText("The demo could not be reached.");
      setStatus("error");
    }
  }

  return (
    <div style={cardStyle}>
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
        <div style={{
          width: 44, height: 44, borderRadius: 12,
          background: "linear-gradient(135deg, #7b2ff7, #c471f5)",
          display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22,
        }}>📞</div>
        <div>
          <h3 style={{ fontFamily: "'Outfit', sans-serif", fontSize: 18, fontWeight: 700, color: "#fff", margin: 0 }}>
            AI Phone Assistant
          </h3>
          <p style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 10, color: "rgba(123,47,247,0.6)", margin: 0, letterSpacing: "1px", textTransform: "uppercase" }}>
            Demo · no live dial on this preview
          </p>
        </div>
      </div>

      {status === "idle" && (
        <>
          <p style={{
            fontFamily: "'IBM Plex Sans', sans-serif", fontSize: 14,
            color: "rgba(255,255,255,0.42)", lineHeight: 1.7, marginBottom: 20,
          }}>
            Leave a number to request a demo call. On this preview the request is checked and then refused or mocked, so nobody is dialed. A production call happens only after the owner turns live AI on.
          </p>
          <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: "auto" }}>
            <input placeholder="Your first name (optional)" value={name} onChange={(e) => setName(e.target.value)}
              style={inputStyle} onFocus={(e) => e.target.style.borderColor = "rgba(0,210,255,0.3)"} onBlur={(e) => e.target.style.borderColor = "rgba(255,255,255,0.08)"} />
            <input placeholder="Phone number *" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)}
              style={inputStyle} onFocus={(e) => e.target.style.borderColor = "rgba(0,210,255,0.3)"} onBlur={(e) => e.target.style.borderColor = "rgba(255,255,255,0.08)"} />
            <div style={{ position: "relative" }}>
              <GuardFields
                {...guard}
                label="I agree to a demo call request. I understand this preview does not place a live paid call."
              />
            </div>
            <button onClick={handleSubmit} disabled={!phone} style={{
              ...btnStyle,
              opacity: phone ? 1 : 0.5,
              cursor: phone ? "pointer" : "default",
            }}
              onMouseEnter={(e) => { if (phone) { e.target.style.transform = "translateY(-2px)"; e.target.style.boxShadow = "0 8px 30px rgba(0,210,255,0.35)"; } }}
              onMouseLeave={(e) => { e.target.style.transform = "translateY(0)"; e.target.style.boxShadow = "0 4px 20px rgba(0,210,255,0.2)"; }}
            >
              Request a demo call
            </button>
          </div>
        </>
      )}

      {status === "calling" && (
        <div style={{ textAlign: "center", padding: "40px 0", flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center" }}>
          <div style={{
            width: 64, height: 64, borderRadius: "50%",
            background: "linear-gradient(135deg, rgba(123,47,247,0.15), rgba(196,113,245,0.15))",
            border: "2px solid rgba(123,47,247,0.3)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 28, marginBottom: 20,
            animation: "pulse-glow 1.5s ease-in-out infinite",
          }}>📞</div>
          <h4 style={{ fontFamily: "'Outfit', sans-serif", fontSize: 20, fontWeight: 700, color: "#fff", marginBottom: 8 }}>
            Checking the demo…
          </h4>
          <p style={{ fontFamily: "'IBM Plex Sans', sans-serif", fontSize: 14, color: "rgba(255,255,255,0.45)", lineHeight: 1.7 }}>
            If this is a preview, the phone will not ring.
          </p>
        </div>
      )}

      {status === "mock" && (
        <div style={{ textAlign: "center", padding: "32px 0", flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center" }}>
          <h4 style={{ fontFamily: "'Outfit', sans-serif", fontSize: 20, fontWeight: 700, color: "#fff", marginBottom: 8 }}>
            No call was placed
          </h4>
          <p style={{ fontFamily: "'IBM Plex Sans', sans-serif", fontSize: 14, color: "rgba(255,255,255,0.45)", lineHeight: 1.7, marginBottom: 20 }}>
            Preview mode returned a mock. {name ? `${name}, your` : "Your"} number was not dialed.
          </p>
          <button onClick={() => setStatus("idle")} style={{
            padding: "10px 20px", borderRadius: 8, border: "1px solid rgba(255,255,255,0.1)",
            background: "transparent", color: "rgba(255,255,255,0.5)",
            fontFamily: "'IBM Plex Sans', sans-serif", fontSize: 13, cursor: "pointer",
          }}>
            Try again
          </button>
        </div>
      )}

      {status === "success" && (
        <div style={{ textAlign: "center", padding: "40px 0", flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center" }}>
          <div style={{
            width: 64, height: 64, borderRadius: "50%",
            background: "linear-gradient(135deg, rgba(0,200,117,0.15), rgba(0,210,255,0.15))",
            border: "2px solid rgba(0,200,117,0.3)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 28, marginBottom: 20,
          }}>✅</div>
          <h4 style={{ fontFamily: "'Outfit', sans-serif", fontSize: 20, fontWeight: 700, color: "#fff", marginBottom: 8 }}>
            Call Sent!
          </h4>
          <p style={{ fontFamily: "'IBM Plex Sans', sans-serif", fontSize: 14, color: "rgba(255,255,255,0.45)", lineHeight: 1.7, marginBottom: 20 }}>
            A live call was accepted{name ? `, ${name}` : ""}. This only happens in production after the owner turns live AI on.
          </p>
          <button onClick={() => setStatus("idle")} style={{
            padding: "10px 20px", borderRadius: 8, border: "1px solid rgba(255,255,255,0.1)",
            background: "transparent", color: "rgba(255,255,255,0.5)",
            fontFamily: "'IBM Plex Sans', sans-serif", fontSize: 13, cursor: "pointer",
          }}>
            Try again
          </button>
        </div>
      )}

      {status === "error" && (
        <div style={{ textAlign: "center", padding: "40px 0", flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center" }}>
          <div style={{
            width: 64, height: 64, borderRadius: "50%",
            background: "rgba(255,99,99,0.1)",
            border: "2px solid rgba(255,99,99,0.2)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 28, marginBottom: 20,
          }}>📱</div>
          <h4 style={{ fontFamily: "'Outfit', sans-serif", fontSize: 20, fontWeight: 700, color: "#fff", marginBottom: 8 }}>
            Couldn't connect right now
          </h4>
          <p style={{ fontFamily: "'IBM Plex Sans', sans-serif", fontSize: 14, color: "rgba(255,255,255,0.45)", lineHeight: 1.7, marginBottom: 8 }}>
            {errorText || "The call was not placed."} Email hello@aimissoula.com if you want a person to call you back.
          </p>
          <button onClick={() => setStatus("idle")} style={{
            padding: "10px 20px", borderRadius: 8, border: "1px solid rgba(255,255,255,0.1)",
            background: "transparent", color: "rgba(255,255,255,0.5)",
            fontFamily: "'IBM Plex Sans', sans-serif", fontSize: 13, cursor: "pointer",
            marginTop: 8,
          }}>
            Try again
          </button>
        </div>
      )}
    </div>
  );
}

/* ─── ROI Calculator ─── */
function ROICalculator() {
  const [step, setStep] = useState(0);
  const [data, setData] = useState({ industry: "", employees: "", hours: "", email: "", name: "", phone: "" });
  const [result, setResult] = useState(null);
  const [note, setNote] = useState("");
  const guard = useFormGuard();

  const industries = ["Trades & Construction", "Restaurant & Hospitality", "Retail", "Real Estate", "Professional Services", "Healthcare", "Other"];

  async function calculate() {
    const hrs = Math.min(80, Math.max(0, parseInt(data.hours, 10) || 0));
    if (!hrs) {
      setNote("Enter the hours per week first.");
      return;
    }
    if (!data.name || !data.email) {
      setNote("Name and email are required if you want this illustration saved.");
      return;
    }
    setNote("");
    const hourlyRate = 28;
    const weeklySaved = Math.round(hrs * 0.7);
    const monthlySaved = Math.round(weeklySaved * 4.3 * hourlyRate);
    const yearlySaved = monthlySaved * 12;
    const { ok, data: leadResult } = await postJson("/api/lead", {
      name: data.name,
      email: data.email,
      phone: data.phone,
      business: data.industry,
      source: "roi",
      message: `Illustration only. Industry: ${data.industry}. Employees: ${data.employees || "not given"}. Hours/week: ${hrs}. Assumed 70% of those hours at $28/hour.`,
      ...guard.payload(),
    });
    if (!ok) {
      setNote(guardError(leadResult));
      return;
    }
    setResult({ weeklySaved, monthlySaved, yearlySaved, preview: Boolean(leadResult.preview) });
    setStep(3);
  }

  return (
    <div style={cardStyle}>
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
        <div style={{
          width: 44, height: 44, borderRadius: 12,
          background: "linear-gradient(135deg, #00d2ff, #0090b8)",
          display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22,
        }}>⚡</div>
        <div>
          <h3 style={{ fontFamily: "'Outfit', sans-serif", fontSize: 18, fontWeight: 700, color: "#fff", margin: 0 }}>
            ROI Calculator
          </h3>
          <p style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 10, color: "rgba(0,210,255,0.5)", margin: 0, letterSpacing: "1px", textTransform: "uppercase" }}>
            Illustration only
          </p>
        </div>
      </div>

      {step === 0 && (
        <>
          <p style={{ fontFamily: "'IBM Plex Sans', sans-serif", fontSize: 14, color: "rgba(255,255,255,0.42)", lineHeight: 1.7, marginBottom: 16 }}>
            A rough illustration, not a measured result. It assumes 70% of the hours you type, at $28 an hour. It does not promise savings.
          </p>
          <p style={{ fontFamily: "'Outfit', sans-serif", fontSize: 14, fontWeight: 600, color: "rgba(255,255,255,0.6)", marginBottom: 10 }}>
            What industry are you in?
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: "auto" }}>
            {industries.map((ind) => (
              <button key={ind} onClick={() => { setData({ ...data, industry: ind }); setStep(1); }}
                style={{
                  padding: "9px 16px", borderRadius: 8, border: "1px solid rgba(255,255,255,0.08)",
                  background: "rgba(255,255,255,0.03)", color: "rgba(255,255,255,0.6)",
                  fontFamily: "'IBM Plex Sans', sans-serif", fontSize: 13, cursor: "pointer",
                  transition: "all 0.2s",
                }}
                onMouseEnter={(e) => { e.target.style.borderColor = "rgba(0,210,255,0.3)"; e.target.style.color = "#00d2ff"; }}
                onMouseLeave={(e) => { e.target.style.borderColor = "rgba(255,255,255,0.08)"; e.target.style.color = "rgba(255,255,255,0.6)"; }}
              >{ind}</button>
            ))}
          </div>
        </>
      )}

      {step === 1 && (
        <div style={{ display: "flex", flexDirection: "column", gap: 14, flex: 1 }}>
          <div style={{
            padding: "8px 14px", borderRadius: 8, background: "rgba(0,210,255,0.05)",
            border: "1px solid rgba(0,210,255,0.1)", display: "inline-block", alignSelf: "flex-start",
            fontFamily: "'JetBrains Mono', monospace", fontSize: 11, color: "rgba(0,210,255,0.6)",
          }}>
            {data.industry}
          </div>
          <p style={{ fontFamily: "'Outfit', sans-serif", fontSize: 14, fontWeight: 600, color: "rgba(255,255,255,0.6)" }}>
            How many employees do you have?
          </p>
          <input placeholder="e.g., 5" value={data.employees} onChange={(e) => setData({ ...data, employees: e.target.value })}
            style={inputStyle} onFocus={(e) => e.target.style.borderColor = "rgba(0,210,255,0.3)"} onBlur={(e) => e.target.style.borderColor = "rgba(255,255,255,0.08)"} />
          <p style={{ fontFamily: "'Outfit', sans-serif", fontSize: 14, fontWeight: 600, color: "rgba(255,255,255,0.6)" }}>
            Hours per week on repetitive tasks?
          </p>
          <input placeholder="e.g., 15" value={data.hours} onChange={(e) => setData({ ...data, hours: e.target.value })}
            style={inputStyle} onFocus={(e) => e.target.style.borderColor = "rgba(0,210,255,0.3)"} onBlur={(e) => e.target.style.borderColor = "rgba(255,255,255,0.08)"} />
          <button onClick={() => setStep(2)} style={{ ...btnStyle, marginTop: "auto" }}
            onMouseEnter={(e) => { e.target.style.transform = "translateY(-2px)"; }}
            onMouseLeave={(e) => { e.target.style.transform = "translateY(0)"; }}
          >Calculate My ROI →</button>
        </div>
      )}

      {step === 2 && (
        <div style={{ display: "flex", flexDirection: "column", gap: 10, flex: 1 }}>
          <p style={{ fontFamily: "'IBM Plex Sans', sans-serif", fontSize: 14, color: "rgba(255,255,255,0.42)", lineHeight: 1.7 }}>
            Add your name and email if you want this illustration saved as a lead. Nothing here is a promise of savings.
          </p>
          <input placeholder="Your name *" value={data.name} onChange={(e) => setData({ ...data, name: e.target.value })}
            style={inputStyle} onFocus={(e) => e.target.style.borderColor = "rgba(0,210,255,0.3)"} onBlur={(e) => e.target.style.borderColor = "rgba(255,255,255,0.08)"} />
          <input placeholder="Email *" type="email" value={data.email} onChange={(e) => setData({ ...data, email: e.target.value })}
            style={inputStyle} onFocus={(e) => e.target.style.borderColor = "rgba(0,210,255,0.3)"} onBlur={(e) => e.target.style.borderColor = "rgba(255,255,255,0.08)"} />
          <input placeholder="Phone (optional)" value={data.phone} onChange={(e) => setData({ ...data, phone: e.target.value })}
            style={inputStyle} onFocus={(e) => e.target.style.borderColor = "rgba(0,210,255,0.3)"} onBlur={(e) => e.target.style.borderColor = "rgba(255,255,255,0.08)"} />
          <div style={{ position: "relative" }}>
            <GuardFields
              {...guard}
              label="I agree to save this illustration as a lead. A preview logs it and does not email it."
            />
          </div>
          {note && <p role="alert" style={{ color: "#f5c16c", fontSize: 13, margin: 0 }}>{note}</p>}
          <button onClick={calculate} style={{ ...btnStyle, marginTop: "auto" }}
            onMouseEnter={(e) => { e.target.style.transform = "translateY(-2px)"; }}
            onMouseLeave={(e) => { e.target.style.transform = "translateY(0)"; }}
          >Show the illustration</button>
        </div>
      )}

      {step === 3 && result && (
        <div style={{ textAlign: "center", flex: 1, display: "flex", flexDirection: "column", justifyContent: "center" }}>
          <div style={{
            fontFamily: "'Outfit', sans-serif", fontSize: 48, fontWeight: 900,
            background: "linear-gradient(135deg, #00d2ff, #7b2ff7)",
            WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
            lineHeight: 1, marginBottom: 6,
          }}>
            ${result.yearlySaved.toLocaleString()}
          </div>
          <p style={{ fontFamily: "'Outfit', sans-serif", fontSize: 16, fontWeight: 600, color: "rgba(255,255,255,0.5)", marginBottom: 20 }}>
            illustration, not a measured result
          </p>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 20 }}>
            <div style={{ padding: 16, borderRadius: 12, background: "rgba(0,210,255,0.04)", border: "1px solid rgba(0,210,255,0.08)" }}>
              <div style={{ fontFamily: "'Outfit', sans-serif", fontSize: 24, fontWeight: 800, color: "#00d2ff" }}>
                {result.weeklySaved}hrs
              </div>
              <div style={{ fontFamily: "'IBM Plex Sans', sans-serif", fontSize: 12, color: "rgba(255,255,255,0.35)" }}>
                saved per week
              </div>
            </div>
            <div style={{ padding: 16, borderRadius: 12, background: "rgba(123,47,247,0.04)", border: "1px solid rgba(123,47,247,0.08)" }}>
              <div style={{ fontFamily: "'Outfit', sans-serif", fontSize: 24, fontWeight: 800, color: "#7b2ff7" }}>
                ${result.monthlySaved.toLocaleString()}
              </div>
              <div style={{ fontFamily: "'IBM Plex Sans', sans-serif", fontSize: 12, color: "rgba(255,255,255,0.35)" }}>
                saved per month
              </div>
            </div>
          </div>
          <p style={{ fontFamily: "'IBM Plex Sans', sans-serif", fontSize: 13, color: "rgba(255,255,255,0.35)", lineHeight: 1.6 }}>
            {result.preview
              ? "Preview only. This was logged and not emailed."
              : `Saved as a lead for ${data.industry.toLowerCase()}. The dollars above are an illustration.`}
          </p>
        </div>
      )}
    </div>
  );
}

/* ─── AI Ad Copy Generator ─── */
function AdCopyDemo() {
  const [step, setStep] = useState(0);
  const [data, setData] = useState({ businessName: "", businessType: "", name: "", email: "", phone: "" });
  const [adCopy, setAdCopy] = useState("");
  const [loading, setLoading] = useState(false);
  const [note, setNote] = useState("");
  const [mock, setMock] = useState(false);
  const guard = useFormGuard();

  async function generateCopy() {
    if (!data.name || !data.email) return;
    setNote("");
    setLoading(true);
    setStep(2);

    try {
      const leadPromise = postJson("/api/lead", {
        name: data.name,
        email: data.email,
        phone: data.phone,
        business: data.businessName,
        source: "adcopy",
        message: `Sample ad request for ${data.businessType || "a local business"}.`,
        ...guard.payload(),
      });
      const adPromise = postJson("/api/adcopy", {
        businessName: data.businessName,
        businessType: data.businessType,
        ...guard.payload(),
      });
      const [leadResult, adResult] = await Promise.all([leadPromise, adPromise]);
      if (!adResult.ok || !adResult.data.copy) {
        setAdCopy(guardError(adResult.data));
        setMock(false);
      } else {
        setAdCopy(adResult.data.copy);
        setMock(Boolean(adResult.data.mock));
      }
      if (!leadResult.ok) setNote(guardError(leadResult.data));
      else if (leadResult.data.preview) setNote("Preview only. The lead was logged and not emailed.");
      else setNote("Your note was emailed.");
    } catch {
      setAdCopy("The sample didn't load. Try again in a moment.");
    }
    setLoading(false);
  }

  return (
    <div style={cardStyle}>
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
        <div style={{
          width: 44, height: 44, borderRadius: 12,
          background: "linear-gradient(135deg, #ff6b6b, #ff8e53)",
          display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22,
        }}>✍️</div>
        <div>
          <h3 style={{ fontFamily: "'Outfit', sans-serif", fontSize: 18, fontWeight: 700, color: "#fff", margin: 0 }}>
            AI Ad Copy Generator
          </h3>
          <p style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 10, color: "rgba(255,107,107,0.6)", margin: 0, letterSpacing: "1px", textTransform: "uppercase" }}>
            Sample, not a live model on preview
          </p>
        </div>
      </div>

      {step === 0 && (
        <>
          <p style={{ fontFamily: "'IBM Plex Sans', sans-serif", fontSize: 14, color: "rgba(255,255,255,0.42)", lineHeight: 1.7, marginBottom: 16 }}>
            A short sample ad for your business. On this preview it is a fixed sample, not a paid model call.
          </p>
          <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: "auto" }}>
            <input placeholder="Business name" value={data.businessName} onChange={(e) => setData({ ...data, businessName: e.target.value })}
              style={inputStyle} onFocus={(e) => e.target.style.borderColor = "rgba(0,210,255,0.3)"} onBlur={(e) => e.target.style.borderColor = "rgba(255,255,255,0.08)"} />
            <input placeholder="What do you do? (e.g., plumbing, restaurant, real estate)" value={data.businessType} onChange={(e) => setData({ ...data, businessType: e.target.value })}
              style={inputStyle} onFocus={(e) => e.target.style.borderColor = "rgba(0,210,255,0.3)"} onBlur={(e) => e.target.style.borderColor = "rgba(255,255,255,0.08)"} />
            <button onClick={() => setStep(1)} style={{ ...btnStyle, background: "linear-gradient(135deg, #ff6b6b, #ff8e53)", boxShadow: "0 4px 20px rgba(255,107,107,0.2)" }}
              onMouseEnter={(e) => { e.target.style.transform = "translateY(-2px)"; }}
              onMouseLeave={(e) => { e.target.style.transform = "translateY(0)"; }}
            >Generate My Ad →</button>
          </div>
        </>
      )}

      {step === 1 && (
        <div style={{ display: "flex", flexDirection: "column", gap: 10, flex: 1 }}>
          <p style={{ fontFamily: "'IBM Plex Sans', sans-serif", fontSize: 14, color: "rgba(255,255,255,0.42)", lineHeight: 1.7 }}>
            Your name and email are saved with the sample. A preview logs the lead and does not email it.
          </p>
          <input placeholder="Your name *" value={data.name} onChange={(e) => setData({ ...data, name: e.target.value })}
            style={inputStyle} onFocus={(e) => e.target.style.borderColor = "rgba(0,210,255,0.3)"} onBlur={(e) => e.target.style.borderColor = "rgba(255,255,255,0.08)"} />
          <input placeholder="Email *" type="email" value={data.email} onChange={(e) => setData({ ...data, email: e.target.value })}
            style={inputStyle} onFocus={(e) => e.target.style.borderColor = "rgba(0,210,255,0.3)"} onBlur={(e) => e.target.style.borderColor = "rgba(255,255,255,0.08)"} />
          <input placeholder="Phone (optional)" value={data.phone} onChange={(e) => setData({ ...data, phone: e.target.value })}
            style={inputStyle} onFocus={(e) => e.target.style.borderColor = "rgba(0,210,255,0.3)"} onBlur={(e) => e.target.style.borderColor = "rgba(255,255,255,0.08)"} />
          <div style={{ position: "relative" }}>
            <GuardFields
              {...guard}
              label="I agree to generate a sample and to be contacted about it. A preview does not call a paid model."
            />
          </div>
          <button onClick={generateCopy} style={{ ...btnStyle, marginTop: "auto", background: "linear-gradient(135deg, #ff6b6b, #ff8e53)", boxShadow: "0 4px 20px rgba(255,107,107,0.2)" }}
            onMouseEnter={(e) => { e.target.style.transform = "translateY(-2px)"; }}
            onMouseLeave={(e) => { e.target.style.transform = "translateY(0)"; }}
          >Show a sample ad</button>
        </div>
      )}

      {step === 2 && (
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center" }}>
          {loading ? (
            <div style={{ textAlign: "center", padding: "40px 0" }}>
              <div style={{ fontSize: 36, marginBottom: 12, animation: "spin-slow 2s linear infinite", display: "inline-block" }}>✍️</div>
              <p style={{ fontFamily: "'IBM Plex Sans', sans-serif", fontSize: 14, color: "rgba(255,255,255,0.4)" }}>
                Writing your ad...
              </p>
            </div>
          ) : (
            <>
              <div style={{
                background: "rgba(255,107,107,0.04)",
                border: "1px solid rgba(255,107,107,0.12)",
                borderRadius: 14, padding: 20, marginBottom: 16,
              }}>
                <p style={{
                  fontFamily: "'IBM Plex Sans', sans-serif", fontSize: 14,
                  color: "rgba(255,255,255,0.7)", lineHeight: 1.75,
                  whiteSpace: "pre-wrap",
                }}>
                  {adCopy}
                </p>
              </div>
              <p style={{
                fontFamily: "'IBM Plex Sans', sans-serif", fontSize: 12,
                color: "rgba(255,255,255,0.3)", textAlign: "center", lineHeight: 1.6,
              }}>
                {mock ? "Preview sample. No live model was called. " : ""}{note}
              </p>
            </>
          )}
        </div>
      )}
    </div>
  );
}

/* ─── Live Voice Demo (Vapi Web SDK — browser mic) ─── */
function LiveVoiceDemo() {
  const vapiRef = useRef(null);
  const [status, setStatus] = useState("idle"); // idle | connecting | active | ended | mock
  const [volume, setVolume] = useState(0);
  const [transcript, setTranscript] = useState([]);
  const [duration, setDuration] = useState(0);
  const [voiceNote, setVoiceNote] = useState("");
  const timerRef = useRef(null);
  const transcriptRef = useRef(null);
  const guard = useFormGuard();

  useEffect(() => {
    return () => {
      if (vapiRef.current) vapiRef.current.stop();
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  useEffect(() => {
    if (transcriptRef.current) transcriptRef.current.scrollTop = transcriptRef.current.scrollHeight;
  }, [transcript]);

  function playMock() {
    setStatus("mock");
    setTranscript([
      { role: "assistant", text: "Preview only. No microphone session was opened and no paid voice minute was used." },
      { role: "assistant", text: "On a real line, this receptionist would ask what the job is, take a name and number, and text that to the owner." },
    ]);
  }

  async function startCall() {
    setVoiceNote("");
    if (!guard.consent) {
      setVoiceNote("Check the consent box before starting.");
      return;
    }
    if (String(guard.payload().hp_field || "").trim()) {
      playMock();
      return;
    }
    if (Date.now() - guard.payload().formStartedAt < 3000) {
      setVoiceNote("Wait a couple of seconds, then try again.");
      return;
    }

    setStatus("connecting");
    setTranscript([]);
    setDuration(0);

    let live = false;
    let publicKey = null;
    try {
      const res = await fetch("/api/ai-status");
      const data = await res.json();
      live = Boolean(data.live && data.publicKey);
      publicKey = data.publicKey || null;
    } catch {
      live = false;
    }

    if (!live || !publicKey) {
      playMock();
      return;
    }

    try {
      const { default: Vapi } = await import("@vapi-ai/web");
      const vapi = new Vapi(publicKey);
      vapiRef.current = vapi;
      vapi.on("call-start", () => {
        setStatus("active");
        timerRef.current = setInterval(() => setDuration((d) => d + 1), 1000);
      });
      vapi.on("call-end", () => {
        setStatus("ended");
        setVolume(0);
        if (timerRef.current) clearInterval(timerRef.current);
      });
      vapi.on("volume-level", (level) => setVolume(level));
      vapi.on("message", (msg) => {
        if (msg.type === "transcript" && msg.transcriptType === "final") {
          setTranscript((prev) => [...prev, { role: msg.role, text: msg.transcript }]);
        }
      });
      vapi.on("error", () => {
        setStatus("idle");
        setVoiceNote("The live voice demo didn't start.");
        if (timerRef.current) clearInterval(timerRef.current);
      });
      await vapi.start({
        model: {
          provider: "openai",
          model: "gpt-4o-mini",
          temperature: 0.7,
          messages: [{
            role: "system",
            content: "You are the AI Missoula receptionist demo in Missoula, Montana. Keep replies to 2 short sentences. Ask what trade they run and what happens when they miss a call. If asked about price, say it is $149 per month per location after a 14-day free trial, billed by Alvis Wave Services. Do not invent reviews or statistics.",
          }],
        },
        voice: {
          provider: "11labs",
          voiceId: "burt",
        },
        firstMessage: "Hey, this is the AI Missoula receptionist demo. What kind of work do you do?",
        maxDurationSeconds: 180,
        endCallPhrases: ["goodbye", "bye", "that's all", "end call", "hang up"],
      });
    } catch {
      setStatus("idle");
      setVoiceNote("The live voice demo didn't start. No call was left running.");
    }
  }

  function endCall() {
    if (vapiRef.current) vapiRef.current.stop();
  }

  function formatTime(s) {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m}:${sec.toString().padStart(2, "0")}`;
  }

  const rings = [1, 2, 3, 4, 5];

  return (
    <div style={{
      padding: 32, borderRadius: 24,
      background: "rgba(255,255,255,0.02)",
      border: "1px solid rgba(255,255,255,0.05)",
      display: "flex", flexDirection: "column", alignItems: "center",
      minHeight: 380,
    }}>
      {/* Mic button with audio rings */}
      <div style={{ position: "relative", width: 140, height: 140, marginBottom: 24 }}>
        {status === "active" && rings.map((r) => (
          <div key={r} style={{
            position: "absolute",
            inset: -r * 12,
            borderRadius: "50%",
            border: `1.5px solid rgba(0,210,255,${Math.max(0, volume * 0.6 - r * 0.08)})`,
            transition: "all 0.15s ease-out",
          }} />
        ))}

        <button
          onClick={status === "idle" || status === "ended" ? startCall : status === "active" ? endCall : undefined}
          disabled={status === "connecting"}
          style={{
            width: 140, height: 140, borderRadius: "50%",
            border: status === "active"
              ? "2px solid rgba(255,99,99,0.4)"
              : "2px solid rgba(0,210,255,0.2)",
            background: status === "active"
              ? `radial-gradient(circle, rgba(255,99,99,${0.1 + volume * 0.15}) 0%, rgba(255,99,99,0.05) 70%)`
              : status === "connecting"
                ? "radial-gradient(circle, rgba(0,210,255,0.08) 0%, rgba(123,47,247,0.04) 70%)"
                : "radial-gradient(circle, rgba(0,210,255,0.06) 0%, rgba(123,47,247,0.03) 70%)",
            cursor: status === "connecting" ? "default" : "pointer",
            display: "flex", flexDirection: "column",
            alignItems: "center", justifyContent: "center",
            transition: "all 0.3s",
            position: "relative", zIndex: 2,
            animation: status === "connecting" ? "pulse-glow 1.5s ease-in-out infinite" : "none",
          }}
          onMouseEnter={(e) => {
            if (status !== "connecting") {
              e.currentTarget.style.transform = "scale(1.05)";
              e.currentTarget.style.boxShadow = status === "active"
                ? "0 0 40px rgba(255,99,99,0.2)" : "0 0 40px rgba(0,210,255,0.2)";
            }
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = "scale(1)";
            e.currentTarget.style.boxShadow = "none";
          }}
        >
          <span style={{ fontSize: 40, marginBottom: 4 }}>
            {status === "active" ? "⏹" : status === "connecting" ? "⏳" : "🎙️"}
          </span>
          <span style={{
            fontFamily: "'Outfit', sans-serif", fontSize: 11, fontWeight: 600,
            color: status === "active" ? "rgba(255,99,99,0.8)" : "rgba(0,210,255,0.7)",
            letterSpacing: "0.5px",
          }}>
            {status === "active" ? "End Call" : status === "connecting" ? "Connecting..." : "Start Talking"}
          </span>
        </button>
      </div>

      {status === "idle" && (
        <p style={{
          fontFamily: "'IBM Plex Sans', sans-serif", fontSize: 14,
          color: "rgba(255,255,255,0.4)", textAlign: "center", lineHeight: 1.7,
          maxWidth: 300, marginBottom: 8,
        }}>
          This preview plays a script instead of opening a live voice session. A real browser call runs only after the owner turns live AI on.
        </p>
      )}

      {status === "active" && (
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
          <div style={{
            width: 8, height: 8, borderRadius: "50%",
            background: "#ff4444",
            boxShadow: "0 0 8px rgba(255,68,68,0.6)",
            animation: "pulse-glow 1s ease-in-out infinite",
          }} />
          <span style={{
            fontFamily: "'JetBrains Mono', monospace", fontSize: 13,
            color: "rgba(255,255,255,0.5)",
          }}>
            LIVE · {formatTime(duration)}
          </span>
        </div>
      )}

      {(status === "active" || status === "ended" || status === "mock") && transcript.length > 0 && (
        <div
          ref={transcriptRef}
          style={{
            width: "100%", maxHeight: 160, overflowY: "auto",
            padding: "16px 16px", borderRadius: 12,
            background: "rgba(0,0,0,0.2)",
            border: "1px solid rgba(255,255,255,0.04)",
            marginTop: 8,
          }}
        >
          {transcript.map((t, i) => (
            <div key={i} style={{ marginBottom: 8 }}>
              <span style={{
                fontFamily: "'JetBrains Mono', monospace", fontSize: 10,
                color: t.role === "assistant" ? "rgba(0,210,255,0.5)" : "rgba(123,47,247,0.5)",
                textTransform: "uppercase", letterSpacing: "1px",
              }}>
                {t.role === "assistant" ? "AI" : "You"}
              </span>
              <p style={{
                fontFamily: "'IBM Plex Sans', sans-serif", fontSize: 13,
                color: "rgba(255,255,255,0.55)", margin: "3px 0 0 0", lineHeight: 1.5,
              }}>{t.text}</p>
            </div>
          ))}
        </div>
      )}

      {voiceNote && (
        <p role="alert" style={{ color: "#f5c16c", fontFamily: "'IBM Plex Sans', sans-serif", fontSize: 13, textAlign: "center" }}>{voiceNote}</p>
      )}
      {status === "idle" && (
        <div style={{ position: "relative", width: "100%", maxWidth: 360, marginTop: 8 }}>
          <GuardFields
            {...guard}
            label="I agree to a voice demo. On this preview it stays a script and does not open a paid call."
          />
        </div>
      )}

      {(status === "ended" || status === "mock") && (
        <button
          onClick={() => { setStatus("idle"); setTranscript([]); setDuration(0); }}
          style={{
            marginTop: 16, padding: "10px 24px", borderRadius: 8,
            border: "1px solid rgba(255,255,255,0.1)", background: "transparent",
            color: "rgba(255,255,255,0.5)", fontFamily: "'IBM Plex Sans', sans-serif",
            fontSize: 13, cursor: "pointer",
          }}
        >
          Start new conversation
        </button>
      )}
    </div>
  );
}


/* ─── Free Trial Section ─── */
function FreeTrialSection() {
  return (
    <section
      id="free-trial"
      style={{
        padding: "120px 32px",
        borderTop: "1px solid rgba(255,255,255,0.03)",
        position: "relative",
        overflow: "hidden",
      }}
    >
      <div style={{
        position: "absolute", inset: 0,
        background: "radial-gradient(ellipse at 50% 0%, rgba(0,210,255,0.06) 0%, transparent 50%), radial-gradient(ellipse at 50% 100%, rgba(123,47,247,0.05) 0%, transparent 50%)",
      }} />

      <div style={{ maxWidth: 1200, margin: "0 auto", position: "relative" }}>
        <AnimatedSection>
          <div style={{ textAlign: "center", marginBottom: 64 }}>
            <SectionLabel color="#00d2ff">14-day trial</SectionLabel>
            <SectionTitle>
              Try it free for <GradientText>14 days</GradientText>
            </SectionTitle>
            <p style={{
              fontFamily: "'IBM Plex Sans', sans-serif", fontSize: 17,
              color: "rgba(255,255,255,0.4)", marginTop: 20,
              maxWidth: 620, margin: "20px auto 0", lineHeight: 1.7,
            }}>
              The receptionist is free for 14 days, then $149 a month for each location.
              Alvis Wave Services bills it. Founding customers are welcome. We don't have published reviews yet.
            </p>
          </div>
        </AnimatedSection>

        <div style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: 40,
          alignItems: "start",
        }}>
          {/* LEFT — Voice Demo */}
          <AnimatedSection delay={0}>
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20 }}>
                <div style={{
                  width: 44, height: 44, borderRadius: 12,
                  background: "linear-gradient(135deg, #00d2ff, #7b2ff7)",
                  display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22,
                }}>🎙️</div>
                <div>
                  <h3 style={{
                    fontFamily: "'Outfit', sans-serif", fontSize: 20, fontWeight: 700,
                    color: "#fff", margin: 0,
                  }}>Voice sample</h3>
                  <p style={{
                    fontFamily: "'JetBrains Mono', monospace", fontSize: 10,
                    color: "rgba(0,210,255,0.5)", margin: 0, letterSpacing: "1px",
                    textTransform: "uppercase",
                  }}>Script on this preview · live voice is off</p>
                </div>
              </div>
              <LiveVoiceDemo />
            </div>
          </AnimatedSection>

          {/* RIGHT — Trial offer details */}
          <AnimatedSection delay={150}>
            <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
              <div style={{
                padding: "32px 28px", borderRadius: 20,
                background: "rgba(255,255,255,0.02)",
                border: "1px solid rgba(255,255,255,0.05)",
              }}>
                <h3 style={{
                  fontFamily: "'Outfit', sans-serif", fontSize: 22, fontWeight: 700,
                  color: "#fff", marginBottom: 6,
                }}>14-day free trial</h3>
                <p style={{
                  fontFamily: "'IBM Plex Sans', sans-serif", fontSize: 14,
                  color: "rgba(255,255,255,0.4)", lineHeight: 1.7, marginBottom: 24,
                }}>
                  Use the receptionist for 14 days. After that it is $149 per month per location,
                  billed by Alvis Wave Services. Cancel during the trial by email and the monthly price does not start.
                </p>

                {[
                  { icon: "💬", title: "AI Chatbot on Your Website", desc: "Answers customer questions, captures leads, and books appointments 24/7." },
                  { icon: "📞", title: "AI Phone Receptionist", desc: "Never miss a call again. Your AI picks up, qualifies leads, and routes the good ones." },
                  { icon: "⚡", title: "Automated Follow-Up", desc: "Leads get instant text/email follow-up so they don't go cold while you're on a job." },
                ].map((item, i) => (
                  <div key={i} style={{
                    display: "flex", gap: 16, alignItems: "flex-start",
                    marginBottom: i < 2 ? 20 : 0,
                  }}>
                    <div style={{
                      width: 42, height: 42, borderRadius: 11, flexShrink: 0,
                      background: `linear-gradient(135deg, rgba(0,210,255,${0.06 + i * 0.03}), rgba(123,47,247,${0.06 + i * 0.03}))`,
                      border: "1px solid rgba(0,210,255,0.1)",
                      display: "flex", alignItems: "center", justifyContent: "center",
                      fontSize: 20,
                    }}>{item.icon}</div>
                    <div>
                      <h4 style={{
                        fontFamily: "'Outfit', sans-serif", fontSize: 15, fontWeight: 700,
                        color: "#fff", margin: "0 0 3px 0",
                      }}>{item.title}</h4>
                      <p style={{
                        fontFamily: "'IBM Plex Sans', sans-serif", fontSize: 13,
                        color: "rgba(255,255,255,0.35)", margin: 0, lineHeight: 1.6,
                      }}>{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div style={{
                padding: "24px 28px", borderRadius: 16,
                background: "linear-gradient(135deg, rgba(0,210,255,0.04), rgba(123,47,247,0.04))",
                border: "1px solid rgba(0,210,255,0.08)",
              }}>
                <p style={{
                  fontFamily: "'JetBrains Mono', monospace", fontSize: 10,
                  color: "rgba(0,210,255,0.5)", letterSpacing: "1.5px",
                  textTransform: "uppercase", margin: "0 0 16px 0",
                }}>How The Trial Works</p>
                {[
                  "Tell us the locations and how calls come in",
                  "Start the 14-day free trial",
                  "After 14 days it is $149 per month per location",
                  "Alvis Wave Services sends the bill",
                ].map((step, i) => (
                  <div key={i} style={{
                    display: "flex", gap: 12, alignItems: "center",
                    marginBottom: i < 3 ? 12 : 0,
                  }}>
                    <div style={{
                      width: 24, height: 24, borderRadius: 7, flexShrink: 0,
                      background: "rgba(0,210,255,0.1)",
                      border: "1px solid rgba(0,210,255,0.15)",
                      display: "flex", alignItems: "center", justifyContent: "center",
                      fontFamily: "'JetBrains Mono', monospace", fontSize: 11,
                      fontWeight: 700, color: "#00d2ff",
                    }}>{i + 1}</div>
                    <p style={{
                      fontFamily: "'IBM Plex Sans', sans-serif", fontSize: 14,
                      color: "rgba(255,255,255,0.5)", margin: 0,
                    }}>{step}</p>
                  </div>
                ))}
              </div>

              <a
                href="#pricing"
                onClick={(e) => { e.preventDefault(); scrollTo("pricing"); }}
                style={{
                  display: "block", textAlign: "center",
                  padding: "18px 32px", borderRadius: 12,
                  background: "linear-gradient(135deg, #00d2ff, #7b2ff7)",
                  color: "#fff", textDecoration: "none",
                  fontFamily: "'Outfit', sans-serif", fontSize: 16, fontWeight: 700,
                  boxShadow: "0 4px 20px rgba(0,210,255,0.25)",
                  transition: "all 0.3s", cursor: "pointer",
                }}
                onMouseEnter={(e) => { e.target.style.transform = "translateY(-2px)"; e.target.style.boxShadow = "0 8px 30px rgba(0,210,255,0.4)"; }}
                onMouseLeave={(e) => { e.target.style.transform = "translateY(0)"; e.target.style.boxShadow = "0 4px 20px rgba(0,210,255,0.25)"; }}
              >
                Start the 14-day trial
              </a>
            </div>
          </AnimatedSection>
        </div>
      </div>

      <style>{`
        @media (max-width: 768px) {
          #free-trial > div > div:last-child {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </section>
  );
}


/* ─── Get Started / Try It Section ─── */
function GetStarted() {
  return (
    <section
      id="contact"
      style={{
        padding: "120px 32px",
        borderTop: "1px solid rgba(255,255,255,0.03)",
        position: "relative",
      }}
    >
      <div style={{
        position: "absolute", inset: 0,
        background: "radial-gradient(ellipse at 60% 30%, rgba(0,210,255,0.04) 0%, transparent 50%), radial-gradient(ellipse at 30% 80%, rgba(123,47,247,0.03) 0%, transparent 50%)",
      }} />
      <div style={{ maxWidth: 1200, margin: "0 auto", position: "relative" }}>
        <AnimatedSection>
          <div style={{ textAlign: "center", marginBottom: 64 }}>
            <SectionLabel color="#00d2ff">Get Started</SectionLabel>
            <SectionTitle>
              Try the demos <GradientText gradient="linear-gradient(135deg, #00d2ff, #7b2ff7, #ff6b6b)">without a paid call</GradientText>
            </SectionTitle>
            <p style={{
              fontFamily: "'IBM Plex Sans', sans-serif", fontSize: 17,
              color: "rgba(255,255,255,0.4)", marginTop: 20,
              maxWidth: 580, margin: "20px auto 0", lineHeight: 1.7,
            }}>
              Chat, the phone request, the sample ad, and the savings illustration stay on this page.
              A preview deployment answers locally and does not call Vapi, OpenAI, or Resend.
            </p>
          </div>
        </AnimatedSection>

        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
          gap: 24,
          alignItems: "stretch",
        }}>
          <AnimatedSection delay={0} style={{ display: "flex" }}>
            <ChatDemo />
          </AnimatedSection>
          <AnimatedSection delay={100} style={{ display: "flex" }}>
            <div style={{ display: "flex", flexDirection: "column", gap: 24, flex: 1 }}>
              <PhoneDemo />
              <AdCopyDemo />
            </div>
          </AnimatedSection>
          <AnimatedSection delay={200} style={{ display: "flex" }}>
            <ROICalculator />
          </AnimatedSection>
        </div>

        {/* Bottom CTA */}
        <AnimatedSection delay={300}>
          <div style={{
            textAlign: "center", marginTop: 72,
            padding: "48px 32px", borderRadius: 20,
            background: "rgba(255,255,255,0.015)",
            border: "1px solid rgba(255,255,255,0.04)",
          }}>
            <p style={{
              fontFamily: "'IBM Plex Sans', sans-serif", fontSize: 16,
              color: "rgba(255,255,255,0.4)", marginBottom: 16, lineHeight: 1.7,
            }}>
              Prefer to talk to a human? We get it.
            </p>
            <a href="mailto:hello@aimissoula.com" style={{
              fontFamily: "'Outfit', sans-serif", fontSize: 22, fontWeight: 700,
              background: "linear-gradient(135deg, #00d2ff, #7b2ff7)",
              WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
              textDecoration: "none",
            }}>
              hello@aimissoula.com
            </a>
            <p style={{
              fontFamily: "'JetBrains Mono', monospace", fontSize: 11,
              color: "rgba(255,255,255,0.15)", marginTop: 12, letterSpacing: "1.5px", textTransform: "uppercase",
            }}>
              Missoula, Montana
            </p>
          </div>
        </AnimatedSection>
      </div>
    </section>
  );
}


/* ─── Contact Section ─── */
function ContactSection() {
  const [form, setForm] = useState({ name: "", email: "", phone: "", business: "", message: "" });
  const [submitted, setSubmitted] = useState(false);
  const [previewOnly, setPreviewOnly] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const guard = useFormGuard();

  function handleChange(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  useEffect(() => {
    function onPrefill(event) {
      const message = event.detail?.message;
      if (!message) return;
      setForm((prev) => ({ ...prev, message: prev.message || message }));
      setSubmitted(false);
    }
    window.addEventListener("prefill-contact", onPrefill);
    return () => window.removeEventListener("prefill-contact", onPrefill);
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.name || !form.email || !form.message) return;
    setSending(true);
    setError("");

    try {
      const { ok, data } = await postJson("/api/lead", {
        ...form,
        source: "contact",
        ...guard.payload(),
      });
      if (!ok || data.ignored) {
        setError(guardError(data));
        return;
      }
      setPreviewOnly(Boolean(data.preview));
      setSubmitted(true);
    } catch {
      setError("The form could not be sent. Try again in a moment.");
    } finally {
      setSending(false);
    }
  }

  const contactInputStyle = {
    padding: "14px 16px",
    borderRadius: 10,
    border: "1px solid rgba(255,255,255,0.08)",
    background: "rgba(255,255,255,0.03)",
    color: "#fff",
    fontFamily: "'IBM Plex Sans', sans-serif",
    fontSize: 14,
    outline: "none",
    transition: "border-color 0.3s, background 0.3s",
    width: "100%",
    boxSizing: "border-box",
  };

  return (
    <section
      id="direct-contact"
      style={{
        padding: "120px 32px",
        borderTop: "1px solid rgba(255,255,255,0.03)",
        position: "relative",
      }}
    >
      {/* Background glow */}
      <div style={{
        position: "absolute", inset: 0,
        background: "radial-gradient(ellipse at 30% 50%, rgba(123,47,247,0.04) 0%, transparent 50%), radial-gradient(ellipse at 70% 30%, rgba(0,210,255,0.03) 0%, transparent 50%)",
      }} />

      <div style={{ maxWidth: 1200, margin: "0 auto", position: "relative" }}>
        <AnimatedSection>
          <div style={{ textAlign: "center", marginBottom: 72 }}>
            <SectionLabel color="#7b2ff7">Contact Us</SectionLabel>
            <SectionTitle>
              Let's <GradientText gradient="linear-gradient(135deg, #7b2ff7, #00d2ff)">Talk</GradientText>
            </SectionTitle>
            <p style={{
              fontFamily: "'IBM Plex Sans', sans-serif", fontSize: 17,
              color: "rgba(255,255,255,0.4)", marginTop: 20,
              maxWidth: 560, margin: "20px auto 0", lineHeight: 1.7,
            }}>
              Prefer a real conversation? Send a message and we will reply by email.
              This preview logs the form and does not send it.
            </p>
          </div>
        </AnimatedSection>

        <div style={{
          display: "grid",
          gridTemplateColumns: "1fr 1.3fr",
          gap: 40,
          alignItems: "start",
        }}>
          {/* LEFT — Contact info cards */}
          <AnimatedSection delay={0}>
            <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
              {/* Email card */}
              <a href="mailto:hello@aimissoula.com" style={{
                padding: "28px 28px", borderRadius: 16,
                background: "rgba(255,255,255,0.02)",
                border: "1px solid rgba(255,255,255,0.05)",
                display: "flex", alignItems: "center", gap: 20,
                textDecoration: "none", transition: "all 0.3s",
                cursor: "pointer",
              }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = "rgba(0,210,255,0.04)";
                  e.currentTarget.style.borderColor = "rgba(0,210,255,0.15)";
                  e.currentTarget.style.transform = "translateY(-2px)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = "rgba(255,255,255,0.02)";
                  e.currentTarget.style.borderColor = "rgba(255,255,255,0.05)";
                  e.currentTarget.style.transform = "translateY(0)";
                }}
              >
                <div style={{
                  width: 52, height: 52, borderRadius: 14,
                  background: "linear-gradient(135deg, rgba(0,210,255,0.12), rgba(123,47,247,0.12))",
                  border: "1px solid rgba(0,210,255,0.15)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: 24, flexShrink: 0,
                }}>✉️</div>
                <div>
                  <p style={{
                    fontFamily: "'JetBrains Mono', monospace", fontSize: 10,
                    color: "rgba(0,210,255,0.5)", letterSpacing: "1.5px",
                    textTransform: "uppercase", margin: "0 0 6px 0",
                  }}>Email</p>
                  <p style={{
                    fontFamily: "'Outfit', sans-serif", fontSize: 17, fontWeight: 600,
                    color: "#fff", margin: 0,
                  }}>hello@aimissoula.com</p>
                </div>
              </a>

              {/* Phone card */}
              <a href="tel:+14067037627" style={{
                padding: "28px 28px", borderRadius: 16,
                background: "rgba(255,255,255,0.02)",
                border: "1px solid rgba(255,255,255,0.05)",
                display: "flex", alignItems: "center", gap: 20,
                textDecoration: "none", transition: "all 0.3s",
                cursor: "pointer",
              }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = "rgba(123,47,247,0.04)";
                  e.currentTarget.style.borderColor = "rgba(123,47,247,0.15)";
                  e.currentTarget.style.transform = "translateY(-2px)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = "rgba(255,255,255,0.02)";
                  e.currentTarget.style.borderColor = "rgba(255,255,255,0.05)";
                  e.currentTarget.style.transform = "translateY(0)";
                }}
              >
                <div style={{
                  width: 52, height: 52, borderRadius: 14,
                  background: "linear-gradient(135deg, rgba(123,47,247,0.12), rgba(196,113,245,0.12))",
                  border: "1px solid rgba(123,47,247,0.15)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: 24, flexShrink: 0,
                }}>📞</div>
                <div>
                  <p style={{
                    fontFamily: "'JetBrains Mono', monospace", fontSize: 10,
                    color: "rgba(123,47,247,0.5)", letterSpacing: "1.5px",
                    textTransform: "uppercase", margin: "0 0 6px 0",
                  }}>Phone</p>
                  <p style={{
                    fontFamily: "'Outfit', sans-serif", fontSize: 17, fontWeight: 600,
                    color: "#fff", margin: 0,
                  }}>(406) 703-7627</p>
                  <p style={{
                    fontFamily: "'IBM Plex Sans', sans-serif", fontSize: 12,
                    color: "rgba(0,210,255,0.4)", margin: "4px 0 0 0",
                  }}>Office line. A preview does not place a call.</p>
                </div>
              </a>

              {/* Location card */}
              <div style={{
                padding: "28px 28px", borderRadius: 16,
                background: "rgba(255,255,255,0.02)",
                border: "1px solid rgba(255,255,255,0.05)",
                display: "flex", alignItems: "center", gap: 20,
              }}>
                <div style={{
                  width: 52, height: 52, borderRadius: 14,
                  background: "linear-gradient(135deg, rgba(0,200,117,0.12), rgba(0,210,255,0.12))",
                  border: "1px solid rgba(0,200,117,0.15)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: 24, flexShrink: 0,
                }}>📍</div>
                <div>
                  <p style={{
                    fontFamily: "'JetBrains Mono', monospace", fontSize: 10,
                    color: "rgba(0,200,117,0.5)", letterSpacing: "1.5px",
                    textTransform: "uppercase", margin: "0 0 6px 0",
                  }}>Based In</p>
                  <p style={{
                    fontFamily: "'Outfit', sans-serif", fontSize: 17, fontWeight: 600,
                    color: "#fff", margin: 0,
                  }}>Missoula, Montana</p>
                  <p style={{
                    fontFamily: "'IBM Plex Sans', sans-serif", fontSize: 13,
                    color: "rgba(255,255,255,0.3)", margin: "4px 0 0 0", lineHeight: 1.5,
                  }}>Serving all of Montana & beyond remotely</p>
                </div>
              </div>

              {/* Response time badge */}
              <div style={{
                padding: "20px 28px", borderRadius: 14,
                background: "linear-gradient(135deg, rgba(0,210,255,0.04), rgba(123,47,247,0.04))",
                border: "1px solid rgba(0,210,255,0.08)",
                display: "flex", alignItems: "center", gap: 14,
              }}>
                <div style={{
                  width: 10, height: 10, borderRadius: "50%",
                  background: "#00c875",
                  boxShadow: "0 0 12px rgba(0,200,117,0.5)",
                  flexShrink: 0,
                }} />
                <p style={{
                  fontFamily: "'IBM Plex Sans', sans-serif", fontSize: 14,
                  color: "rgba(255,255,255,0.5)", margin: 0, lineHeight: 1.6,
                }}>
                  We read every message. There is no promised reply window on this preview.
                </p>
              </div>
            </div>
          </AnimatedSection>

          {/* RIGHT — Contact form */}
          <AnimatedSection delay={150}>
            <div style={{
              padding: 36, borderRadius: 20,
              background: "rgba(255,255,255,0.02)",
              border: "1px solid rgba(255,255,255,0.05)",
            }}>
              {!submitted ? (
                <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                  <h3 style={{
                    fontFamily: "'Outfit', sans-serif", fontSize: 20, fontWeight: 700,
                    color: "#fff", margin: "0 0 4px 0",
                  }}>Send us a message</h3>
                  <p style={{
                    fontFamily: "'IBM Plex Sans', sans-serif", fontSize: 14,
                    color: "rgba(255,255,255,0.35)", margin: "0 0 8px 0", lineHeight: 1.6,
                  }}>
                    Tell us about your business and what you're looking to automate. We'll come back with ideas — no obligation.
                  </p>

                  {/* Name + Email row */}
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                    <input
                      placeholder="Your name *"
                      value={form.name}
                      onChange={(e) => handleChange("name", e.target.value)}
                      required
                      style={contactInputStyle}
                      onFocus={(e) => { e.target.style.borderColor = "rgba(0,210,255,0.3)"; e.target.style.background = "rgba(0,210,255,0.03)"; }}
                      onBlur={(e) => { e.target.style.borderColor = "rgba(255,255,255,0.08)"; e.target.style.background = "rgba(255,255,255,0.03)"; }}
                    />
                    <input
                      placeholder="Email address *"
                      type="email"
                      value={form.email}
                      onChange={(e) => handleChange("email", e.target.value)}
                      required
                      style={contactInputStyle}
                      onFocus={(e) => { e.target.style.borderColor = "rgba(0,210,255,0.3)"; e.target.style.background = "rgba(0,210,255,0.03)"; }}
                      onBlur={(e) => { e.target.style.borderColor = "rgba(255,255,255,0.08)"; e.target.style.background = "rgba(255,255,255,0.03)"; }}
                    />
                  </div>

                  {/* Phone + Business row */}
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                    <input
                      placeholder="Phone (optional)"
                      type="tel"
                      value={form.phone}
                      onChange={(e) => handleChange("phone", e.target.value)}
                      style={contactInputStyle}
                      onFocus={(e) => { e.target.style.borderColor = "rgba(0,210,255,0.3)"; e.target.style.background = "rgba(0,210,255,0.03)"; }}
                      onBlur={(e) => { e.target.style.borderColor = "rgba(255,255,255,0.08)"; e.target.style.background = "rgba(255,255,255,0.03)"; }}
                    />
                    <input
                      placeholder="Business name (optional)"
                      value={form.business}
                      onChange={(e) => handleChange("business", e.target.value)}
                      style={contactInputStyle}
                      onFocus={(e) => { e.target.style.borderColor = "rgba(0,210,255,0.3)"; e.target.style.background = "rgba(0,210,255,0.03)"; }}
                      onBlur={(e) => { e.target.style.borderColor = "rgba(255,255,255,0.08)"; e.target.style.background = "rgba(255,255,255,0.03)"; }}
                    />
                  </div>

                  {/* Message */}
                  <textarea
                    placeholder="What are you looking to automate or improve? *"
                    value={form.message}
                    onChange={(e) => handleChange("message", e.target.value)}
                    required
                    rows={5}
                    style={{
                      ...contactInputStyle,
                      resize: "vertical",
                      minHeight: 120,
                    }}
                    onFocus={(e) => { e.target.style.borderColor = "rgba(0,210,255,0.3)"; e.target.style.background = "rgba(0,210,255,0.03)"; }}
                    onBlur={(e) => { e.target.style.borderColor = "rgba(255,255,255,0.08)"; e.target.style.background = "rgba(255,255,255,0.03)"; }}
                  />

                  {/* Submit */}
                  <button
                    type="submit"
                    disabled={sending}
                    style={{
                      padding: "16px 32px",
                      borderRadius: 10,
                      border: "none",
                      background: sending
                        ? "rgba(255,255,255,0.1)"
                        : "linear-gradient(135deg, #00d2ff, #7b2ff7)",
                      color: "#fff",
                      fontFamily: "'Outfit', sans-serif",
                      fontSize: 15,
                      fontWeight: 700,
                      cursor: sending ? "default" : "pointer",
                      transition: "all 0.3s",
                      boxShadow: "0 4px 20px rgba(0,210,255,0.2)",
                      marginTop: 4,
                    }}
                    onMouseEnter={(e) => { if (!sending) { e.target.style.transform = "translateY(-2px)"; e.target.style.boxShadow = "0 8px 30px rgba(0,210,255,0.35)"; } }}
                    onMouseLeave={(e) => { e.target.style.transform = "translateY(0)"; e.target.style.boxShadow = "0 4px 20px rgba(0,210,255,0.2)"; }}
                  >
                    {sending ? "Sending..." : "Send Message →"}
                  </button>

                  <div style={{ position: "relative" }}>
                    <GuardFields
                      {...guard}
                      label="I agree that AI Missoula may contact me about this message. On a preview it is logged and not emailed."
                    />
                  </div>
                  {error && (
                    <p role="alert" style={{ color: "#f5c16c", fontFamily: "'IBM Plex Sans', sans-serif", fontSize: 14, margin: 0 }}>
                      {error}
                    </p>
                  )}
                  <p style={{
                    fontFamily: "'IBM Plex Sans', sans-serif", fontSize: 12,
                    color: "rgba(255,255,255,0.2)", textAlign: "center", margin: "4px 0 0 0",
                  }}>
                    No spam. A person reads this. The receptionist is $149 a month per location after 14 days.
                  </p>
                </form>
              ) : (
                /* Success state */
                <div style={{
                  textAlign: "center", padding: "48px 24px",
                  display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
                }}>
                  <div style={{
                    width: 72, height: 72, borderRadius: "50%",
                    background: "linear-gradient(135deg, rgba(0,200,117,0.15), rgba(0,210,255,0.15))",
                    border: "2px solid rgba(0,200,117,0.3)",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: 32, marginBottom: 24,
                  }}>✅</div>
                  <h3 style={{
                    fontFamily: "'Outfit', sans-serif", fontSize: 24, fontWeight: 700,
                    color: "#fff", marginBottom: 12,
                  }}>Message Received!</h3>
                  <p style={{
                    fontFamily: "'IBM Plex Sans', sans-serif", fontSize: 15,
                    color: "rgba(255,255,255,0.45)", lineHeight: 1.7, maxWidth: 380,
                  }}>
                    Thanks, {form.name}. {previewOnly
                      ? "This preview logged your message and did not send an email."
                      : "Your message was emailed. We'll reply to the address you gave."}
                  </p>
                  <button
                    onClick={() => { setSubmitted(false); setPreviewOnly(false); setForm({ name: "", email: "", phone: "", business: "", message: "" }); }}
                    style={{
                      marginTop: 24, padding: "10px 24px", borderRadius: 8,
                      border: "1px solid rgba(255,255,255,0.1)", background: "transparent",
                      color: "rgba(255,255,255,0.5)", fontFamily: "'IBM Plex Sans', sans-serif",
                      fontSize: 13, cursor: "pointer",
                    }}
                  >
                    Send another message
                  </button>
                </div>
              )}
            </div>
          </AnimatedSection>
        </div>
      </div>

      {/* Responsive: stack columns on mobile */}
      <style>{`
        @media (max-width: 768px) {
          #direct-contact > div > div:last-child {
            grid-template-columns: 1fr !important;
          }
          #direct-contact form > div {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </section>
  );
}


/* ─── Footer ─── */
function Footer() {
  return (
    <footer
      style={{
        padding: "40px 32px",
        borderTop: "1px solid rgba(255,255,255,0.03)",
      }}
    >
      <div
        style={{
          maxWidth: 1200,
          margin: "0 auto",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 16,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div
            style={{
              width: 28,
              height: 28,
              borderRadius: 7,
              background: "linear-gradient(135deg, #00d2ff, #7b2ff7)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontWeight: 800,
              fontSize: 11,
              color: "#fff",
              fontFamily: "'Outfit', sans-serif",
            }}
          >
            AI
          </div>
          <span
            style={{
              fontFamily: "'Outfit', sans-serif",
              fontWeight: 600,
              fontSize: 14,
              color: "rgba(255,255,255,0.35)",
            }}
          >
            AI Missoula
          </span>
        </div>
        <div style={{ display: "flex", gap: 24, alignItems: "center" }}>
          {NAV.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              onClick={(e) => { e.preventDefault(); scrollTo(item.id); }}
              style={{
                color: "rgba(255,255,255,0.2)",
                textDecoration: "none",
                fontFamily: "'IBM Plex Sans', sans-serif",
                fontSize: 13,
                transition: "color 0.3s",
              }}
              onMouseEnter={(e) => (e.target.style.color = "rgba(255,255,255,0.5)")}
              onMouseLeave={(e) => (e.target.style.color = "rgba(255,255,255,0.2)")}
            >
              {item.label}
            </a>
          ))}
        </div>
        <span
          style={{
            fontFamily: "'IBM Plex Sans', sans-serif",
            fontSize: 13,
            color: "rgba(255,255,255,0.15)",
          }}
        >
          © 2026 AI Missoula. Billed by Alvis Wave Services.
        </span>
      </div>
      <div style={{ maxWidth: 1200, margin: "18px auto 0", display: "flex", gap: 16, flexWrap: "wrap" }}>
        {[
          ["/services/ai-receptionist", "AI receptionist"],
          ["/services/website-seo", "Website and local SEO"],
          ["/services/google-business-profile", "Google Business Profile"],
          ["/services/custom-automation", "Custom automation"],
          ["/terms", "Billing terms"],
        ].map(([href, label]) => (
          <a key={href} href={href} style={{ color: "rgba(126,231,255,0.75)", fontFamily: "'IBM Plex Sans', sans-serif", fontSize: 13 }}>
            {label}
          </a>
        ))}
      </div>
    </footer>
  );
}

function PreviewBanner() {
  const [text, setText] = useState("This preview keeps paid AI calls, live email, and card checkout off until the status check returns.");
  const checkoutFlag = new URLSearchParams(window.location.search).get("checkout");
  const checkoutNote = checkoutFlag === "success"
    ? "Stripe test checkout sent you back. No live card was charged. The offer is a 14-day trial, then $149 per month per location, billed by Alvis Wave Services."
    : checkoutFlag === "cancel"
      ? "Test checkout was cancelled. Nothing was charged."
      : "";

  useEffect(() => {
    let cancelled = false;
    fetch("/api/ai-status")
      .then((res) => res.json())
      .then((data) => {
        if (cancelled) return;
        if (data.killed) setText("The kill switch is on. Paid calls, email, and checkout are stopped.");
        else if (data.live) setText("Live AI is on for this production deploy. The receptionist is $149 a month per location after a 14-day trial, billed by Alvis Wave Services.");
        else setText("Preview: paid Vapi, OpenAI, and Resend calls are off. Launch price is $149/month per location after a 14-day trial, billed by Alvis Wave Services. Card checkout here is Stripe test mode.");
      })
      .catch(() => {
        if (!cancelled) setText("Paid demos stay off unless /api/ai-status says live AI is enabled.");
      });
    return () => { cancelled = true; };
  }, []);

  return (
    <div style={{
      position: "relative",
      zIndex: 90,
      padding: "72px 20px 0",
      background: "#080a12",
    }}>
      <p style={{
        maxWidth: 900,
        margin: "0 auto",
        padding: "12px 14px",
        borderRadius: 10,
        border: "1px solid rgba(245,193,108,0.5)",
        color: "#f5c16c",
        fontFamily: "'IBM Plex Sans', sans-serif",
        fontSize: 14,
        lineHeight: 1.5,
      }}>
        {text}
      </p>
      {checkoutNote && (
        <p role="status" style={{
          maxWidth: 900,
          margin: "10px auto 0",
          color: "rgba(255,255,255,0.7)",
          fontFamily: "'IBM Plex Sans', sans-serif",
          fontSize: 14,
        }}>
          {checkoutNote}
        </p>
      )}
    </div>
  );
}

/* ─── App ─── */
export default function App() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div style={{ minHeight: "100vh", background: "#080a12", overflowX: "hidden" }}>
      <Navbar scrolled={scrolled} />
      <PreviewBanner />
      <Hero />
      <Services />
      <Pricing />
      <ProcessSection />
      <ResultsSection />
      <IndustriesSection />
      <About />
      <FAQSection />
      <FreeTrialSection />
      <GetStarted />
      <ContactSection />
      <Footer />
    </div>
  );
}
