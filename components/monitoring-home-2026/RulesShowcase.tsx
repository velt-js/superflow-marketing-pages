"use client";

import { useEffect, useState, type CSSProperties } from "react";
import s from "./Showcase.module.css";
import { RULES, type Rule } from "./content";
import { useAutoAdvance } from "./useAutoAdvance";

/*
 * "Your checklist, checked on every run": a rule types itself into a new
 * check, runs on every page, and the pages light up pass or fail. The rules
 * below the card step on their own while the section is on screen; a click
 * picks one.
 */

const INTERVAL_MS = 7500;
const TYPE_MS = 26;

/** Spread the failing pages across the grid so they are easy to see. */
function failingSlots(rule: Rule): Set<number> {
  try {
    const slots = new Set<number>();
    rule.failing.forEach((_, index) => {
      slots.add(Math.floor(((index + 1) * rule.total) / (rule.failing.length + 1)));
    });
    return slots;
  } catch {
    return new Set<number>();
  }
}

/** One rule: typed in, then run. Remounted per rule, so it starts empty. */
function RuleRun({ rule, start, instant }: { rule: Rule; start: boolean; instant: boolean }) {
  const [typed, setTyped] = useState(instant ? rule.rule.length : 0);

  useEffect(() => {
    if (!start || instant) return undefined;
    const timer = window.setInterval(() => {
      try {
        setTyped((count) => {
          if (count >= rule.rule.length) window.clearInterval(timer);
          return Math.min(rule.rule.length, count + 1);
        });
      } catch {
        window.clearInterval(timer);
      }
    }, TYPE_MS);
    return () => window.clearInterval(timer);
  }, [start, instant, rule.rule.length]);

  const shown = instant ? rule.rule.length : typed;
  const done = shown >= rule.rule.length;
  const slots = failingSlots(rule);
  const passed = rule.total - rule.failing.length;

  return (
    <>
      <div className={s.ruleInput}>
        <span>{rule.rule.slice(0, shown)}</span>
        {done ? null : <span className={s.caret} />}
      </div>
      {done ? (
        <div className={s.ruleResult} style={{ "--count": rule.total } as CSSProperties}>
          <span className={s.vLabel}>Ran on {rule.total} pages</span>
          <span className={s.dots} aria-hidden="true">
            {Array.from({ length: rule.total }, (_, index) => (
              <span
                key={index}
                className={`${s.dotCell} ${slots.has(index) ? s.dotFail : ""}`}
                style={{ "--i": index } as CSSProperties}
              />
            ))}
          </span>
          <span className={s.ruleSummary}>
            <b className={rule.failing.length ? s.textFail : s.textPass}>
              {passed} of {rule.total} pages pass
            </b>
            {rule.failing.map((page) => (
              <span key={page} className={s.failPage}>
                {page}
              </span>
            ))}
          </span>
        </div>
      ) : null}
    </>
  );
}

export default function RulesShowcase() {
  const { ref, active, pick, inView, reducedMotion } = useAutoAdvance(RULES.length, INTERVAL_MS);
  const rule = RULES[active] ?? RULES[0];

  return (
    <div ref={ref} className={s.rules}>
      <div className={s.ruleCard}>
        <div className={s.ruleHead}>
          <b>New check</b>
          <span className={s.importChip}>Import PDF or CSV</span>
        </div>
        <RuleRun key={active} rule={rule} start={inView} instant={reducedMotion} />
      </div>
      <div className={s.ruleChips} role="group" aria-label="Sample checks">
        {RULES.map((item, index) => (
          <button
            key={item.rule}
            type="button"
            aria-pressed={index === active}
            className={`${s.ruleChip} ${index === active ? s.ruleChipOn : ""}`}
            onClick={() => pick(index)}
          >
            {item.rule}
          </button>
        ))}
      </div>
    </div>
  );
}
