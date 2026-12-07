/*
 * Where the hero's agent cursors rest, and when they arrive.
 *
 * Desktop places are percentages of the hero box (x from the left, y from
 * the top), clear of the words. Phone places use a left percentage and a px
 * offset from the top or the bottom of the hero; `null` hides the cursor on
 * phones. Times are ms from first paint.
 *
 * The hero used to carry frames, app tiles and comment bubbles as well; the
 * scan below now shows that story in full, so the hero keeps to its words.
 */

/** A place on phones: left %, and px from the hero's top or bottom edge. */
export type PhonePlace = { x: number; top?: number; bottom?: number } | null;

/**
 * One cursor per agent, in HERO_AGENTS order. `home` is where the arrow's
 * tip rests (desktop %), and where it drifts around.
 */
export type SceneCursor = { x: number; y: number; phone: PhonePlace; at: number; /** Not drawn at all. */ off?: boolean };

export const SCENE_CURSORS: readonly SceneCursor[] = [
  // Two agents drift at the edges on desktop, a quiet hint of what is
  // coming; the rest stay out, and phones show none.
  { x: 83, y: 24, at: 900, phone: null },
  { x: 0, y: 0, at: 0, phone: null, off: true },
  { x: 0, y: 0, at: 0, phone: null, off: true },
  { x: 12, y: 62, at: 1100, phone: null },
  { x: 0, y: 0, at: 0, phone: null, off: true },
  { x: 0, y: 0, at: 0, phone: null, off: true },
  { x: 0, y: 0, at: 0, phone: null, off: true },
];

/** How far a cursor wanders from home (px, desktop; 0.6x on phones). */
export const CURSOR_REACH = { x: 70, y: 44 };
/** Waypoints per cursor loop. */
export const CURSOR_WAYPOINTS = 7;
