// The Superflow side of every row, written once and shared by every
// monitoring comparison page. Each line follows the shared contract
// (research/contract.md, "what we may claim"). Anything not in that list is
// not claimed here.
//
// Plan names, prices, page limits and history lengths are read from the
// pricing modules that render /pricing, never typed here.

import { SECTIONS, TIERS, type Tier } from "@/components/pricing/pricing-data";

import type { Cadence, Cell, RowId } from "./types";

export const SUPERFLOW_NAME = "Superflow";

/** The pricing table rows this module reads, by their label on /pricing. */
const PAGE_LIMIT_ROW = "Max monitored pages per site";
const HISTORY_ROW = "Version & report history";

/** Display name of a plan, read from the tier cards. */
function planName(id: Tier["id"]): string {
  try {
    return TIERS.find((tier) => tier.id === id)?.name ?? "";
  } catch {
    return "";
  }
}

/**
 * The first three cells (Starter, Growth, Scale) of one row of the
 * Monitoring section of the pricing table, as text.
 *
 * @param label - The row label on /pricing.
 * @returns Three strings, or null when the row is missing or not text.
 */
function monitoringRowValues(label: string): [string, string, string] | null {
  try {
    const section = SECTIONS.find((candidate) => candidate.id === "monitoring");
    const row = section?.rows.find((candidate) => candidate.label === label);
    if (!row) {
      return null;
    }
    const values = row.values.slice(0, 3).map((cell) => (cell.kind === "text" ? cell.value : ""));
    if (values.length < 3 || values.some((value) => !value)) {
      return null;
    }
    return [values[0], values[1], values[2]];
  } catch {
    return null;
  }
}

const STARTER = planName("starter");
const GROWTH = planName("growth");
const SCALE = planName("scale");

/** "100 pages per site on Starter, 250 on Growth, 500 on Scale." */
function pageLimitsNote(): string {
  try {
    const values = monitoringRowValues(PAGE_LIMIT_ROW);
    if (!values) {
      return "A page limit per site, set by plan.";
    }
    return `${values[0]} pages per site on ${STARTER}, ${values[1]} on ${GROWTH}, ${values[2]} on ${SCALE}.`;
  } catch {
    return "A page limit per site, set by plan.";
  }
}

/** "Change history: 30 days on Starter, 90 days on Growth, 180 days on Scale." */
function historyNote(): string {
  const lead = "A numbered version for each run, with its score.";
  try {
    const values = monitoringRowValues(HISTORY_ROW);
    if (!values) {
      return `${lead} Change history length is set by plan.`;
    }
    return `${lead} Change history: ${values[0]} on ${STARTER}, ${values[1]} on ${GROWTH}, ${values[2]} on ${SCALE}.`;
  } catch {
    return lead;
  }
}

const NOT_CLAIMED = "Not one of Superflow's standard checks.";

/** Superflow's cell for every row id in the contract. */
export const SUPERFLOW_ROWS: Record<RowId, Cell> = {
  setup_how: { state: "yes", note: "Add a site by its URL." },
  setup_install: { state: "yes", note: "Nothing to install." },

  uptime: {
    state: "yes",
    note: "The home page, every 5 minutes. Down after two failed answers in a row. No uptime percentage, response-time chart or multi-location checks.",
  },
  ssl_expiry: { state: "no", note: "No SSL expiry check." },
  domain_expiry: { state: "no", note: "No domain expiry check." },

  broken_links: { state: "yes", note: "Link Checker." },
  spelling: { state: "yes", note: "Proofreader." },
  accessibility: {
    state: "yes",
    note: "Accessibility Checker runs automated WCAG 2.2 AA checks. Full compliance still needs manual testing.",
  },
  seo: { state: "no", note: "No check by this name." },
  ai_visibility: { state: "yes", note: "AI Visibility checks answer-engine readiness." },
  performance: { state: "no", note: NOT_CLAIMED },
  mobile_layout: { state: "yes", note: "Mobile Inspector." },
  images: {
    state: "yes",
    note: "Image Inspector finds blurry, stretched, broken and empty images.",
  },
  consistency: { state: "yes", note: "Consistency Checker." },
  custom_rules: { state: "partial", note: `Custom checks on the ${SCALE} plan.` },
  security: { state: "no", note: NOT_CLAIMED },
  privacy_compliance: { state: "no", note: NOT_CLAIMED },

  change_detection: {
    state: "yes",
    note: "A daily change check. Each version captures screenshots, content, scripts, styles and metadata on desktop and mobile.",
  },
  visual_compare: {
    state: "yes",
    note: "Four compare modes: Highlight changes, Overlay, Split view, Side by side.",
  },
  deploy_checks: { state: "partial", note: "Vercel production deploys." },

  schedule: { state: "yes", note: "Daily or weekly, set for each site." },
  triggers: {
    state: "yes",
    note: "A Vercel production deploy, a detected change, Run check by hand, and a rescan after a fix is marked.",
  },

  whole_site: {
    state: "yes",
    note: "Every page up to the plan's page limit. Pages that did not change are skipped.",
  },
  page_limits: { state: "yes", note: pageLimitsNote() },
  behind_login: {
    state: "partial",
    note: `On ${GROWTH} and ${SCALE}: password, HTTP auth, sign-in form, bypass token, SSO.`,
  },

  score: { state: "yes", note: "0 to 100 for each check run." },
  issue_detail: {
    state: "yes",
    note: "The check that found it, the page, severity, a box on the page screenshot, before and after text, and a fix to copy.",
  },
  history: { state: "yes", note: historyNote() },

  alert_channels: {
    state: "yes",
    note: "An email report after each finished check, to up to 20 client emails per site. One Slack message per check. One webhook (JSON) per check.",
  },
  alert_rules: { state: "no", note: "No on-call, escalation, SMS or phone alerts." },

  client_report: {
    state: "yes",
    note: "A report for each check and a monthly client report. Each has an agency view and a client view.",
  },
  white_label: {
    state: "partial",
    note: `By plan. Branding with a footer on ${GROWTH}. Footer removed on ${SCALE}.`,
  },
  report_schedule: { state: "yes", note: "Monthly. Auto-send is optional." },
  report_formats: {
    state: "yes",
    note: "Public link with an optional password, PDF, Markdown.",
  },
  status_page: { state: "no", note: "No public status page." },

  multi_site: {
    state: "yes",
    note: "One Monitoring list across client sites, a portfolio report, and lead audits of a prospect's site.",
  },
  ai_use: {
    state: "yes",
    note: "The checks are AI agents. An MCP server works with Claude, Cursor and Claude Code.",
  },
  integrations: {
    state: "yes",
    note: "Slack, a webhook, and an MCP server for Claude, Cursor and Claude Code.",
  },
};

/** The alert channels Superflow sends to, as chips. */
export const SUPERFLOW_ALERT_CHANNELS: string[] = ["Email", "Slack", "Webhook"];

/** Where Superflow sits on the shared cadence scale. */
export const SUPERFLOW_CADENCE: Cadence = {
  slots: ["minutes", "daily", "weekly", "deploy", "change", "manual"],
  detail:
    "Uptime looks at the home page every 5 minutes. Full checks run daily or weekly, set for each site.",
  slotNotes: {
    minutes: "Uptime only, on the home page.",
    deploy: "Vercel production deploys.",
    change: "A check starts when the daily change check finds a change.",
    manual: "Run check by hand, or a rescan after a fix is marked.",
  },
};

/** "Starter is free. Growth is $29 per seat a month." read from the tier cards. */
export function superflowStartingPrice(): string {
  try {
    const free = TIERS.find((tier) => tier.monthlyPrice === "0");
    const paid = TIERS.find((tier) => !tier.customPrice && tier.monthlyPrice !== "0");
    const parts: string[] = [];
    if (free) {
      parts.push(`${free.name} is free.`);
    }
    if (paid) {
      parts.push(`${paid.name} is $${paid.monthlyPrice} per seat a month.`);
    }
    return parts.join(" ");
  } catch {
    return "";
  }
}
