"use client";

import { useState, type CSSProperties, type ComponentType } from "react";
import s from "./Showcase.module.css";
import { CADENCE, type Cadence } from "./content";
import { useAutoAdvance } from "./useAutoAdvance";

/*
 * "It checks on its own": four tabs on the left, a live mock on the right.
 * The tabs step on their own while the section is on screen; a click takes
 * over. The schedule mock has a working Daily / Weekly switch and the diff
 * mock a slider to drag. Sample data is one made-up client, harborlaw.com.
 */

const INTERVAL_MS = 6500;

function Check({ size = 10 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </svg>
  );
}

/* ------------------------------------------------------------- uptime */

/** 48 bars of 30 minutes each; one had two misses in a row. */
const UPTIME_BARS = Array.from({ length: 48 }, (_, index) => (index === 31 ? "down" : "up"));

function UptimeVisual() {
  return (
    <div className={s.visual}>
      <div className={s.vHead}>
        <b>harborlaw.com</b>
        <span className={s.upPill}>
          <span className={s.liveDot} />
          Up
        </span>
      </div>
      <p className={s.vLabel}>Home page, checked every 5 minutes</p>
      <div className={s.bars} aria-hidden="true">
        {UPTIME_BARS.map((state, index) => (
          <span
            key={index}
            className={`${s.bar} ${state === "down" ? s.barDown : ""} ${index === UPTIME_BARS.length - 1 ? s.barNow : ""}`}
            style={{ "--i": index } as CSSProperties}
          />
        ))}
      </div>
      <div className={s.barScale}>
        <span>24 hours ago</span>
        <span>Now</span>
      </div>
      <div className={s.note}>
        <span className={s.noteDot} />
        Down 10 minutes at 3:40 am. Two misses in a row.
      </div>
    </div>
  );
}

/* ----------------------------------------------------------- schedule */

const PAGES = ["/", "/services", "/about", "/pricing", "/contact", "/blog"];

function ScheduleVisual() {
  const [weekly, setWeekly] = useState(false);

  /** Switch the sample schedule. */
  function choose(next: boolean) {
    try {
      setWeekly(next);
    } catch {
      setWeekly(false);
    }
  }

  return (
    <div className={s.visual}>
      <div className={s.vHead}>
        <b>Check every page</b>
        <span className={s.segmented} role="group" aria-label="Schedule">
          <button type="button" aria-pressed={!weekly} className={!weekly ? s.segOn : ""} onClick={() => choose(false)}>
            Daily
          </button>
          <button type="button" aria-pressed={weekly} className={weekly ? s.segOn : ""} onClick={() => choose(true)}>
            Weekly
          </button>
        </span>
      </div>
      <p className={s.vLabel}>Next run: {weekly ? "Monday, 6:00" : "tomorrow, 6:00"}</p>
      <ul className={s.pageRows}>
        {PAGES.map((page, index) => (
          <li key={page} style={{ "--i": index } as CSSProperties}>
            <span className={s.pagePath}>{page}</span>
            <span className={s.pageState}>
              <span className={s.spinner} />
              {page === "/contact" ? (
                <span className={`${s.pageResult} ${s.pageFail}`}>1 issue</span>
              ) : (
                <span className={`${s.pageResult} ${s.pagePass}`}>
                  <Check size={9} />
                </span>
              )}
            </span>
          </li>
        ))}
      </ul>
      <div className={s.runBar} aria-hidden="true">
        <span />
      </div>
    </div>
  );
}

/* ------------------------------------------------------------ changes */

const CHANGED = [
  { path: "/pricing", result: "No issues", fail: false },
  { path: "/contact", result: "Form fails to send", fail: true },
  { path: "/about", result: "No issues", fail: false },
];

function ChangesVisual() {
  return (
    <div className={s.visual}>
      <div className={s.deploy}>
        <span className={s.deployIcon} aria-hidden="true">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 3l10 18H2z" />
          </svg>
        </span>
        <span className={s.deployText}>
          <b>New deploy to production</b>
          <span>harborlaw.com · 2 min ago</span>
        </span>
      </div>
      <p className={s.vLabel}>3 pages changed. Checking them again.</p>
      <ul className={s.changeRows}>
        {CHANGED.map((row, index) => (
          <li key={row.path} style={{ "--i": index } as CSSProperties}>
            <span className={s.changedTag}>Changed</span>
            <span className={s.pagePath}>{row.path}</span>
            <span className={`${s.changeResult} ${row.fail ? s.pageFail : s.pagePass}`}>
              {row.fail ? null : <Check size={9} />}
              {row.result}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* --------------------------------------------------------------- diff */

/** One version of the sample page. The "after" one has two changes. */
function DiffPage({ after = false }: { after?: boolean }) {
  return (
    <div className={`${s.diffPage} ${after ? s.diffAfter : ""}`}>
      <span className={s.diffDate}>{after ? "Oct 10" : "Oct 3"}</span>
      <span className={s.diffNav} />
      <span className={`${s.diffHeadline} ${after ? s.diffChanged : ""}`}>
        {after ? "Legal help you can trust" : "Trusted legal help"}
      </span>
      <span className={s.diffLine} />
      <span className={s.diffLineShort} />
      <span className={`${s.diffButton} ${after ? s.diffChanged : ""}`}>Book a consult</span>
      <span className={s.diffImage} />
    </div>
  );
}

function DiffVisual() {
  const [split, setSplit] = useState(50);

  /** Move the split to where the slider is. */
  function onSlide(value: string) {
    try {
      const next = Number(value);
      setSplit(Number.isFinite(next) ? Math.min(100, Math.max(0, next)) : 50);
    } catch {
      setSplit(50);
    }
  }

  return (
    <div className={s.visual}>
      <div className={s.vHead}>
        <b>What changed since the last check</b>
        <span className={s.changeCount}>2 changes</span>
      </div>
      <div className={s.diff} style={{ "--split": `${split}%` } as CSSProperties}>
        <DiffPage />
        <div className={s.diffAfterLayer}>
          <DiffPage after />
        </div>
        <span className={s.diffHandle} aria-hidden="true">
          <span className={s.diffKnob}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 6l-6 6 6 6M15 6l6 6-6 6" />
            </svg>
          </span>
        </span>
        <input
          className={s.diffRange}
          type="range"
          min={0}
          max={100}
          value={split}
          onChange={(event) => onSlide(event.target.value)}
          aria-label="Drag to compare the two versions"
        />
      </div>
    </div>
  );
}

const VISUALS: Readonly<Record<Cadence["id"], ComponentType>> = {
  uptime: UptimeVisual,
  pages: ScheduleVisual,
  changes: ChangesVisual,
  diff: DiffVisual,
};

export default function CadenceShowcase() {
  const { ref, active, pick, playing } = useAutoAdvance(CADENCE.length, INTERVAL_MS);
  const current = CADENCE[active] ?? CADENCE[0];
  const Visual = VISUALS[current.id];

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
              <span className={s.tabTitle}>{item.when}</span>
              <span className={s.tabLine}>{item.line}</span>
              {selected ? (
                <span className={s.tabProgress} aria-hidden="true">
                  <span key={active} className={playing ? s.tabProgressPlaying : s.tabProgressFull} />
                </span>
              ) : null}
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
          <Visual />
        </div>
      </div>
    </div>
  );
}
