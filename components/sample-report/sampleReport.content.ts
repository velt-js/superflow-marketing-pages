// The dummy data for /site-care-sample-report: one site-care report for a
// made-up dental practice, laid out the way the real Superflow report is.
// The page and its Markdown copy (lib/markdown/pages/static-pages.ts) both
// read this file, so the numbers on the two cannot drift.
//
// Every name, page and number here is made up.
//
// House rules: short plain words, one idea per sentence, no dashes.

import { SAMPLE_AGENCY, SAMPLE_CLIENT, SAMPLE_SITE } from "@/components/new-home-stack-4-dec/content";
import { SIGNUP_URL } from "@/lib/use-case-types";

export const SAMPLE_REPORT_PATH = "/site-care-sample-report";

export const REPORT_PAGE_TITLE = "Sample site care report";
export const REPORT_PAGE_DESCRIPTION = `A sample Superflow site care report for ${SAMPLE_CLIENT}, with made-up data: scores from seven agents, uptime, and every issue with where it is and how to fix it.`;

/** The strip above the report: what this page is, and where to go next. */
export const REPORT_INTRO = {
  label: "Sample report",
  note: "Made-up data for a sample client site.",
  cta: { label: "Get a report for your site", href: SIGNUP_URL },
} as const;

export const REPORT_SITE = { name: SAMPLE_CLIENT, domain: SAMPLE_SITE, agency: SAMPLE_AGENCY } as const;

/** The version this report shows, and the ones before it. */
export const REPORT_VERSION = 13;
export const REPORT_CHECKED = "Checked 1h ago";
export const COMPARE_LABEL = "Compare version";
/** Shown when the version or compare button is pressed: this sample has one version. */
export const WORKSPACE_NOTE = "In your own reports this picks a version, or compares two side by side. This sample has one.";
export const BACK_HOME = "Back to the home page";
export const VERSION_LABEL = (n: number) => `Version ${n}`;

/* ---------------------------------------------------------------- agents */

export type Severity = "broken" | "suggestion";

/** One place an issue shows up: a page, and which part of it. */
export type IssueSpot = {
  path: string;
  /** What the highlight sits on, in the page preview (see SitePreview). */
  target: PreviewTarget;
};

export type IssueComment = { who: string; kind: "agent" | "team"; time: string; text: string };

export type Issue = {
  id: string;
  severity: Severity;
  title: string;
  /** How many times it shows up, across how many pages. */
  count: number;
  pages: number;
  /** The kind of problem, as the Where tab groups it. */
  problem: string;
  fix: string;
  /** The text "Copy fix" puts on the clipboard: a prompt for a coding agent. */
  prompt: string;
  spots: IssueSpot[];
  comments: IssueComment[];
};

export type Agent = {
  id: string;
  name: string;
  score: number;
  /** One line under the agent's name when its section is open. */
  about: string;
  issues: Issue[];
  /** Checks this agent ran that passed. */
  passing: string[];
};

/** Parts of the sample site a highlight can sit on. */
export type PreviewTarget =
  | "eyebrow"
  | "subhead"
  | "book"
  | "guide"
  | "phone"
  | "card1"
  | "card2"
  | "card3"
  | "footerLink"
  | "title";

export const AGENTS: readonly Agent[] = [
  {
    id: "accessibility",
    name: "Accessibility Checker",
    score: 99,
    about: "WCAG 2.2 AA automated checks. Manual testing is still needed for full compliance.",
    issues: [
      {
        id: "contrast",
        severity: "broken",
        title: "This text is too faint against its background, so people with low vision cannot read it.",
        count: 21,
        pages: 14,
        problem: "Text has low contrast",
        fix: "WCAG 2.2 SC 1.4.3 Contrast (Minimum): make the text or the background darker or lighter until the ratio is at least 4.5:1 (3:1 for large text: 18pt, or 14pt bold).",
        prompt:
          "Raise the contrast of the date and excerpt text on the blog cards to at least 4.5:1 against the card background. Keep the same hue; darken the text.",
        spots: [
          { path: "/blog", target: "card1" },
          { path: "/blog/your-childs-first-dental-visit", target: "subhead" },
          { path: "/blog/tips-for-dental-anxiety", target: "subhead" },
          { path: "/", target: "eyebrow" },
        ],
        comments: [
          { who: "Accessibility Checker", kind: "agent", time: "1h ago", text: "Found on 14 pages. The blog cards account for 12 of them." },
          { who: "Designer", kind: "team", time: "40m ago", text: "Darkening the card text to #4a5a55. Pushing today." },
        ],
      },
      {
        id: "empty-link",
        severity: "broken",
        title: "This link has no text, so people using a screen reader hear only “link”.",
        count: 4,
        pages: 4,
        problem: "Link has no name",
        fix: "WCAG 2.2 SC 2.4.4 Link Purpose: give the link text, or an aria-label that says where it goes.",
        prompt: "Add an aria-label to the icon-only social links in the footer that names the site each one opens.",
        spots: [
          { path: "/", target: "footerLink" },
          { path: "/services", target: "footerLink" },
          { path: "/about", target: "footerLink" },
          { path: "/contact", target: "footerLink" },
        ],
        comments: [{ who: "Accessibility Checker", kind: "agent", time: "1h ago", text: "Same footer on every page, so one fix clears all four." }],
      },
    ],
    passing: ["Images have alt text"],
  },
  {
    id: "proofreader",
    name: "Proofreader",
    score: 99,
    about: "Spelling, grammar and repeated words, in the site's own voice.",
    issues: [
      {
        id: "typo",
        severity: "broken",
        title: "“Recieve” is misspelled.",
        count: 1,
        pages: 1,
        problem: "Spelling",
        fix: "Change “recieve” to “receive”.",
        prompt: "On /new-patients, change “recieve” to “receive” in the second paragraph.",
        spots: [{ path: "/new-patients", target: "subhead" }],
        comments: [{ who: "Proofreader", kind: "agent", time: "1h ago", text: "Only one case on the site." }],
      },
    ],
    passing: ["No repeated words", "Headings use one case style"],
  },
  {
    id: "ai-visibility",
    name: "AI Visibility",
    score: 87,
    about: "How easy it is for AI search to read, cite and recommend the site.",
    issues: [
      {
        id: "schema",
        severity: "suggestion",
        title: "The practice has no LocalBusiness schema, so AI search can miss its hours and address.",
        count: 1,
        pages: 1,
        problem: "Missing structured data",
        fix: "Add Dentist (a LocalBusiness type) JSON-LD to the homepage with the name, address, phone and opening hours.",
        prompt: "Add Dentist JSON-LD to the homepage head with name, address, telephone and openingHoursSpecification from the contact page.",
        spots: [{ path: "/", target: "phone" }],
        comments: [],
      },
      {
        id: "faq",
        severity: "suggestion",
        title: "Common questions are answered in images, so AI search cannot quote them.",
        count: 3,
        pages: 2,
        problem: "Text inside images",
        fix: "Put the answers in the page as text. Keep the images as decoration if you want them.",
        prompt: "On /new-patients and /services, move the answers in the FAQ images into real text below each question.",
        spots: [
          { path: "/new-patients", target: "card2" },
          { path: "/services", target: "card3" },
        ],
        comments: [],
      },
      {
        id: "title",
        severity: "suggestion",
        title: "Three pages share the title “Bright Smile Dental”, so AI search cannot tell them apart.",
        count: 3,
        pages: 3,
        problem: "Duplicate page titles",
        fix: "Give each page its own title that says what is on it.",
        prompt: "Give /services, /about and /contact their own title tags that name the page, then the practice.",
        spots: [
          { path: "/services", target: "title" },
          { path: "/about", target: "title" },
          { path: "/contact", target: "title" },
        ],
        comments: [],
      },
    ],
    passing: ["Pages are open to AI crawlers"],
  },
  {
    id: "consistency",
    name: "Consistency Checker",
    score: 100,
    about: "Names, phone numbers, prices and buttons match from page to page.",
    issues: [],
    passing: ["Phone number matches on every page", "Button styles match"],
  },
  {
    id: "image",
    name: "Image Inspector",
    score: 100,
    about: "Broken, stretched and oversized images.",
    issues: [],
    passing: ["No broken images", "No images over 500 KB"],
  },
  {
    id: "link",
    name: "Link Checker",
    score: 100,
    about: "Broken links, redirects and buttons that go nowhere.",
    issues: [],
    passing: ["No broken links", "Book a visit opens the booking form"],
  },
  {
    id: "mobile",
    name: "Mobile Inspector",
    score: 100,
    about: "Layout, tap targets and text size on phones.",
    issues: [],
    passing: ["Nothing overflows the screen", "Tap targets are big enough"],
  },
];

/* ----------------------------------------------------------------- stats */

const allIssues = AGENTS.flatMap((agent) => agent.issues);
export const BROKEN_COUNT = allIssues.filter((issue) => issue.severity === "broken").length;
export const SUGGESTION_COUNT = allIssues.filter((issue) => issue.severity === "suggestion").length;
export const FAILING_COUNT = BROKEN_COUNT + SUGGESTION_COUNT;
export const PAGES_TRACKED = 42;

/** The overall score: the agents' average, rounded. */
export const OVERALL_SCORE = Math.round(AGENTS.reduce((sum, agent) => sum + agent.score, 0) / AGENTS.length);

export const STATS = [
  { label: "Failing checks", value: String(FAILING_COUNT), note: `${BROKEN_COUNT} broken, ${SUGGESTION_COUNT} suggestions` },
  { label: "Uptime", value: "No incidents", note: "Checked every 5 minutes" },
  { label: "Pages tracked", value: String(PAGES_TRACKED), note: "Every page in the sitemap" },
  { label: "Client emails", value: "Monthly", note: `Sent to ${SAMPLE_CLIENT} with the ${SAMPLE_AGENCY} logo` },
] as const;

/** The score over the last 14 checks, oldest first. */
export const SCORE_HISTORY: readonly number[] = [96, 96, 97, 97, 97, 98, 97, 98, 98, 98, 99, 98, 99, 99];
export const HISTORY_LABEL = "Score, last 14 checks";

/* --------------------------------------------------------------- toolbar */

export const SEARCH_LABEL = "Search by page, issue or check";
export const COLLAPSE_ALL = "Collapse all";
export const EXPAND_ALL = "Expand all";
export const SHOW_ALL = "All checks";
export const NO_MATCH = "No issues match that search.";

/* ------------------------------------------------------------ issue view */

export const ISSUES_LABEL = (count: number, pages: number) =>
  `${count} ${count === 1 ? "issue" : "issues"} · ${pages} ${pages === 1 ? "page" : "pages"}`;
export const PASSING_LABEL = (n: number) => `${n} passing ${n === 1 ? "check" : "checks"}`;
export const ALL_PASSED = "All checks passed";
export const HOW_TO_FIX = "How to fix";
export const COPY_FIX = "Copy fix";
export const COPIED = "Copied";
export const PAGES_COUNT = (pages: number) => `${pages} ${pages === 1 ? "page" : "pages"}`;
export const WHERE_TAB = (pages: number) => `Where · ${PAGES_COUNT(pages)}`;
export const COMMENTS_TAB = "Comments";
export const NO_COMMENTS = "No comments yet.";
export const OPEN_ON_SITE = "Open on site";
export const SPOT_OF = (index: number, total: number) => `${index} of ${total}`;
export const PREVIOUS_SPOT = "Previous page";
export const NEXT_SPOT = "Next page";
export const SEVERITY_LABEL: Record<Severity, string> = { broken: "Broken", suggestion: "Suggestion" };

/* ---------------------------------------------------------- site preview */

/** The sample site, as the left pane draws it. */
export const PREVIEW = {
  brand: SAMPLE_CLIENT,
  tagline: "Family dentistry",
  menu: "Menu",
  eyebrow: "Family dentistry in Larkmoor, Oregon",
  heading: "Dental care that fits your family's week",
  subhead: "Unhurried visits, honest treatment plans and fast booking, from your child's first checkup to your own crown.",
  book: "Book a visit",
  guide: "New patient guide",
  phoneLead: "Prefer to talk? Call",
  phone: "(503) 555 0100",
  phoneTail: ", Monday to Saturday.",
  cardsHeading: "From the blog",
  cards: [
    { date: "Oct 27", title: "Practical tips for dental anxiety" },
    { date: "Sep 29", title: "Is teeth whitening safe?" },
    { date: "Aug 18", title: "Implant or bridge: how to choose" },
  ],
  footer: "© Bright Smile Dental",
  footerLinks: ["Instagram", "Facebook"],
} as const;
