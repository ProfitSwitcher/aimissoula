/**
 * Proposed prices for the monetization preview.
 * Alvis Miller has not approved these. They are not a quote or an offer.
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
  area: ["Missoula", "Bonner", "Seeley Lake", "Potomac", "Greenough", "Hamilton"],
};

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
        id: "receptionist-starter",
        name: "Starter",
        setup: 297,
        monthly: 297,
        checkout: true,
        detail: "Proposed for one location and missed-call text-back. Scope is confirmed in writing before any invoice.",
      },
      {
        id: "receptionist-standard",
        name: "Standard",
        setup: 497,
        monthly: 497,
        checkout: true,
        detail: "Proposed Starter coverage plus booking requests taken on the call. Scope is confirmed in writing before any invoice.",
      },
      {
        id: "receptionist-pro",
        name: "Pro",
        setup: 997,
        monthly: 797,
        checkout: true,
        detail: "Proposed for more than one line or location. Scope is confirmed in writing before any invoice.",
      },
    ],
  },
  {
    slug: "website-seo",
    path: "/services/website-seo",
    nav: "Website and local SEO",
    title: "Website and local SEO",
    summary:
      "A site and local search setup for a Missoula-area business, plus an optional monthly SEO add-on. Prices below are proposed.",
    plans: [
      {
        id: "website-launch",
        name: "Launch",
        setup: 1500,
        monthly: 99,
        checkout: true,
        detail: "Proposed site launch and a small monthly care plan. Pages and edits are listed before work starts.",
      },
      {
        id: "website-local-pro",
        name: "Local Pro",
        setup: 2900,
        monthly: 199,
        checkout: true,
        detail: "Proposed broader local site. The page list is agreed before work starts.",
      },
      {
        id: "seo-addon",
        name: "SEO add-on",
        monthlyMin: 450,
        monthlyMax: 750,
        checkout: false,
        quote: true,
        detail: "Proposed monthly range. The work depends on the site and is quoted before it starts.",
      },
    ],
  },
  {
    slug: "google-business-profile",
    path: "/services/google-business-profile",
    nav: "Google Business Profile",
    title: "Google Business Profile",
    summary:
      "A one-time audit and setup of the Google Business Profile, and an optional monthly managed plan. Both prices are proposed.",
    plans: [
      {
        id: "gbp-audit",
        name: "Audit and setup",
        setup: 297,
        checkout: true,
        detail: "Proposed one-time audit and setup. What gets changed is listed before work starts.",
      },
      {
        id: "gbp-managed",
        name: "Managed",
        monthly: 199,
        checkout: true,
        detail: "Proposed monthly management after setup. The monthly tasks are listed before billing.",
      },
    ],
  },
  {
    slug: "custom-automation",
    path: "/services/custom-automation",
    nav: "Custom automation",
    title: "Custom automation",
    summary:
      "Workflow automation quoted per job. There is no checkout button for this. The proposed range is a starting band, not a bid.",
    plans: [
      {
        id: "automation-quote",
        name: "Quote only",
        setupMin: 1500,
        setupMax: 5000,
        checkout: false,
        quote: true,
        detail: "Proposed project range of $1,500–$5,000. A written quote comes after a look at the workflow.",
      },
    ],
  },
];

export function formatUsd(amount) {
  return `$${Number(amount).toLocaleString("en-US")}`;
}

export function planPriceLabel(plan) {
  if (plan.quote && plan.setupMin && plan.setupMax) {
    return `${formatUsd(plan.setupMin)}–${formatUsd(plan.setupMax)}`;
  }
  if (plan.quote && plan.monthlyMin && plan.monthlyMax) {
    return `${formatUsd(plan.monthlyMin)}–${formatUsd(plan.monthlyMax)}/mo`;
  }
  const parts = [];
  if (Number.isInteger(plan.setup)) parts.push(`${formatUsd(plan.setup)} setup`);
  if (Number.isInteger(plan.monthly)) parts.push(`${formatUsd(plan.monthly)}/mo`);
  return parts.join(" + ");
}

export function findPlan(id) {
  for (const service of SERVICES) {
    for (const plan of service.plans) {
      if (plan.id === id) return { service, plan };
    }
  }
  return null;
}

/**
 * Stripe amounts are in cents. Returns null when the plan cannot be checked out
 * for that billing period (ranges and quote-only work).
 */
export function checkoutAmount(plan, billing) {
  if (!plan?.checkout) return null;
  if (billing === "setup" && Number.isInteger(plan.setup)) {
    return {
      amount: plan.setup * 100,
      mode: "payment",
      name: `${plan.name} setup (proposed)`,
    };
  }
  if (billing === "monthly" && Number.isInteger(plan.monthly)) {
    return {
      amount: plan.monthly * 100,
      mode: "subscription",
      name: `${plan.name} monthly (proposed)`,
    };
  }
  return null;
}
