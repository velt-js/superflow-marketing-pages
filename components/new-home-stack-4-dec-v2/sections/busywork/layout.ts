/*
 * Where everything sits on the sample page, and when it happens.
 *
 * A place is a point on the page box (below the browser bar): `x`/`y` in %
 * of the page, plus `ox`/`oy` in px. Desktop (`d`) and phones (`m`) each have
 * their own, since the phone page is taller and the bubbles smaller.
 *
 * `side` is which way a bubble opens from its pin: "right" puts its tail
 * corner on the pin and the bubble up and to the right, "left" mirrors it.
 *
 * Times are scroll progress through the pinned picture, 0 to 1. The three
 * steps take a third each, so the progress bar's line and the story agree.
 */

export type PinSide = "left" | "right";
export type Place = { x: number; y: number; ox?: number; oy?: number };
export type Placed = { d: Place; m: Place };
export type PinSpot = { d: Place & { side: PinSide }; m: Place & { side: PinSide } };

/** The pins: the agents' findings, then the client's comment. */
export type PinId = "link" | "typo" | "alt" | "brand" | "client";
export type Verdict = "accept" | "reject" | "approve";

export const PIN_SPOTS: Readonly<Record<PinId, PinSpot>> = {
  link: { d: { x: 20, y: 56, side: "right" }, m: { x: 12, y: 47, side: "right" } },
  typo: { d: { x: 46, y: 40, side: "right" }, m: { x: 52, y: 27, side: "right" } },
  alt: { d: { x: 62, y: 77, side: "right" }, m: { x: 10, y: 70, side: "right" } },
  brand: { d: { x: 30, y: 19, side: "right" }, m: { x: 8, y: 17, side: "right" } },
  client: { d: { x: 93, y: 53, side: "left" }, m: { x: 93, y: 89, side: "left" } },
};

/** The cursors: three agents, two people on the team, and the client. */
export type CursorId = "Link Checker" | "Proofreader" | "Image Inspector" | "Copywriter" | "Designer" | "client";

/** Where each cursor waits, off the page, before it comes in and after it leaves. */
export const CURSOR_HOMES: Readonly<Record<CursorId, Placed>> = {
  "Link Checker": { d: { x: 20, y: 56, ox: -300, oy: 170 }, m: { x: 12, y: 47, ox: -120, oy: 90 } },
  Proofreader: { d: { x: 46, y: 40, ox: -440, oy: -40 }, m: { x: 52, y: 27, ox: -250, oy: -60 } },
  "Image Inspector": { d: { x: 62, y: 77, ox: 200, oy: 200 }, m: { x: 10, y: 70, ox: 260, oy: 160 } },
  Copywriter: { d: { x: 0, y: 100, ox: -180, oy: 90 }, m: { x: 0, y: 100, ox: -80, oy: 70 } },
  Designer: { d: { x: 100, y: 100, ox: 160, oy: 90 }, m: { x: 100, y: 100, ox: 60, oy: 70 } },
  client: { d: { x: 100, y: 100, ox: 160, oy: 140 }, m: { x: 100, y: 100, ox: 60, oy: 90 } },
};

/**
 * Where a cursor's tip goes when it works on a pin, from the pin (px). The
 * agents drop the comment right on its tail corner; the people point at it
 * from just below, so their tags never cover the words. The client's bubble
 * opens left, so its cursor sits under the bubble and its tag stays on the page.
 */
export const TIP_OFFSET = {
  agent: { d: { ox: 0, oy: 0 }, m: { ox: 0, oy: 0 } },
  person: { d: { ox: 8, oy: 6 }, m: { ox: 6, oy: 5 } },
  client: { d: { ox: -90, oy: 6 }, m: { ox: -72, oy: 5 } },
} as const;

/** Where each step starts, as scroll progress. */
export const STEP_STARTS = [0, 1 / 3, 2 / 3] as const;

/**
 * Step 1: when each agent finding lands. The Proofreader drops two, so its
 * cursor glides from one to the next.
 */
export const FINDING_AT: Readonly<Record<Exclude<PinId, "client">, number>> = {
  link: 0.04,
  typo: 0.11,
  alt: 0.18,
  brand: 0.25,
};

/** Step 2: who on the team decides each finding, what they decide and when. */
export const DECISIONS: readonly { pin: Exclude<PinId, "client">; by: "Copywriter" | "Designer"; verdict: "accept" | "reject"; at: number }[] = [
  { pin: "typo", by: "Copywriter", verdict: "accept", at: 0.37 },
  { pin: "link", by: "Designer", verdict: "accept", at: 0.43 },
  { pin: "brand", by: "Copywriter", verdict: "reject", at: 0.5 },
  { pin: "alt", by: "Designer", verdict: "accept", at: 0.57 },
];

/** Step 3: when the client comes in and approves. */
export const CLIENT_AT = 0.71;

/**
 * Where each step button scrolls to: late in its step, so the step shows
 * whole.
 */
export const STEP_TARGETS = [0.3, 0.63, 0.86] as const;

/** Pinned scroll, in screens: how long the picture holds while the story plays. */
export const PIN_SCREENS = 2.25;
