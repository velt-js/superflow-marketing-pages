"use client";

// Zen /pricing hero and four seat tier cards.
// Reads tier data from components/pricing/pricing-data.ts and shared billing
// cadence from components/pricing/BillingContext.tsx so the cards, calculator,
// comparison table, JSON-LD, and /pricing.md stay in sync.

import type { KeyboardEvent } from "react";
import Link from "next/link";
import { toInternalHref } from "@/lib/links";
import { TIERS, type Tier, type TierBullet } from "@/components/pricing/pricing-data";
import { useBilling, type BillingPeriod } from "@/components/pricing/BillingContext";
import styles from "./PricingTiers.module.css";

const HERO_TITLE = "Simple pricing.";
const HERO_SUBTITLE = "Pay per team seat. Pay only for pages you scan.";
const ANNUAL_HINT = "2 months free";

function CheckIcon({ highlighted }: { highlighted: boolean }) {
  return (
    <svg
      className={
        highlighted
          ? `${styles.bulletIcon} ${styles.bulletIconHighlighted}`
          : styles.bulletIcon
      }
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

function PricingTiersBullet({
  bullet,
  highlighted,
}: {
  bullet: TierBullet;
  highlighted: boolean;
}) {
  try {
    if (bullet?.divider) {
      return <li className={styles.bulletDivider}>{bullet.text}</li>;
    }
    return (
      <li className={styles.bullet}>
        <CheckIcon highlighted={highlighted} />
        <span>{bullet?.text}</span>
      </li>
    );
  } catch {
    return null;
  }
}

function PricingTiersPrice({
  tier,
  billing,
}: {
  tier: Tier;
  billing: BillingPeriod;
}) {
  try {
    if (tier?.customPrice) {
      const displayLabel =
        tier.monthlyPrice && tier.monthlyPrice !== "Contact us"
          ? tier.monthlyPrice
          : "Custom";
      return (
        <div className={styles.priceSlot}>
          <span className={styles.priceRow}>
            <span className={styles.price}>{displayLabel}</span>
          </span>
          <span className={styles.priceSuffix}>annual contract</span>
        </div>
      );
    }

    const isAnnual = billing === "annual";
    const price = isAnnual ? tier.annualPrice : tier.monthlyPrice;
    const showStrike = isAnnual && Boolean(tier.annualStrikePrice);
    const suffix =
      tier.monthlyPrice === "0"
        ? "forever"
        : isAnnual
          ? "/seat/mo, billed yearly"
          : "/seat/mo, billed monthly";

    return (
      <div className={styles.priceSlot}>
        <span className={styles.priceRow}>
          <span className={styles.price}>${price}</span>
          {tier.annualStrikePrice ? (
            <span
              className={
                showStrike
                  ? styles.priceStrike
                  : `${styles.priceStrike} ${styles.priceStrikeHidden}`
              }
              aria-hidden={showStrike ? undefined : true}
            >
              ${tier.annualStrikePrice}
            </span>
          ) : null}
        </span>
        <span className={styles.priceSuffix}>{suffix}</span>
      </div>
    );
  } catch {
    return null;
  }
}

function resolveCtaClass(tier: Tier): string {
  if (tier.highlighted) return `${styles.cta} ${styles.ctaPrimary}`;
  if (tier.customPrice) return `${styles.cta} ${styles.ctaEnterprise}`;
  if (tier.monthlyPrice === "0") return `${styles.cta} ${styles.ctaStarter}`;
  return `${styles.cta} ${styles.ctaDark}`;
}

function PricingTiersCard({
  tier,
  billing,
}: {
  tier: Tier;
  billing: BillingPeriod;
}) {
  try {
    const highlighted = Boolean(tier?.highlighted);
    const isEnterprise = Boolean(tier?.customPrice);
    const href = toInternalHref(tier?.cta?.href) ?? "#";
    const external = /^https?:\/\//i.test(href);
    const ctaClassName = resolveCtaClass(tier);
    const cardClassName = highlighted
      ? `${styles.card} ${styles.cardHighlighted}`
      : isEnterprise
        ? `${styles.card} ${styles.cardEnterprise}`
        : styles.card;

    return (
      <li className={styles.item}>
        <article className={cardClassName}>
          <div className={styles.cardHeader}>
            <h2
              className={
                highlighted
                  ? `${styles.tierName} ${styles.tierNameHighlighted}`
                  : styles.tierName
              }
            >
              {tier?.name}
            </h2>
            {tier?.badge ? <span className={styles.badge}>{tier.badge}</span> : null}
          </div>

          <PricingTiersPrice tier={tier} billing={billing} />

          {external ? (
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className={ctaClassName}
            >
              {tier?.cta?.label}
            </a>
          ) : (
            <Link href={href} className={ctaClassName}>
              {tier?.cta?.label}
            </Link>
          )}

          <ul className={styles.bullets}>
            {(tier?.bullets ?? []).map((bullet) => (
              <PricingTiersBullet
                key={bullet.text}
                bullet={bullet}
                highlighted={highlighted}
              />
            ))}
          </ul>
        </article>
      </li>
    );
  } catch {
    return null;
  }
}

function PricingTiersToggle({
  value,
  onChange,
}: {
  value: BillingPeriod;
  onChange: (next: BillingPeriod) => void;
}) {
  const isAnnual = value === "annual";

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      onChange(isAnnual ? "monthly" : "annual");
    }
  }

  return (
    <div
      className={styles.toggle}
      role="radiogroup"
      aria-label="Billing period"
      onKeyDown={handleKeyDown}
    >
      <button
        type="button"
        role="radio"
        aria-checked={!isAnnual}
        className={
          !isAnnual
            ? `${styles.toggleOption} ${styles.toggleActive}`
            : styles.toggleOption
        }
        onClick={() => onChange("monthly")}
      >
        Monthly
      </button>
      <button
        type="button"
        role="radio"
        aria-checked={isAnnual}
        className={
          isAnnual
            ? `${styles.toggleOption} ${styles.toggleActive}`
            : styles.toggleOption
        }
        onClick={() => onChange("annual")}
      >
        <span>Annually</span>
        <span className={styles.toggleBadge}>{ANNUAL_HINT}</span>
      </button>
    </div>
  );
}

/**
 * Zen pricing hero + four seat tier cards. Must render inside BillingProvider
 * so the billing toggle stays synchronized with the calculator and comparison table.
 */
export default function PricingTiers() {
  const { billing, setBilling } = useBilling();

  try {
    return (
      <section className={styles.section} data-section="pricing-tiers">
        <div className={styles.heroBand}>
          <div className={styles.dotGrid} aria-hidden="true" />
          <div className={styles.dotFade} aria-hidden="true" />
          <div className={styles.heroInner}>
            <h1 className={styles.heroTitle}>{HERO_TITLE}</h1>
            <p className={styles.heroSubtitle}>{HERO_SUBTITLE}</p>
            <div className={styles.toggleWrap}>
              <PricingTiersToggle value={billing} onChange={setBilling} />
            </div>
          </div>
        </div>

        <div className={styles.tiersWrap}>
          <ul className={styles.grid} aria-label="Pricing plans">
            {TIERS.map((tier) => (
              <PricingTiersCard key={tier.id} tier={tier} billing={billing} />
            ))}
          </ul>
        </div>
      </section>
    );
  } catch {
    return null;
  }
}
