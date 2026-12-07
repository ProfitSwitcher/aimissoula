import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { SERVICES, SITE, TRIAL_DAYS, LOCATION_PRICE, planPriceLabel } from "../lib/plans.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => (
    { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]
  ));
}

function offersJson() {
  const offers = [];
  for (const service of SERVICES) {
    for (const plan of service.plans) {
      const price = Number.isInteger(plan.monthly)
        ? plan.monthly
        : Number.isInteger(plan.setup)
          ? plan.setup
          : plan.monthlyMin || plan.setupMin;
      offers.push({
        "@type": "Offer",
        name: plan.checkout ? `${service.title} — $${LOCATION_PRICE}/month per location` : `${service.title} — quoted`,
        url: `${SITE.url}${service.path}`,
        priceCurrency: "USD",
        ...(plan.checkout ? { price: Number(price).toFixed(2) } : {}),
        description: plan.checkout
          ? `${TRIAL_DAYS}-day free trial, then $${LOCATION_PRICE} per month per location. Billed by ${SITE.biller}.`
          : plan.detail,
        availability: "https://schema.org/InStock",
      });
    }
  }
  return offers;
}

function businessJson(extra = {}) {
  return {
    "@context": "https://schema.org",
    "@type": ["LocalBusiness", "ProfessionalService"],
    name: SITE.name,
    url: SITE.url,
    email: SITE.email,
    telephone: SITE.phoneE164,
    image: `${SITE.url}/favicon.svg`,
    address: {
      "@type": "PostalAddress",
      addressLocality: SITE.city,
      addressRegion: SITE.region,
      addressCountry: SITE.country,
    },
    areaServed: SITE.area.map((name) => ({ "@type": "City", name })),
    founder: { "@type": "Person", name: SITE.owner },
    description:
      `AI Missoula answers missed calls for Montana trades and other local businesses. The receptionist is $${LOCATION_PRICE} per month per location after a ${TRIAL_DAYS}-day free trial, billed by ${SITE.biller}.`,
    ...extra,
  };
}

function pageShell({ title, description, path, body }) {
  const canonical = `${SITE.url}${path}`;
  const json = businessJson({
    "@id": canonical,
    makesOffer: offersJson().filter((offer) => offer.url === canonical),
  });
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escapeHtml(title)}</title>
  <meta name="description" content="${escapeHtml(description)}" />
  <link rel="canonical" href="${canonical}" />
  <meta property="og:title" content="${escapeHtml(title)}" />
  <meta property="og:description" content="${escapeHtml(description)}" />
  <meta property="og:type" content="website" />
  <meta property="og:url" content="${canonical}" />
  <meta property="og:locale" content="en_US" />
  <meta name="twitter:card" content="summary" />
  <link rel="icon" href="/favicon.svg" />
  <script type="application/ld+json">${JSON.stringify(json)}</script>
  <style>
    body { margin: 0; background: #080a12; color: #f4f7fb; font-family: Georgia, "Times New Roman", serif; line-height: 1.6; }
    main { max-width: 760px; margin: 0 auto; padding: 48px 20px 80px; }
    a { color: #8be9ff; }
    h1 { font-size: 2.2rem; line-height: 1.15; letter-spacing: -0.03em; }
    .banner { border: 1px solid #f5c16c; color: #f5c16c; padding: 12px 14px; border-radius: 10px; }
    .plan { border: 1px solid rgba(255,255,255,0.12); border-radius: 12px; padding: 16px; margin: 12px 0; }
    .price { font-size: 1.3rem; }
  </style>
</head>
<body>
  <main>
    <p><a href="/">AI Missoula</a> · Missoula, Montana</p>
    ${body}
    <p>Email <a href="mailto:${SITE.email}">${SITE.email}</a> · Phone <a href="tel:${SITE.phoneE164}">${SITE.phoneDisplay}</a></p>
    <p>Owner: ${escapeHtml(SITE.owner)}. Billed by ${escapeHtml(SITE.biller)}. Serving ${escapeHtml(SITE.area.join(", "))}.</p>
  </main>
</body>
</html>
`;
}

function servicePage(service) {
  const plans = service.plans
    .map(
      (plan) => `<article class="plan">
        <h2>${escapeHtml(plan.name)}</h2>
        <p class="price">${escapeHtml(planPriceLabel(plan))}</p>
        <p>${escapeHtml(plan.detail)}</p>
      </article>`,
    )
    .join("\n");
  const body = `
    <p class="banner">${TRIAL_DAYS}-day free trial, then $${LOCATION_PRICE}/month per location. Billed by ${escapeHtml(SITE.biller)}.</p>
    <h1>${escapeHtml(service.title)}</h1>
    <p>${escapeHtml(service.summary)}</p>
    ${plans}
    <p><a href="/#direct-contact">Contact AI Missoula</a> · <a href="/#pricing">Launch price</a> · <a href="/terms">Billing terms</a></p>
  `;
  return pageShell({
    title: `${service.title} | AI Missoula`,
    description: service.summary,
    path: service.path,
    body,
  });
}

function snapshot() {
  const blocks = SERVICES.map((service) => {
    const prices = service.plans
      .map((plan) => `<li>${escapeHtml(plan.name)}: ${escapeHtml(planPriceLabel(plan))}</li>`)
      .join("");
    return `<section>
      <h2><a href="${service.path}">${escapeHtml(service.title)}</a></h2>
      <p>${escapeHtml(service.summary)}</p>
      <ul>${prices}</ul>
    </section>`;
  }).join("\n");
  return `<div class="seo-snapshot">
    <p class="banner">${TRIAL_DAYS}-day free trial, then $${LOCATION_PRICE}/month per location. Billed by ${escapeHtml(SITE.biller)}. Founding customers are welcome. No published reviews yet.</p>
    <h1>AI receptionist for Montana trades and local businesses</h1>
    <p>AI Missoula in ${escapeHtml(SITE.city)}, ${escapeHtml(SITE.region)} answers missed calls for plumbers, electricians, HVAC, and other local businesses, then texts you who called and what they need.</p>
    ${blocks}
    <p>Email <a href="mailto:${SITE.email}">${SITE.email}</a>. Phone <a href="tel:${SITE.phoneE164}">${SITE.phoneDisplay}</a>. Owner: ${escapeHtml(SITE.owner)}.</p>
  </div>`;
}

function replaceMarked(file, marker, contents) {
  const full = join(root, file);
  const source = readFileSync(full, "utf8");
  const start = `<!-- SEO:${marker}:START -->`;
  const end = `<!-- SEO:${marker}:END -->`;
  const startAt = source.indexOf(start);
  const endAt = source.indexOf(end);
  if (startAt === -1 || endAt === -1 || endAt < startAt) {
    throw new Error(`Missing SEO markers for ${marker} in ${file}`);
  }
  const next = `${source.slice(0, startAt + start.length)}\n${contents}\n${source.slice(endAt)}`;
  writeFileSync(full, next);
}

mkdirSync(join(root, "public", "services"), { recursive: true });

writeFileSync(
  join(root, "public", "robots.txt"),
  `User-agent: *\nAllow: /\n\nSitemap: ${SITE.url}/sitemap.xml\n`,
);

const urls = ["/", "/terms", ...SERVICES.map((service) => service.path)];
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (path) => `  <url><loc>${SITE.url}${path === "/" ? "/" : path}</loc><lastmod>2026-12-07</lastmod></url>`,
  )
  .join("\n")}
</urlset>
`;
writeFileSync(join(root, "public", "sitemap.xml"), sitemap);

for (const service of SERVICES) {
  writeFileSync(join(root, "public", "services", `${service.slug}.html`), servicePage(service));
}

writeFileSync(join(root, "public", "terms.html"), pageShell({
  title: `Billing terms | ${SITE.name}`,
  description: `The AI receptionist is $${LOCATION_PRICE} per month per location after a ${TRIAL_DAYS}-day free trial, billed by ${SITE.biller}.`,
  path: "/terms",
  body: `
    <h1>Billing terms</h1>
    <p>The AI Missoula receptionist is <strong>$${LOCATION_PRICE} per month per location</strong> after a <strong>${TRIAL_DAYS}-day free trial</strong>.</p>
    <p>Subscriptions are billed by <strong>${escapeHtml(SITE.biller)}</strong>.</p>
    <p>One location is one business phone line or shop. Add a location and the monthly price goes up by $${LOCATION_PRICE}.</p>
    <p>Cancel during the trial, or later, by emailing <a href="mailto:${SITE.email}">${SITE.email}</a>. If you cancel during the trial, the monthly price does not start.</p>
    <p>Website, Google Business Profile, and custom automation work are quoted separately. They are not included in the $${LOCATION_PRICE} location price.</p>
    <p>The card button on this preview opens Stripe test checkout only. It does not charge a live card. A live charge happens only after ${escapeHtml(SITE.biller)} connects a live Stripe account and you complete checkout there.</p>
    <p>There are no published customer reviews yet. Founding customers in western Montana are welcome.</p>
    <p><a href="/#pricing">Back to the price</a></p>
  `,
}));

const json = JSON.stringify(businessJson({ makesOffer: offersJson() }), null, 2);
replaceMarked("index.html", "JSONLD", `<script type="application/ld+json">\n${json}\n</script>`);
replaceMarked("index.html", "SNAPSHOT", snapshot());

console.log("Wrote robots.txt, sitemap.xml, service pages, and homepage SEO snapshot.");
