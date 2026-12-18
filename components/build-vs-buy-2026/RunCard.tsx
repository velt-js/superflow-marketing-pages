"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { prefersReducedMotion } from "@/components/new-home-stack-4-dec-v2/primitives";
import { RUN_PAGES, SPEED_SECTION } from "./content";
import s from "./BuildVsBuy.module.css";

/** Tiles in one row of the grid, which is also how many fill in at a time. */
const LANES = 10;
/** Time between one row of pages finishing and the next (ms). */
const ROW_MS = 380;
/** Spread of start times inside a row, so the row does not land as one block (ms). */
const LANE_JITTER_MS = 22;

/**
 * The pages this example run finds something on. Fixed, so the picture is the
 * same on the server and in the browser, and spread so no row is all one kind.
 */
const ISSUE_PAGES: ReadonlySet<number> = new Set([4, 12, 17, 23, 31, 38, 46]);

/** Three wireframes, so the grid reads as different pages and not one stamp. */
const LAYOUTS = ["text", "hero", "columns"] as const;

type Tile = { index: number; hasIssue: boolean; layout: (typeof LAYOUTS)[number] };

const TILES: readonly Tile[] = Array.from({ length: RUN_PAGES }, (_, index) => ({
  index,
  hasIssue: ISSUE_PAGES.has(index),
  // Stepping by 7 keeps the same layout from stacking in a column.
  layout: LAYOUTS[(index * 7 + Math.floor(index / LANES)) % LAYOUTS.length],
}));

/** The check or cross a page gets once its checks have run. */
function ResultMark({ hasIssue }: { hasIssue: boolean }) {
  return (
    <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      {hasIssue ? <path d="M3.5 3.5l5 5M8.5 3.5l-5 5" /> : <path d="M3 6.4l2.1 2.1L9 4" />}
    </svg>
  );
}

/**
 * A picture of one run: 50 pages as small wireframes, checked ten at a time
 * to show pages running side by side. Each page ends with a check (clean) or
 * a cross (something found), then the card reads "Done".
 *
 * It plays once, when the card scrolls into view. The finished state is the
 * server HTML, so it reads correctly without JavaScript, with reduced motion,
 * and when the card is already on screen at load. Only a card still below the
 * fold is reset to zero and played.
 */
export default function RunCard() {
  const ref = useRef<HTMLDivElement | null>(null);
  const [checked, setChecked] = useState<number>(RUN_PAGES);

  useEffect(() => {
    const card = ref.current;
    if (!card) return undefined;
    try {
      if (prefersReducedMotion() || typeof IntersectionObserver === "undefined") return undefined;
      if (card.getBoundingClientRect().top < window.innerHeight - 60) return undefined;
    } catch {
      return undefined;
    }

    let timer = 0;
    setChecked(0);

    const observer = new IntersectionObserver(
      (entries) => {
        try {
          if (!entries.some((entry) => entry.isIntersecting)) return;
          observer.disconnect();
          let done = 0;
          const step = () => {
            done = Math.min(RUN_PAGES, done + LANES);
            setChecked(done);
            if (done < RUN_PAGES) timer = window.setTimeout(step, ROW_MS);
          };
          timer = window.setTimeout(step, 250);
        } catch {
          setChecked(RUN_PAGES);
        }
      },
      { threshold: 0.35 },
    );
    observer.observe(card);

    return () => {
      observer.disconnect();
      window.clearTimeout(timer);
    };
  }, []);

  try {
    const finished = checked >= RUN_PAGES;
    const issuesFound = TILES.filter((tile) => tile.hasIssue && tile.index < checked).length;
    const cleanFound = checked - issuesFound;
    const card = SPEED_SECTION.card;
    const label = `${RUN_PAGES} pages checked side by side: ${RUN_PAGES - ISSUE_PAGES.size} ${card.cleanLabel}, ${ISSUE_PAGES.size} ${card.issuesLabel}. ${card.footer}.`;
    return (
      <div
        ref={ref}
        className={s.run}
        data-state={finished ? "done" : "running"}
        data-run-card=""
        role="img"
        aria-label={label}
      >
        <div className={s.runHead} aria-hidden="true">
          <span className={s.runTitle}>
            <span className={s.runDot} />
            {SPEED_SECTION.card.title}
          </span>
          <span className={s.runStatus}>{finished ? SPEED_SECTION.card.done : SPEED_SECTION.card.running}</span>
        </div>

        <div className={s.runGrid} aria-hidden="true">
          {TILES.map((tile) => (
            <span
              key={tile.index}
              className={s.runTile}
              data-done={tile.index < checked ? "true" : "false"}
              data-result={tile.hasIssue ? "issue" : "clean"}
              data-layout={tile.layout}
              style={{ "--bvb-delay": `${(tile.index % LANES) * LANE_JITTER_MS}ms` } as CSSProperties}
            >
              <span className={s.runMark}>
                <ResultMark hasIssue={tile.hasIssue} />
              </span>
            </span>
          ))}
        </div>

        <div className={s.runResults} aria-hidden="true">
          <span className={s.runResult} data-result="clean">
            <span className={s.runMark}>
              <ResultMark hasIssue={false} />
            </span>
            <span>
              <span data-run-clean="">{cleanFound}</span> {card.cleanLabel}
            </span>
          </span>
          <span className={s.runResult} data-result="issue">
            <span className={s.runMark}>
              <ResultMark hasIssue />
            </span>
            <span>
              <span data-run-issues="">{issuesFound}</span> {card.issuesLabel}
            </span>
          </span>
        </div>

        <div className={s.runFoot} aria-hidden="true">
          <span className={s.runCount}>
            <span data-run-count="">{checked}</span>/{RUN_PAGES} {SPEED_SECTION.card.pagesLabel}
          </span>
          <span className={s.runTime}>{SPEED_SECTION.card.footer}</span>
        </div>
      </div>
    );
  } catch {
    return null;
  }
}
