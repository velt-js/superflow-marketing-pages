import { BUSYWORK_PINS, type SamplePin } from "@/components/new-home-stack-4-dec/content";
import {
  APPROVE_AT,
  COMMENT_AT,
  CURSOR_HOMES,
  FIX_AT,
  PANEL_AT,
  PIN_AUTHOR,
  PIN_SPOTS,
  STEP_STARTS,
  SUMMARY_AT,
  SWEEP,
  TEAM_AT,
  TIP_OFFSET,
  YOU_HOME,
  YOU_PRESS,
  type CursorId,
  type FindingId,
  type Layout,
  type PinId,
  type Placed,
  type TeamId,
} from "./layout";

/*
 * The story as a pure function of scroll progress. The server renders
 * storyAt(1), the finished picture, and the scroll listener applies
 * storyAt(p) to the DOM whenever its `key` changes, so a state never depends
 * on how the reader got there: scrolling back up undoes it exactly.
 */

export const FINDING_IDS: readonly FindingId[] = ["privacy", "mobile", "wcag"];
export const TEAM_IDS: readonly TeamId[] = ["copy", "design"];

/** A comment on the sample page, from v1's BUSYWORK_PINS. */
export type StoryPin = { id: PinId; pin: SamplePin };

/** The comments in the order they land, each matched to v1's copy by who left it. */
export const STORY_PINS: readonly StoryPin[] = (Object.keys(COMMENT_AT) as PinId[])
  .sort((a, b) => COMMENT_AT[a] - COMMENT_AT[b])
  .map((id) => ({ id, pin: BUSYWORK_PINS.find((pin) => pin.who === PIN_AUTHOR[id]) }))
  .filter((item): item is StoryPin => Boolean(item.pin));

/**
 * hidden: not left yet. open: currently active comment (pin + bubble open).
 * pinned: previous comment whose bubble closed once the next comment opened,
 * leaving its pin marker on the page. fixed: the AI agent fixed it, so it
 * shrinks to a Fixed chip. team: left for a person. passed: the recheck
 * confirmed the fix, and the chip turns green.
 */
export type PinStage = "hidden" | "open" | "pinned" | "fixed" | "team" | "passed";
export type CursorState = { on: boolean; at: Placed };
export type Story = {
  /** 1, 2 or 3. */
  step: number;
  pins: Record<PinId, PinStage>;
  /** Findings whose fix is on the page. */
  fixed: FindingId[];
  panel: boolean;
  /** Panel lines shown: one per fix, then the line about your team. */
  lines: Record<FindingId | "team", boolean>;
  approved: boolean;
  /** Where the recheck line is, 0 (top) to 1 (bottom). Not part of `key`. */
  sweep: number;
  scanning: boolean;
  summary: boolean;
  cursors: Record<CursorId, CursorState>;
  /** Changes only when something on screen should flip. */
  key: string;
};

/** When the recheck line reaches a pin, in this layout. */
function passAt(id: PinId, layout: Layout): number {
  return SWEEP.from + (PIN_SPOTS[id][layout].y / 100) * (SWEEP.to - SWEEP.from);
}

/** A cursor's tip on a pin, in both layouts. */
function onPin(id: PinId): Placed {
  const at = (layout: Layout) => {
    const spot = PIN_SPOTS[id][layout];
    return { x: spot.x, y: spot.y, ...TIP_OFFSET[spot.side] };
  };
  return { d: at("d"), m: at("m") };
}

/**
 * The state of the whole picture at scroll progress `p` (0 to 1). Only one
 * comment bubble stays open at a time: when the next comment opens (or Step 2
 * begins), the previous comment closes down to its pin marker on the page.
 */
export function storyAt(p: number, layout: Layout = "d"): Story {
  const step = p >= STEP_STARTS[2] ? 3 : p >= STEP_STARTS[1] ? 2 : 1;

  const order = STORY_PINS.map((item) => item.id);
  const closeAt = {} as Record<PinId, number>;
  order.forEach((id, index) => {
    const next = order[index + 1];
    closeAt[id] = next ? COMMENT_AT[next] : PANEL_AT;
  });

  const pins = {} as Record<PinId, PinStage>;
  for (const id of FINDING_IDS) {
    pins[id] =
      p < COMMENT_AT[id]
        ? "hidden"
        : p < closeAt[id]
          ? "open"
          : p < FIX_AT[id]
            ? "pinned"
            : p < passAt(id, layout) || step < 3
              ? "fixed"
              : "passed";
  }
  for (const id of TEAM_IDS) {
    pins[id] = p < COMMENT_AT[id] ? "hidden" : p < closeAt[id] ? "open" : p < TEAM_AT ? "pinned" : "team";
  }

  const fixed = FINDING_IDS.filter((id) => p >= FIX_AT[id]);
  const lines = {
    privacy: p >= FIX_AT.privacy,
    mobile: p >= FIX_AT.mobile,
    wcag: p >= FIX_AT.wcag,
    team: p >= TEAM_AT,
  };

  const cursors = {} as Record<CursorId, CursorState>;
  order.forEach((id, index) => {
    const who = PIN_AUTHOR[id];
    const next = order[index + 1];
    const leaves = next ? COMMENT_AT[next] : STEP_STARTS[1];
    const on = p >= COMMENT_AT[id] && p < leaves;
    cursors[who] = on ? { on, at: onPin(id) } : { on, at: CURSOR_HOMES[who] };
  });
  const youOn = p >= APPROVE_AT && step === 2;
  cursors.You = { on: youOn, at: youOn ? YOU_PRESS : YOU_HOME };

  const sweep = Math.min(1, Math.max(0, (p - SWEEP.from) / (SWEEP.to - SWEEP.from)));
  const scanning = p > SWEEP.from && p < SWEEP.to;

  const story = {
    step,
    pins,
    fixed,
    panel: p >= PANEL_AT && step === 2,
    lines,
    approved: p >= APPROVE_AT,
    sweep,
    scanning,
    summary: p >= SUMMARY_AT,
    cursors,
  };
  const key = JSON.stringify({ ...story, sweep: undefined });
  return { ...story, key };
}

/** A place as the custom properties a cursor's transform reads. */
export function placeVars({ d, m }: Placed): Record<string, string> {
  return {
    "--dx": `${d.x}%`,
    "--dy": `${d.y}%`,
    "--dox": `${d.ox ?? 0}px`,
    "--doy": `${d.oy ?? 0}px`,
    "--mx": `${m.x}%`,
    "--my": `${m.y}%`,
    "--mox": `${m.ox ?? 0}px`,
    "--moy": `${m.oy ?? 0}px`,
  };
}
