"use client";

import type { CSSProperties } from "react";
import shared from "@/components/home-new-2026/Sections.module.css";
import { useInView } from "@/components/monitoring-home-2026/useInView";
import own from "./BusyworkSection.module.css";
import { BUSYWORK_HEADING, BUSYWORK_PINS, BUSYWORK_SUB, SAMPLE_SITE, type PinBy } from "./content";
import { StackCard, StackGrid, StackHeader } from "./StackLayout";

/*
 * 2. "Agents do the busywork. Your team keeps the judgment." A centered
 * header, then one wide card holding a page of the sample client site with
 * the pins left on it, agents' and the team's mixed and scattered over the
 * page, told apart by color and a legend. Layout from ./StackLayout; the
 * picture's rules live in ./BusyworkSection.module.css.
 */

/** The legend's words for who left a pin. Also read out after each pin. */
const BY_LABEL: Readonly<Record<PinBy, string>> = { agent: "Agent", team: "Your team" };

/**
 * Where each pin sits on the wide page, in percent from the page's top left,
 * so the pins spread over the whole page. Phones stack the pins instead and
 * only nudge each one in from the left by `x`.
 */
const PIN_SPOTS: readonly { left: number; top: number; x: number }[] = [
  { left: 5, top: 10, x: 4 },
  { left: 60, top: 6, x: 38 },
  { left: 56, top: 40, x: 12 },
  { left: 12, top: 52, x: 30 },
  { left: 38, top: 78, x: 8 },
];

/**
 * The sample page with its pins. The pins are a real list, so a screen reader
 * reads each one; the page under them is grey placeholder blocks and hidden.
 * When the section scrolls into view the pins drop in one at a time; until
 * then they wait out of sight. Under reduced motion they are all there.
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
            {BUSYWORK_PINS.map((pin, index) => {
              const spot = PIN_SPOTS[index % PIN_SPOTS.length] ?? { left: 0, top: 0, x: 0 };
              return (
                <li
                  key={`${pin.who}-${pin.text}`}
                  className={`${own.pin} ${pin.by === "team" ? own.pinTeam : own.pinAgent}`}
                  style={
                    {
                      "--i": index,
                      "--left": `${spot.left}%`,
                      "--top": `${spot.top}%`,
                      "--x": `${spot.x}%`,
                    } as CSSProperties
                  }
                >
                  <span className={own.marker} aria-hidden="true" />
                  <b className={own.who}>{pin.who}</b>
                  <span className={own.srOnly}>{` (${BY_LABEL[pin.by]}): `}</span>
                  <span className={own.what}>{pin.text}</span>
                </li>
              );
            })}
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
