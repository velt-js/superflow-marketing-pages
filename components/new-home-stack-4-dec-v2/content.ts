// Extra copy for the homepage (app/page.tsx), drafted at /new-home-stack-4-dec-v2.
// The page has the same
// words as /new-home-stack-4-dec, so every line it shares is imported from
// components/new-home-stack-4-dec/content.ts and never typed again here. This
// file only holds the short labels v2's design-tool pictures need (a tag, a
// time stamp) and the strings of its own URL form.
//
// Same house rules: short plain words, one idea per sentence, no dashes.

/** The page's route: it is the homepage. */
export const HOME_PATH = "/";

/** Where the page was drafted. Redirects to HOME_PATH. */
export const STACK_HOME_V2_DRAFT_PATH = "/new-home-stack-4-dec-v2";

/** The wordmark beside the logo in the nav. */
export const BRAND_NAME = "Superflow";

/* ------------------------------------------------------------- Hero scene */

/** Time stamp on a comment bubble. */
export const BUBBLE_TIME_NOW = "just now";

/* ------------------------------------------------------------------ Hero */

/**
 * The hero headline, as two lines (each held on one line on desktop). A line
 * can be split into `before` and `after`, drawn as two words; the h1 reads
 * "Review, monitor and fix your sites."
 */
export const HERO_HEADLINE: readonly { before: string; after?: string }[] = [
  { before: "Review, monitor" },
  { before: "and fix your sites." },
];

/** The headline as one plain sentence, for the page's Markdown copy. */
export const HERO_HEADLINE_TEXT = HERO_HEADLINE.flatMap((line) => (line.after ? [line.before, line.after] : [line.before])).join(" ");

/** The three points under the headline. */
export const HERO_POINTS: readonly string[] = [
  "Review: QA agents and people check every page before launch.",
  "Monitor: agents keep checking after launch.",
  "Fix with MCP: Claude or Cursor fixes issues. Superflow rechecks.",
];

/** Quiet audience self-selection lenses in the hero, tracked in Amplitude. */
export type HeroAudienceId = "all" | "agencies" | "web-teams";

export type HeroAudience = {
  id: HeroAudienceId;
  label: string;
  points: readonly string[];
  demoPrompt: string;
  demoCta: string;
  demoHref: string;
};

export const HERO_AUDIENCES: readonly HeroAudience[] = [
  {
    id: "all",
    label: "All teams",
    points: HERO_POINTS,
    demoPrompt: "25+ sites or need SSO?",
    demoCta: "Book a demo",
    demoHref: "/book-demo",
  },
  {
    id: "agencies",
    label: "Agencies",
    points: [
      "Review: QA agents review first, then your team and clients.",
      "Monitor: daily checks after launch and a monthly report with your logo.",
      "Fix with MCP: Claude or Cursor fixes issues. Superflow rechecks.",
    ],
    demoPrompt: "Managing 25+ client sites?",
    demoCta: "Book an agency demo",
    demoHref: "/book-demo?segment=agencies",
  },
  {
    id: "web-teams",
    label: "Web teams",
    points: [
      "Review: QA agents and your team review every release before launch.",
      "Monitor: daily checks after launch, with alerts in Slack.",
      "Fix with MCP: Claude or Cursor fixes issues. Superflow rechecks.",
    ],
    demoPrompt: "Need SSO, VPN staging, or self-hosting?",
    demoCta: "Book an enterprise demo",
    demoHref: "/book-demo?segment=web-teams",
  },
];

/** Placeholder and accessible name of the hero's URL field. */
export const HERO_URL_PLACEHOLDER = "Enter Website URL";

/** The hero form's button. */
export const HERO_SUBMIT = "Scan a site free";

/** The hero form's agents row: "7 Agents". */
export const HERO_AGENTS_ROW = (count: number) => `${count} Agents`;

/* ------------------------------------------------------------ Trusted by */

/** The line over the hero's logo strip; the two `accent` parts are blue. */
export const HERO_TRUSTED_LINE: readonly { text: string; accent?: boolean }[] = [
  { text: "Trusted by " },
  { text: "agencies", accent: true },
  { text: " and " },
  { text: "web teams", accent: true },
  { text: "." },
];

/** A customer logo in the hero's strip: a white mark, drawn gray by the CSS. */
export type TrustLogo = { src: string; alt: string; width: number; height: number };

/** The customer logos the live homepage's hero shows (components/home-2026/Hero.tsx), same files. */
export const HERO_TRUST_LOGOS: readonly TrustLogo[] = [
  { src: "/images/home-2026/hero/logos/cox.png", alt: "Cox Automotive", width: 74, height: 24 },
  // The file is named gmh.png, but the mark in it is ClassWallet's.
  { src: "/images/home-2026/hero/logos/gmh.png", alt: "ClassWallet", width: 152, height: 28 },
  { src: "/images/home-2026/hero/logos/finsweet.png", alt: "Finsweet", width: 75, height: 23 },
  { src: "/images/home-2026/hero/logos/uservoice.png", alt: "UserVoice", width: 127, height: 26 },
  { src: "/images/home-2026/hero/logos/redshark.png", alt: "Redshark", width: 82, height: 25 },
  { src: "/images/home-2026/hero/logos/phenyx.png", alt: "Phenyx", width: 140, height: 25 },
  { src: "/images/home-2026/hero/logos/zanger.png", alt: "Zanger", width: 85, height: 26 },
  { src: "/images/home-2026/hero/logos/children.png", alt: "Children's Defense Fund", width: 78, height: 28 },
];

/* ---------------------------------------------------------------- URL form */

/** What the hero's agents list says it holds, for screen readers: "7 agents will run". */
export const HERO_AGENTS_LABEL = "agents will run";

/** Placeholder and accessible name of the URL field. Same words as HeroUrlForm. */
export const URL_PLACEHOLDER = "Enter your website URL";
/** Shown when the form is sent empty. Same words as HeroUrlForm. */
export const URL_EMPTY_MESSAGE = "Please enter your website URL.";
/** Shown when the text is not a website. Same words as HeroUrlForm. */
export const URL_INVALID_MESSAGE = "That doesn't look like a valid URL. Try something like yourwebsite.com.";

/**
 * Direct destination for standalone Scan free / Start free CTAs without an
 * inline URL input box.
 */
export const APP_URL = "https://app.usesuperflow.com";

/**
 * Where the inline URL-entry forms (HeroForm / HeroUrlForm) send the submitted
 * website URL query param.
 */
export const START_APP_URL = "https://app.usesuperflow.com/start";
