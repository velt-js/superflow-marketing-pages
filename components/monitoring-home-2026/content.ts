// Copy for /monitoring-home-page, a draft homepage that leads with monitoring.
// Kept in one module so the page and its Markdown copy
// (lib/markdown/pages/static-pages.ts) read the same words.
//
// The idea the page sells: a site can be up and still wrong. Uptime tools
// check that the server answers. Superflow reads the page, the way the
// client's customers and lawyers would, and tells the agency first.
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
import { CARE_SITES_INCLUDED } from "@/components/pricing-2026/site-agents-data";

export const MONITORING_HOME_PATH = "/monitoring-home-page";

export const PAGE_TITLE = "Monitoring for agency client sites";
export const PAGE_DESCRIPTION =
  "Superflow monitors your client sites for compliance, legal, content, and UX issues, and tells you before your client finds them. Add a site by its URL. Nothing to install.";

export const HERO_HEADLINE_LINES: readonly string[] = [
  "Catch site issues",
  "before your clients do",
];

export const HERO_SUBHEAD =
  "Superflow monitors your client sites for compliance, legal, content, and UX issues. You hear about each one first.";

/* ------------------------------------------------------------- hero feed */

/** The kind of issue, which picks the tag color in the hero feed. */
export type FeedTone = "compliance" | "legal" | "content" | "ux" | "accessibility";

export type FeedItem = {
  tone: FeedTone;
  kind: string;
  issue: string;
  site: string;
  when: string;
  status: string;
  fixed?: boolean;
};

/** How many client sites the hero agency watches. All of them are up. */
export const HERO_FEED_SITES_UP = 12;

/** One agency's week. Every site was up; these are what Superflow caught. */
export const HERO_FEED: readonly FeedItem[] = [
  {
    tone: "compliance",
    kind: "Compliance",
    issue: "Cookie banner gone from 14 pages",
    site: "harborlaw.com",
    when: "Tue, after a deploy",
    status: "Sent to Slack",
  },
  {
    tone: "legal",
    kind: "Legal",
    issue: "Privacy policy link returns 404",
    site: "brightsmile.com/contact",
    when: "Wed 6:02",
    status: "In ClickUp",
  },
  {
    tone: "content",
    kind: "Content",
    issue: "“Summer sale ends Aug 31” is still live",
    site: "peakfitstudio.com/offers",
    when: "Thu 6:00",
    status: "In Asana",
  },
  {
    tone: "ux",
    kind: "UX",
    issue: "Book button cut off on phone",
    site: "brightsmile.com",
    when: "Mon 9:14",
    status: "Fixed and checked",
    fixed: true,
  },
  {
    tone: "accessibility",
    kind: "Accessibility",
    issue: "Checkout fields have no labels",
    site: "oakandiron.co/checkout",
    when: "Fri 6:00",
    status: "New",
  },
];

/* ------------------------------------------------------ up is not right */

export const UP_HEADING = "Up is not the same as right";
export const UP_SUB =
  "Uptime tools check that the server answers. Superflow reads the page, the way your client's customers and lawyers do.";

/** What an uptime check reports for the sample site. All green. */
export const UPTIME_ROWS: readonly { label: string; value: string }[] = [
  { label: "Status", value: "200 OK" },
  { label: "Uptime this month", value: "100%" },
  { label: "Response time", value: "212 ms" },
];

/** What Superflow found on the same site, the same morning. */
export const SAME_SITE_FINDINGS: readonly { tone: FeedTone; kind: string; issue: string }[] = [
  { tone: "compliance", kind: "Compliance", issue: "No cookie banner on 14 pages" },
  { tone: "legal", kind: "Legal", issue: "Terms link in the footer is dead" },
  { tone: "content", kind: "Content", issue: "Offer that ended in August" },
  { tone: "ux", kind: "UX", issue: "Contact form fails to send" },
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
    | "speed";
  title: string;
  line: string;
  /** Sample findings, written the way a finding reads in the app. */
  examples: readonly string[];
};

export const WATCH_HEADING = "What Superflow watches for";
export const WATCH_SUB = `${AGENTS.length} agents cover the site. Turn each one on or off per site.`;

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
];

/* --------------------------------------------------------- when it checks */

export type Cadence = { id: "uptime" | "pages" | "changes" | "diff"; when: string; line: string };

export const CADENCE_HEADING = "It checks on its own";
export const CADENCE_SUB = "Set it once per site. Change it any time.";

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
export const LOOP_SUB = "No spreadsheet. No screenshots taken by hand.";

export const LOOP_STEPS: readonly LoopStep[] = [
  { title: "Found", line: "An agent finds the issue on the live page." },
  { title: "Pinned", line: "It pins the issue there, with a screenshot." },
  { title: "Sent", line: "To Slack, email, Asana, ClickUp, or Monday." },
  { title: "Fixed", line: "Fix it, or copy the fix into Claude or Cursor." },
  { title: "Checked again", line: "Mark it fixed. A rescan confirms it and closes it." },
];

/* ----------------------------------------------------------- your rules */

export const RULES_HEADING = "Your checklist, checked on every run";
export const RULES_SUB =
  "Write a rule in plain words, or import your checklist from a PDF or CSV. Superflow checks every page for it.";

/** Sample rules an agency might add, with how many pages pass. */
export const RULES: readonly { rule: string; passed: number; total: number }[] = [
  { rule: "Every page shows our license number in the footer.", passed: 48, total: 48 },
  { rule: "No page says “guaranteed” or “best in town”.", passed: 46, total: 48 },
  { rule: "Every “Book now” button opens the scheduler.", passed: 12, total: 12 },
  { rule: "Each location page lists the same phone and hours.", passed: 5, total: 6 },
];

/* ---------------------------------------------------------------- report */

export const REPORT_HEADING = "Show clients the work they pay for";
export const REPORT_SUB =
  "When care works, nothing seems to happen. The report shows what did.";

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
    answer: "Checks what the page says, not just that it loads.",
  },
  {
    name: "Free scanners",
    gap: "One page, one check, no history.",
    answer: "Every page, every run, with history.",
  },
  {
    name: "A QA pass each month",
    gap: "Slow, and a month can pass before anyone looks.",
    answer: "Checks every day, and again after each change.",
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
      answer: `Free to start, no credit card. Every site gets basic monitoring for free. Full monitoring is ${priceLabel}. Growth includes ${CARE_SITES_INCLUDED.growth} site and Scale includes ${CARE_SITES_INCLUDED.scale}.`,
    },
  ];
}
