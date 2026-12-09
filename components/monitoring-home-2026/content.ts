// Copy for the monitoring homepage, which was the homepage from Dec 1 to
// Dec 8, 2026 and is kept, noindex, at /home-backup-8-dec
// (app/home-backup-8-dec/page.tsx). Kept in one module so the page and its
// Markdown copy (lib/markdown/pages/static-pages.ts) read the same words.
// Drafted at /monitoring-home-page, which redirects to /.
//
// The idea the page sells: uptime tools only check that the server answers.
// Superflow reads every page, flags what is wrong on it, and tells the agency
// before the client finds it.
//
// House rules, same as the homepage: one idea per sentence, short words, no em
// dashes, no narrative. Say "checking", not a longer word for it. Never put a
// precision number or a retainer price on the page. Never promise that a site
// is compliant: Superflow flags gaps, people decide.
//
// Facts checked against the portal (superflow_portal_v2), Nov 2026:
// - Site Care runs Daily or Weekly (default Daily). Client reports are
//   monthly. Change History snapshots run daily, weekly or monthly.
// - Uptime looks at the home page every 5 minutes and flags the site as down
//   after two misses in a row. The portal has no "site is down" alert channel.
// - "Mark fixed" starts a rescan that confirms the fix (Site Care only).
// - Custom checks are plain-language prompts; a checklist can be imported
//   from a PDF or CSV.
// - OPEN: the portal ships no cookie consent, privacy policy or claims check.
//   The live homepage lists a Compliance agent. Confirm it exists in the
//   backend, or sell these as custom checks, before this page ships.

import { AGENTS } from "@/components/home-new-2026/content";
import { AI_CREDITS_INCLUDED } from "@/components/pricing-2026/site-agents-data";

/** Where the page lives now: the backup of the Dec 8 homepage. */
export const MONITORING_HOME_PATH = "/home-backup-8-dec";

/** Where this page was drafted. Redirects to /, the current homepage. */
export const MONITORING_HOME_DRAFT_PATH = "/monitoring-home-page";

export const PAGE_TITLE = "Monitoring for agency client sites";
export const PAGE_DESCRIPTION =
  "Superflow monitors your client sites for compliance, legal, content, and UX issues, and tells you before your client finds them. Add a site by its URL. Nothing to install.";

export const HERO_HEADLINE_LINES: readonly string[] = [
  "Catch site issues",
  "before your customers do",
];

export const HERO_SUBHEAD =
  "Superflow monitors your client sites for compliance, legal, content, and UX issues.";

/* ------------------------------------------------------------------ hero */

/** The sample client site the hero checks. */
export const HERO_SITE = "harborlaw.com";

/** How many pages the hero check covers. */
export const HERO_PAGES_CHECKED = 48;

/** Where the hero's issues are sent. */
export const HERO_ALERT_CHANNEL = "#harbor-law";

export type HeroIssue = {
  tone: FeedTone;
  kind: string;
  issue: string;
  /** The one issue that comes back fixed at the end of the loop. */
  fixed?: boolean;
};

/**
 * What the hero check finds, top of the page to the bottom. The visual pins
 * each one to a spot on the sample page in this order.
 */
export const HERO_ISSUES: readonly HeroIssue[] = [
  { tone: "content", kind: "Content", issue: "Sale that ended Aug 31 is still live" },
  { tone: "ux", kind: "UX", issue: "Book button opens a 404", fixed: true },
  { tone: "legal", kind: "Legal", issue: "Privacy policy link is dead" },
  { tone: "compliance", kind: "Compliance", issue: "Cookie banner gone after a deploy" },
];

/* ------------------------------------------------- uptime tools miss it */

export const UP_HEADING = "Uptime tools miss what is on the page";
export const UP_SUB =
  "They check that the server answers. Superflow reads every page and flags what is wrong on it.";

/** What an uptime check reports for the sample site. All green. */
export const UPTIME_ROWS: readonly { label: string; value: string }[] = [
  { label: "Status", value: "200 OK" },
  { label: "Uptime this month", value: "100%" },
  { label: "Response time", value: "212 ms" },
];

/**
 * What Superflow found on the same site, the same morning, top of the page to
 * the bottom. Short, because each one is pinned on a small sample page.
 */
export const SAME_SITE_FINDINGS: readonly { tone: FeedTone; kind: string; issue: string }[] = [
  { tone: "content", kind: "Content", issue: "Offer ended in August" },
  { tone: "ux", kind: "UX", issue: "Form fails to send" },
  { tone: "legal", kind: "Legal", issue: "Terms link is dead" },
  { tone: "compliance", kind: "Compliance", issue: "No cookie banner" },
];

/* ------------------------------------------------------- what it watches */

export type WatchArea = {
  id:
    | "compliance"
    | "legal"
    | "content"
    | "ux"
    | "accessibility"
    | "search"
    | "brand"
    | "speed"
    | "custom";
  title: string;
  line: string;
  /** Sample findings, written the way a finding reads in the app. */
  examples: readonly string[];
};

/** The kind of issue. Picks the color of its tag and dot. */
export type FeedTone = WatchArea["id"];

/** One color per kind of issue, shared by the hero and every section. */
export const AREA_COLORS: Readonly<Record<FeedTone, string>> = {
  compliance: "#1d5fd1",
  legal: "#6d3fd6",
  content: "#b45309",
  ux: "#c8265a",
  accessibility: "#0f7a55",
  search: "#0e7490",
  brand: "#c2410c",
  speed: "#4b5563",
  custom: "#111111",
};

export const WATCH_HEADING = "What Superflow watches for";
export const WATCH_SUB = `${AGENTS.length} agents cover the basics. Write your own checks for the rest.`;

/** The tag a custom check carries on the page. */
export const CUSTOM_CHECK_TAG = "Your check";

export const WATCH_AREAS: readonly WatchArea[] = [
  {
    id: "compliance",
    title: "Compliance",
    line: "The rules a site must follow to collect data.",
    examples: [
      "No cookie banner on 14 pages",
      "Contact form has no consent box",
      "Emails exposed in the page source",
    ],
  },
  {
    id: "legal",
    title: "Legal",
    line: "Words and assets that put your client at risk.",
    examples: [
      "Privacy policy link returns 404",
      "“Guaranteed results” on the services page",
      "Stock photo with a watermark",
    ],
  },
  {
    id: "content",
    title: "Content",
    line: "Copy that is wrong, out of date, or unfinished.",
    examples: [
      "Typo in the homepage headline",
      "Placeholder text on a live page",
      "An offer that ended last month",
    ],
  },
  {
    id: "ux",
    title: "UX",
    line: "Anything that stops a visitor finishing a task.",
    examples: [
      "Dead links and broken buttons",
      "Text clipped on phone",
      "Forms that fail to send",
    ],
  },
  {
    id: "accessibility",
    title: "Accessibility",
    line: "Checked against WCAG 2.2 AA.",
    examples: [
      "Text with too little contrast",
      "Images with no alt text",
      "Form fields with no labels",
    ],
  },
  {
    id: "search",
    title: "SEO and AI search",
    line: "What Google and AI tools can read.",
    examples: [
      "Pages with no title or meta",
      "No schema on service pages",
      "No sitemap or llms.txt",
    ],
  },
  {
    id: "brand",
    title: "Brand",
    line: "Pages that drift from the brand guide.",
    examples: [
      "A color that is not in the guide",
      "The wrong font on the pricing page",
      "The build no longer matches Figma",
    ],
  },
  {
    id: "speed",
    title: "Speed and scripts",
    line: "Slow pages, and scripts nobody meant to add.",
    examples: [
      "Layout shift on load",
      "A 4 MB hero image",
      "A new script from an unknown host",
    ],
  },
  {
    id: "custom",
    title: "Your own checks",
    line: "Anything else, written in plain words.",
    examples: [
      "License number missing from the footer",
      "\u201cBest in town\u201d on the services page",
      "Book now skips the scheduler",
      "Phone number differs on 2 location pages",
    ],
  },
];

/* --------------------------------------------------------- when it checks */

export type Cadence = { id: "uptime" | "pages" | "changes" | "diff"; when: string; line: string };

export const CADENCE_HEADING = "It checks on its own";
export const CADENCE_SUB = "Set it once per site.";

export const CADENCE: readonly Cadence[] = [
  {
    id: "uptime",
    when: "Every 5 minutes",
    line: "Checks the home page answers. Two misses in a row mark it down.",
  },
  {
    id: "pages",
    when: "Daily or weekly",
    line: "Every page, with every agent you turned on.",
  },
  {
    id: "changes",
    when: "After each change",
    line: "When a page changes or you deploy, the checks run again.",
  },
  {
    id: "diff",
    when: "Side by side",
    line: "See what changed since the last check, page by page.",
  },
];

/* ------------------------------------------------- when something breaks */

export type LoopStep = { title: string; line: string };

export const LOOP_HEADING = "When something breaks";

export const LOOP_STEPS: readonly LoopStep[] = [
  { title: "Found", line: "By an agent, on the live page." },
  { title: "Pinned", line: "With a screenshot." },
  { title: "Sent", line: "To Slack, email, Asana, ClickUp, or Monday." },
  { title: "Fixed", line: "Fix it, or copy the fix into Claude or Cursor." },
  { title: "Checked again", line: "Mark it fixed. A rescan confirms it and closes it." },
];

/* ----------------------------------------------------------- your rules */

export const RULES_HEADING = "Your checklist, checked on every run";
export const RULES_SUB =
  "Write a rule in plain words, or import your checklist from a PDF or CSV.";

/** A sample custom check: the rule, how many pages it runs on, which fail. */
export type Rule = { rule: string; total: number; failing: readonly string[] };

export const RULES: readonly Rule[] = [
  { rule: "No page says \u201cguaranteed\u201d or \u201cbest in town\u201d.", total: 48, failing: ["/services", "/about"] },
  { rule: "Every page shows our license number in the footer.", total: 48, failing: [] },
  { rule: "Each location page lists the same phone and hours.", total: 6, failing: ["/locations/uptown"] },
  { rule: "Every \u201cBook now\u201d button opens the scheduler.", total: 12, failing: [] },
];

/* ---------------------------------------------------------------- report */

export const REPORT_HEADING = "Show clients the work they pay for";

export const REPORT_POINTS: readonly string[] = [
  "One score, and how it moved",
  "Issues found, fixed, and checked again",
  "Before and after screenshots",
  "Your logo, not ours",
  "Sent each month on its own, or by hand",
];

/* --------------------------------------------------------------- compare */

/** What an agency uses today, where it falls short, and our answer. */
export type Alternative = { name: string; gap: string; answer: string };

export const ALTERNATIVES: readonly Alternative[] = [
  {
    name: "Uptime monitors",
    gap: "Say the site is down. Never that it is wrong.",
    answer: "Checks what the page says, and that it loads.",
  },
  {
    name: "Free scanners",
    gap: "One page, one check, no history.",
    answer: "Every page, every run, with history.",
  },
  {
    name: "A QA pass each month",
    gap: "Slow, and a month can pass before anyone looks.",
    answer: "Checks daily or weekly, and again after each change.",
  },
  {
    name: "Enterprise tools",
    gap: "Annual contracts and a long sales cycle.",
    answer: "Start free. No sales call.",
  },
];

/* ------------------------------------------------------------------- FAQ */

export type MonitoringHomeFaq = { question: string; answer: string };

/** FAQ for this page. The price answer is filled in by the caller. */
export function buildMonitoringHomeFaq(priceLabel: string): MonitoringHomeFaq[] {
  return [
    {
      question: "What does Superflow monitor?",
      answer:
        "Compliance, legal, content, UX, accessibility, SEO, brand, speed, and security issues. You choose which agents run on each site.",
    },
    {
      question: "How is this different from an uptime monitor?",
      answer:
        "An uptime monitor tells you the server answered. Superflow reads each page and flags what is wrong on it. It checks uptime too.",
    },
    {
      question: "How often does it check?",
      answer:
        "Uptime every 5 minutes. Every page daily or weekly, your pick. When a page changes, the checks run again.",
    },
    {
      question: "Does it make a site compliant?",
      answer:
        "No tool can promise that. Superflow flags the common gaps so your team and your client can act. Accessibility still needs a person to test by hand too.",
    },
    {
      question: "Can it check our own rules?",
      answer: "Yes. Write a rule in plain words, or import your checklist from a PDF or CSV. Superflow checks every page for it.",
    },
    {
      question: "Where do alerts go?",
      answer: "Slack, email, Asana, ClickUp, or Monday. Each issue comes with a screenshot.",
    },
    {
      question: "Do I need to install anything?",
      answer: "No. Add a site by its URL. Agents check the live site from the outside.",
    },
    {
      question: "What does it cost?",
      answer: `Free to start, no credit card. Unchanged pages and human reviews use 0 credits. Starter includes ${AI_CREDITS_INCLUDED.starter} free AI page credits, Growth includes ${AI_CREDITS_INCLUDED.growth} credits/month, and Scale includes ${AI_CREDITS_INCLUDED.scale} credits/month, with extra pages scanned at ${priceLabel}.`,
    },
  ];
}
