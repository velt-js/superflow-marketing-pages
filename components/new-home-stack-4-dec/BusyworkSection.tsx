"use client";

import type { CSSProperties } from "react";
import shared from "@/components/home-new-2026/Sections.module.css";
import { useInView } from "@/components/monitoring-home-2026/useInView";
import own from "./BusyworkSection.module.css";
import BusyworkCursor from "./BusyworkCursor";
import {
  BUSYWORK_HEADING,
  BUSYWORK_PINS,
  BUSYWORK_SUB,
  SAMPLE_SITE,
  type PinBy,
  type SamplePin,
} from "./content";
import { StackCard, StackGrid, StackHeader } from "./StackLayout";

/*
 * 2. "Agents do the busywork. Your team keeps the judgment." A centered
 * header, then one wide card holding a page of the sample client site with
 * the pins left on it, agents' and the team's mixed and scattered over the
 * page, told apart by color and a legend. Agents' cursors leave their pins
 * first, then the team's. Layout from ./StackLayout; the picture's rules and
 * motion live in ./BusyworkSection.module.css, the cursor in
 * ./BusyworkCursor.
 */

/** The legend's words for who left a pin. Also read out after each pin. */
const BY_LABEL: Readonly<Record<PinBy, string>> = { agent: "Agent", team: "Your team" };

/**
 * Where each pin sits on the wide page, in percent from the page's top left,
 * so the pins spread over the whole page. Phones stack the pins instead and
 * only nudge each one in from the left by `x`.
 *
 * Where its cursor starts, relative to the pin: on the wide page `fx` is in
 * percent of the page's width and `fy` in px (the page is a fixed 400px
 * tall), far enough to begin off the page; on phones `px`/`py` are a short
 * glide inside the list, in px.
 */
const PIN_SPOTS: readonly { left: number; top: number; x: number; fx: number; fy: number; px: number; py: number }[] = [
  { left: 5, top: 10, x: 4, fx: -14, fy: 150, px: 150, py: 40 },
  { left: 60, top: 6, x: 38, fx: 42, fy: -90, px: 130, py: -50 },
  { left: 56, top: 40, x: 12, fx: 50, fy: 130, px: 170, py: 30 },
  { left: 12, top: 52, x: 30, fx: -22, fy: 230, px: 160, py: 60 },
  { left: 38, top: 78, x: 8, fx: 20, fy: 140, px: 150, py: 50 },
];

/*
 * The sequence, in seconds from the moment the page comes into view, one
 * beat per pin, in order within each kind. A beat is when its cursor sets
 * off (`at`) and how long its whole trip takes (`run`): glide in, click,
 * leave. The click lands at a fixed share of the run (AGENT_CLICK,
 * TEAM_CLICK, matching the keyframes in the CSS module), and that is when
 * the pin appears; a person's note then types in.
 *
 * The agents go first and fast, overlapping, the gaps and runs shrinking so
 * the three read as one wave rather than a queue. The team follows once the
 * agents are done, slower and one at a time, the second person setting off
 * as the first one's cursor leaves. Played once; the finished page holds.
 */
type Beat = { at: number; run: number };
const AGENT_BEATS: readonly Beat[] = [
  { at: 0.2, run: 1.5 },
  { at: 0.7, run: 1.35 },
  { at: 1.05, run: 1.25 },
];
const TEAM_BEATS: readonly Beat[] = [
  { at: 2.5, run: 3 },
  { at: 5.2, run: 2.8 },
];
/** Spacing for any pin past the beats above, should content.ts grow. */
const EXTRA_GAP: Readonly<Record<PinBy, number>> = { agent: 0.3, team: 2.6 };
const AGENT_CLICK = 0.56;
const TEAM_CLICK = 0.5;
/** Pause between the pin appearing and its note starting to type. */
const TYPE_PAUSE = 0.15;
/** Seconds per typed character, and the longest a note may take. */
const TYPE_PER_CHAR = 0.035;
const TYPE_MAX = 1.1;

/** The beat for the `rank`-th pin of one kind. */
function beatFor(by: PinBy, rank: number): Beat {
  const beats = by === "agent" ? AGENT_BEATS : TEAM_BEATS;
  const last = beats[beats.length - 1] ?? { at: 0.2, run: 1.5 };
  return beats[rank] ?? { at: last.at + (rank - beats.length + 1) * EXTRA_GAP[by], run: last.run };
}

/** Seconds, as a CSS time. */
const sec = (value: number) => `${Math.round(value * 1000)}ms`;

/**
 * The custom properties one pin and its cursor run on: where it sits, where
 * its cursor comes from, and when the cursor starts, the pin appears and the
 * note types.
 */
function pinStyle(pin: SamplePin, index: number): CSSProperties {
  const spot = PIN_SPOTS[index % PIN_SPOTS.length] ?? { left: 0, top: 0, x: 0, fx: -20, fy: 0, px: 120, py: 0 };
  const rank = BUSYWORK_PINS.slice(0, index).filter((other) => other.by === pin.by).length;
  const { at: start, run } = beatFor(pin.by, rank);
  const click = start + run * (pin.by === "agent" ? AGENT_CLICK : TEAM_CLICK);
  const chars = Math.max(1, pin.text.length);
  return {
    "--left": `${spot.left}%`,
    "--top": `${spot.top}%`,
    "--x": `${spot.x}%`,
    "--wx": `${spot.fx}cqw`,
    "--wy": `${spot.fy}px`,
    "--px": `${spot.px}px`,
    "--py": `${spot.py}px`,
    "--run": sec(run),
    "--start": sec(start),
    "--click": sec(click),
    "--type-at": sec(click + TYPE_PAUSE),
    "--type-for": sec(Math.min(TYPE_MAX, chars * TYPE_PER_CHAR)),
    "--chars": chars,
  } as CSSProperties;
}

/**
 * The sample page with its pins. The pins are a real list, so a screen reader
 * reads each one; the page under them is grey placeholder blocks and hidden.
 * When the section scrolls into view the agents' cursors glide in, click and
 * leave their pins, quickly and overlapping; then the team's cursors, slower
 * and one at a time, each note typing in. Until then the pins wait out of
 * sight. The base style is the finished page with no cursors, which is what
 * reduced motion shows.
 */
function PinnedPage() {
  const { ref, inView, reducedMotion } = useInView<HTMLDivElement>({ once: true, threshold: 0.3 });
  const stateClass = reducedMotion ? "" : inView ? own.play : own.waiting;

  return (
    <div ref={ref} className={`${own.picture} ${stateClass}`}>
      <div className={own.browser}>
        <div className={own.chrome} aria-hidden="true">
          <span className={own.lights}>
            <i />
            <i />
            <i />
          </span>
          <span className={own.url}>{SAMPLE_SITE}</span>
        </div>
        <div className={own.page}>
          <div className={own.placeholder} aria-hidden="true">
            <span className={own.phNav} />
            <span className={own.phHeadline} />
            <span className={own.phHeadlineShort} />
            <span className={own.phLine} />
            <span className={own.phLineShort} />
            <span className={own.phButton} />
            <span className={own.phImage} />
            <span className={own.phCards}>
              <i />
              <i />
              <i />
              <i />
            </span>
          </div>
          <ul className={own.pins} aria-label={SAMPLE_SITE}>
            {BUSYWORK_PINS.map((pin, index) => (
              <li
                key={`${pin.who}-${pin.text}`}
                className={`${own.pin} ${pin.by === "team" ? own.pinTeam : own.pinAgent}`}
                style={pinStyle(pin, index)}
              >
                <span className={own.card}>
                  <span className={own.marker} aria-hidden="true" />
                  <b className={own.who}>{pin.who}</b>
                  <span className={own.srOnly}>{` (${BY_LABEL[pin.by]}): `}</span>
                  <span className={own.what}>{pin.text}</span>
                </span>
                {reducedMotion ? null : (
                  <BusyworkCursor by={pin.by} who={pin.who} filterId={`busywork-cursor-${index}`} />
                )}
              </li>
            ))}
          </ul>
        </div>
      </div>
      <ul className={own.legend} aria-hidden="true">
        <li className={own.legendAgent}>{BY_LABEL.agent}</li>
        <li className={own.legendTeam}>{BY_LABEL.team}</li>
      </ul>
    </div>
  );
}

/**
 * Section 2 of /new-home-stack-4-dec: what agents check and what stays with
 * people, shown as one page carrying both kinds of pin.
 */
export default function BusyworkSection() {
  try {
    return (
      <section className={shared.section} data-section="busywork" aria-labelledby="busywork-heading">
        <div className={`${shared.inner} ${own.tokens}`}>
          <StackHeader id="busywork-heading" heading={BUSYWORK_HEADING} sub={BUSYWORK_SUB} />
          <StackGrid>
            <StackCard wide>
              <PinnedPage />
            </StackCard>
          </StackGrid>
        </div>
      </section>
    );
  } catch {
    return null;
  }
}
