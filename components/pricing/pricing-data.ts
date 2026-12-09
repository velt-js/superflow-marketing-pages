// Pricing-page data: single source of truth for both the four tier cards and
// the tabbed feature comparison table on /pricing.
//
// Plain product language: pay per team seat, pay only for pages you scan.
// Clients and guest reviewers are free on every plan, unchanged pages use 0
// credits, and AI page credits are $0.20 per scanned page (10 free on Starter,
// 50/month on Growth, 100/month on Scale, custom volume pools on Enterprise).
//
// The per-page AI credit price and included allowances live in
// components/pricing-2026/site-agents-data.ts.

import {
  AI_CREDITS_INCLUDED,
  PAID_SITE_TIER,
} from "@/components/pricing-2026/site-agents-data";

export type TierBullet = {
  text: string;
  /** Renders the bullet without a check (used for section dividers inside a bullet list). */
  divider?: boolean;
};

export type Tier = {
  id: "starter" | "growth" | "scale" | "enterprise";
  name: string;
  /** Hex accent for the tier name and comparison-table column accents. */
  accent: string;
  /** Monthly price label (string so we can carry "0" and "Custom"). */
  monthlyPrice: string;
  /** Annual-per-month price label. */
  annualPrice: string;
  /** When set and Annual is selected, this number is rendered with a
   *  strikethrough next to the annual price ("$24 ~~$29~~"). */
  annualStrikePrice?: string;
  /** When true, the price is a custom contract: the card shows the price
   *  string as-is rather than the "/seat/mo" suffix. */
  customPrice?: boolean;
  /** One line under the plan name: who the plan is for or cadence caption. */
  bestFor: string;
  /** Small uppercase label above the CTA button. */
  trialLabel?: string;
  /** Pill rendered above or beside the card title. Currently only Scale. */
  badge?: string;
  /** When true, the card gets the accent ring. */
  highlighted?: boolean;
  cta: { label: string; href: string };
  bullets: TierBullet[];
};

export type CellValue =
  | { kind: "check" }
  | { kind: "x" }
  | {
      kind: "text";
      /** Shown on monthly billing, and always when `annualValue` is unset. */
      value: string;
      sub?: string;
      /** Shown instead of `value` while annual billing is selected. */
      annualValue?: string;
    };

export type Row = {
  label: string;
  /** Optional muted second line under the label. */
  sublabel?: string;
  /** Optional subgroup heading rendered when the group changes within a section. */
  group?: string;
  /** [Starter, Growth, Scale, Enterprise] */
  values: [CellValue, CellValue, CellValue, CellValue];
};

export type Section = {
  /** Stable tab/section identifier, e.g. "core" or "ai_credits". */
  id: string;
  /** Section heading, e.g. "Agent reviews". */
  title: string;
  /** Hex color for the section heading text. */
  accent: string;
  rows: Row[];
};

const check: CellValue = { kind: "check" };
const cross: CellValue = { kind: "x" };
const text = (value: string, sub?: string): CellValue => ({
  kind: "text",
  value,
  sub,
});
/** The same text in every column. */
const all = (value: string): Row["values"] => [text(value), text(value), text(value), text(value)];
/** Included on every plan. */
const ALL: Row["values"] = [check, check, check, check];
/** Growth and up. */
const GROWTH_UP: Row["values"] = [cross, check, check, check];
/** Scale and up. */
const SCALE_UP: Row["values"] = [cross, cross, check, check];
/** Enterprise only. */
const ENTERPRISE_ONLY: Row["values"] = [cross, cross, cross, check];

export const APP_URL = "https://app.usesuperflow.com";
export const SALES_URL = "/book-demo";

// --- Tier cards --------------------------------------------------------------

export const TIERS: Tier[] = [
  {
    id: "starter",
    name: "Starter",
    accent: "#FF74A8",
    monthlyPrice: "0",
    annualPrice: "0",
    bestFor: "forever",
    cta: { label: "Start free", href: APP_URL },
    bullets: [
      { text: "1 project" },
      { text: "1 team seat" },
      { text: "Unlimited free guests" },
      { text: `${AI_CREDITS_INCLUDED.starter} free AI page credits` },
      { text: "30-day version history" },
    ],
  },
  {
    id: "growth",
    name: "Growth",
    accent: "#20D4FF",
    monthlyPrice: "29",
    annualPrice: "24",
    annualStrikePrice: "29",
    bestFor: "Small teams with client sites",
    cta: { label: "Start free trial", href: APP_URL },
    bullets: [
      { text: "Unlimited projects & guests" },
      { text: `${AI_CREDITS_INCLUDED.growth} AI credits/mo (${PAID_SITE_TIER.price} extra)` },
      { text: "Slack, Asana, ClickUp, Monday" },
      { text: "MCP for Claude & Cursor" },
      { text: "90-day version history" },
    ],
  },
  {
    id: "scale",
    name: "Scale",
    accent: "#A78BFA",
    monthlyPrice: "39",
    annualPrice: "32",
    annualStrikePrice: "39",
    bestFor: "Agencies with many client sites",
    badge: "Most popular",
    highlighted: true,
    cta: { label: "Start free trial", href: APP_URL },
    bullets: [
      { text: "Everything in Growth" },
      { text: `${AI_CREDITS_INCLUDED.scale} AI credits/mo (${PAID_SITE_TIER.price} extra)` },
      { text: "Custom AI checks" },
      { text: "White-label reports & toolbar" },
      { text: "Webhooks, REST API & 180-day history" },
    ],
  },
  {
    id: "enterprise",
    name: "Enterprise",
    accent: "#FFB46E",
    monthlyPrice: "Custom",
    annualPrice: "Custom",
    customPrice: true,
    bestFor: "annual contract",
    cta: { label: "Book demo", href: SALES_URL },
    bullets: [
      { text: "Custom volume credit rates" },
      { text: "QA behind login & VPN" },
      { text: "SSO, SCIM, HIPAA BAA" },
      { text: "Self-hosting & SOC 2 Type II" },
      { text: "365-day history & 99.999% SLA" },
    ],
  },
];

/**
 * Team Seats cell for a paid tier: the per-seat price in both billing
 * periods, read from the tier cards so the table follows the toggle and
 * cannot drift from the cards.
 *
 * @param tierId - The tier whose seat price is rendered.
 * @returns The cell value, or "Custom" when the tier has no seat price.
 */
const seatPriceCell = (tierId: Tier["id"]): CellValue => {
  try {
    const tier = TIERS.find((candidate) => candidate.id === tierId);
    if (!tier || tier.customPrice) {
      return text("Custom");
    }
    return {
      kind: "text",
      value: `$${tier.monthlyPrice}/seat/mo`,
      annualValue: `$${tier.annualPrice}/seat/mo`,
    };
  } catch {
    return text("Custom");
  }
};

// --- Comparison table --------------------------------------------------------
// Order: [starter, growth, scale, enterprise]. Seven noun-labeled categories
// and 42 priority-ordered rows matching the approved Zen pricing table.

export const SECTIONS: Section[] = [
  {
    id: "core",
    title: "Core",
    accent: "#FF5A7A",
    rows: [
      {
        label: "Team seats",
        values: [text("1 ($0)"), seatPriceCell("growth"), seatPriceCell("scale"), text("Custom")],
      },
      {
        label: "Client & guest reviewers",
        sublabel: "Always free to comment and approve",
        values: all("Unlimited"),
      },
      {
        label: "Projects & sites",
        values: [text("1"), text("Unlimited"), text("Unlimited"), text("Unlimited")],
      },
    ],
  },
  {
    id: "ai_credits",
    title: "Agent reviews",
    accent: "#9333EA",
    rows: [
      {
        label: "Included AI page credits",
        sublabel: "1 credit = 1 page scanned",
        values: [
          text(`${AI_CREDITS_INCLUDED.starter} free`),
          text(`${AI_CREDITS_INCLUDED.growth} / mo`),
          text(`${AI_CREDITS_INCLUDED.scale} / mo`),
          text("Custom pool"),
        ],
      },
      {
        label: "Additional pages scanned",
        sublabel: "Pay only when a page changes or you scan",
        values: [
          text("Upgrade plan"),
          text(`${PAID_SITE_TIER.price} / page`),
          text(`${PAID_SITE_TIER.price} / page`),
          text("Custom"),
        ],
      },
      {
        label: "Built-in QA agents & site score",
        sublabel: "Visual, links, copy, SEO & WCAG accessibility",
        values: [
          text("Score + top 2"),
          text("All issues & pins"),
          text("All issues & pins"),
          text("All issues & pins"),
        ],
      },
      {
        label: "Custom AI QA rules",
        sublabel: "Brand guidelines, compliance & bespoke checks",
        values: [cross, cross, text("Unlimited"), text("Unlimited")],
      },
      {
        label: "Auto-verify on resolve",
        sublabel: "Rechecks fixed issues automatically",
        values: GROWTH_UP,
      },
      {
        label: "Smart component deduplication",
        sublabel: "Groups repeated header, nav & footer bugs once",
        values: ALL,
      },
      {
        label: "Ask AI assistant",
        values: GROWTH_UP,
      },
    ],
  },
  {
    id: "review",
    title: "Human reviews",
    accent: "#2F84D2",
    rows: [
      {
        label: "Pins, screenshots, video & voice comments",
        values: ALL,
      },
      {
        label: "Websites, PDFs, videos, images & Lottie",
        values: ALL,
      },
      {
        label: "Private comments, custom statuses & roles",
        values: SCALE_UP,
      },
      {
        label: "White-label review toolbar",
        values: SCALE_UP,
      },
      {
        label: "Cross-device responsive review",
        values: ALL,
      },
      {
        label: "Human review behind login",
        sublabel: "Comment on authenticated pages via browser extension",
        values: GROWTH_UP,
      },
    ],
  },
  {
    id: "monitoring",
    title: "Monitoring & diffs",
    accent: "#7C3AED",
    rows: [
      {
        label: "Max monitored pages per site",
        sublabel: "Maximum pages allowed to be monitored per site",
        values: [text("100"), text("250"), text("500"), text("Custom")],
      },
      {
        label: "Side-by-side visual diffs",
        sublabel: "Compare before and after screenshots",
        values: GROWTH_UP,
      },
      {
        label: "Version & report history",
        sublabel: "Which pages changed, when, plus archived reports",
        values: [
          text("30 days"),
          text("90 days"),
          text("180 days"),
          text("365 days, immutable"),
        ],
      },
      {
        label: "Change detection cadence",
        values: [
          text("Daily"),
          text("Continuous"),
          text("Continuous"),
          text("Continuous"),
        ],
      },
      {
        label: "Deploy triggers & on-demand rescans",
        sublabel: "GitHub, Vercel, MCP, or manual",
        values: GROWTH_UP,
      },
      {
        label: "Weekly full site check",
        sublabel: "Skips unchanged pages automatically",
        values: GROWTH_UP,
      },
      {
        label: "Site uptime monitoring",
        sublabel: "Checks your live sites every 5 minutes",
        values: SCALE_UP,
      },
    ],
  },
  {
    id: "integrations",
    title: "MCP & integrations",
    accent: "#672FF5",
    rows: [
      {
        label: "MCP for Claude, Cursor & Claude Code",
        values: [text("Read only"), check, check, check],
      },
      {
        label: "Webhooks & REST API",
        values: SCALE_UP,
      },
      {
        label: "Asana, ClickUp & Monday sync",
        values: GROWTH_UP,
      },
      {
        label: "Email & Slack alerts",
        values: ALL,
      },
    ],
  },
  {
    id: "reports",
    title: "Reports & lead audits",
    accent: "#0C8A58",
    rows: [
      {
        group: "Client reports & white-labeling",
        label: "Monthly client reports",
        sublabel: "Plain-English before & after, share links & PDF",
        values: [text("Preview"), check, check, check],
      },
      {
        group: "Client reports & white-labeling",
        label: "Report branding & white-labeling",
        sublabel: 'Custom branding; removes "Checked by Superflow" footer on Scale+',
        values: [
          cross,
          text("Branded + footer"),
          text("Full white-label"),
          text("Full white-label"),
        ],
      },
      {
        group: "Client reports & white-labeling",
        label: "Client request portal",
        values: [cross, check, text("White-label"), text("White-label")],
      },
      {
        group: "Client reports & white-labeling",
        label: "Portfolio report across all sites",
        values: GROWTH_UP,
      },
      {
        group: "Client reports & white-labeling",
        label: "Automated work ledger",
        sublabel: "Timestamped proof of every check & resolved fix",
        values: [text("Preview"), check, check, check],
      },
      {
        group: "Agency lead audits",
        label: "Branded prospect lead audits",
        values: [cross, text("Unlimited"), text("Unlimited"), text("Unlimited")],
      },
      {
        group: "Agency lead audits",
        label: "White-label lead audits (no footer)",
        values: [cross, cross, text("10/mo free, then $5"), check],
      },
      {
        group: "Agency lead audits",
        label: "One-click lead audit to monitored site",
        sublabel: "Convert a won lead audit into a monitored project",
        values: GROWTH_UP,
      },
    ],
  },
  {
    id: "security",
    title: "Security & support",
    accent: "#F62F6A",
    rows: [
      {
        label: "SOC 2 Type II & encryption",
        values: ENTERPRISE_ONLY,
      },
      {
        label: "SAML SSO, SCIM, HIPAA BAA, audit log & self-hosting",
        values: ENTERPRISE_ONLY,
      },
      {
        label: "Automated QA behind login & private VPN",
        values: ENTERPRISE_ONLY,
      },
      {
        label: "Password-protected staging sites",
        sublabel: "Basic-auth / password-gated staging URLs",
        values: GROWTH_UP,
      },
      {
        label: "Platform uptime SLA",
        values: [cross, cross, cross, text("99.999%")],
      },
      {
        label: "Support",
        values: [
          text("Community"),
          text("Email & chat"),
          text("Priority"),
          text("Named CSM, onboarding"),
        ],
      },
      {
        label: "Billing & procurement",
        values: [
          text("Free signup"),
          text("Card"),
          text("Card"),
          text("Contract, PO, net-60"),
        ],
      },
    ],
  },
];

/** One plan as a short price summary: name, price, how it is billed. */
export type PlanSummary = { planName: string; price: string; billing: string };

/**
 * Superflow's plans as one-line price summaries, read from TIERS. The
 * alternative pages' pricing table and its Markdown copy show these in
 * Superflow's column instead of the CMS cells, which carried a flat
 * "$249 / $449" model years out of date.
 */
export const SUPERFLOW_PLAN_SUMMARIES: PlanSummary[] = TIERS.map((tier) => {
  if (tier.customPrice) {
    return { planName: tier.name, price: tier.monthlyPrice, billing: "Annual contract" };
  }
  if (tier.monthlyPrice === "0") {
    return { planName: tier.name, price: "$0", billing: "Free forever" };
  }
  return {
    planName: tier.name,
    price: `$${tier.annualPrice}`,
    billing: `per seat / month, billed yearly ($${tier.monthlyPrice} monthly)`,
  };
});

/**
 * Whether a comparison column is Superflow's (so its prices come from
 * SUPERFLOW_PLAN_SUMMARIES rather than the CMS).
 *
 * @param name - The column's product name.
 * @returns True for "Superflow", case and spacing ignored.
 */
export function isSuperflowColumn(name: string | undefined | null): boolean {
  try {
    return (name ?? "").trim().toLowerCase() === "superflow";
  } catch {
    return false;
  }
}

