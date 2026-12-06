// Extra copy for the draft at /new-home-stack-4-dec-v2. The page has the same
// words as /new-home-stack-4-dec, so every line it shares is imported from
// components/new-home-stack-4-dec/content.ts and never typed again here. This
// file only holds the short labels v2's design-tool pictures need (a tag, a
// time stamp, a toggle) and the strings of its own URL form.
//
// Same house rules: short plain words, one idea per sentence, no dashes.

import { BEFORE_FINDINGS, BUSYWORK_PINS, type SamplePin } from "@/components/new-home-stack-4-dec/content";

/** Route of the v2 draft. Noindex and out of the sitemap, like v1. */
export const STACK_HOME_V2_PATH = "/new-home-stack-4-dec-v2";

/** The wordmark beside the logo in the nav. */
export const BRAND_NAME = "Superflow";

/* ------------------------------------------------------------- Hero scene */

/** Time stamp on a comment bubble. */
export const BUBBLE_TIME_NOW = "just now";

/** Label on the glass toggle in the hero picture. */
export const HERO_TOGGLE_LABEL = "Daily checks";

/**
 * The findings the hero's comment bubbles hold: the agents' own pins from the
 * busywork section, then the mobile finding from before handoff. Read from v1's
 * copy, so a change there shows up here.
 */
export const HERO_FINDINGS: readonly SamplePin[] = [
  ...BUSYWORK_PINS.filter((pin) => pin.by === "agent"),
  ...BEFORE_FINDINGS.filter((finding) => finding.agent === "Mobile Inspector").map(
    (finding): SamplePin => ({ by: "agent", who: finding.agent, text: finding.text }),
  ),
];

/* ---------------------------------------------------------------- URL form */

/** Placeholder and accessible name of the URL field. Same words as HeroUrlForm. */
/** The label over the hero's list of agents: the same words as the live homepage. */
export const HERO_AGENTS_LABEL = (count: number) => `${count} agents will run`;

export const URL_PLACEHOLDER = "Enter your website URL";
/** Shown when the form is sent empty. Same words as HeroUrlForm. */
export const URL_EMPTY_MESSAGE = "Please enter your website URL.";
/** Shown when the text is not a website. Same words as HeroUrlForm. */
export const URL_INVALID_MESSAGE = "That doesn't look like a valid URL. Try something like yourwebsite.com.";

/**
 * Where the hero form sends the URL, and where the nav pill points. The same
 * address HeroUrlForm hands off to (components/home-2026/HeroUrlForm.tsx).
 */
export const START_APP_URL = "http://app.usesuperflow.com/start";
