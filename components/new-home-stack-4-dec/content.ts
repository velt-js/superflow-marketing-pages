// Copy for the draft homepage at /new-home-stack-4-dec
// (app/new-home-stack-4-dec/page.tsx). One module, so the page and its
// Markdown copy (lib/markdown/pages/static-pages.ts) read the same words.
//
// The stack follows one client site on one timeline: agents review it, your
// team decides, the client signs off, Superflow keeps checking after launch,
// and your AI agent drafts fixes that you approve. Two threads run through
// it: "before your client" and "your team keeps the judgment".
//
// House rules, same as the homepage: one idea per sentence, short words, no
// em dashes, no narrative. Never promise that a site is compliant. Prices come
// from the pricing modules, never typed here.
//
// OPEN before this ships:
// - "Used by 50+ agencies" is not in the repo. The repo's own figure is that
//   the agents learned from 15,000+ website reviews (home-new-2026/content.ts).
// - The MCP is listed as "Read" on /pricing. AI_AGENT copy only needs the agent
//   to read findings; the fix happens in the agency's own code.
// - The testimonial summary (182 hours, 4 days) disagrees with the Wonderist
//   card beside it (47 hours, 3 days). The section is reused as is.

import { FIRST_SCAN_AGENTS } from "@/components/home-new-2026/content";
import { TIERS } from "@/components/pricing/pricing-data";
import { FREE_SITE_TIER, PAID_SITE_TIER } from "@/components/pricing-2026/site-agents-data";

export const STACK_HOME_PATH = "/new-home-stack-4-dec";

export const PAGE_TITLE = "QA for agency client sites, before handoff and after launch";
export const PAGE_DESCRIPTION =
  "Superflow's agents check every page of your client sites, before handoff and after launch, so your team spends its time on judgment and your client signs off from one link.";

/** Seat price on the yearly plan, read from /pricing. */
const SEAT_FROM = `$${TIERS.find((tier) => tier.id === "growth")?.annualPrice ?? ""}`;

/* ------------------------------------------------------------- 1. Hero */

export const HERO_HEADLINE_LINES: readonly string[] = ["Your first round of QA,", "done before you start."];
export const HERO_SUBHEAD =
  "AI agents check every page of your client sites, before handoff and after launch. Your team keeps the final say. Add a site by its URL. Nothing to install.";
export const HERO_CTA = "Scan a site free";
export const HERO_SMALL_PRINT = "Free up to 100 pages. No credit card.";
/** The agents a first scan runs. All of them, not two. */
export const HERO_AGENTS = FIRST_SCAN_AGENTS;
export const HERO_PROOF_LINE = "Agents trained on 15,000+ website reviews.";

/* ------------------------------------------------- 2. Busywork, judgment */

export const BUSYWORK_HEADING = "Agents do the busywork. Your team keeps the judgment.";
export const BUSYWORK_SUB =
  "Clicking every link on 40 pages. Checking alt text. Comparing the build to Figma. Agents do that first, on every page, so your review goes on what needs a person: does it read right, does it look right, is it what the client asked for.";

/** Who left a pin on the sample page: an agent or a person on the team. */
export type PinBy = "agent" | "team";
export type SamplePin = { by: PinBy; who: string; text: string };

/** The pins on the sample page. Agent pins and team pins, mixed. */
export const BUSYWORK_PINS: readonly SamplePin[] = [
  { by: "agent", who: "Link Checker", text: "404 on Book a visit" },
  { by: "team", who: "Copywriter", text: "Too formal for this client" },
  { by: "agent", who: "Image Inspector", text: "3 images, no alt text" },
  { by: "team", who: "Designer", text: "Hero doesn't match Figma" },
  { by: "agent", who: "Proofreader", text: "“recieve”" },
];

/** The sample client site used across the page. */
export const SAMPLE_SITE = "brightsmile.com";
export const SAMPLE_CLIENT = "Bright Smile Dental";
export const SAMPLE_CLIENT_PERSON = "Dana Wells";
export const SAMPLE_AGENCY = "Northwind Studio";

/* --------------------------------------------------- 3. Before handoff */

export const BEFORE_EYEBROW = "Before handoff";
export const BEFORE_HEADING = "Agents review first. Your team decides.";
export const BEFORE_SUB =
  "Seven agents check links, images, mobile layout, accessibility, AI search, spelling and consistency. Add your own checks in plain words. Accept or reject each finding, then pin your own comments to the page.";
export const BEFORE_CUSTOM_CHECK = "Every page shows the clinic's phone number.";

/** One card under a section's centered header, as laid out in the Figma frame. */
export type StackCardCopy = { title: string; text: string };

/** Header line for the section, shorter than BEFORE_SUB (which the .md keeps). */
export const BEFORE_HEADER_SUB = "Agents check every page first. Your team reviews what they found.";
export const BEFORE_CARDS = {
  agents: { title: "Seven agents run first", text: "Links, images, mobile layout, accessibility, AI search, spelling and consistency." },
  custom: { title: "Add your own checks", text: "Write a rule in plain words. Every page gets checked for it." },
  decide: { title: "Accept or reject each finding", text: "Then pin your own comments to the page. You choose what your client sees." },
} as const satisfies Record<string, StackCardCopy>;

export type Finding = { agent: string; text: string; decision: "accept" | "reject" };
export const BEFORE_FINDINGS: readonly Finding[] = [
  { agent: "Image Inspector", text: "6 images with no alt text", decision: "accept" },
  { agent: "Mobile Inspector", text: "Menu covers the logo below 380px", decision: "accept" },
  { agent: "Consistency Checker", text: "“Bright Smile” and “BrightSmile”", decision: "reject" },
  { agent: "Your check", text: "No phone number on /blog", decision: "accept" },
];
export const BEFORE_TEAM_COMMENT = { who: "Sam", text: "Swap the hero photo for the new one." };

/* ------------------------------------------------------- 4. At handoff */

export const HANDOFF_EYEBROW = "At handoff";
export const HANDOFF_HEADING = "Your client signs off from one link.";
export const HANDOFF_SUB =
  "Send a link. Your client comments from a phone or a laptop, with no account to make. Each approval is saved with a name and a time.";
export const HANDOFF_POINTS: readonly string[] = [
  "No account to make",
  "Comments from a phone or a laptop",
  "Each approval saved with a name and a time",
];
export const HANDOFF_HEADER_SUB = "Send a link. Your client comments and approves, with no account to make.";
export const HANDOFF_CARDS = {
  comment: { title: "Comments from a phone or a laptop", text: "Your client clicks the spot and types. No account, no app." },
  record: { title: "Every approval, on record", text: "Saved with a name and a time, so no one asks who signed off." },
} as const satisfies Record<string, StackCardCopy>;
export const HANDOFF_CLIENT_COMMENT = "Can the button say Book now?";
export const HANDOFF_APPROVED_AT = "14 Oct, 4:12 pm";

/* ----------------------------------------------------- 5. After launch */

export const AFTER_EYEBROW = "After launch";
export const AFTER_HEADING = "Launch day isn't the last check.";
export const AFTER_SUB =
  "Superflow checks every page daily or weekly, and again after each deploy. What it finds goes to Slack or email. Each month your client gets a report with your logo on it.";
export const AFTER_HEADER_SUB = "Once the site is live, Superflow keeps checking every page.";
export const AFTER_CARDS = {
  schedule: { title: "Daily or weekly checks", text: "Every page, on the schedule you pick. Uptime every 5 minutes." },
  deploy: { title: "Checked again after each deploy", text: "When a page changes, the checks run again. What they find goes to Slack or email." },
  report: { title: "A monthly report for your client", text: "One score, what changed and what got fixed, with your logo on it." },
} as const satisfies Record<string, StackCardCopy>;
export const AFTER_TIMELINE: readonly string[] = ["Launch", "Daily check", "Deploy, checked again", "Monthly report"];
export const AFTER_CTA = "See a sample report";

/* ----------------------------------------------------- 6. Your AI agent */

export const AI_EYEBROW = "Your AI agent";
export const AI_HEADING = "Hand the fix to your AI agent. Approve it before it ships.";
export const AI_SUB =
  "Claude or Cursor reads each finding over MCP, with the page, the screenshot and the steps. The agent drafts the fix in your code, you approve it, and Superflow checks the page again.";
export const AI_HEADER_SUB = "Claude or Cursor reads each finding over MCP. You approve the fix before it ships.";
export const AI_CHAT = {
  tool: "Claude",
  ask: `Fix the open Superflow issues on ${SAMPLE_SITE}`,
  answer: "One open issue: Book a visit links to /book-consult, which answers 404. I changed the link to /book in Header.tsx.",
  approve: "Approve change",
  reject: "Reject",
  recheck: "Superflow checked /services again: fixed",
} as const;

/* ------------------------------------------------ 7. Ask, with the price */

export const ASK_HEADING = `Free on every site. ${PAID_SITE_TIER.price} a site for full monitoring.`;
export const ASK_SUB = `Scan your first client site now. Team seats from ${SEAT_FROM}; clients and guests review free.`;
export const ASK_CTA = HERO_CTA;
export const ASK_SMALL_PRINT = HERO_SMALL_PRINT;
/** Kept for the Markdown copy, which states both tiers in words. */
export const ASK_TIERS = [FREE_SITE_TIER, PAID_SITE_TIER] as const;

/* ------------------------------------------ 9. Questions and last ask */

export const LAST_ASK_HEADING = "Catch issues before your client does.";
export const LAST_ASK_SUB = "Free up to 100 pages. No credit card. Nothing to install.";

export type StackFaq = { question: string; answer: string };

/**
 * Questions for the review half of the page as well as the monitoring half.
 * @param priceLabel - SITE_AGENTS_PRICE_LABEL from the pricing module.
 */
export function buildStackFaq(priceLabel: string): StackFaq[] {
  return [
    {
      question: "Do my clients need an account?",
      answer: "No. They open one link, comment on the page, and approve it. Clients and guests review free.",
    },
    {
      question: "Do I need to install anything?",
      answer:
        "Not for the agents or monitoring: add a site by its URL. Pinned comments and client review on your own pages use a small snippet.",
    },
    {
      question: "Does a person sign off before my client sees anything?",
      answer: "Yes. Your team accepts or rejects each finding. You choose what your client sees.",
    },
    {
      question: "How is this different from an uptime monitor?",
      answer:
        "An uptime monitor tells you the server answered. Superflow reads each page and flags what is wrong on it. It checks uptime too.",
    },
    {
      question: "What does it cost after the free scan?",
      answer: `Basic monitoring and version history are free on every site. Full monitoring is ${priceLabel}. Team seats from ${SEAT_FROM}; clients and guests review free.`,
    },
    {
      question: "Does it make a site compliant?",
      answer:
        "No tool can promise that. Superflow flags the common gaps so your team and your client can act. Accessibility still needs a person to test by hand too.",
    },
  ];
}
