/*
 * Where every piece of the hero picture sits, and when it arrives.
 *
 * Desktop places are percentages of the hero box (x from the left, y from the
 * top) and keep clear of the headline, the form and the line under them.
 * Phone places use a left percentage and a px offset from the top or the
 * bottom of the hero, in the bands above and below the words; `null` hides
 * the piece on phones. Everything is drawn at 0.6 scale on phones.
 *
 * Times are ms from first paint.
 */

/** A place on phones: left %, and px from the hero's top or bottom edge. */
export type PhonePlace = { x: number; top?: number; bottom?: number } | null;

type Placed = {
  /** Desktop left, % of the hero width. */
  x: number;
  /** Desktop top, % of the hero height. */
  y: number;
  phone: PhonePlace;
  /** Static tilt in degrees. */
  tilt?: number;
  /** When it fades in (ms). */
  at: number;
};

export type SceneFrame = Placed & { kind: "frame"; skeleton: "page" | "list"; width: number };
export type SceneTile = Placed & { kind: "tile"; app: "slack" | "wordpress" | "webflow" | "clickup" | "asana" };
/** `finding` indexes HERO_FINDINGS in ../content. */
export type SceneBubble = Placed & { kind: "bubble"; finding: number };
export type SceneToggle = Placed & { kind: "toggle" };
export type ScenePiece = SceneFrame | SceneTile | SceneBubble | SceneToggle;

/** The still pieces behind the words: frames, tiles, bubbles and the toggle. */
export const SCENE_PIECES: readonly ScenePiece[] = [
  { kind: "frame", skeleton: "page", width: 220, x: 2, y: 10, tilt: -5, at: 150, phone: { x: -10, top: 62 } },
  { kind: "tile", app: "slack", x: 24, y: 13, tilt: -4, at: 300, phone: { x: 26, top: 150 } },
  { kind: "toggle", x: 41, y: 14, tilt: 0, at: 380, phone: { x: 44, top: 92 } },
  { kind: "tile", app: "wordpress", x: 64, y: 10, tilt: 5, at: 420, phone: { x: 76, top: 146 } },
  { kind: "bubble", finding: 0, x: 70, y: 18, tilt: -2, at: 600, phone: { x: 44, top: 196 } },
  { kind: "frame", skeleton: "list", width: 230, x: 90, y: 31, tilt: 4, at: 260, phone: { x: 84, top: 74 } },
  { kind: "tile", app: "webflow", x: 4, y: 58, tilt: 4, at: 540, phone: null },
  { kind: "tile", app: "clickup", x: 91, y: 66, tilt: -5, at: 660, phone: { x: 82, bottom: 96 } },
  { kind: "bubble", finding: 1, x: 72, y: 80, tilt: 2, at: 760, phone: { x: 6, bottom: 34 } },
  { kind: "bubble", finding: 3, x: 5, y: 80, tilt: -2, at: 840, phone: null },
  { kind: "tile", app: "asana", x: 59, y: 88, tilt: 6, at: 780, phone: null },
];

/**
 * One cursor per agent, in HERO_AGENTS order. `home` is where the arrow's
 * tip rests (desktop %), and where it drifts around.
 */
export type SceneCursor = { x: number; y: number; phone: PhonePlace; at: number };

export const SCENE_CURSORS: readonly SceneCursor[] = [
  // Link Checker, under the right end of its own bubble, clear of the words.
  { x: 83, y: 24, at: 900, phone: { x: 20, top: 190 } },
  // Image Inspector, beside its bubble at the bottom.
  { x: 66, y: 74, at: 1080, phone: { x: 60, bottom: 74 } },
  // Mobile Inspector.
  { x: 9, y: 73, at: 1260, phone: { x: 8, bottom: 120 } },
  // Accessibility, left of the headline.
  { x: 12, y: 36, at: 1000, phone: { x: 6, top: 226 } },
  // AI Visibility, above the headline by the Slack tile. On phones, in the
  // band under the words.
  { x: 30, y: 12, at: 1180, phone: { x: 56, bottom: 150 } },
  // Proofreader, on the right end of the first line.
  { x: 79, y: 41, at: 1360, phone: null },
  // Consistency Checker, at the right edge.
  { x: 82, y: 56, at: 1440, phone: { x: 40, bottom: 22 } },
];

/** How far a cursor wanders from home (px, desktop; 0.6x on phones). */
export const CURSOR_REACH = { x: 70, y: 44 };
/** Waypoints per cursor loop. */
export const CURSOR_WAYPOINTS = 7;
