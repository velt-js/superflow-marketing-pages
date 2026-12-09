// AI page credits: the usage-based half of /pricing.
//
// Human reviews, guest approvals, and unchanged pages use 0 credits on every
// plan. AI page scans use 1 credit per page across desktop and mobile by all
// 7 QA agents: 10 free credits on Starter, 50 credits/month on Growth, 100
// credits/month on Scale, and $0.20 per extra page scanned.
// Server-safe module (no "use client") so the section, comparison table, FAQ,
// Product JSON-LD, /pricing.md, and /llms-full.txt all quote the same price
// and the same wording.
//
// Copy rule: plain, literal product language. No internal plan codenames
// in anything a visitor reads.
//
// Legacy SITE_AGENTS_* and CARE_SITES_INCLUDED export names stay exported so
// every downstream consumer (calculator, comparison pages, Markdown copies)
// continues to work without a rename.

/** Price of one AI page credit (one page scanned), in USD. */
export const AI_CREDIT_PRICE_USD = 0.2;

/** Monthly (or starter) AI page credits included per plan before $0.20 extra pages apply. */
export const AI_CREDITS_INCLUDED = { starter: 10, growth: 50, scale: 100 } as const;

/** Backwards-compatible alias for the per-page AI credit price in USD. */
export const SITE_AGENTS_PRICE_USD = AI_CREDIT_PRICE_USD;

/** "$0.20 per page": the price as prose. */
export const SITE_AGENTS_PRICE_LABEL = "$0.20 per page";

/** Backwards-compatible alias for included Growth/Scale credits. */
export const CARE_SITES_INCLUDED = {
  growth: AI_CREDITS_INCLUDED.growth,
  scale: AI_CREDITS_INCLUDED.scale,
} as const;

/** The AI page credits add-on / usage model, as a name. */
export const SITE_AGENTS_NAME = "AI page credits";

/** What is always free on every plan, as a name. */
export const WATCH_NAME = "Human review & unchanged pages";

/** Which plans include, and can add, AI page credits. */
export const SITE_AGENTS_AVAILABILITY =
  `Starter includes ${AI_CREDITS_INCLUDED.starter} free AI page credits, Growth includes ${AI_CREDITS_INCLUDED.growth} credits/month, and Scale includes ${AI_CREDITS_INCLUDED.scale} credits/month; extra pages scanned are $0.20 each. Custom volume credit pools on Enterprise.`;

/** The free baseline card: label, price, unit, and what it includes. */
export const FREE_SITE_TIER = {
  label: "Free on every plan",
  price: "$0",
  unit: "Unchanged pages & guests",
  description: "Unlimited human reviews, guest approvals, and unchanged pages use 0 credits.",
} as const;

/** The paid AI page credits card: label, price, unit, and what it includes. */
export const PAID_SITE_TIER = {
  label: SITE_AGENTS_NAME,
  price: "$0.20",
  unit: "per page scanned",
  description:
    "1 credit = 1 page scanned across desktop and mobile by all 7 QA agents, with visual change diffs and MCP fixes.",
} as const;

export type SiteAgentsCapability = {
  id: string;
  label: string;
  description: string;
};

/** What every AI page credit includes, in display order. */
export const SITE_AGENTS_CAPABILITIES: SiteAgentsCapability[] = [
  {
    id: "agents",
    label: "All 7 QA agents (desktop + mobile)",
    description: "Check visual layout, broken links, copy, SEO, and WCAG accessibility on every scan.",
  },
  {
    id: "diffs",
    label: "Visual change history & diffs",
    description: "Compare before and after screenshots to see exactly what changed and what broke.",
  },
  {
    id: "free",
    label: "0 credits for unchanged pages & guests",
    description: "Only changed or manually scanned pages use credits; human reviews and guests are free.",
  },
];

/** Prose summary of what each AI page credit covers. */
export const SITE_AGENTS_CAPABILITIES_SENTENCE =
  "all 7 QA agents across desktop and mobile, visual change history and diffs, and MCP handoff";

