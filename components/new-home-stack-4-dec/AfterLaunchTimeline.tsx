"use client";

import type { CSSProperties, ReactNode } from "react";
import { useInView } from "@/components/monitoring-home-2026/useInView";
import s from "./AfterLaunch.module.css";

/*
 * The "Checked again after each deploy" card's picture: a deploy as three
 * stops on one line (the page changed, the checks run again, what they
 * found), then the alert landing in a Slack channel. When the reader reaches
 * it each stop turns on in turn as the line fills, and the alert lands last.
 * Under reduced motion it shows the finished state.
 */

type Stop = { label: ReactNode; meta: string; tone: "ink" | "blue" | "red" };

const STOPS: readonly Stop[] = [
  { label: <>Page changed: <code>/services</code></>, meta: "2:14 pm", tone: "ink" },
  { label: "Checks running", meta: "48 checks", tone: "blue" },
  { label: "2 issues found", meta: "2:16 pm", tone: "red" },
];

export default function AfterLaunchTimeline() {
  const { ref, inView, reducedMotion } = useInView({ once: true, threshold: 0.5 });
  const shown = inView || reducedMotion;

  return (
    <div
      ref={ref}
      className={`${s.panel} ${s.deploy} ${shown ? s.in : ""}`}
      style={{ "--steps": STOPS.length } as CSSProperties}
      role="img"
      aria-label="A deploy changes the /services page, Superflow runs its 48 checks again, finds 2 issues and posts them to Slack."
    >
      <div className={s.stops} aria-hidden="true">
        <span className={s.stopTrack}>
          <span className={s.stopFill} />
        </span>
        <ol className={s.stopList}>
          {STOPS.map((stop, index) => (
            <li key={stop.meta} className={`${s.stop} ${s[stop.tone]}`} style={{ "--i": index } as CSSProperties}>
              <span className={s.stopNode} />
              <span className={s.stopLabel}>{stop.label}</span>
              <span className={s.stopMeta}>{stop.meta}</span>
            </li>
          ))}
        </ol>
      </div>

      <div className={s.alert} aria-hidden="true">
        <span className={s.alertLogo}>S</span>
        <span className={s.alertBody}>
          <span className={s.alertHead}>
            <b>Superflow</b>
            <span>#brightsmile-site</span>
          </span>
          <span className={s.alertText}>2 new issues on /services after the 2:14 pm deploy</span>
        </span>
      </div>
    </div>
  );
}
