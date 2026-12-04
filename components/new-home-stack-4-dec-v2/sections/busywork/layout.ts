/*
 * Where each pin lands on the sample page, where its cursor flies in from,
 * and where the cursor rests once the comment is down.
 *
 * `x`/`y` are % of the page (below the browser bar). `side` is which way the
 * bubble opens from the pin: "right" puts its tail corner on the pin and the
 * bubble up and to the right, "left" mirrors it. `from` is the cursor's start
 * (px from the pin, off the page) and `rest` where it parks after the click
 * (px from the pin), clear of the bubbles. Phones (`m`) have their own set:
 * a taller page, shorter trips, and bubbles that open inward so nothing
 * leaves the screen; there the cursors leave after their click, so `rest`
 * only shapes the exit.
 *
 * Keyed by who left the pin (BUSYWORK_PINS in v1's content.ts).
 */

export type PinSide = "left" | "right";
type Point = { x: number; y: number };
export type PinPlace = { x: number; y: number; side: PinSide; from: Point; rest: Point };
export type PinSpot = { d: PinPlace; m: PinPlace };

export const PIN_SPOTS: Readonly<Record<string, PinSpot>> = {
  "Link Checker": {
    d: { x: 20, y: 51, side: "right", from: { x: -300, y: 170 }, rest: { x: 16, y: 18 } },
    m: { x: 38, y: 39.5, side: "right", from: { x: -140, y: 90 }, rest: { x: 6, y: 12 } },
  },
  Copywriter: {
    d: { x: 47, y: 18, side: "right", from: { x: -240, y: -170 }, rest: { x: -150, y: 8 } },
    m: { x: 60, y: 16, side: "left", from: { x: 120, y: -90 }, rest: { x: 10, y: 10 } },
  },
  "Image Inspector": {
    d: { x: 60, y: 74, side: "right", from: { x: 180, y: 230 }, rest: { x: 16, y: 18 } },
    m: { x: 70, y: 80, side: "left", from: { x: 90, y: 120 }, rest: { x: 8, y: 10 } },
  },
  Designer: {
    d: { x: 90, y: 30, side: "right", from: { x: 260, y: 170 }, rest: { x: -40, y: 22 } },
    m: { x: 80, y: 52, side: "left", from: { x: 110, y: 110 }, rest: { x: -70, y: 10 } },
  },
  Proofreader: {
    d: { x: 43, y: 37.5, side: "right", from: { x: -320, y: -60 }, rest: { x: 24, y: 14 } },
    m: { x: 88, y: 28, side: "left", from: { x: -60, y: -90 }, rest: { x: -40, y: 10 } },
  },
};

/** For any pin content.ts grows that has no place above. */
export const FALLBACK_SPOT: PinSpot = {
  d: { x: 50, y: 50, side: "right", from: { x: 200, y: 160 }, rest: { x: 16, y: 18 } },
  m: { x: 30, y: 60, side: "right", from: { x: 100, y: 80 }, rest: { x: 8, y: 10 } },
};

/*
 * The sequence, in seconds from the moment the picture plays. A beat is when
 * a cursor sets off and how long its whole trip takes: fly in, click, park.
 * The click lands at CLICK_AT of the trip and the bubble pops with it.
 * Agents go first, fast and overlapping, so the three read as one wave. The
 * people follow once the agents are done, slower and one at a time.
 */
export type Beat = { at: number; run: number };
export const AGENT_BEATS: readonly Beat[] = [
  { at: 0.15, run: 1.5 },
  { at: 0.5, run: 1.4 },
  { at: 0.8, run: 1.35 },
];
export const TEAM_BEATS: readonly Beat[] = [
  { at: 2.6, run: 2.2 },
  { at: 3.9, run: 2.2 },
];
/** Gap for any pin past the beats above. */
export const EXTRA_GAP = { agent: 0.3, team: 1.3 } as const;
/** Share of the trip at which the cursor clicks (the keyframes in the CSS agree). */
export const CLICK_AT = 0.58;

/*
 * The loop (seconds). After the story plays, the finished page holds so it
 * can be read, then everything leaves: the cursors glide off toward where
 * they came from, then the comments fade and settle out, last one first.
 * The empty page rests a moment and the story plays again.
 */
export const LOOP_HOLD = 3.5;
/** Cursors leave over this long, all together. */
export const EXIT_CURSOR_RUN = 0.45;
/** When the first comment leaves, the gap between comments, and each one's fade. */
export const EXIT_BUBBLES_AT = 0.15;
export const EXIT_BUBBLE_GAP = 0.08;
export const EXIT_BUBBLE_RUN = 0.35;
/** The empty page before the next play. */
export const LOOP_PAUSE = 0.7;
/** Played length past the last cursor's trip or bubble pop, for slack. */
export const PLAY_SLACK = 0.1;
