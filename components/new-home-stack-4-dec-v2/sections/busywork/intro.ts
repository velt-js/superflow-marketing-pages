/*
 * The intro: the hero is scanned and becomes the page under review.
 *
 * The hero and the review frame share one pinned stage. Its scroll is split
 * in two: first the intro (`q`, 0 to 1), then the story (`p`, 0 to 1, see
 * ./story). In the intro a scan line runs down the hero and turns what it
 * passes into gray wireframe blocks (0 to SCAN_END), holds a beat, then the
 * blocks fly into their places on the sample page while the browser frame
 * fades in around them (MORPH_START to 1).
 */

import { PIN_SCREENS } from "./layout";

/** Scroll the intro takes, in screens. */
export const INTRO_SCREENS = 0.75;

/** Where the scan ends and the blocks start to move, in intro progress. */
export const SCAN_END = 0.48;
export const MORPH_START = 0.56;

/** The intro's share of the whole pinned scroll. */
const INTRO_SHARE = INTRO_SCREENS / (INTRO_SCREENS + PIN_SCREENS);

/** The whole pinned scroll, in screens: what the track adds below the stage. */
export const TOTAL_SCREENS = INTRO_SCREENS + PIN_SCREENS;

export type IntroPhase = "rest" | "scan" | "morph" | "story";

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

/** Splits progress through the whole pinned scroll into the intro's and the story's. */
export function splitProgress(g: number): { q: number; p: number } {
  return { q: clamp01(g / INTRO_SHARE), p: clamp01((g - INTRO_SHARE) / (1 - INTRO_SHARE)) };
}

/** Story progress back to progress through the whole pinned scroll (for the step buttons). */
export function storyToWhole(p: number): number {
  return INTRO_SHARE + p * (1 - INTRO_SHARE);
}

export function introPhase(q: number): IntroPhase {
  if (q <= 0) return "rest";
  if (q < MORPH_START) return "scan";
  if (q < 1) return "morph";
  return "story";
}

/** Where the scan line is, 0 (top of the screen) to 1 (bottom). */
export function scanAt(q: number): number {
  return clamp01(q / SCAN_END);
}

/** How far the blocks have flown, 0 to 1, before easing. */
export function morphAt(q: number): number {
  return clamp01((q - MORPH_START) / (1 - MORPH_START));
}

/** Ease in and out (cubic): the blocks leave slowly, travel, and settle. */
export function easeInOut(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}
