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
//   card beside it (47 hours, 3 days). The section is reused as is here; the
//   homepage's own copy says 47 hours and 3 days (v2 testimonials.content.ts).

import { FIRST_SCAN_AGENTS } from "@/components/home-new-2026/content";
import { TIERS } from "@/components/pricing/pricing-data";
import {
  AI_CREDITS_INCLUDED,
  FREE_SITE_TIER,
  PAID_SITE_TIER,
} from "@/components/pricing-2026/site-agents-data";

export const STACK_HOME_PATH = "/new-home-stack-4-dec";

export const PAGE_TITLE = "Website QA & monitoring for agencies & web teams";
export const PAGE_DESCRIPTION =
  "Superflow's QA agents and your team review every page before launch, keep monitoring after every deploy, and fix open issues with Claude or Cursor over MCP.";

const GROWTH_TIER = TIERS.find((tier) => tier.id === "growth");
/** Seat price and billing cadence on the yearly plan, read from /pricing. */
const SEAT_FROM = GROWTH_TIER ? `$${GROWTH_TIER.annualPrice}/seat/mo billed yearly` : "";

/* ------------------------------------------------------------- 1. Hero */

export const HERO_HEADLINE_LINES: readonly string[] = ["Your first round of QA,", "done before you start."];
export const HERO_SUBHEAD = "AI agents check every page of your client sites. Your team keeps the final say.";
export const HERO_CTA = "Scan a site free";
export const HERO_SMALL_PRINT = "No credit card. Custom page limits on Enterprise.";
/** The agents a first scan runs. All of them, not two. */
export const HERO_AGENTS = FIRST_SCAN_AGENTS;
export const HERO_PROOF_LINE = "Agents trained on 15,000+ website reviews.";

/* ------------------------------------------------- 2. Busywork, judgment */

export const BUSYWORK_HEADING = "Review. Fix. Recheck.";
export const BUSYWORK_SUB = "QA agents and people find the issues. Claude or Cursor fixes them. Superflow rechecks.";

/** Who left a pin on the sample page: an agent or a person on the team. */
export type PinBy = "agent" | "team";
export type SamplePin = { by: PinBy; who: string; text: string };

/** The pins on the sample page. Agent pins and team pins, mixed. */
export const BUSYWORK_PINS: readonly SamplePin[] = [
  { by: "agent", who: "Data Privacy", text: "Meta Pixel fires before cookie consent" },
  { by: "team", who: "Copywriter", text: "Lead with membership pricing above fold" },
  { by: "agent", who: "Mobile Inspector", text: "Chat widget covers Checkout at 390px" },
  { by: "team", who: "Designer", text: "Swap hero for the Q4 campaign shoot" },
  { by: "agent", who: "Accessibility", text: "CTA contrast 2.6:1 over photo (WCAG AA)" },
];

/** The sample client site used across the page. */
export const SAMPLE_SITE = "brightsmile.com";
export const SAMPLE_CLIENT = "Bright Smile Dental";
export const SAMPLE_CLIENT_PERSON = "Dana Wells";
export const SAMPLE_AGENCY = "Northwind Studio";

/* --------------------------------------------------- 3. Before handoff */

export const BEFORE_EYEBROW = "1A. Review with agents";
export const BEFORE_HEADING = "Agents check every page before launch.";
export const BEFORE_SUB = "Seven QA agents check every page. Add your own rules. Accept or reject what they find.";
export const BEFORE_CUSTOM_CHECK = "Every page shows the clinic's phone number.";

/** One card under a section's centered header, as laid out in the Figma frame. */
export type StackCardCopy = { title: string; text: string };

/** Header line for the section, shorter than BEFORE_SUB (which the .md keeps). */
export const BEFORE_HEADER_SUB = "Seven QA agents review first. Your team decides what to fix.";
export const BEFORE_CARDS = {
  agents: {
    title: "Built-in QA agents",
    text: "Links, images, mobile, accessibility, AI visibility, copy, and consistency, plus one-click compliance and privacy.",
  },
  custom: { title: "Your own rules", text: "Write brand or legal checks in plain English." },
  decide: { title: "You decide", text: "Accept or reject each issue before your team acts on it." },
  trigger: {
    title: "Trigger from anywhere",
    text: "Start a scan from a GitHub PR, deploy event, webhook, MCP call, or pasted URL.",
  },
} as const satisfies Record<string, StackCardCopy>;

export type Finding = { agent: string; text: string; decision: "accept" | "reject" };
export const BEFORE_FINDINGS: readonly Finding[] = [
  { agent: "Image Inspector", text: "3 product images distorted on mobile", decision: "accept" },
  { agent: "Mobile Inspector", text: "Menu covers the logo below 380px", decision: "accept" },
  { agent: "Consistency Checker", text: "“Bright Smile” and “BrightSmile”", decision: "reject" },
  { agent: "Your check", text: "No phone number on /blog", decision: "accept" },
];
export const BEFORE_TEAM_COMMENT = { who: "Sam", text: "Swap the hero photo for the new one." };

/* ------------------------------------------------------- 4. At handoff */

export const HANDOFF_EYEBROW = "At handoff";
export const HANDOFF_HEADING = "Your client signs off from one link.";
export const HANDOFF_SUB = "Send a link. Your client comments and approves. No account needed.";
export const HANDOFF_POINTS: readonly string[] = [
  "No account to make",
  "Comments from a phone or a laptop",
  "Each approval saved with a name and a time",
];
export const HANDOFF_HEADER_SUB = "Send a link. No account needed.";
export const HANDOFF_CARDS = {
  comment: { title: "Comments from any device", text: "Your client clicks the spot and types." },
  record: { title: "Every approval on record", text: "Saved with a name and a time." },
} as const satisfies Record<string, StackCardCopy>;
export const HANDOFF_CLIENT_COMMENT = "Can the button say Book now?";
export const HANDOFF_APPROVED_AT = "14 Oct, 4:12 pm";

/* ----------------------------------------------------- 5. After launch */

export const AFTER_EYEBROW = "2. Monitor";
export const AFTER_HEADING = "Agents keep checking after launch.";
export const AFTER_SUB =
  "Superflow checks every page daily or weekly, after each deploy, and saves visual change history to show what changed and what broke. Share a monthly report with your logo.";
export const AFTER_HEADER_SUB = "You hear about a break before your visitors do.";
export const AFTER_CARDS = {
  schedule: { title: "Daily or weekly", text: "Every page checked, plus uptime every 5 minutes." },
  deploy: { title: "After each deploy", text: "New issues go to Slack, email, Asana, ClickUp, or a webhook." },
  report: { title: "Monthly report", text: "With your logo, ready for clients or leadership." },
  history: {
    title: "Visual change history",
    text: "Compare any two snapshots to see what changed and what broke.",
  },
} as const satisfies Record<string, StackCardCopy>;
export const AFTER_TIMELINE: readonly string[] = ["Launch", "Daily check", "Deploy, checked again", "Monthly report"];
export const AFTER_CTA = "See a sample report";

/* ----------------------------------------------------- 6. Your AI agent */

export const AI_EYEBROW = "3. Fix with MCP";
export const AI_HEADING = "Fix open issues with MCP.";
export const AI_SUB = "Claude or Cursor reads each finding over MCP and drafts the fix. You approve it before it ships, and Superflow rechecks.";
export const AI_HEADER_SUB = "Claude or Cursor writes the fix. You approve it. Superflow rechecks.";
export const AI_CHAT = {
  tool: "Claude",
  ask: `Fix the open Superflow issues on ${SAMPLE_SITE}`,
  answer: "Book a visit goes to a 404. I pointed it to /book in Header.tsx.",
  approve: "Approve change",
  reject: "Reject",
  recheck: "Superflow checked /services again: fixed",
  sendAsk: "Add the issues from my own check to Superflow",
  sendAnswer: `Added 4 comments on ${SAMPLE_SITE}.`,
} as const;

/* ------------------------------------------------ 7. Ask, with the price */

export const ASK_HEADING = `Free to start. ${PAID_SITE_TIER.price} a page for AI reviews.`;
export const ASK_SUB = `Team seats from ${SEAT_FROM}. Guests review free.`;
export const ASK_CTA = HERO_CTA;
export const ASK_SMALL_PRINT = HERO_SMALL_PRINT;
/** Kept for the Markdown copy, which states both tiers in words. */
export const ASK_TIERS = [FREE_SITE_TIER, PAID_SITE_TIER] as const;

/* ------------------------------------------ 9. Questions and last ask */

export const LAST_ASK_HEADING = "Ship every site with less manual QA.";
export const LAST_ASK_SUB = "Start with a free scan. No credit card required.";

export type StackFaq = { question: string; answer: string };

/**
 * Questions for the review half of the page as well as the monitoring half.
 * @param priceLabel - SITE_AGENTS_PRICE_LABEL from the pricing module.
 */
export function buildStackFaq(priceLabel: string): StackFaq[] {
  return [
    {
      question: "Do clients or stakeholders need an account?",
      answer: "No. They open one link, comment on the page, and approve it. External reviewers are free on every plan.",
    },
    {
      question: "Do I need to install anything?",
      answer:
        "Not for the agents or monitoring: add a site by its URL. Pinned comments and live review on your own pages use a small snippet.",
    },
    {
      question: "Does a person sign off before external reviewers see anything?",
      answer: "Yes. Your team accepts or rejects each finding. You choose what clients and stakeholders see.",
    },
    {
      question: "How is this different from an uptime monitor?",
      answer:
        "An uptime monitor tells you the server answered. Superflow reads each page and flags what is wrong on it. It checks uptime too.",
    },
    {
      question: "What does it cost after the free scan?",
      answer: `AI page credits are ${priceLabel} (1 credit = 1 page scanned). Starter includes ${AI_CREDITS_INCLUDED.starter} free credits, Growth includes ${AI_CREDITS_INCLUDED.growth}/month, and Scale includes ${AI_CREDITS_INCLUDED.scale}/month. Unchanged pages and human reviews are free. Team seats start at ${SEAT_FROM}; clients and stakeholders review free. Enterprise covers 25+ seats or 1,000+ pages/month, custom credit pools, SSO, VPN staging, and self-hosting.`,
    },
    {
      question: "Does it make a site compliant?",
      answer:
        "No tool can promise that. Superflow flags the common gaps so your team can act. Accessibility still needs a person to test by hand too.",
    },
  ];
}
