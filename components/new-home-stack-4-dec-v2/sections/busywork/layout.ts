/*
 * Where everything sits on the sample page, and when it happens.
 *
 * A place is a point on the page box (below the browser bar): `x`/`y` in %
 * of the page, plus `ox`/`oy` in px. Desktop (`d`) and phones (`m`) each have
 * their own, since the phone page is taller, the bubbles smaller and the AI
 * agent's panel covers the bottom of the page there.
 *
 * `side` is which way a bubble opens from its pin: "right" puts its tail
 * corner on the pin and the bubble up and to the right, "left" mirrors it.
 *
 * Times are scroll progress through the pinned picture, 0 to 1. The three
 * steps take a third each, so the progress bar's line and the story agree.
 */

export type Layout = "d" | "m";
export type PinSide = "left" | "right";
export type Place = { x: number; y: number; ox?: number; oy?: number };
export type Placed = Record<Layout, Place>;
export type PinSpot = Record<Layout, { x: number; y: number; side: PinSide }>;

/** The agents' findings, which the AI agent fixes. */
export type FindingId = "link" | "typo" | "alt";
/** The team's comments, which stay with people. */
export type TeamId = "copy" | "design";
export type PinId = FindingId | TeamId;

export const PIN_SPOTS: Readonly<Record<PinId, PinSpot>> = {
  link: { d: { x: 66, y: 55, side: "right" }, m: { x: 94, y: 48, side: "left" } },
  copy: { d: { x: 27, y: 20, side: "right" }, m: { x: 6, y: 15, side: "right" } },
  typo: { d: { x: 30, y: 45, side: "right" }, m: { x: 6, y: 36, side: "right" } },
  design: { d: { x: 57, y: 34, side: "right" }, m: { x: 94, y: 27, side: "left" } },
  alt: { d: { x: 40, y: 84, side: "right" }, m: { x: 6, y: 82, side: "right" } },
};

/** The cursors: three agents, two people on the team, and you in the panel. */
export type CursorId = "Link Checker" | "Proofreader" | "Image Inspector" | "Copywriter" | "Designer" | "You";

/** Who leaves each comment. Keyed like BUSYWORK_PINS's `who`. */
export const PIN_AUTHOR: Readonly<Record<PinId, Exclude<CursorId, "You">>> = {
  link: "Link Checker",
  copy: "Copywriter",
  typo: "Proofreader",
  design: "Designer",
  alt: "Image Inspector",
};

/** How far off its pin each page cursor waits (px), before it comes in and after it leaves. */
const HOME_OFFSET: Readonly<Record<PinId, Record<Layout, { ox: number; oy: number }>>> = {
  link: { d: { ox: 300, oy: 170 }, m: { ox: 120, oy: 90 } },
  copy: { d: { ox: -260, oy: -120 }, m: { ox: -110, oy: -60 } },
  typo: { d: { ox: -420, oy: -40 }, m: { ox: -120, oy: -40 } },
  design: { d: { ox: 120, oy: -260 }, m: { ox: 110, oy: -70 } },
  alt: { d: { ox: 200, oy: 220 }, m: { ox: -110, oy: 120 } },
};

/** Where each page cursor waits: its pin, pushed off the page. */
export const CURSOR_HOMES = Object.fromEntries(
  (Object.keys(PIN_AUTHOR) as PinId[]).map((id) => {
    const home = (layout: Layout) => ({ x: PIN_SPOTS[id][layout].x, y: PIN_SPOTS[id][layout].y, ...HOME_OFFSET[id][layout] });
    return [PIN_AUTHOR[id], { d: home("d"), m: home("m") }];
  }),
) as Readonly<Record<Exclude<CursorId, "You">, Placed>>;

/**
 * Where a cursor's tip sits on a pin, from the pin (px). On a bubble that
 * opens right the tip is on its tail corner; on one that opens left it sits
 * under the bubble, so the name tag stays on the page.
 */
export const TIP_OFFSET: Readonly<Record<PinSide, { ox: number; oy: number }>> = {
  right: { ox: 4, oy: 4 },
  left: { ox: -96, oy: 4 },
};

/**
 * Your cursor, in the panel: % and px of the panel's box. It comes in from
 * below right and presses the Approve button on the panel's last row.
 */
export const YOU_HOME: Placed = { d: { x: 100, y: 100, ox: 40, oy: 60 }, m: { x: 100, y: 100, ox: 20, oy: 50 } };
export const YOU_PRESS: Placed = { d: { x: 0, y: 100, ox: 96, oy: -26 }, m: { x: 0, y: 100, ox: 84, oy: -22 } };

/** Where each step starts, as scroll progress. */
export const STEP_STARTS = [0, 1 / 3, 2 / 3] as const;

/** Step 1: when each comment lands. Agents and people take turns. */
export const COMMENT_AT: Readonly<Record<PinId, number>> = {
  link: 0.03,
  copy: 0.08,
  typo: 0.13,
  design: 0.18,
  alt: 0.23,
};

/** Step 2: the panel slides in, each fix lands, the rest goes to people, you approve. */
export const PANEL_AT = 0.35;
export const FIX_AT: Readonly<Record<FindingId, number>> = { link: 0.39, typo: 0.44, alt: 0.49 };
export const TEAM_AT = 0.54;
export const APPROVE_AT = 0.59;

/**
 * Step 3: the recheck sweeps down the page between these two points. Each
 * fixed comment passes as the line reaches it, then the summary lands.
 */
export const SWEEP = { from: 0.69, to: 0.85 } as const;
export const SUMMARY_AT = 0.88;

/** Where each step button scrolls to: late in its step, so the step shows whole. */
export const STEP_TARGETS = [0.28, 0.63, 0.95] as const;

/** Pinned scroll, in screens: how long the picture holds while the story plays. */
export const PIN_SCREENS = 2.5;
