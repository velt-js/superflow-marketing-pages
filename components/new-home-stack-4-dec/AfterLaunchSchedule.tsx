"use client";

import type { CSSProperties } from "react";
import { useInView } from "@/components/monitoring-home-2026/useInView";
import s from "./AfterLaunch.module.css";

/*
 * The "Daily or weekly checks" card's picture: a week of daily checks, Mon
 * to Sun, where each day's check ticks on in turn, and under it an uptime
 * line that pulses every 5 minutes. Under reduced motion it shows the week
 * done and the line still.
 */

const DAYS: readonly string[] = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

/** A flat line with one heartbeat in it, drawn across the card. */
const PULSE_PATH = "M0 20 H70 L78 8 L86 32 L94 4 L102 26 L108 20 H240";

export default function AfterLaunchSchedule() {
  const { ref, inView, reducedMotion } = useInView({ once: true, threshold: 0.5 });
  const shown = inView || reducedMotion;

  return (
    <div
      ref={ref}
      className={`${s.panel} ${s.schedule} ${shown ? s.in : ""}`}
      role="img"
      aria-label="A week of daily checks, Monday to Sunday, each one passed, and an uptime check every 5 minutes."
    >
      <div className={s.panelHead} aria-hidden="true">
        <b>Every page</b>
        <span>Daily, 6:00 am</span>
      </div>

      <ol className={s.days} aria-hidden="true">
        {DAYS.map((day, index) => (
          <li key={day} className={s.day} style={{ "--i": index } as CSSProperties}>
            <span className={s.dayTick}>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 12.5l4.5 4.5L19 7.5" />
              </svg>
            </span>
            {day}
          </li>
        ))}
      </ol>

      <div className={s.uptime} aria-hidden="true">
        <div className={s.uptimeHead}>
          <span className={s.liveDot} />
          <b>Uptime</b>
          <span>every 5 min</span>
        </div>
        <span className={s.pulse}>
          <svg viewBox="0 0 240 40" preserveAspectRatio="none" fill="none">
            <path d={PULSE_PATH} stroke="#e2e3e8" strokeWidth="2" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
          </svg>
          <svg className={s.pulseBeat} viewBox="0 0 240 40" preserveAspectRatio="none" fill="none">
            <path d={PULSE_PATH} stroke="#16a34a" strokeWidth="2" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
          </svg>
        </span>
      </div>
    </div>
  );
}
