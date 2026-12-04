"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { BUSYWORK_PINS, HERO_AGENTS, SAMPLE_SITE, type PinBy, type SamplePin } from "@/components/new-home-stack-4-dec/content";
import { AgentCursor, BrowserFrame, CommentBubble, MonoLabel, cursorColor } from "@/components/new-home-stack-4-dec-v2/primitives";
import { BUBBLE_TIME_NOW } from "@/components/new-home-stack-4-dec-v2/content";
import { BUSYWORK_LEGEND } from "./busywork.content";
import {
  AGENT_BEATS,
  CLICK_AT,
  EXIT_BUBBLE_GAP,
  EXIT_BUBBLE_RUN,
  EXIT_BUBBLES_AT,
  EXIT_CURSOR_RUN,
  EXTRA_GAP,
  FALLBACK_SPOT,
  LOOP_HOLD,
  LOOP_PAUSE,
  PIN_SPOTS,
  PLAY_SLACK,
  TEAM_BEATS,
  type Beat,
} from "./layout";
import { loopStory, type LoopPhases } from "./loopStory";
import { PersonAvatar, PersonCursor } from "./PersonCursor";
import { sec } from "./playOnce";
import s from "./Busywork.module.css";

/** The beat of the `rank`-th pin of one kind. */
function beatFor(by: PinBy, rank: number): Beat {
  const beats = by === "agent" ? AGENT_BEATS : TEAM_BEATS;
  const last = beats[beats.length - 1] ?? { at: 0.2, run: 1.5 };
  return beats[rank] ?? { at: last.at + (rank - beats.length + 1) * EXTRA_GAP[by], run: last.run };
}

/** The agent's cursor color: the same one it wears in the hero. */
function agentColor(who: string) {
  const index = HERO_AGENTS.indexOf(who);
  return cursorColor(index < 0 ? 0 : index);
}

/** The beat of the pin at `index` in BUSYWORK_PINS. */
function beatAt(index: number): Beat {
  const pin = BUSYWORK_PINS[index];
  if (!pin) return { at: 0, run: 0 };
  const rank = BUSYWORK_PINS.slice(0, index).filter((other) => other.by === pin.by).length;
  return beatFor(pin.by, rank);
}

/** Bubble pop length (s): the keyframes in the CSS module agree. */
const POP_RUN = 0.6;

/**
 * One loop, in ms: the story's length (the last cursor parked, the last
 * bubble settled), the hold, the exit (the last comment out) and the pause.
 */
const PHASES: LoopPhases = (() => {
  const played = BUSYWORK_PINS.reduce((longest, _pin, index) => {
    const { at, run } = beatAt(index);
    return Math.max(longest, at + run, at + run * CLICK_AT + POP_RUN);
  }, 0);
  const exit = Math.max(EXIT_CURSOR_RUN, EXIT_BUBBLES_AT + (BUSYWORK_PINS.length - 1) * EXIT_BUBBLE_GAP + EXIT_BUBBLE_RUN);
  return {
    play: Math.round((played + PLAY_SLACK) * 1000),
    hold: Math.round(LOOP_HOLD * 1000),
    exit: Math.round((exit + PLAY_SLACK) * 1000),
    pause: Math.round(LOOP_PAUSE * 1000),
  };
})();

/** The custom properties a pin runs on: where it sits, its trip, its timing. */
function pinVars(pin: SamplePin, index: number): CSSProperties {
  const spot = PIN_SPOTS[pin.who] ?? FALLBACK_SPOT;
  const { at, run } = beatAt(index);
  const { d, m } = spot;
  // Comments leave last one first.
  const exitAt = EXIT_BUBBLES_AT + (BUSYWORK_PINS.length - 1 - index) * EXIT_BUBBLE_GAP;
  return {
    "--dx": `${d.x}%`,
    "--dy": `${d.y}%`,
    "--d-sx": `${d.from.x}px`,
    "--d-sy": `${d.from.y}px`,
    "--d-rx": `${d.rest.x}px`,
    "--d-ry": `${d.rest.y}px`,
    "--mx": `${m.x}%`,
    "--my": `${m.y}%`,
    "--m-sx": `${m.from.x}px`,
    "--m-sy": `${m.from.y}px`,
    "--m-rx": `${m.rest.x}px`,
    "--m-ry": `${m.rest.y}px`,
    "--start": sec(at),
    "--run": sec(run),
    "--click": sec(at + run * CLICK_AT),
    "--exit-at": sec(exitAt),
    "--exit-run": sec(EXIT_BUBBLE_RUN),
    "--leave-run": sec(EXIT_CURSOR_RUN),
    "--tone": pin.by === "agent" ? `var(--v2-c-${agentColor(pin.who)})` : "var(--v2-ink)",
  } as CSSProperties;
}

/** The sample client page, as gray wireframe blocks. Decorative. */
function SamplePage() {
  return (
    <div className={s.page} aria-hidden="true">
      <span className={`${s.wire} ${s.wLogo}`} />
      <span className={`${s.wire} ${s.wLink} ${s.wLink1}`} />
      <span className={`${s.wire} ${s.wLink} ${s.wLink2}`} />
      <span className={`${s.wire} ${s.wLink} ${s.wLink3}`} />
      <span className={`${s.wire} ${s.wNavBtn}`} />
      <span className={`${s.wire} ${s.wHead1}`} />
      <span className={`${s.wire} ${s.wHead2}`} />
      <span className={`${s.wire} ${s.wText1}`} />
      <span className={`${s.wire} ${s.wText2}`} />
      <span className={`${s.wire} ${s.wButton}`} />
      <span className={`${s.wire} ${s.wImage}`} />
      <span className={`${s.wire} ${s.wCard} ${s.wCard1}`} />
      <span className={`${s.wire} ${s.wCard} ${s.wCard2}`} />
      <span className={`${s.wire} ${s.wCard} ${s.wCard3}`} />
    </div>
  );
}

/**
 * The picture under the Busywork statement: a browser showing the sample
 * client site on the dotted grid. When it comes into view the agents' cursors
 * fly in, click and drop their findings as comments, fast and overlapping.
 * Then the people (dark cursors with their photos) add theirs, one at a time.
 * It loops while on screen: the finished page holds a few seconds, the
 * cursors glide off and the comments fade out, last first, and after a short
 * empty pause it plays again (./loopStory). The comments are a real list, so
 * a screen reader reads each one; the page and the cursors are decorative.
 * Reduced motion and no JavaScript show the finished page, still.
 */
export default function BusyworkScene() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const scene = ref.current;
    if (!scene) return undefined;
    return loopStory(scene, PHASES, 0.4);
  }, []);

  try {
    return (
      <div ref={ref} className={s.scene}>
        <div className={s.canvas}>
          <BrowserFrame skeleton="none" className={s.frame} style={{ width: "100%" }}>
            <SamplePage />
          </BrowserFrame>
          <span className={s.url} aria-hidden="true">
            {SAMPLE_SITE}
          </span>

          <ul className={s.pins} aria-label={SAMPLE_SITE}>
            {BUSYWORK_PINS.map((pin, index) => {
              const spot = PIN_SPOTS[pin.who] ?? FALLBACK_SPOT;
              return (
                <li
                  key={`${pin.who}-${pin.text}`}
                  className={s.pin}
                  data-by={pin.by}
                  data-side={spot.d.side}
                  data-m-side={spot.m.side}
                  style={pinVars(pin, index)}
                >
                  <span className={s.ring} aria-hidden="true" />
                  <div className={s.bubbleAnchor}>
                    <div className={s.bubbleWrap}>
                      <span className={s.srOnly}>{`${BUSYWORK_LEGEND[pin.by]}: `}</span>
                      {pin.by === "agent" ? (
                        <CommentBubble author={pin.who} agent={pin.who} time={BUBBLE_TIME_NOW} width="auto" className={s.bubble}>
                          {pin.text}
                        </CommentBubble>
                      ) : (
                        <CommentBubble
                          author={pin.who}
                          avatar={<PersonAvatar who={pin.who} size={30} className={s.bubblePhoto} />}
                          time={BUBBLE_TIME_NOW}
                          width="auto"
                          className={s.bubble}
                        >
                          {pin.text}
                        </CommentBubble>
                      )}
                    </div>
                  </div>
                  <span className={s.mover} aria-hidden="true">
                    {pin.by === "agent" ? <AgentCursor name={pin.who} color={agentColor(pin.who)} /> : <PersonCursor who={pin.who} />}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>

        <ul className={s.legend} aria-hidden="true">
          <li className={s.legendItem}>
            <span className={`${s.legendArrow} ${s.legendAgent}`} />
            <MonoLabel as="span">{BUSYWORK_LEGEND.agent}</MonoLabel>
          </li>
          <li className={s.legendItem}>
            <span className={`${s.legendArrow} ${s.legendTeam}`} />
            <MonoLabel as="span">{BUSYWORK_LEGEND.team}</MonoLabel>
          </li>
        </ul>
      </div>
    );
  } catch {
    return null;
  }
}
