import { useId } from "react";
import s from "./SampleReport.module.css";

/** A score's band: 90 and up is good, 50 to 89 needs work, under 50 is poor. */
export function scoreBand(score: number): "good" | "fair" | "poor" {
  if (score >= 90) return "good";
  if (score >= 50) return "fair";
  return "poor";
}

/**
 * A score in a ring, filled to the score. The number is real text; the ring
 * is drawn. `size` is the ring's width in px.
 */
export function ScoreRing({ score, size = 64, label }: { score: number; size?: number; label?: string }) {
  try {
    const stroke = Math.max(4, Math.round(size / 14));
    const r = (size - stroke) / 2;
    const length = 2 * Math.PI * r;
    return (
      <span className={s.ring} data-band={scoreBand(score)} style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
          <circle className={s.ringTrack} cx={size / 2} cy={size / 2} r={r} strokeWidth={stroke} fill="none" />
          <circle
            className={s.ringFill}
            cx={size / 2}
            cy={size / 2}
            r={r}
            strokeWidth={stroke}
            fill="none"
            strokeLinecap="round"
            strokeDasharray={`${(length * score) / 100} ${length}`}
            transform={`rotate(-90 ${size / 2} ${size / 2})`}
          />
        </svg>
        <span className={s.ringScore} style={{ fontSize: Math.round(size * 0.36) }}>
          {score}
          {label ? <span className={s.srOnly}> {label}</span> : null}
        </span>
      </span>
    );
  } catch {
    return null;
  }
}

/** The score over recent checks: a line with a dot per check and a soft fill. */
export function HistoryChart({ points, label }: { points: readonly number[]; label: string }) {
  const gradient = useId();
  try {
    const w = 600;
    const h = 160;
    const pad = 12;
    const min = Math.min(...points) - 4;
    const max = 100;
    const x = (i: number) => pad + (i * (w - 2 * pad)) / (points.length - 1);
    const y = (v: number) => pad + ((max - v) * (h - 2 * pad)) / (max - min);
    const line = points.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join(" ");
    const area = `${line} L${x(points.length - 1).toFixed(1)} ${h} L${x(0).toFixed(1)} ${h} Z`;
    return (
      <figure className={s.chart}>
        <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" role="img" aria-label={`${label}: ${points.join(", ")}`}>
          <defs>
            <linearGradient id={gradient} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="currentColor" stopOpacity="0.22" />
              <stop offset="1" stopColor="currentColor" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d={area} fill={`url(#${gradient})`} />
          <path d={line} fill="none" stroke="currentColor" strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
        </svg>
        {/* Dots as HTML, so they stay round when the chart stretches. */}
        {points.map((v, i) => (
          <span
            key={i}
            className={s.chartDot}
            style={{ left: `${(x(i) / w) * 100}%`, top: `${(y(v) / h) * 100}%` }}
            aria-hidden="true"
          />
        ))}
        <figcaption className={s.chartLabel}>{label}</figcaption>
      </figure>
    );
  } catch {
    return null;
  }
}

export function Chevron({ open }: { open: boolean }) {
  return (
    <svg className={s.chevron} data-open={open ? "" : undefined} width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M4 6l4 4 4-4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Triangle() {
  return (
    <svg className={s.triangle} width="14" height="12" viewBox="0 0 14 12" aria-hidden="true">
      <path d="M7 0.5L13.5 11.5H0.5Z" fill="currentColor" />
    </svg>
  );
}

export function DoubleCheck() {
  return (
    <svg width="22" height="14" viewBox="0 0 22 14" fill="none" aria-hidden="true">
      <path d="M1.5 7.5l4 4 9-9.5M8.5 11.5l9-9.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
