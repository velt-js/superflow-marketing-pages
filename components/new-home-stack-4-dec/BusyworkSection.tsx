"use client";

import type { CSSProperties } from "react";
import shared from "@/components/home-new-2026/Sections.module.css";
import { useInView } from "@/components/monitoring-home-2026/useInView";
import own from "./BusyworkSection.module.css";
import { BUSYWORK_HEADING, BUSYWORK_PINS, BUSYWORK_SUB, SAMPLE_SITE, type PinBy } from "./content";

/*
 * 2. "Agents do the busywork. Your team keeps the judgment." Text on the
 * left; on the right, one page of the sample client site with the pins left
 * on it, agents' and the team's mixed, told apart by color and a legend.
 * Reuses the homepage section styles (home-new-2026/Sections.module.css);
 * the picture's rules live in ./BusyworkSection.module.css.
 */

/** The legend's words for who left a pin. Also read out after each pin. */
const BY_LABEL: Readonly<Record<PinBy, string>> = { agent: "Agent", team: "Your team" };

/** How far in from the left each pin sits, so the pins scatter over the page. */
const PIN_OFFSETS: readonly number[] = [4, 38, 12, 30, 8];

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
            <span className={own.phImage} />
            <span className={own.phCards}>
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
                style={{ "--i": index, "--x": `${PIN_OFFSETS[index % PIN_OFFSETS.length] ?? 0}%` } as CSSProperties}
              >
                <span className={own.marker} aria-hidden="true" />
                <b className={own.who}>{pin.who}</b>
                <span className={own.srOnly}>{` (${BY_LABEL[pin.by]}): `}</span>
                <span className={own.what}>{pin.text}</span>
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
      <section className={shared.section} data-section="busywork">
        <div className={`${shared.inner} ${own.grid}`}>
          <div className={own.copy}>
            <h2 className={shared.h2}>{BUSYWORK_HEADING}</h2>
            <p className={shared.sub}>{BUSYWORK_SUB}</p>
          </div>
          <PinnedPage />
        </div>
      </section>
    );
  } catch {
    return null;
  }
}
