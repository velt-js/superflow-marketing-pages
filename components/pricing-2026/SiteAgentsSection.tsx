"use client";

// AI page credits bento band and interactive monthly cost estimator on /pricing.
// Reads seat prices from components/pricing/pricing-data.ts, billing cadence
// from BillingContext, and credit rate/allowances from ./site-agents-data.ts so
// every number matches the cards, comparison table, JSON-LD, and /pricing.md.

import { useState } from "react";
import Link from "next/link";
import { toInternalHref } from "@/lib/links";
import { APP_URL, SALES_URL, TIERS } from "@/components/pricing/pricing-data";
import { useBilling, type BillingPeriod } from "@/components/pricing/BillingContext";
import { AI_CREDITS_INCLUDED, AI_CREDIT_PRICE_USD } from "./site-agents-data";
import styles from "./SiteAgentsSection.module.css";

type CalcPlan = "growth" | "scale";

const MAX_SELF_SERVE_SEATS = 25;
const MAX_SELF_SERVE_PAGES = 1000;
const SEATS_SLIDER_MIN = 1;
const SEATS_SLIDER_MAX = 26;
const PAGES_SLIDER_MIN = 0;
const PAGES_SLIDER_MAX = 1025;
const PAGES_SLIDER_STEP = 25;

function formatMoney(amount: number): string {
  const rounded = Math.round(amount * 100) / 100;
  if (Math.abs(rounded - Math.round(rounded)) < 0.001) {
    return `$${Math.round(rounded).toLocaleString("en-US")}`;
  }
  return `$${rounded.toFixed(2)}`;
}

function getSeatRate(plan: CalcPlan, billing: BillingPeriod): number {
  const tier = TIERS.find((candidate) => candidate.id === plan);
  const raw = billing === "annual" ? tier?.annualPrice : tier?.monthlyPrice;
  const parsed = Number(raw);
  if (Number.isFinite(parsed)) {
    return parsed;
  }
  if (plan === "growth") {
    return billing === "annual" ? 24 : 29;
  }
  return billing === "annual" ? 32 : 39;
}

function sliderTrackBackground(value: number, min: number, max: number): string {
  const pct = max > min ? ((value - min) / (max - min)) * 100 : 0;
  return `linear-gradient(90deg, #0859d4 0%, #0859d4 ${pct}%, #dfe1e7 ${pct}%, #dfe1e7 100%)`;
}

function BentoCheckIcon({ green = false }: { green?: boolean }) {
  return (
    <svg
      className={green ? styles.bulletIconGreen : styles.bulletIconBlue}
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

/**
 * Compact 2-column AI page credits bento card with live cost calculator.
 * Must render inside BillingProvider so seat costs update with billing cadence.
 */
export default function SiteAgentsSection() {
  const { billing } = useBilling();
  const [calcPlan, setCalcPlan] = useState<CalcPlan>("growth");
  const [seats, setSeats] = useState<number>(3);
  const [pages, setPages] = useState<number>(200);

  try {
    const perSeat = getSeatRate(calcPlan, billing);
    const includedCredits = AI_CREDITS_INCLUDED[calcPlan];
    const overSeats = seats > MAX_SELF_SERVE_SEATS;
    const overPages = pages > MAX_SELF_SERVE_PAGES;
    const isEnterprise = overSeats || overPages;

    const seatsCost = seats * perSeat;
    const billablePages = Math.max(0, pages - includedCredits);
    const pagesCost = billablePages * AI_CREDIT_PRICE_USD;
    const totalCost = seatsCost + pagesCost;

    const seatsLabel = overSeats
      ? "25+ seats"
      : `${seats} ${seats === 1 ? "seat" : "seats"}`;
    const pagesLabel = overPages
      ? "1,000+ pages"
      : `${pages.toLocaleString("en-US")} pages`;

    let breakdownText: string;
    if (isEnterprise) {
      if (overSeats && overPages) {
        breakdownText =
          "25+ seats & 1,000+ pages: custom seat pricing and volume rates.";
      } else if (overPages) {
        breakdownText = "Over 1,000 pages/mo: custom volume credit rates.";
      } else {
        breakdownText =
          "Over 25 seats: custom team pricing, SSO, and volume credit rates.";
      }
    } else {
      const seatWord = seats === 1 ? "seat" : "seats";
      const pagesText = `${pages.toLocaleString("en-US")} pages`;
      let pageDetail: string;
      if (pages === 0) {
        pageDetail = `$0, ${includedCredits} included`;
      } else if (pages <= includedCredits) {
        pageDetail = `$0 within ${includedCredits} included`;
      } else {
        pageDetail = `${formatMoney(pagesCost)} after ${includedCredits} included`;
      }
      breakdownText = `${seats} ${seatWord} (${formatMoney(seatsCost)}) + ${pagesText} (${pageDetail})`;
    }

    const creditPriceText = `$${AI_CREDIT_PRICE_USD.toFixed(2)}`;
    const appHref = toInternalHref(APP_URL) ?? "#";
    const salesHref = toInternalHref(SALES_URL) ?? "/book-demo";

    return (
      <section
        id="ai-credits"
        className={styles.section}
        data-section="site-agents"
        aria-label="AI page credits and cost estimator"
      >
        <div className={styles.inner}>
          <div className={styles.bento}>
            <div className={styles.grid}>
              <div>
                <div className={styles.eyebrow}>AI PAGE CREDITS</div>
                <h2 className={styles.heading}>
                  1 credit = 1 page = {creditPriceText}.
                </h2>
                <p className={styles.copy}>
                  All 7 QA agents, visual diffs, and MCP fixes. Unchanged pages
                  and human reviews are free.
                </p>

                <ul className={styles.bullets}>
                  <li className={styles.bullet}>
                    <BentoCheckIcon />
                    <span>All 7 QA agents (desktop + mobile)</span>
                  </li>
                  <li className={styles.bullet}>
                    <BentoCheckIcon />
                    <span>Visual change history &amp; diffs</span>
                  </li>
                  <li className={styles.bullet}>
                    <BentoCheckIcon green />
                    <span>0 credits for unchanged pages &amp; guests</span>
                  </li>
                </ul>
              </div>

              <div className={styles.calcCard}>
                <div className={styles.calcHeader}>
                  <h3 className={styles.calcTitle}>Estimate monthly cost</h3>
                  <div
                    className={styles.planToggle}
                    role="group"
                    aria-label="Calculator plan"
                  >
                    <button
                      type="button"
                      aria-pressed={calcPlan === "growth"}
                      className={
                        calcPlan === "growth"
                          ? `${styles.planBtn} ${styles.planBtnActive}`
                          : styles.planBtn
                      }
                      onClick={() => setCalcPlan("growth")}
                    >
                      Growth
                    </button>
                    <button
                      type="button"
                      aria-pressed={calcPlan === "scale"}
                      className={
                        calcPlan === "scale"
                          ? `${styles.planBtn} ${styles.planBtnActive}`
                          : styles.planBtn
                      }
                      onClick={() => setCalcPlan("scale")}
                    >
                      Scale
                    </button>
                  </div>
                </div>

                <div className={styles.sliders}>
                  <div>
                    <div className={styles.sliderLabelRow}>
                      <label htmlFor="calc-seats" className={styles.sliderLabel}>
                        Team seats
                      </label>
                      <span
                        className={`${styles.sliderValue} ${styles.sliderValueSeats}`}
                      >
                        {seatsLabel}
                      </span>
                    </div>
                    <input
                      id="calc-seats"
                      type="range"
                      min={SEATS_SLIDER_MIN}
                      max={SEATS_SLIDER_MAX}
                      step={1}
                      value={seats}
                      aria-label="Team seats"
                      aria-valuetext={seatsLabel}
                      className={styles.slider}
                      style={{
                        background: sliderTrackBackground(
                          seats,
                          SEATS_SLIDER_MIN,
                          SEATS_SLIDER_MAX,
                        ),
                      }}
                      onChange={(event) => {
                        const next = Number(event.target.value);
                        if (Number.isFinite(next)) setSeats(next);
                      }}
                    />
                  </div>

                  <div>
                    <div className={styles.sliderLabelRow}>
                      <label htmlFor="calc-pages" className={styles.sliderLabel}>
                        Pages scanned / month
                      </label>
                      <span
                        className={`${styles.sliderValue} ${styles.sliderValuePages}`}
                      >
                        {pagesLabel}
                      </span>
                    </div>
                    <input
                      id="calc-pages"
                      type="range"
                      min={PAGES_SLIDER_MIN}
                      max={PAGES_SLIDER_MAX}
                      step={PAGES_SLIDER_STEP}
                      value={pages}
                      aria-label="Pages scanned per month"
                      aria-valuetext={pagesLabel}
                      className={styles.slider}
                      style={{
                        background: sliderTrackBackground(
                          pages,
                          PAGES_SLIDER_MIN,
                          PAGES_SLIDER_MAX,
                        ),
                      }}
                      onChange={(event) => {
                        const next = Number(event.target.value);
                        if (Number.isFinite(next)) setPages(next);
                      }}
                    />
                  </div>
                </div>

                <div className={styles.summary}>
                  <div className={styles.summaryLeft}>
                    <div className={styles.totalRow}>
                      <span className={styles.totalAmount}>
                        {isEnterprise ? "Custom" : formatMoney(totalCost)}
                      </span>
                      <span className={styles.totalUnit}>
                        {isEnterprise ? "Enterprise" : "/ mo"}
                      </span>
                    </div>
                    <p className={styles.breakdown}>{breakdownText}</p>
                  </div>

                  {isEnterprise ? (
                    <Link
                      href={salesHref}
                      className={`${styles.cta} ${styles.ctaDark}`}
                    >
                      Contact sales
                    </Link>
                  ) : (
                    <a
                      href={appHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`${styles.cta} ${styles.ctaPrimary}`}
                    >
                      Start free
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  } catch {
    return null;
  }
}
