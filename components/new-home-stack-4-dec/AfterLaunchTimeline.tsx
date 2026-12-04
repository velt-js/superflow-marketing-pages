"use client";

import type { CSSProperties } from "react";
import { useInView } from "@/components/monitoring-home-2026/useInView";
import s from "./AfterLaunch.module.css";
import { AFTER_TIMELINE } from "./content";

/**
 * The site's life after launch as four stops on one line: launch, the daily
 * check, a deploy checked again, the monthly report. When the reader reaches
 * it the line fills left to right and each stop turns blue as the fill
 * passes it. Under reduced motion it shows filled.
 */
export default function AfterLaunchTimeline() {
  const { ref, inView, reducedMotion } = useInView({ once: true, threshold: 0.6 });
  const filled = inView || reducedMotion;

  return (
    <div
      ref={ref}
      className={`${s.timeline} ${filled ? s.timelineIn : ""}`}
      style={{ "--steps": AFTER_TIMELINE.length } as CSSProperties}
    >
      <span className={s.track} aria-hidden="true">
        <span className={s.fill} />
      </span>
      <ol className={s.steps}>
        {AFTER_TIMELINE.map((stop, index) => (
          <li key={stop} className={s.step} style={{ "--i": index } as CSSProperties}>
            <span className={s.node} aria-hidden="true">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 12.5l4.5 4.5L19 7.5" />
              </svg>
            </span>
            {stop}
          </li>
        ))}
      </ol>
    </div>
  );
}
