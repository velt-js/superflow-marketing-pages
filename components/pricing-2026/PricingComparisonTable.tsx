"use client";

// Tabbed Zen feature comparison table for /pricing.
// Reads all categories and rows from components/pricing/pricing-data.ts and
// billing cadence from BillingContext so seat rates stay synchronized with the
// tier cards and cost estimator above.

import { Fragment, useId, useState, type KeyboardEvent } from "react";
import {
  SECTIONS,
  TIERS,
  type CellValue,
} from "@/components/pricing/pricing-data";
import { useBilling, type BillingPeriod } from "@/components/pricing/BillingContext";
import styles from "./PricingComparisonTable.module.css";

function IncludedCheckIcon() {
  return (
    <svg
      className={styles.checkIcon}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M5 12l5 5l10 -10" />
    </svg>
  );
}

function ComparisonCell({
  value,
  billing,
}: {
  value: CellValue;
  billing: BillingPeriod;
}) {
  try {
    if (value?.kind === "check") {
      return (
        <span className={styles.cellIncluded}>
          <IncludedCheckIcon />
          <span>Included</span>
        </span>
      );
    }

    if (value?.kind === "x") {
      return <span className={styles.cellNo}>No</span>;
    }

    const displayValue =
      billing === "annual" && value?.annualValue
        ? value.annualValue
        : value?.value;

    return (
      <span className={styles.cellText}>
        <span className={styles.cellValue}>{displayValue}</span>
        {value?.sub ? <span className={styles.cellSub}>{value.sub}</span> : null}
      </span>
    );
  } catch {
    return null;
  }
}

/**
 * Tabbed feature comparison matrix across all plans. Must render inside
 * BillingProvider so annual/monthly seat rows track the top billing toggle.
 */
export default function PricingComparisonTable() {
  const { billing } = useBilling();
  const [activeId, setActiveId] = useState<string>(SECTIONS[0]?.id ?? "core");
  const baseId = useId();

  try {
    const activeSection =
      SECTIONS.find((section) => section.id === activeId) ?? SECTIONS[0];

    if (!activeSection) {
      return null;
    }

    const panelId = `${baseId}-panel`;
    const activeTabId = `${baseId}-tab-${activeSection.id}`;

    function handleTabKeyDown(
      event: KeyboardEvent<HTMLButtonElement>,
      index: number,
    ) {
      let nextIndex = -1;
      if (event.key === "ArrowRight") {
        nextIndex = (index + 1) % SECTIONS.length;
      } else if (event.key === "ArrowLeft") {
        nextIndex = (index - 1 + SECTIONS.length) % SECTIONS.length;
      } else if (event.key === "Home") {
        nextIndex = 0;
      } else if (event.key === "End") {
        nextIndex = SECTIONS.length - 1;
      } else {
        return;
      }

      event.preventDefault();
      const nextSection = SECTIONS[nextIndex];
      if (!nextSection) return;
      setActiveId(nextSection.id);
      const nextButton = document.getElementById(`${baseId}-tab-${nextSection.id}`);
      nextButton?.focus();
    }

    return (
      <section
        className={styles.section}
        data-section="pricing-comparison"
        aria-labelledby={`${baseId}-heading`}
      >
        <div className={styles.inner}>
          <div className={styles.header}>
            <h2 id={`${baseId}-heading`} className={styles.heading}>
              Compare plans
            </h2>

            <div
              className={styles.tabList}
              role="tablist"
              aria-label="Feature categories"
            >
              {SECTIONS.map((section, index) => {
                const isActive = section.id === activeSection.id;
                return (
                  <button
                    key={section.id}
                    id={`${baseId}-tab-${section.id}`}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-controls={panelId}
                    tabIndex={isActive ? 0 : -1}
                    className={
                      isActive ? `${styles.tab} ${styles.tabActive}` : styles.tab
                    }
                    onClick={() => setActiveId(section.id)}
                    onKeyDown={(event) => handleTabKeyDown(event, index)}
                  >
                    {section.title}
                  </button>
                );
              })}
            </div>
          </div>

          <div
            id={panelId}
            role="tabpanel"
            aria-labelledby={activeTabId}
            className={styles.tableCard}
          >
            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead>
                  <tr className={styles.headRow}>
                    <th
                      scope="col"
                      className={`${styles.headCell} ${styles.colFeature}`}
                    >
                      Feature
                    </th>
                    {TIERS.map((tier, tierIndex) => {
                      const isScale = Boolean(tier.highlighted) || tierIndex === 2;
                      return (
                        <th
                          key={tier.id}
                          scope="col"
                          className={
                            isScale
                              ? `${styles.headCell} ${styles.colTier} ${styles.headCellScale}`
                              : `${styles.headCell} ${styles.colTier}`
                          }
                        >
                          {tier.name}
                        </th>
                      );
                    })}
                  </tr>
                </thead>
                <tbody className={styles.tbody}>
                  {activeSection.rows.map((row, rowIndex) => {
                    const previousGroup =
                      rowIndex > 0 ? activeSection.rows[rowIndex - 1]?.group : undefined;
                    const showGroupHeader = Boolean(
                      row.group && row.group !== previousGroup,
                    );

                    return (
                      <Fragment key={`${activeSection.id}-${row.label}`}>
                        {showGroupHeader ? (
                          <tr className={styles.groupRow}>
                            <td colSpan={5} className={styles.groupCell}>
                              {row.group}
                            </td>
                          </tr>
                        ) : null}
                        <tr className={styles.row}>
                          <th scope="row" className={styles.featureCell}>
                            <div className={styles.featureLabel}>{row.label}</div>
                            {row.sublabel ? (
                              <div className={styles.featureSublabel}>
                                {row.sublabel}
                              </div>
                            ) : null}
                          </th>
                          {row.values.map((cell, colIndex) => (
                            <td
                              key={colIndex}
                              className={
                                colIndex === 2
                                  ? `${styles.valueCell} ${styles.scaleCell}`
                                  : styles.valueCell
                              }
                            >
                              <ComparisonCell value={cell} billing={billing} />
                            </td>
                          ))}
                        </tr>
                      </Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>
    );
  } catch {
    return null;
  }
}
