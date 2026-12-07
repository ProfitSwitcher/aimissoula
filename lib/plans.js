/**
 * Launch price decided by Alvis Miller.
 * $149 per month per location, 14-day free trial, billed by Alvis Wave Services.
 * Other work is quoted. Those jobs do not have a published price.
 */

export const SITE = {
  name: "AI Missoula",
  url: "https://aimissoula.com",
  email: "hello@aimissoula.com",
  phoneE164: "+14067037627",
  phoneDisplay: "(406) 703-7627",
  city: "Missoula",
  region: "MT",
  country: "US",
  owner: "Alvis Miller",
  biller: "Alvis Wave Services",
  area: ["Missoula", "Bonner", "Seeley Lake", "Potomac", "Greenough", "Hamilton"],
};

export const TRIAL_DAYS = 14;
export const LOCATION_PRICE = 149;

export const SERVICES = [
  {
    slug: "ai-receptionist",
    path: "/services/ai-receptionist",
    nav: "AI receptionist",
    title: "AI receptionist and missed-call capture",
    summary:
      "An answering line for Montana trades and other local businesses. It picks up when the crew is on a job, takes the caller's name and what they need, and sends that to you.",
    plans: [
      {
        id: "receptionist-location",
        name: "Per location",
        monthly: LOCATION_PRICE,
        per: "location",
        trialDays: TRIAL_DAYS,
        checkout: true,
        detail: "14-day free trial, then $149 per month for each location. Billed by Alvis Wave Services.",
      },
    ],
  },
  {
    slug: "website-seo",
    path: "/services/website-seo",
    nav: "Website and local SEO",
    title: "Website and local SEO",
    summary:
      "A site and local search setup for a Missoula-area business. This is separate from the $149 location price and is quoted before work starts.",
    plans: [
      {
        id: "website-quote",
        name: "Quoted",
        checkout: false,
        quote: true,
        detail: "Ask for a written quote. There is no card checkout for website or SEO work.",
      },
    ],
  },
  {
    slug: "google-business-profile",
    path: "/services/google-business-profile",
    nav: "Google Business Profile",
    title: "Google Business Profile",
    summary:
      "Help with the Google listing customers see. This is separate from the $149 location price and is quoted before work starts.",
    plans: [
      {
        id: "gbp-quote",
        name: "Quoted",
        checkout: false,
        quote: true,
        detail: "Ask for a written quote. There is no card checkout for profile work.",
      },
    ],
  },
  {
    slug: "custom-automation",
    path: "/services/custom-automation",
    nav: "Custom automation",
    title: "Custom automation",
    summary:
      "A workflow built around booking, follow-up, or handoff. This is separate from the $149 location price and is quoted per job.",
    plans: [
      {
        id: "automation-quote",
        name: "Quoted",
        checkout: false,
        quote: true,
        detail: "Ask for a written quote after a look at the workflow. There is no card checkout for custom work.",
      },
    ],
  },
];

export function formatUsd(amount) {
  return `$${Number(amount).toLocaleString("en-US")}`;
}

export function planPriceLabel(plan) {
  if (plan.quote) return "Quoted";
  if (Number.isInteger(plan.monthly) && plan.per === "location") {
    return `${formatUsd(plan.monthly)}/month per location`;
  }
  if (Number.isInteger(plan.monthly)) return `${formatUsd(plan.monthly)}/month`;
  return "";
}

export function findPlan(id) {
  for (const service of SERVICES) {
    for (const plan of service.plans) {
      if (plan.id === id) return { service, plan };
    }
  }
  return null;
}

export function locationCount(value) {
  const count = Number.parseInt(value, 10);
  if (!Number.isFinite(count)) return 1;
  return Math.min(20, Math.max(1, count));
}

/**
 * Stripe amounts are in cents. Only the per-location monthly plan can be checked out.
 */
export function checkoutAmount(plan, billing, locations = 1) {
  if (!plan?.checkout || billing !== "monthly" || !Number.isInteger(plan.monthly)) return null;
  return {
    amount: plan.monthly * 100,
    quantity: locationCount(locations),
    mode: "subscription",
    trialDays: plan.trialDays || TRIAL_DAYS,
    name: "AI Missoula receptionist",
  };
}
