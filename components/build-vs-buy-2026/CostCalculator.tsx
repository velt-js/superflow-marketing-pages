"use client";

import { useEffect, useId, useRef, useState, type CSSProperties } from "react";
import { analytics } from "@/lib/analytics/analytics-service";
import { AnalyticsEvents } from "@/lib/analytics/events";
import {
  BUILD_VS_BUY_PATH,
  COST_FIELDS,
  COST_INITIAL,
  COST_SECTION,
  INCLUDED_PAGES,
  PAGE_PRICE_USD,
  SEAT_PRICE_USD,
  computeCost,
  formatUsd,
  type CostField,
  type CostFieldId,
  type CostInputs,
} from "./content";
import CtaLink from "./CtaLink";
import s from "./BuildVsBuy.module.css";

/** Wait this long after the last change before recording that the calculator was used (ms). */
const TRACK_DEBOUNCE_MS = 1200;

/**
 * One input's value as a reader would say it: "$150,000", "15%", "3 months".
 * @param field - The input.
 * @param value - Its current value.
 */
function formatFieldValue(field: CostField, value: number): string {
  try {
    if (field.unit === "usd") return formatUsd(value);
    if (field.unit === "usd-page") return `$${value.toFixed(2)} a page`;
    if (field.unit === "percent") return `${value}%`;
    if (field.unit === "months") return value === 1 ? "1 month" : `${value} months`;
    return value.toLocaleString("en-US");
  } catch {
    return String(value);
  }
}

/**
 * The cost calculator: seven sliders, two totals, and every line of the sum.
 *
 * The totals and bars follow the sliders with no easing on the numbers, since
 * they are the data being read; only the bars ease (180ms, transform), and
 * they retarget if the slider keeps moving. Digits are tabular so a changing
 * total never shifts the layout.
 */
export default function CostCalculator() {
  const [inputs, setInputs] = useState<CostInputs>(COST_INITIAL);
  const baseId = useId();
  const trackTimer = useRef<number | null>(null);
  const hasTracked = useRef<boolean>(false);

  useEffect(
    () => () => {
      if (trackTimer.current !== null) window.clearTimeout(trackTimer.current);
    },
    [],
  );

  function handleChange(id: CostFieldId, raw: string) {
    try {
      const value = Number(raw);
      if (!Number.isFinite(value)) return;
      setInputs((current) => ({ ...current, [id]: value }));

      // One event per visit, sent after the reader stops moving sliders.
      // Field ids only: the numbers a reader tries stay on their device.
      if (hasTracked.current) return;
      if (trackTimer.current !== null) window.clearTimeout(trackTimer.current);
      trackTimer.current = window.setTimeout(() => {
        try {
          hasTracked.current = true;
          analytics.trackEvent(AnalyticsEvents.CTA_CLICK, {
            source: "cost-calculator",
            page: BUILD_VS_BUY_PATH,
            field: id,
          });
        } catch {
          // A failed tracker must never break the calculator.
        }
      }, TRACK_DEBOUNCE_MS);
    } catch {
      // Ignore a value the browser could not parse.
    }
  }

  try {
    const result = computeCost(inputs);
    const largest = Math.max(result.buildYearOne, result.buyYear, 1);
    const buildScale = Math.max(0.01, result.buildYearOne / largest);
    const buyScale = Math.max(0.01, result.buyYear / largest);
    const buildMonths = Math.min(12, inputs.months);
    const upkeepMonths = 12 - buildMonths;

    const working: readonly { id: string; side: "build" | "buy"; sum: string; total: string }[] = [
      {
        id: "build",
        side: "build",
        sum: `${inputs.engineers} ${inputs.engineers === 1 ? "engineer" : "engineers"} × ${formatUsd(inputs.salary)} × ${buildMonths}/12 of a year`,
        total: formatUsd(result.buildCost),
      },
      {
        id: "upkeep",
        side: "build",
        sum: `Upkeep: ${inputs.upkeep}% × ${formatUsd(inputs.salary)} × ${upkeepMonths}/12 of a year`,
        total: formatUsd(result.upkeepYearOne),
      },
      {
        id: "tokens",
        side: "build",
        sum: `Model tokens: ${inputs.pages.toLocaleString("en-US")} pages × $${inputs.tokens.toFixed(2)} × ${upkeepMonths} ${upkeepMonths === 1 ? "month" : "months"} in production`,
        total: formatUsd(result.tokensYearOne),
      },
      {
        id: "seats",
        side: "buy",
        sum: `${inputs.seats} ${inputs.seats === 1 ? "seat" : "seats"} × $${SEAT_PRICE_USD} × 12 months`,
        total: formatUsd(result.seatsYear),
      },
      {
        id: "pages",
        side: "buy",
        sum: `(${inputs.pages.toLocaleString("en-US")} pages - ${INCLUDED_PAGES} included) × $${PAGE_PRICE_USD.toFixed(2)} × 12 months`,
        total: formatUsd(result.pagesYear),
      },
    ];

    return (
      <div className={s.calc} data-cost-calculator="">
        <form className={s.calcForm} onSubmit={(event) => event.preventDefault()}>
          {COST_FIELDS.map((field) => {
            const inputId = `${baseId}-${field.id}`;
            const hintId = `${inputId}-hint`;
            const value = inputs[field.id];
            return (
              <div key={field.id} className={s.field}>
                <div className={s.fieldTop}>
                  <label htmlFor={inputId} className={s.fieldLabel}>
                    {field.label}
                  </label>
                  <output htmlFor={inputId} className={s.fieldValue} data-field-value={field.id}>
                    {formatFieldValue(field, value)}
                  </output>
                </div>
                <input
                  id={inputId}
                  className={s.range}
                  type="range"
                  min={field.min}
                  max={field.max}
                  step={field.step}
                  value={value}
                  aria-describedby={hintId}
                  aria-valuetext={formatFieldValue(field, value)}
                  onChange={(event) => handleChange(field.id, event.target.value)}
                />
                <p id={hintId} className={s.fieldHint}>
                  {field.hint}
                </p>
              </div>
            );
          })}
        </form>

        <div className={s.calcResult}>
          <div className={s.total} data-total="build">
            <div className={s.totalTop}>
              <p className={s.totalLabel}>{COST_SECTION.buildLabel}</p>
              <p className={s.totalValue}>
                <span data-total-value="build">{formatUsd(result.buildYearOne)}</span>
                <span className={s.totalUnit}> {COST_SECTION.yearOne}</span>
              </p>
            </div>
            <div className={s.bar}>
              <span className={`${s.barFill} ${s.barBuild}`} style={{ "--bvb-scale": buildScale } as CSSProperties} />
            </div>
            <p className={s.totalNote}>
              Then {formatUsd(result.buildLaterYears)} {COST_SECTION.laterYears}. First production run after {buildMonths === 1 ? "1 month" : `${buildMonths} months`}.
            </p>
          </div>

          <div className={s.total} data-total="buy">
            <div className={s.totalTop}>
              <p className={s.totalLabel}>{COST_SECTION.buyLabel}</p>
              <p className={s.totalValue}>
                <span data-total-value="buy">{formatUsd(result.buyYear)}</span>
                <span className={s.totalUnit}> {COST_SECTION.eachYear}</span>
              </p>
            </div>
            <div className={s.bar}>
              <span className={`${s.barFill} ${s.barBuy}`} style={{ "--bvb-scale": buyScale } as CSSProperties} />
            </div>
            <p className={s.totalNote}>First run today. The first scan is free.</p>
          </div>

          <p className={s.difference} data-total-difference="">
            {result.difference >= 0
              ? `Building costs ${formatUsd(result.difference)} more in year one.`
              : `Building costs ${formatUsd(Math.abs(result.difference))} less in year one.`}
          </p>

          <div className={s.working}>
            <p className={s.workingTitle}>{COST_SECTION.workingTitle}</p>
            <ul className={s.workingList}>
              {working.map((line) => (
                <li key={line.id} className={s.workingLine} data-side={line.side}>
                  <span className={s.workingSum}>{line.sum}</span>
                  <span className={s.workingTotal}>{line.total}</span>
                </li>
              ))}
            </ul>
            <p className={s.workingNote}>{COST_SECTION.planNote}</p>
            <p className={s.workingNote}>{COST_SECTION.leftOut}</p>
          </div>

          <CtaLink href={COST_SECTION.pricingCta.href} kind="pricing" placement="cost-calculator" variant="outline" size="sm">
            {COST_SECTION.pricingCta.label}
          </CtaLink>
        </div>
      </div>
    );
  } catch {
    return null;
  }
}
