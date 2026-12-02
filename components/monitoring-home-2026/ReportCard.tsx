"use client";

import { useEffect, useState, type CSSProperties } from "react";
import s from "./Showcase.module.css";
import { useInView } from "./useInView";

/*
 * The monthly client report, cut down to what a client reads: the score and
 * how it moved, three numbers, and that it was sent. When it scrolls into
 * view the ring fills, the numbers count up, and the "sent" line lands last.
 */

const SCORE = 98;
const COUNT_MS = 1400;

const STATS: readonly { value: number; label: string }[] = [
  { value: 3, label: "issues fixed" },
  { value: 1420, label: "checks run" },
  { value: 12, label: "pages changed" },
];

/** Counts from 0 to `target` once `start` turns true. */
function useCountUp(target: number, start: boolean, instant: boolean) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!start || instant) return undefined;
    let frame = 0;
    const began = performance.now();
    const tick = (now: number) => {
      try {
        const progress = Math.min(1, (now - began) / COUNT_MS);
        const eased = 1 - Math.pow(1 - progress, 3);
        setValue(Math.round(target * eased));
        if (progress < 1) frame = window.requestAnimationFrame(tick);
      } catch {
        setValue(target);
      }
    };
    frame = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frame);
  }, [target, start, instant]);

  return instant ? target : value;
}

function Stat({ value, label, start, instant }: { value: number; label: string; start: boolean; instant: boolean }) {
  const shown = useCountUp(value, start, instant);
  return (
    <li>
      <b>{shown.toLocaleString("en-US")}</b>
      <span>{label}</span>
    </li>
  );
}

export default function ReportCard() {
  const { ref, inView, reducedMotion } = useInView({ once: true });
  const score = useCountUp(SCORE, inView, reducedMotion);
  const circumference = 2 * Math.PI * 44;
  const shown = reducedMotion || inView;

  return (
    <div
      ref={ref}
      className={`${s.report} ${shown ? s.reportIn : ""}`}
      style={{ "--ring": circumference, "--ring-on": (circumference * SCORE) / 100 } as CSSProperties}
      role="img"
      aria-label={`Sample monthly report for Bright Smile Dental: site score ${SCORE}, up 4 since September; 3 issues fixed, 1,420 checks run, 12 pages changed; sent to the client.`}
    >
      <div className={s.reportHead} aria-hidden="true">
        <span className={s.reportLogo}>N</span>
        <b>Northwind Studio</b>
        <span>October report</span>
      </div>

      <div className={s.reportScore} aria-hidden="true">
        <span className={s.ring}>
          <svg width="108" height="108" viewBox="0 0 108 108">
            <circle cx="54" cy="54" r="44" fill="none" stroke="#e9f9ef" strokeWidth="9" />
            <circle
              className={s.ringArc}
              cx="54"
              cy="54"
              r="44"
              fill="none"
              stroke="#16a34a"
              strokeWidth="9"
              strokeLinecap="round"
              transform="rotate(-90 54 54)"
            />
          </svg>
          <b>{score}</b>
        </span>
        <span className={s.reportScoreText}>
          <span>Bright Smile Dental</span>
          <b>Site score</b>
          <em>▲ 4 since September</em>
        </span>
      </div>

      <ul className={s.reportStats} aria-hidden="true">
        {STATS.map((stat) => (
          <Stat key={stat.label} value={stat.value} label={stat.label} start={inView} instant={reducedMotion} />
        ))}
      </ul>

      <div className={s.reportSent} aria-hidden="true">
        <span className={s.reportSentIcon}>
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 12.5l4.5 4.5L19 7.5" />
          </svg>
        </span>
        Sent to dana@brightsmile.com on Nov 1
      </div>
    </div>
  );
}
