"use client";

import { useEffect, useRef, useState, type CSSProperties, type ComponentType } from "react";
import s from "./Showcase.module.css";
import v from "./CadenceVisuals.module.css";
import { CADENCE, type Cadence } from "./content";
import { useAutoAdvance } from "./useAutoAdvance";
import { useTicker } from "./useTicker";

/*
 * "It checks on its own": four tabs on the left, a live mock on the right.
 * The tabs step on their own while the section is on screen; a click takes
 * over. Each mock keeps moving while it shows: the uptime log ticks, the week
 * fills in, the deploy fans out to the pages it changed, and the diff slider
 * sweeps until the reader grabs it. Sample client: harborlaw.com.
 */

const INTERVAL_MS = 7000;

type VisualProps = { live: boolean };

function Check({ size = 10 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </svg>
  );
}

/* ------------------------------------------------------------- uptime */

type Ping = { kind: "ok" | "miss" | "down"; ms?: number; note?: string };

/**
 * One loop of uptime checks, 5 minutes apart, with one outage: a miss, then
 * a second miss that marks the site down, then back up. The bar shows as many
 * checks as the loop holds, so exactly one outage is ever on screen.
 */
const RESPONSE_MS = [212, 198, 205, 219, 201, 208, 196, 204, 215, 199];
const PINGS: readonly Ping[] = Array.from({ length: 30 }, (_, index): Ping => {
  if (index === 3) return { kind: "miss" };
  if (index === 4) return { kind: "down" };
  if (index === 5) return { kind: "ok", ms: 231, note: "Back up" };
  return { kind: "ok", ms: RESPONSE_MS[index % RESPONSE_MS.length] };
});

const BAR_COUNT = PINGS.length;
const LOG_ROWS = 4;

function pingAt(index: number): Ping {
  return PINGS[((index % PINGS.length) + PINGS.length) % PINGS.length] ?? PINGS[0];
}

/** "6:05 am" for the nth check after 6:00 am. */
function pingTime(index: number): string {
  const minutes = 6 * 60 + index * 5;
  const hour = Math.floor(minutes / 60) % 24;
  const minute = String(minutes % 60).padStart(2, "0");
  return `${hour % 12 || 12}:${minute} ${hour < 12 ? "am" : "pm"}`;
}

function UptimeVisual({ live }: VisualProps) {
  const tick = useTicker(1300, live, 1);
  const now = pingAt(tick);
  const down = now.kind === "down";

  return (
    <div className={v.visual}>
      <div className={v.uptimeHead}>
        <span className={`${v.radar} ${down ? v.radarDown : ""}`} aria-hidden="true">
          <i />
          <i />
          <b />
        </span>
        <span className={v.uptimeSite}>
          <b>harborlaw.com</b>
          <span>Home page, every 5 minutes</span>
        </span>
        <span className={`${v.statusPill} ${down ? v.statusDown : ""}`}>{down ? "Down" : "Up"}</span>
      </div>

      <div className={v.bars} aria-hidden="true">
        {Array.from({ length: BAR_COUNT }, (_, offset) => {
          const index = tick - (BAR_COUNT - 1) + offset;
          const ping = pingAt(index);
          return <span key={index} className={`${v.bar} ${v[`bar_${ping.kind}`]}`} />;
        })}
        <span className={v.nowLine} />
      </div>

      <ul className={v.log}>
        {Array.from({ length: LOG_ROWS }, (_, row) => {
          const index = tick - row;
          const ping = pingAt(index);
          const label = ping.kind === "ok" ? "200 OK" : ping.kind === "miss" ? "No answer" : "No answer again";
          const detail =
            ping.kind === "ok"
              ? ping.note ?? `${ping.ms} ms`
              : ping.kind === "miss"
                ? "Checks again in 5 minutes"
                : "Two misses in a row. Marked down.";
          return (
            <li key={index} className={`${v.logRow} ${row === 0 ? v.logNew : ""}`}>
              <span className={v.logTime}>{pingTime(index)}</span>
              <span className={`${v.logStatus} ${v[`log_${ping.kind}`]}`}>{label}</span>
              <span className={v.logDetail}>{detail}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/* ----------------------------------------------------------- schedule */

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const STREAM: readonly { path: string; issue?: string }[] = [
  { path: "/" },
  { path: "/services" },
  { path: "/about" },
  { path: "/pricing" },
  { path: "/contact", issue: "Form fails to send" },
  { path: "/blog" },
  { path: "/blog/spring-offers" },
  { path: "/locations/downtown" },
  { path: "/locations/uptown" },
  { path: "/team" },
  { path: "/careers" },
  { path: "/privacy" },
];

function ScheduleVisual({ live }: VisualProps) {
  const [weekly, setWeekly] = useState(false);
  const tick = useTicker(850, live, 0);
  // The day being checked now. Without motion, show the whole week done.
  const day = live ? tick % DAYS.length : DAYS.length;

  /** Switch the sample schedule. */
  function choose(next: boolean) {
    try {
      setWeekly(next);
    } catch {
      setWeekly(false);
    }
  }

  return (
    <div className={v.visual}>
      <div className={v.scheduleHead}>
        <b>Every page, on a schedule</b>
        <span className={v.segmented} role="group" aria-label="Schedule">
          <span className={`${v.segPill} ${weekly ? v.segPillRight : ""}`} aria-hidden="true" />
          <button type="button" aria-pressed={!weekly} className={!weekly ? v.segOn : ""} onClick={() => choose(false)}>
            Daily
          </button>
          <button type="button" aria-pressed={weekly} className={weekly ? v.segOn : ""} onClick={() => choose(true)}>
            Weekly
          </button>
        </span>
      </div>

      <ol className={v.week} aria-hidden="true">
        {DAYS.map((name, index) => {
          const runs = !weekly || index === 0;
          const state = !runs ? v.dayOff : index < day ? v.dayDone : index === day ? v.dayNow : "";
          return (
            <li key={name} className={`${v.day} ${state}`}>
              <span>{name}</span>
              <span className={v.dayMark}>
                {runs && index < day ? <Check size={11} /> : null}
                {runs && index === day ? <span className={v.daySpinner} /> : null}
              </span>
            </li>
          );
        })}
      </ol>

      <div className={v.streamWrap} aria-hidden="true">
        <span className={v.streamLabel}>
          {weekly ? "Mondays, 6:00" : "Every day, 6:00"} · 48 pages
        </span>
        <div className={v.stream}>
          <ul className={v.streamTrack}>
            {[...STREAM, ...STREAM].map((page, index) => (
              <li key={`${page.path}-${index}`}>
                <span className={v.path}>{page.path}</span>
                {page.issue ? (
                  <span className={v.issueText}>{page.issue}</span>
                ) : (
                  <span className={v.passDot}>
                    <Check size={9} />
                  </span>
                )}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------ changes */

const CHANGED_PAGES: readonly { path: string; fail: boolean }[] = [
  { path: "/pricing", fail: false },
  { path: "/contact", fail: true },
  { path: "/about", fail: false },
];

function ChangesVisual() {
  return (
    <div className={v.visual}>
      <div className={v.deployNode}>
        <span className={v.deployIcon} aria-hidden="true">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 3l10 18H2z" />
          </svg>
        </span>
        <span className={v.deployText}>
          <b>New deploy to production</b>
          <span>3 pages changed · checking them again</span>
        </span>
      </div>

      <svg className={v.wires} viewBox="0 0 600 70" preserveAspectRatio="none" aria-hidden="true">
        <path pathLength={1} d="M300 0 C300 40, 100 30, 100 70" />
        <path pathLength={1} d="M300 0 L300 70" />
        <path pathLength={1} d="M300 0 C300 40, 500 30, 500 70" />
      </svg>

      <ul className={v.thumbs}>
        {CHANGED_PAGES.map((page, index) => (
          <li key={page.path} className={v.thumb} style={{ "--i": index } as CSSProperties}>
            <span className={v.thumbPage} aria-hidden="true">
              <i className={v.thumbTitle} />
              <i className={v.thumbLine} />
              <i className={v.thumbLineShort} />
              <i className={`${v.thumbBlock} ${v.thumbChanged}`} />
              <i className={v.thumbScan} />
            </span>
            <span className={v.thumbFoot}>
              <span className={v.path}>{page.path}</span>
              <span className={`${v.thumbResult} ${page.fail ? v.resultFail : v.resultPass}`}>
                {page.fail ? "1 issue" : <Check size={9} />}
              </span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* --------------------------------------------------------------- diff */

function DiffPage({ after = false }: { after?: boolean }) {
  return (
    <div className={`${v.diffPage} ${after ? v.diffAfter : ""}`}>
      <span className={v.diffDate}>{after ? "After · Oct 10" : "Before · Oct 3"}</span>
      <span className={v.diffNav} />
      <span className={`${v.diffHeadline} ${after ? v.diffChanged : ""}`}>
        {after ? "Legal help you can trust" : "Trusted legal help"}
      </span>
      <span className={v.diffLine} />
      <span className={v.diffLineShort} />
      <span className={`${v.diffButton} ${after ? v.diffChanged : ""}`}>Book a consult</span>
      <span className={v.diffImage} />
    </div>
  );
}

const SWEEP_MS = 3600;

function DiffVisual({ live }: VisualProps) {
  const [split, setSplit] = useState(50);
  const [held, setHeld] = useState(false);
  const began = useRef(0);

  // Sweep the slider back and forth until the reader takes it.
  useEffect(() => {
    if (!live || held) return undefined;
    let frame = 0;
    began.current = performance.now();
    const step = (now: number) => {
      try {
        const phase = ((now - began.current) / SWEEP_MS) * Math.PI * 2;
        setSplit(50 + 34 * Math.sin(phase));
        frame = window.requestAnimationFrame(step);
      } catch {
        setSplit(50);
      }
    };
    frame = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(frame);
  }, [live, held]);

  /** The reader moved the slider: stop sweeping and follow them. */
  function onSlide(value: string) {
    try {
      const next = Number(value);
      setHeld(true);
      setSplit(Number.isFinite(next) ? Math.min(100, Math.max(0, next)) : 50);
    } catch {
      setSplit(50);
    }
  }

  return (
    <div className={v.visual}>
      <div className={v.diff} style={{ "--split": `${split}%` } as CSSProperties}>
        <DiffPage />
        <div className={v.diffAfterLayer}>
          <DiffPage after />
        </div>
        <span className={v.diffHandle} aria-hidden="true">
          <span className={v.diffKnob}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 6l-6 6 6 6M15 6l6 6-6 6" />
            </svg>
          </span>
        </span>
        <input
          className={v.diffRange}
          type="range"
          min={0}
          max={100}
          value={Math.round(split)}
          onChange={(event) => onSlide(event.target.value)}
          onPointerDown={() => setHeld(true)}
          aria-label="Drag to compare the two versions"
        />
      </div>
      <ul className={v.changeList}>
        <li>Headline text changed</li>
        <li>Button color changed</li>
      </ul>
    </div>
  );
}

const VISUALS: Readonly<Record<Cadence["id"], ComponentType<VisualProps>>> = {
  uptime: UptimeVisual,
  pages: ScheduleVisual,
  changes: ChangesVisual,
  diff: DiffVisual,
};

/** A small ring that fills while the tab is on its timer. */
function TabTimer() {
  return (
    <svg className={s.tabTimer} width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
      <circle cx="9" cy="9" r="7" fill="none" stroke="#e5e7eb" strokeWidth="2" />
      <circle className={s.tabTimerArc} cx="9" cy="9" r="7" fill="none" strokeWidth="2" strokeLinecap="round" transform="rotate(-90 9 9)" />
    </svg>
  );
}

export default function CadenceShowcase() {
  const { ref, active, pick, playing, inView, reducedMotion } = useAutoAdvance(CADENCE.length, INTERVAL_MS);
  const current = CADENCE[active] ?? CADENCE[0];
  const Visual = VISUALS[current.id];
  const live = inView && !reducedMotion;

  return (
    <div ref={ref} className={s.tabsLayout} style={{ "--interval": `${INTERVAL_MS}ms` } as CSSProperties}>
      <div className={s.tabList} role="tablist" aria-label="When Superflow checks">
        {CADENCE.map((item, index) => {
          const selected = index === active;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              id={`cadence-tab-${item.id}`}
              aria-selected={selected}
              aria-controls="cadence-panel"
              className={`${s.tab} ${selected ? s.tabOn : ""}`}
              onClick={() => pick(index)}
            >
              <span className={s.tabTitleRow}>
                <span className={s.tabTitle}>{item.when}</span>
                {selected && playing ? <TabTimer key={active} /> : null}
              </span>
              <span className={s.tabLine}>{item.line}</span>
            </button>
          );
        })}
      </div>
      <div
        id="cadence-panel"
        role="tabpanel"
        aria-labelledby={`cadence-tab-${current.id}`}
        className={s.panel}
      >
        <div key={current.id} className={s.panelInner}>
          <Visual live={live} />
        </div>
      </div>
    </div>
  );
}
