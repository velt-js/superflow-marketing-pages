// The Superflow side of every row, written once and shared by every
// monitoring comparison page. Each line follows the shared contract
// (research/contract.md, "what we may claim"). Anything not in that list is
// not claimed here.
//
// /pricing is the source for anything about plans and prices: plan names,
// prices, page limits, history lengths and which plan a feature is on are
// read from the modules that render /pricing, never typed here. A feature
// that /pricing puts on some plans only is marked "partial", the same rule
// the competitor rows follow.

import { SECTIONS, TIERS, type Row, type Tier } from "@/components/pricing/pricing-data";
import { PAID_SITE_TIER } from "@/components/pricing-2026/site-agents-data";

import type { Cadence, Cell, CellState, RowId } from "./types";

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

/** The plan columns of the /pricing table, left to right. */
const PLAN_ORDER: Tier["id"][] = ["starter", "growth", "scale", "enterprise"];

/** The rows of the /pricing table this module reads plan gates from. */
const UPTIME_ROW = "Site uptime monitoring";
const CUSTOM_RULES_ROW = "Custom AI QA rules";
const VISUAL_DIFF_ROW = "Side-by-side visual diffs";
const DEPLOY_ROW = "Deploy triggers & on-demand rescans";
const WEEKLY_ROW = "Weekly full site check";
const PASSWORD_SITES_ROW = "Password-protected staging sites";
const LOGIN_ROW = "Automated QA behind login & private VPN";
const WEBHOOK_ROW = "Webhooks & REST API";
const PORTFOLIO_ROW = "Portfolio report across all sites";
const SITES_ROW = "Projects & sites";
const ISSUES_ROW = "Built-in QA agents & site score";
const MONTHLY_REPORT_ROW = "Monthly client reports";
const MCP_ROW = "MCP for Claude, Cursor & Claude Code";
const CHANGE_CADENCE_ROW = "Change detection cadence";

/** What a gate reads as when /pricing puts the feature on every plan. */
const EVERY_PLAN = "every plan";

/**
 * One row of the /pricing table, found by its label in any section.
 *
 * @param label - The row label on /pricing.
 * @returns The row, or null when no section has it.
 */
function pricingRow(label: string): Row | null {
  try {
    for (const section of SECTIONS) {
      const row = section.rows.find((candidate) => candidate.label === label);
      if (row) {
        return row;
      }
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * The plans a /pricing row is on, as words: "every plan", "Growth and up" or
 * "Enterprise only".
 *
 * @param label - The row label on /pricing.
 * @returns The words, or "" when the row is missing or its plans have a gap.
 */
function planGate(label: string): string {
  try {
    const row = pricingRow(label);
    if (!row) {
      return "";
    }
    const included = row.values.map((cell) => cell.kind !== "x");
    const first = included.indexOf(true);
    if (first < 0 || included.slice(first).some((on) => !on)) {
      return "";
    }
    if (first === 0) {
      return EVERY_PLAN;
    }
    const name = planName(PLAN_ORDER[first]);
    if (!name) {
      return "";
    }
    return first === included.length - 1 ? `${name} only` : `${name} and up`;
  } catch {
    return "";
  }
}

/** "on Growth and up", or "by plan" when the gate could not be read. */
function onGate(gate: string): string {
  return gate ? `on ${gate}` : "by plan";
}

/** "On Growth and up", for the start of a sentence. */
function onGateLead(gate: string): string {
  return gate ? `On ${gate}` : "By plan";
}

/** A feature on every plan is "yes". One on some plans only is "partial". */
function gatedState(gate: string): CellState {
  return gate === EVERY_PLAN ? "yes" : "partial";
}

/** The Starter cell of a /pricing row as text, or "" when it is not text. */
function starterText(label: string): string {
  try {
    const cell = pricingRow(label)?.values[0];
    return cell?.kind === "text" ? cell.value : "";
  } catch {
    return "";
  }
}

const UPTIME_GATE = planGate(UPTIME_ROW);
const CUSTOM_RULES_GATE = planGate(CUSTOM_RULES_ROW);
const VISUAL_DIFF_GATE = planGate(VISUAL_DIFF_ROW);
const DEPLOY_GATE = planGate(DEPLOY_ROW);
const WEEKLY_GATE = planGate(WEEKLY_ROW);
const PASSWORD_SITES_GATE = planGate(PASSWORD_SITES_ROW);
const LOGIN_GATE = planGate(LOGIN_ROW);
const WEBHOOK_GATE = planGate(WEBHOOK_ROW);
const PORTFOLIO_GATE = planGate(PORTFOLIO_ROW);

/** "Starter has 1 site." when /pricing limits Starter to a count of sites. */
function starterSitesNote(): string {
  try {
    const count = starterText(SITES_ROW);
    if (!/^\d+$/.test(count)) {
      return "";
    }
    return ` ${STARTER} has ${count} ${count === "1" ? "site" : "sites"}.`;
  } catch {
    return "";
  }
}

/** The Starter limit on issues, when /pricing still words it this way. */
function starterIssuesNote(): string {
  return starterText(ISSUES_ROW) === "Score + top 2"
    ? ` ${STARTER} shows the score and the top 2 issues.`
    : "";
}

/** The Starter limit on the monthly report, when /pricing calls it a preview. */
function starterMonthlyReportNote(): string {
  return starterText(MONTHLY_REPORT_ROW) === "Preview"
    ? ` On ${STARTER}, the monthly report is a preview.`
    : "";
}

/** Whether a word appears in the second line of a /pricing row. */
function sublabelNames(label: string, word: string): boolean {
  try {
    return (pricingRow(label)?.sublabel ?? "").includes(word);
  } catch {
    return false;
  }
}

/** /pricing lists SEO among the built-in QA agents. */
const SEO_LISTED = sublabelNames(ISSUES_ROW, "SEO");
/** /pricing lists GitHub among the deploy triggers. */
const GITHUB_LISTED = sublabelNames(DEPLOY_ROW, "GitHub");

/** The four cells of the change cadence row on /pricing, as text. */
function changeCadenceValues(): string[] {
  try {
    const row = pricingRow(CHANGE_CADENCE_ROW);
    const values = (row?.values ?? []).map((cell) => (cell.kind === "text" ? cell.value : ""));
    return values.length === PLAN_ORDER.length && values.every(Boolean) ? values : [];
  } catch {
    return [];
  }
}

/** Paid plans share one change cadence on /pricing, and Starter has another. */
function paidCadenceDiffers(values: string[]): boolean {
  return values.length > 1 && values.slice(1).every((value) => value === values[1]) && values[0] !== values[1];
}

/** "daily on Starter and continuous on Growth and up", read from /pricing. */
function changeCadencePhrase(): string {
  try {
    const values = changeCadenceValues();
    if (values.length === 0) {
      return "daily";
    }
    if (!paidCadenceDiffers(values)) {
      return values.every((value) => value === values[0]) ? values[0].toLowerCase() : "set by plan";
    }
    return `${values[0].toLowerCase()} on ${STARTER} and ${values[1].toLowerCase()} on ${GROWTH} and up`;
  } catch {
    return "daily";
  }
}

/** True when /pricing gives paid plans a "Continuous" change cadence. */
function changeIsContinuous(): boolean {
  try {
    return changeCadenceValues().slice(1).includes("Continuous");
  } catch {
    return false;
  }
}

const CHANGE_CADENCE = changeCadencePhrase();
const CHANGE_CONTINUOUS = changeIsContinuous();
const DEPLOY_SOURCES = GITHUB_LISTED ? "GitHub and Vercel deploys" : "Vercel production deploys";
const DEPLOY_TRIGGER = GITHUB_LISTED ? "A GitHub or Vercel deploy" : "A Vercel production deploy";

/** " It is read only on Starter." when /pricing says so. */
function starterMcpNote(): string {
  return starterText(MCP_ROW) === "Read only" ? ` It is read only on ${STARTER}.` : "";
}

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
    state: gatedState(UPTIME_GATE),
    note: `${onGateLead(UPTIME_GATE)}. The home page, every 5 minutes. Down after two failed answers in a row. No uptime percentage, response-time chart or multi-location checks.`,
  },
  ssl_expiry: { state: "no", note: "No SSL expiry check." },
  domain_expiry: { state: "no", note: "No domain expiry check." },

  broken_links: { state: "yes", note: "Link Checker." },
  spelling: { state: "yes", note: "Proofreader." },
  accessibility: {
    state: "yes",
    note: "Accessibility Checker runs automated WCAG 2.2 AA checks. Full compliance still needs manual testing.",
  },
  seo: SEO_LISTED
    ? {
        state: "yes",
        note: "SEO is one of the built-in checks. No rank tracking or backlink data.",
      }
    : { state: "no", note: "No check by this name." },
  ai_visibility: { state: "yes", note: "AI Visibility checks answer-engine readiness." },
  performance: { state: "no", note: NOT_CLAIMED },
  mobile_layout: { state: "yes", note: "Mobile Inspector." },
  images: {
    state: "yes",
    note: "Image Inspector finds blurry, stretched, broken and empty images.",
  },
  consistency: { state: "yes", note: "Consistency Checker." },
  custom_rules: {
    state: gatedState(CUSTOM_RULES_GATE),
    note: `Custom checks ${onGate(CUSTOM_RULES_GATE)}.`,
  },
  security: { state: "no", note: NOT_CLAIMED },
  privacy_compliance: { state: "no", note: NOT_CLAIMED },

  change_detection: {
    state: "yes",
    note: `Change detection is ${CHANGE_CADENCE}. Each version captures screenshots, content, scripts, styles and metadata on desktop and mobile.`,
  },
  visual_compare: {
    state: gatedState(VISUAL_DIFF_GATE),
    note: `${onGateLead(VISUAL_DIFF_GATE)}. Four compare modes: Highlight changes, Overlay, Split view, Side by side.`,
  },
  deploy_checks: { state: "partial", note: `${DEPLOY_SOURCES}, ${onGate(DEPLOY_GATE)}.` },

  schedule: {
    state: gatedState(WEEKLY_GATE),
    note: `Daily or weekly, set for each site. The weekly full site check is ${onGate(WEEKLY_GATE)}.`,
  },
  triggers: {
    state: gatedState(DEPLOY_GATE),
    note: `${DEPLOY_TRIGGER}, a detected change, Run check by hand, and a rescan after a fix is marked. Deploy triggers and rescans by hand are ${onGate(DEPLOY_GATE)}.`,
  },

  whole_site: {
    state: "yes",
    note: "Every page up to the plan's page limit. Pages that did not change are skipped.",
  },
  page_limits: { state: "yes", note: pageLimitsNote() },
  behind_login: {
    state: "partial",
    note: `Password and basic-auth staging sites ${onGate(PASSWORD_SITES_GATE)}. Checks behind a login or a private VPN ${onGate(LOGIN_GATE)}.`,
  },

  score: { state: "yes", note: "0 to 100 for each check run." },
  issue_detail: {
    state: "yes",
    note: `The check that found it, the page, severity, a box on the page screenshot, before and after text, and a fix to copy.${starterIssuesNote()}`,
  },
  history: { state: "yes", note: historyNote() },

  alert_channels: {
    state: "yes",
    note: `An email report after each finished check, to up to 20 client emails per site. One Slack message per check. One webhook (JSON) per check, ${onGate(WEBHOOK_GATE)}.`,
  },
  alert_rules: { state: "no", note: "No on-call, escalation, SMS or phone alerts." },

  client_report: {
    state: "yes",
    note: `A report for each check and a monthly client report. Each has an agency view and a client view.${starterMonthlyReportNote()}`,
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
    state: gatedState(PORTFOLIO_GATE),
    note: `${onGateLead(PORTFOLIO_GATE)}: one Monitoring list across client sites, a portfolio report, and lead audits of a prospect's site.${starterSitesNote()}`,
  },
  ai_use: {
    state: "yes",
    note: `The checks are AI agents. An MCP server works with Claude, Cursor and Claude Code.${starterMcpNote()}`,
  },
  integrations: {
    state: "yes",
    note: `Slack, a webhook ${onGate(WEBHOOK_GATE)}, and an MCP server for Claude, Cursor and Claude Code.`,
  },
};

/** The alert channels Superflow sends to, as chips. */
export const SUPERFLOW_ALERT_CHANNELS: string[] = ["Email", "Slack", "Webhook"];

/** Where Superflow sits on the shared cadence scale. */
export const SUPERFLOW_CADENCE: Cadence = {
  slots: CHANGE_CONTINUOUS
    ? ["continuous", "minutes", "daily", "weekly", "deploy", "change", "manual"]
    : ["minutes", "daily", "weekly", "deploy", "change", "manual"],
  detail: `Uptime looks at the home page every 5 minutes, ${onGate(UPTIME_GATE)}. Change detection is ${CHANGE_CADENCE}. Full checks run daily or weekly, set for each site.`,
  slotNotes: {
    ...(CHANGE_CONTINUOUS
      ? { continuous: `Change detection on ${GROWTH} and up. No interval is stated.` }
      : {}),
    minutes: `Uptime only, on the home page, ${onGate(UPTIME_GATE)}.`,
    weekly: `The weekly full site check is ${onGate(WEEKLY_GATE)}.`,
    deploy: `${DEPLOY_SOURCES}, ${onGate(DEPLOY_GATE)}.`,
    change: "A check starts when change detection finds a change.",
    manual: `Run check by hand, or a rescan after a fix is marked, ${onGate(DEPLOY_GATE)}.`,
  },
};

/**
 * "Starter is free. Growth is $29 per seat a month. Scanned pages use AI page
 * credits, $0.20 each past the plan's allowance." read from the tier cards
 * and the AI page credit price.
 */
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
    if (PAID_SITE_TIER?.price) {
      parts.push(
        `Scanned pages use AI page credits, ${PAID_SITE_TIER.price} each past the plan's allowance.`,
      );
    }
    return parts.join(" ");
  } catch {
    return "";
  }
}
