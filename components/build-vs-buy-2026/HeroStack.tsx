"use client";

import { useId, useState, type CSSProperties } from "react";
import { analytics } from "@/lib/analytics/analytics-service";
import { AnalyticsEvents } from "@/lib/analytics/events";
import {
  BUILD_VS_BUY_PATH,
  HERO_STACK,
  PARTS,
  PART_COUNT,
  PART_GROUPS,
  PROTOTYPE_PART_COUNT,
  coveredLabel,
  type HeroStackView,
} from "./content";
import s from "./BuildVsBuy.module.css";

/** Longest delay any chip waits before it fills in (ms). */
const MAX_STAGGER_MS = 320;
/** Gap between one chip filling in and the next (ms). */
const STAGGER_STEP_MS = 24;

/** How long each part waits before it fills in: its place among the parts a prototype lacks. */
const CHIP_DELAY_MS: Readonly<Record<string, number>> = Object.fromEntries(
  PARTS.filter((part) => part.group !== "checks").map((part, index) => [
    part.id,
    Math.min(MAX_STAGGER_MS, index * STAGGER_STEP_MS),
  ]),
);

/**
 * The hero card: every part of a production QA run as a chip, in its group.
 * Two views of the same list. "A prototype" marks the checks as covered and
 * the rest as still to build; "Superflow" marks all of them covered.
 *
 * Motion: the chips that change fill in one after another, 24ms apart, as a
 * color and opacity transition, so a second click mid-way just retargets.
 * The counter swaps with no animation because it is the fact being read.
 */
export default function HeroStack() {
  const [view, setView] = useState<HeroStackView>("prototype");
  const baseId = useId();

  function choose(next: HeroStackView) {
    try {
      if (next === view) return;
      setView(next);
      analytics.trackEvent(AnalyticsEvents.CTA_CLICK, {
        source: "hero-stack",
        page: BUILD_VS_BUY_PATH,
        view: next,
      });
    } catch {
      // A failed tracker must never stop the switch.
    }
  }

  try {
    const coveredCount = view === "superflow" ? PART_COUNT : PROTOTYPE_PART_COUNT;

    return (
      <div className={s.stack} data-view={view} data-hero-stack="">
        <div className={s.stackHead}>
          <div className={s.stackTitleRow}>
            <p className={s.stackTitle}>{HERO_STACK.title}</p>
            <p className={s.stackCount} aria-live="polite" data-hero-stack-count="">
              {coveredLabel(coveredCount)}
            </p>
          </div>

          <div className={s.segment} role="group" aria-label={HERO_STACK.groupLabel}>
            <span className={s.segmentThumb} aria-hidden="true" />
            {HERO_STACK.views.map((option) => (
              <button
                key={option.id}
                type="button"
                className={s.segmentOption}
                aria-pressed={view === option.id}
                onClick={() => choose(option.id)}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        <div className={s.stackBody}>
          {PART_GROUPS.map((group) => {
            const groupLabelId = `${baseId}-${group.id}`;
            return (
              <div key={group.id} className={s.stackGroup}>
                <p id={groupLabelId} className={s.stackGroupLabel}>
                  {group.label}
                </p>
                <ul className={s.chips} aria-labelledby={groupLabelId}>
                  {PARTS.filter((part) => part.group === group.id).map((part) => {
                    const inPrototype = part.group === "checks";
                    const covered = inPrototype || view === "superflow";
                    const delay = CHIP_DELAY_MS[part.id] ?? 0;
                    return (
                      <li
                        key={part.id}
                        className={s.chip}
                        data-covered={covered ? "true" : "false"}
                        style={{ "--bvb-delay": `${delay}ms` } as CSSProperties}
                      >
                        <span className={s.chipMark} aria-hidden="true">
                          <svg viewBox="0 0 12 12" width="12" height="12" fill="none">
                            <path d="M2.5 6.4l2.3 2.3 4.7-5.2" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                        </span>
                        <span>{part.name}</span>
                        <span className={s.srOnly}>{covered ? `: ${HERO_STACK.covered}` : `: ${HERO_STACK.missing}`}</span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </div>
      </div>
    );
  } catch {
    return null;
  }
}
