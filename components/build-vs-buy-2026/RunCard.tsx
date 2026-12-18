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

const TILES = Array.from({ length: RUN_PAGES }, (_, index) => index);

/**
 * A picture of one run: 50 pages as tiles, filling in ten at a time to show
 * pages being checked side by side, then a "Done" state.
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
    return (
      <div
        ref={ref}
        className={s.run}
        data-state={finished ? "done" : "running"}
        data-run-card=""
        role="img"
        aria-label={`${RUN_PAGES} pages checked side by side. ${SPEED_SECTION.card.footer}.`}
      >
        <div className={s.runHead} aria-hidden="true">
          <span className={s.runTitle}>
            <span className={s.runDot} />
            {SPEED_SECTION.card.title}
          </span>
          <span className={s.runStatus}>{finished ? SPEED_SECTION.card.done : SPEED_SECTION.card.running}</span>
        </div>

        <div className={s.runGrid} aria-hidden="true">
          {TILES.map((index) => (
            <span
              key={index}
              className={s.runTile}
              data-done={index < checked ? "true" : "false"}
              style={{ "--bvb-delay": `${(index % LANES) * LANE_JITTER_MS}ms` } as CSSProperties}
            />
          ))}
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
