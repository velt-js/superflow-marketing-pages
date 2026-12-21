// Single source of truth for /build-vs-buy and its Markdown copy
// (/build-vs-buy.md, built in lib/markdown/pages/static-pages.ts).
//
// Prices, credit allowances and agent counts are read from the modules
// /pricing and the homepage render, so this page cannot drift from them.
//
// House rules: short plain words, one idea per sentence, no dashes. Say
// "QA agents" for Superflow's checks and "Claude or Cursor" for a coding
// assistant. Every Superflow claim here matches the product or /pricing. The
// build column describes work, never a number we cannot source.

import { APP_URL, TIERS } from "@/components/pricing/pricing-data";
import {
  AI_CREDITS_INCLUDED,
  AI_CREDIT_PRICE_USD,
  SITE_AGENTS_PRICE_LABEL,
} from "@/components/pricing-2026/site-agents-data";
import { AGENTS, FIRST_SCAN_AGENT_COUNT } from "@/components/home-new-2026/content";

export const BUILD_VS_BUY_PATH = "/build-vs-buy";
export const BUILD_VS_BUY_TITLE = "Build vs Buy: Website QA Agents";
export const BUILD_VS_BUY_NAV_LABEL = "Build vs Buy";

export const START_FREE_HREF = APP_URL;
export const BOOK_DEMO_HREF = "/book-demo";
export const MCP_HREF = "/mcp";
export const PRICING_HREF = "/pricing";
export const COST_ANCHOR = "cost";

/** How many QA agents ship in Superflow, and how many run on a first scan. */
export const AGENT_COUNT = AGENTS.length;
export const FIRST_SCAN_COUNT = FIRST_SCAN_AGENT_COUNT;

/** The two figures the page leads with. Change them here and nowhere else. */
export const RUN_PAGES = 50;
export const RUN_PAGES_LABEL = `${RUN_PAGES}+ pages`;
export const RUN_TIME_LABEL = "under 4 minutes";
export const LIVE_SITES_LABEL = "15,000+";

/* ------------------------------------------------------------------ parts */

export type PartGroupId = "checks" | "infrastructure" | "upkeep" | "product";

export type PartGroup = {
  id: PartGroupId;
  label: string;
  /** One line under the group label: where this group sits in a build plan. */
  lead: string;
};

export const PART_GROUPS: readonly PartGroup[] = [
  { id: "checks", label: "The checks", lead: "The part a build plan covers." },
  { id: "infrastructure", label: "The infrastructure", lead: "The part a build plan leaves out." },
  { id: "upkeep", label: "The upkeep", lead: "The part with no end date." },
  { id: "product", label: "The product around it", lead: "The part your team and clients see." },
];

/** One thing a production QA run needs, whoever builds it. */
export type Part = {
  id: string;
  group: PartGroupId;
  name: string;
  /** What your team must build, decide and keep running. */
  build: string;
  /** What Superflow already does. */
  superflow: string;
  /** The build side in one line, for the part's card. */
  buildShort: string;
  /** The Superflow side in one line, for the part's card. */
  superflowShort: string;
};

export const PARTS: readonly Part[] = [
  {
    id: "checks",
    group: "checks",
    name: "Checks worth running",
    build: "Write a prompt for each check. Test it on pages that should pass and pages that should fail.",
    superflow: `${AGENT_COUNT} QA agents built in. ${FIRST_SCAN_COUNT} run on the first scan with no setup.`,
    buildShort: "A prompt for each check, tested on good and bad pages.",
    superflowShort: `${AGENT_COUNT} QA agents built in. ${FIRST_SCAN_COUNT} run on the first scan.`,
  },
  {
    id: "rendered",
    group: "checks",
    name: "Rendered page checks",
    build: "Judge the page as a browser draws it: text overlap at 375px, a clipped button, contrast over a photo.",
    superflow: "QA agents read every page in a real browser, on desktop and mobile.",
    buildShort: "Judge each page as a browser draws it.",
    superflowShort: "A real browser, on desktop and mobile.",
  },
  {
    id: "rules",
    group: "checks",
    name: "Your own rules",
    build: "Let a project manager add a brand or legal rule without waiting on a developer.",
    superflow: "Custom QA rules, written in plain words.",
    buildShort: "A way to add rules without a developer.",
    superflowShort: "Custom QA rules in plain words.",
  },
  {
    id: "fleet",
    group: "infrastructure",
    name: "Browser fleet",
    build: "Run headless Chrome in parallel. Patch each release, cap memory, and stop the runs that hang.",
    superflow: `Pages run side by side: ${RUN_PAGES_LABEL} in ${RUN_TIME_LABEL}.`,
    buildShort: "Headless Chrome in parallel, patched and capped.",
    superflowShort: `${RUN_PAGES_LABEL} in ${RUN_TIME_LABEL}.`,
  },
  {
    id: "discovery",
    group: "infrastructure",
    name: "Page discovery",
    build: "Read the sitemap, follow links, apply include and exclude patterns, and cap the crawl.",
    superflow: "Sitemap, links, or an exact page list, with include and exclude patterns.",
    buildShort: "A crawler with include and exclude patterns.",
    superflowShort: "Sitemap, links or an exact page list.",
  },
  {
    id: "access",
    group: "infrastructure",
    name: "Staging access",
    build: "Get past basic auth, password pages, login forms and SSO. Store those credentials safely.",
    superflow: "Basic auth, password, login form, SSO and bypass token. VPN staging on Enterprise.",
    buildShort: "Login handling and safe credential storage.",
    superflowShort: "Basic auth, password, login form, SSO or bypass token.",
  },
  {
    id: "triggers",
    group: "infrastructure",
    name: "Deploy triggers and schedules",
    build: "Receive deploy events from GitHub and Vercel, run a scheduler, and add a way to rerun by hand.",
    superflow: "Runs on each production deploy from GitHub or Vercel, on a daily or weekly schedule, or on demand.",
    buildShort: "Deploy hooks, a scheduler and reruns by hand.",
    superflowShort: "On deploy from GitHub or Vercel, on a schedule, or on demand.",
  },
  {
    id: "tokens",
    group: "infrastructure",
    name: "Model tokens",
    build: "Pay the model provider for every check on every page, on desktop and mobile, plus each retry and each rerun of your test set. Screenshots make each call long, so the bill grows with every page you add.",
    superflow: "Model spend is in the page price. You never see a token bill.",
    buildShort: "A token bill for every check, retry and rerun.",
    superflowShort: "In the page price. No token bill.",
  },
  {
    id: "changes",
    group: "infrastructure",
    name: "Change detection",
    build: "Store each version of each page, so the next run checks only what changed.",
    superflow: "Superflow skips unchanged pages, and they cost nothing.",
    buildShort: "Stored page versions, to find what changed.",
    superflowShort: "Unchanged pages are skipped and cost nothing.",
  },
  {
    id: "queue",
    group: "infrastructure",
    name: "Queues, retries and spend caps",
    build: "Queue the work, retry failures, time out stuck pages, and cap model spend before a retry loop runs all night.",
    superflow: "Included. You pay by the page, so you know the cost before a run starts.",
    buildShort: "A queue, retries, timeouts and a spend cap.",
    superflowShort: "Included. You pay by the page.",
  },
  {
    id: "noise",
    group: "upkeep",
    name: "False positive control",
    build: "Group one header bug found on 40 pages into one issue. Remember what the team rejected last month.",
    superflow: "Groups repeated header, nav and footer bugs once. Mark a finding Not an issue and it stays out.",
    buildShort: "Grouping of repeats, and a memory of rejections.",
    superflowShort: "Repeats grouped once. Rejected findings stay out.",
  },
  {
    id: "tuning",
    group: "upkeep",
    name: "Tuning and model changes",
    build: "Keep a test set of pages with known issues. Rerun it after each prompt edit and each model release.",
    superflow: `Tuned on reviews across ${LIVE_SITES_LABEL} websites. Keeping the QA agents accurate is our full-time work.`,
    buildShort: "A test set, rerun on each prompt and model change.",
    superflowShort: `Tuned on reviews across ${LIVE_SITES_LABEL} websites.`,
  },
  {
    id: "confirm",
    group: "upkeep",
    name: "Fix confirmation",
    build: "Rescan after each fix. Close the issue only when the page passes.",
    superflow: "Superflow rechecks each resolved issue on the next scan.",
    buildShort: "A rescan after each fix, before the issue closes.",
    superflowShort: "Each fix rechecked on the next scan.",
  },
  {
    id: "triage",
    group: "product",
    name: "Triage screen",
    build: "Build a place to accept, reject, assign and discuss each finding, pinned to its spot on the page.",
    superflow: "Findings pinned on the live page. Sync to Asana, ClickUp and Monday, with alerts in Slack.",
    buildShort: "A screen to accept, reject, assign and discuss.",
    superflowShort: "Findings pinned on the live page, synced to Asana, ClickUp and Monday.",
  },
  {
    id: "reports",
    group: "product",
    name: "Client reports",
    build: "Write a monthly report a client can read, with your logo, a share link and a PDF.",
    superflow: "Monthly reports with an agency view and a client view, your logo, a share link and a PDF.",
    buildShort: "A monthly report with your logo, a link and a PDF.",
    superflowShort: "Agency and client views, your logo, a share link and a PDF.",
  },
  {
    id: "history",
    group: "product",
    name: "History and visual diffs",
    build: "Keep screenshots of each version and show what changed between any two.",
    superflow: "Version history with side by side, overlay and split view diffs.",
    buildShort: "Screenshots of each version, and a diff.",
    superflowShort: "Side by side, overlay and split view diffs.",
  },
  {
    id: "handoff",
    group: "product",
    name: "Fix handoff",
    build: "Give Claude or Cursor a way to pull open issues with the selector and screenshot attached.",
    superflow: "An MCP server for Claude and Cursor. They fix the issue and Superflow rechecks it.",
    buildShort: "A way for Claude or Cursor to pull open issues.",
    superflowShort: "An MCP server for Claude and Cursor.",
  },
  {
    id: "security",
    group: "product",
    name: "Security review",
    build: "Keep each client's data apart, add SSO and an audit log, and pass the security review a client sends.",
    superflow: "SOC 2 Type II, with data encrypted in transit and at rest. Enterprise adds SAML SSO, audit logs and self-hosting.",
    buildShort: "Client data kept apart, SSO, an audit log.",
    superflowShort: "SOC 2 Type II. SAML SSO and self-hosting on Enterprise.",
  },
];

export const PART_COUNT = PARTS.length;
/** The parts a prototype has: the checks group. */
export const PROTOTYPE_PART_COUNT = PARTS.filter((part) => part.group === "checks").length;
export const REMAINING_PART_COUNT = PART_COUNT - PROTOTYPE_PART_COUNT;

/* ------------------------------------------------------------------- hero */

export const HERO_COPY = {
  eyebrow: "Build vs buy · Website QA agents",
  headline: "The prompt is the easy part.",
  subhead: `A prompt and a headless browser can check one page in an afternoon. Checking ${RUN_PAGES_LABEL} in ${RUN_TIME_LABEL} on every deploy, then sending a report a client can read, takes ${REMAINING_PART_COUNT} more parts. This page lists each one, prices the build, and says when to build anyway.`,
  primaryCta: { label: "Scan a site free", href: START_FREE_HREF },
  secondaryCta: { label: "Book a demo", href: BOOK_DEMO_HREF },
  tertiaryCta: { label: "Run your numbers", href: `#${COST_ANCHOR}` },
} as const;

/** The hero card: the same parts list, seen as a prototype or as Superflow. */
export const HERO_STACK = {
  title: "A production QA run",
  groupLabel: "Show the parts covered by",
  views: [
    { id: "prototype", label: "A prototype" },
    { id: "superflow", label: "Superflow" },
  ],
  covered: "Covered",
  missing: "Still to build",
} as const;

export type HeroStackView = (typeof HERO_STACK.views)[number]["id"];

/** "3 of 17 parts", for the hero card's counter. */
export function coveredLabel(covered: number): string {
  return `${covered} of ${PART_COUNT} parts`;
}

/* ---------------------------------------------------------------- metrics */

export type Metric = { id: string; value: string; label: string };

export const METRICS: readonly Metric[] = [
  { id: "speed", value: "Under 4 min", label: `for a run across ${RUN_PAGES_LABEL}` },
  { id: "sites", value: LIVE_SITES_LABEL, label: "websites run Superflow" },
  { id: "agents", value: String(AGENT_COUNT), label: `QA agents built in, ${FIRST_SCAN_COUNT} on the first scan` },
  { id: "price", value: `$${AI_CREDIT_PRICE_USD.toFixed(2)}`, label: "per page scanned, after the free pages" },
];

/* ------------------------------------------------------------------ parts */

export const PARTS_SECTION = {
  eyebrow: "What you would build",
  heading: `${PART_COUNT} parts make a run you can rely on.`,
  sub: `${PROTOTYPE_PART_COUNT} of them are the checks. The other ${REMAINING_PART_COUNT} are what your team must decide, build and keep running.`,
  columns: { part: "Part", build: "If you build it", superflow: "In Superflow today" },
  /** Labels over the map: which parts a build plan counts, and which it misses. */
  map: {
    label: "The parts of a production QA run, by group",
    covered: `A build plan covers these ${PROTOTYPE_PART_COUNT}`,
    leftOut: `and leaves out these ${REMAINING_PART_COUNT}`,
  },
} as const;

/** The group the parts map opens on: the first one a build plan leaves out. */
export const DEFAULT_PART_GROUP: PartGroupId = "infrastructure";

/** "3 parts": how many parts a group holds. */
export function partCountLabel(count: number): string {
  return count === 1 ? "1 part" : `${count} parts`;
}

/* ------------------------------------------------------------------ speed */

export const SPEED_SECTION = {
  eyebrow: "Speed",
  heading: `${RUN_PAGES_LABEL} in ${RUN_TIME_LABEL}.`,
  sub: "Teams skip a check that takes half an hour. They use one that ends before they have read the deploy notice.",
  points: [
    {
      title: "Pages run side by side",
      body: "Superflow opens many browsers at once. A simple script opens one page, waits, then opens the next.",
    },
    {
      title: "One run covers every check",
      body: `The ${FIRST_SCAN_COUNT} first-scan QA agents read each page on desktop and mobile in the same run.`,
    },
    {
      title: "Later runs are shorter",
      body: "Superflow skips pages that have not changed since the last run.",
    },
  ],
  sum: "Do the sum for your own script: pages times seconds a page. At 30 seconds a page, one page at a time, 50 pages takes 25 minutes.",
  card: {
    title: "Run on deploy",
    running: "Checking",
    done: "Done",
    pagesLabel: "pages checked",
    cleanLabel: "clean",
    issuesLabel: "with issues",
    footer: `${RUN_PAGES_LABEL}, ${RUN_TIME_LABEL}`,
  },
} as const;

/* ------------------------------------------------------------------- data */

export type DataPoint = { id: string; title: string; body: string };

export const DATA_SECTION = {
  eyebrow: "Accuracy",
  heading: `Live on ${LIVE_SITES_LABEL} websites.`,
  sub: "Teams mute a check that fires on every page. Telling a real bug from noise takes reviews, and one team sees only its own sites.",
} as const;

export const DATA_POINTS: readonly DataPoint[] = [
  {
    id: "reviews",
    title: "Every review teaches the QA agents",
    body: `Teams on ${LIVE_SITES_LABEL} websites accept and reject findings each day. Each decision shows the QA agents what counts as a bug.`,
  },
  {
    id: "range",
    title: "More kinds of site than one team meets",
    body: "Webflow, WordPress, Shopify, Framer and hand-built sites each break in their own way. Superflow runs on all of them.",
  },
  {
    id: "memory",
    title: "Memory for each client",
    body: "Superflow keeps each client's rules and exceptions across every run, so a rejected finding stays rejected.",
  },
  {
    id: "focus",
    title: "This is all we build",
    body: "Model releases, browser updates and new kinds of false positive are our work each week. In a build they are a side task for your team.",
  },
];

/* ------------------------------------------------------------------- cost */

const GROWTH_TIER = TIERS.find((tier) => tier.id === "growth");
/** Growth seat price billed yearly, USD a month. Read from /pricing's data. */
export const SEAT_PRICE_USD = Number(GROWTH_TIER?.annualPrice ?? "24");
export const PLAN_NAME = GROWTH_TIER?.name ?? "Growth";
export const INCLUDED_PAGES = AI_CREDITS_INCLUDED.growth;
export const PAGE_PRICE_USD = AI_CREDIT_PRICE_USD;

export type CostFieldId = "engineers" | "months" | "salary" | "upkeep" | "tokens" | "seats" | "pages";

export type CostField = {
  id: CostFieldId;
  label: string;
  hint: string;
  min: number;
  max: number;
  step: number;
  initial: number;
  unit: "count" | "months" | "usd" | "usd-page" | "percent" | "pages";
};

/**
 * The calculator's inputs. Starting values sit at the low end of what other
 * build vs buy write-ups assume (a $150,000 engineer, 10 to 20% upkeep), so
 * the build side is not padded. The model cost per page is a low estimate
 * too: every check on one page, desktop and mobile, with screenshots.
 */
export const COST_FIELDS: readonly CostField[] = [
  { id: "engineers", label: "Engineers on the build", hint: "People working on it full time.", min: 1, max: 6, step: 1, initial: 2, unit: "count" },
  { id: "months", label: "Months to a first production run", hint: "Not the demo. The run your team trusts.", min: 1, max: 12, step: 1, initial: 3, unit: "months" },
  { id: "salary", label: "Cost of one engineer a year", hint: "Salary plus overhead.", min: 80000, max: 300000, step: 10000, initial: 150000, unit: "usd" },
  { id: "upkeep", label: "Upkeep after launch", hint: "Share of one engineer's time.", min: 0, max: 50, step: 5, initial: 15, unit: "percent" },
  { id: "tokens", label: "Model tokens per page", hint: "Every check on one page, desktop and mobile.", min: 0.02, max: 1, step: 0.02, initial: 0.1, unit: "usd-page" },
  { id: "seats", label: "Team seats in Superflow", hint: "Guests and clients are free.", min: 1, max: 50, step: 1, initial: 5, unit: "count" },
  { id: "pages", label: "Pages scanned a month", hint: "Changed pages only. Both sides use this.", min: 50, max: 5000, step: 50, initial: 500, unit: "pages" },
];

export type CostInputs = Record<CostFieldId, number>;

export const COST_INITIAL: CostInputs = COST_FIELDS.reduce(
  (inputs, field) => ({ ...inputs, [field.id]: field.initial }),
  {} as CostInputs,
);

export type CostResult = {
  /** Engineer cost until the first production run. */
  buildCost: number;
  /** Upkeep for the months of year one that follow the build. */
  upkeepYearOne: number;
  buildYearOne: number;
  /** Model tokens for the months of year one that follow the build. */
  tokensYearOne: number;
  /** Model tokens for each full year after. */
  tokensLaterYears: number;
  /** Upkeep plus model tokens, each full year after. */
  buildLaterYears: number;
  seatsYear: number;
  extraPages: number;
  pagesYear: number;
  buyYear: number;
  /** Build year one minus Superflow year one. Negative when building costs less. */
  difference: number;
};

/**
 * Year-one cost of a build beside a year of Superflow. Plain arithmetic, shown
 * line by line on the page so a reader can check it.
 *
 * Model tokens start once the build reaches production, so year one counts
 * only the months after it.
 *
 * @param inputs - The seven calculator values.
 * @returns Each line of the working, in whole dollars.
 */
export function computeCost(inputs: CostInputs): CostResult {
  try {
    const months = Math.min(12, Math.max(0, inputs.months));
    const buildCost = Math.round((inputs.engineers * inputs.salary * months) / 12);
    const upkeepYearOne = Math.round((inputs.salary * (inputs.upkeep / 100) * (12 - months)) / 12);
    const tokensYearOne = Math.round(inputs.pages * inputs.tokens * (12 - months));
    const tokensLaterYears = Math.round(inputs.pages * inputs.tokens * 12);
    const buildLaterYears = Math.round(inputs.salary * (inputs.upkeep / 100)) + tokensLaterYears;
    const seatsYear = Math.round(inputs.seats * SEAT_PRICE_USD * 12);
    const extraPages = Math.max(0, inputs.pages - INCLUDED_PAGES);
    const pagesYear = Math.round(extraPages * PAGE_PRICE_USD * 12);
    const buildYearOne = buildCost + upkeepYearOne + tokensYearOne;
    const buyYear = seatsYear + pagesYear;
    return {
      buildCost,
      upkeepYearOne,
      tokensYearOne,
      tokensLaterYears,
      buildYearOne,
      buildLaterYears,
      seatsYear,
      extraPages,
      pagesYear,
      buyYear,
      difference: buildYearOne - buyYear,
    };
  } catch {
    return {
      buildCost: 0,
      upkeepYearOne: 0,
      tokensYearOne: 0,
      tokensLaterYears: 0,
      buildYearOne: 0,
      buildLaterYears: 0,
      seatsYear: 0,
      extraPages: 0,
      pagesYear: 0,
      buyYear: 0,
      difference: 0,
    };
  }
}

/** "$103,125": whole US dollars with thousands separators. */
export function formatUsd(value: number): string {
  try {
    return `$${Math.round(value).toLocaleString("en-US")}`;
  } catch {
    return `$${value}`;
  }
}

export const COST_SECTION = {
  eyebrow: "Cost",
  heading: "Run your numbers.",
  sub: "Change any input. The sum is below the totals, line by line.",
  buildLabel: "Build it",
  buyLabel: "Superflow",
  yearOne: "in year one",
  eachYear: "a year",
  laterYears: "a year after that",
  workingTitle: "The working",
  leftOut:
    "Left out of the build: browser hosting, and any part of the list above you add later. Left out of both: the time your team spends reading findings, which you spend either way.",
  planNote: `Superflow priced on ${PLAN_NAME}, billed yearly: $${SEAT_PRICE_USD} a seat a month, ${INCLUDED_PAGES} pages a month included, then ${SITE_AGENTS_PRICE_LABEL}.`,
  pricingCta: { label: "See all plans", href: PRICING_HREF },
} as const;

/* ---------------------------------------------------------- when to build */

export type BuildCase = { id: string; title: string; body: string };

export const BUILD_CASES_SECTION = {
  eyebrow: "The other side",
  heading: "When you should build it.",
  sub: "Buying is not always right. Build when one of these is true.",
} as const;

export const BUILD_CASES: readonly BuildCase[] = [
  {
    id: "product",
    title: "Checking sites is what you sell",
    body: "If QA tooling is your product, own every part of it. Nobody else should hold your roadmap.",
  },
  {
    id: "small",
    title: "You need one check on one site",
    body: "A script and a cron job will do. You do not need a platform for that, ours included.",
  },
  {
    id: "private",
    title: "The check needs data only you hold",
    body: "A rule that reads your own systems belongs in your code, next to that data.",
  },
];

export const BOTH_CARD = {
  title: "Or keep your scripts and add Superflow",
  body: "Your checks stay in your repo. Send what they find into Superflow over MCP or the API, and it sits with the rest: pinned on the page, in the client report, rechecked after the fix.",
  cta: { label: "See the MCP server", href: MCP_HREF },
} as const;

/* -------------------------------------------------------------------- faq */

export type BuildVsBuyFaq = { question: string; answer: string };

export const FAQ_HEADING = "Questions before you decide";
export const FAQ_CONTACT_PROMPT = "Planning a build and want a second view?";
export const FAQ_CONTACT_CTA = { label: "Book a demo", href: BOOK_DEMO_HREF } as const;

export const BUILD_VS_BUY_FAQ: readonly BuildVsBuyFaq[] = [
  {
    question: "Can Claude Code or Cursor build this for us in a day?",
    answer: `It can write the first version in a day: a browser, a prompt and a loop. AI made that part cheap. It did not make the other ${REMAINING_PART_COUNT} parts cheap to run, and those are where the time goes after week one.`,
  },
  {
    question: "How long does a Superflow run take?",
    answer: `A run across ${RUN_PAGES_LABEL} finishes in ${RUN_TIME_LABEL}. Later runs skip pages that have not changed, so they take less.`,
  },
  {
    question: "What does Superflow cost next to a build?",
    answer: `Starting is free. ${PLAN_NAME} is $${SEAT_PRICE_USD} a seat a month billed yearly, with ${INCLUDED_PAGES} scanned pages a month included and ${SITE_AGENTS_PRICE_LABEL} after that. Use the calculator on this page to set that beside your own build estimate.`,
  },
  {
    question: "We already built some checks. Do we throw them away?",
    answer: "No. Keep them. Send their findings into Superflow over MCP or the API, and your team works one list.",
  },
  {
    question: "Can Superflow reach staging behind a login?",
    answer: "Yes. It supports basic auth, password pages, login forms, SSO and bypass tokens. Staging behind a VPN is available on Enterprise.",
  },
  {
    question: "Can we add checks of our own?",
    answer: "Yes. Write a custom QA rule in plain words, such as a brand rule or a legal line that must appear, and Superflow runs it with the rest.",
  },
  {
    question: "Can we run it in our own cloud?",
    answer: "Yes, on Enterprise, which also adds SAML SSO and audit logs.",
  },
];

/* -------------------------------------------------------------- final ask */

export const FINAL_ASK = {
  heading: "See a full run before you plan a build.",
  sub: "The first scan is free and needs no setup. Set its results beside your build plan.",
  primaryCta: { label: "Scan a site free", href: START_FREE_HREF },
  secondaryCta: { label: "Book a demo", href: BOOK_DEMO_HREF },
  smallPrint: "No credit card required.",
} as const;

/* ------------------------------------------------------------------- seo */

export const BUILD_VS_BUY_DESCRIPTION = `Should you build website QA agents in-house? See the ${PART_COUNT} parts behind a production run, a cost calculator with open math, and when building is the right call.`;
