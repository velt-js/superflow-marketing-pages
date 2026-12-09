"use client";

import Link from "next/link";
import { ASK_CTA, ASK_HEADING, ASK_SMALL_PRINT, ASK_SUB } from "@/components/new-home-stack-4-dec/content";
import { PAID_SITE_TIER } from "@/components/pricing-2026/site-agents-data";
import { analytics } from "@/lib/analytics/analytics-service";
import { AnalyticsEvents, AnalyticsSource } from "@/lib/analytics/events";
import { useAudience } from "../AudienceContext";
import { HERO_AUDIENCES } from "../content";
import HeroForm from "../hero/HeroForm";
import { MonoLabel, SelectionHighlight, V2Container, V2Text } from "../primitives";
import AskCollage from "./ask/AskCollage";
import s from "./ask/Ask.module.css";

/** The heading one sentence to a line, as v1 sets it, so the price never breaks from its words. */
const HEADING_LINES = ASK_HEADING.split(/(?<=\.)\s+/);

/** Words of the price phrase the selection sweeps across: the price and the two words after it ("a site"). */
const PRICE_PHRASE_WORDS = 3;

/**
 * Splits a heading line around the price phrase, so the phrase can carry the
 * selection highlight. Read from the copy, never retyped: the phrase is the
 * paid price plus the words after it. Lines without the price come back whole.
 * @param line - One sentence of the heading.
 */
function splitAtPrice(line: string): { before: string; phrase: string; after: string } | null {
  try {
    const words = line.split(" ");
    const at = words.indexOf(PAID_SITE_TIER.price);
    if (at < 0) return null;
    const end = Math.min(words.length - 1, at + PRICE_PHRASE_WORDS);
    return {
      before: words.slice(0, at).join(" "),
      phrase: words.slice(at, end).join(" "),
      after: words.slice(end).join(" "),
    };
  } catch {
    return null;
  }
}

/**
 * 7 / The ask, with the price. The reference's contact band: on the left a
 * collage on a dot pattern that brightens around the pointer (the price in
 * huge outline type, client sites in browser frames, CMS tiles and one agent
 * cursor touring them), on the right the heading one sentence to a line with
 * the price phrase selected, the seat price, the hero's own URL form with
 * segment continuity, inline Enterprise demo + pricing links, and small print.
 * Phones stack the collage on top.
 */
export default function Ask() {
  const { audienceId } = useAudience();
  const activeAudience = HERO_AUDIENCES.find((item) => item.id === audienceId) ?? HERO_AUDIENCES[0];

  function handleDemoClick() {
    try {
      analytics.trackEvent(AnalyticsEvents.BOOK_DEMO_CLICKED, {
        audience: audienceId,
        source: AnalyticsSource.PRICING_SECTION,
      });
    } catch {
      // Analytics errors must never block navigation.
    }
  }

  function handlePricingClick() {
    try {
      analytics.trackEvent(AnalyticsEvents.PRICING_CTA_CLICKED, {
        audience: audienceId,
        source: AnalyticsSource.PRICING_SECTION,
      });
    } catch {
      // Analytics errors must never block navigation.
    }
  }

  try {
    return (
      <section id="ask" aria-labelledby="v2-ask-heading" className={s.section}>
        <V2Container width="wide" className={s.inner}>
          <AskCollage />

          <div className={s.copy}>
            <h2 id="v2-ask-heading" className={s.heading}>
              {HEADING_LINES.map((line, index) => {
                const parts = splitAtPrice(line);
                return (
                  <span key={line} className={s.line}>
                    {parts ? (
                      <>
                        {parts.before ? `${parts.before} ` : null}
                        <SelectionHighlight>{parts.phrase}</SelectionHighlight>
                        {parts.after ? ` ${parts.after}` : null}
                      </>
                    ) : (
                      line
                    )}
                    {index < HEADING_LINES.length - 1 ? " " : null}
                  </span>
                );
              })}
            </h2>
            <V2Text variant="intro" className={s.sub}>
              {ASK_SUB}
            </V2Text>
            <div className={s.form}>
              <HeroForm submitLabel={ASK_CTA} segment={audienceId} />
            </div>
            <p className={s.actions} data-ask-actions="">
              <span className={s.actionPrompt}>{activeAudience.demoPrompt}</span>
              <Link href={activeAudience.demoHref} className={s.actionLink} onClick={handleDemoClick}>
                {activeAudience.demoCta}
              </Link>
              <span className={s.actionSep} aria-hidden="true">
                ·
              </span>
              <Link href="/pricing" className={s.actionLink} onClick={handlePricingClick}>
                Compare all plans
              </Link>
            </p>
            <MonoLabel tone="faint" className={s.small}>
              {ASK_SMALL_PRINT}
            </MonoLabel>
          </div>
        </V2Container>
      </section>
    );
  } catch {
    return null;
  }
}
