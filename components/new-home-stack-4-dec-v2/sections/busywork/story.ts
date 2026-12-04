import { BUSYWORK_PINS, type SamplePin } from "@/components/new-home-stack-4-dec/content";
import { BUSYWORK_FALSE_FLAG } from "./busywork.content";
import {
  CLIENT_AT,
  CURSOR_HOMES,
  DECISIONS,
  FINDING_AT,
  PIN_SPOTS,
  STEP_STARTS,
  TIP_OFFSET,
  type CursorId,
  type PinId,
  type Place,
  type Placed,
  type Verdict,
} from "./layout";

/*
 * The story as a pure function of scroll progress. The server renders
 * storyAt(1), the finished picture, and the scroll listener applies
 * storyAt(p) to the DOM whenever its `key` changes, so a state can never
 * depend on how the reader got there: scrolling back up undoes it exactly.
 */

/** An agent finding on the sample page. */
export type Finding = { id: Exclude<PinId, "client">; pin: SamplePin };

/** The agents' own pins from v1's copy, by who left them. */
function agentPin(who: string): SamplePin | undefined {
  return BUSYWORK_PINS.find((pin) => pin.by === "agent" && pin.who === who);
}

/** The findings in the order they land. */
export const FINDINGS: readonly Finding[] = (
  [
    { id: "link", pin: agentPin("Link Checker") },
    { id: "typo", pin: agentPin("Proofreader") },
    { id: "alt", pin: agentPin("Image Inspector") },
    { id: "brand", pin: BUSYWORK_FALSE_FLAG },
  ] as const
).filter((finding): finding is Finding => Boolean(finding.pin));

/** The verdict each pin ends with. */
export const FINAL_VERDICT: Readonly<Record<PinId, Verdict>> = {
  ...(Object.fromEntries(DECISIONS.map((decision) => [decision.pin, decision.verdict])) as Record<Exclude<PinId, "client">, Verdict>),
  client: "approve",
};

export type PinState = { shown: boolean; decided: boolean };
export type CursorState = { on: boolean; at: Placed };
export type Story = {
  /** 1, 2 or 3. */
  step: number;
  pins: Record<PinId, PinState>;
  cursors: Record<CursorId, CursorState>;
  /** Changes only when something on screen should change. */
  key: string;
};

/** A pin's point plus a tip offset, for both layouts. */
function onPin(id: PinId, tip: (typeof TIP_OFFSET)[keyof typeof TIP_OFFSET]): Placed {
  const spot = PIN_SPOTS[id];
  return {
    d: { x: spot.d.x, y: spot.d.y, ox: tip.d.ox, oy: tip.d.oy },
    m: { x: spot.m.x, y: spot.m.y, ox: tip.m.ox, oy: tip.m.oy },
  };
}

/** The last of a cursor's stops that has started by `p`, if any. */
function lastStop<T extends { at: number }>(stops: readonly T[], p: number): T | undefined {
  let found: T | undefined;
  for (const stop of stops) if (stop.at <= p) found = stop;
  return found;
}

const AGENTS = ["Link Checker", "Proofreader", "Image Inspector"] as const;
const PEOPLE = ["Copywriter", "Designer"] as const;

/** The state of the whole picture at scroll progress `p` (0 to 1). */
export function storyAt(p: number): Story {
  const step = p >= STEP_STARTS[2] ? 3 : p >= STEP_STARTS[1] ? 2 : 1;
  const cursors = {} as Record<CursorId, CursorState>;
  const pins = {} as Record<PinId, PinState>;

  for (const finding of FINDINGS) {
    const decision = DECISIONS.find((item) => item.pin === finding.id);
    pins[finding.id] = { shown: p >= FINDING_AT[finding.id], decided: Boolean(decision && p >= decision.at) };
  }
  pins.client = { shown: p >= CLIENT_AT, decided: p >= CLIENT_AT };

  // Step 1: each agent goes to its latest finding. They leave when step 2 starts.
  for (const agent of AGENTS) {
    const stops = FINDINGS.filter((finding) => finding.pin.who === agent).map((finding) => ({
      id: finding.id,
      at: FINDING_AT[finding.id],
    }));
    const stop = step === 1 ? lastStop(stops, p) : undefined;
    cursors[agent] = stop ? { on: true, at: onPin(stop.id, TIP_OFFSET.agent) } : { on: false, at: CURSOR_HOMES[agent] };
  }

  // Step 2: each person goes to the finding they decide. They leave when step 3 starts.
  for (const person of PEOPLE) {
    const stop = step === 2 ? lastStop(DECISIONS.filter((decision) => decision.by === person), p) : undefined;
    cursors[person] = stop ? { on: true, at: onPin(stop.pin, TIP_OFFSET.person) } : { on: false, at: CURSOR_HOMES[person] };
  }

  // Step 3: the client comes in and stays.
  cursors.client = p >= CLIENT_AT ? { on: true, at: onPin("client", TIP_OFFSET.client) } : { on: false, at: CURSOR_HOMES.client };

  const key = [
    step,
    ...Object.values(pins).map((pin) => `${Number(pin.shown)}${Number(pin.decided)}`),
    ...Object.values(cursors).map((cursor) => `${Number(cursor.on)}${cursor.at.d.x},${cursor.at.d.y}`),
  ].join("|");

  return { step, pins, cursors, key };
}

/** A place as the custom properties a cursor's transform reads. */
export function placeVars({ d, m }: Placed): Record<string, string> {
  const one = (place: Place, prefix: string) => ({
    [`--${prefix}x`]: `${place.x}%`,
    [`--${prefix}y`]: `${place.y}%`,
    [`--${prefix}ox`]: `${place.ox ?? 0}px`,
    [`--${prefix}oy`]: `${place.oy ?? 0}px`,
  });
  return { ...one(d, "d"), ...one(m, "m") };
}
