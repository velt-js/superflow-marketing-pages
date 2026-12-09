"use client";

import Link from "next/link";
import { analytics } from "@/lib/analytics/analytics-service";
import { AnalyticsEvents, AnalyticsSource } from "@/lib/analytics/events";
import { useAudience } from "../AudienceContext";
import {
  HERO_AUDIENCES,
  HERO_HEADLINE,
  HERO_SUBMIT,
  HERO_URL_PLACEHOLDER,
  type HeroAudienceId,
} from "../content";
import HeroAgents from "./HeroAgents";
import HeroForm from "./HeroForm";
import HeroSelection from "./HeroSelection";
import HeroTrusted from "./HeroTrusted";
import s from "./Hero.module.css";

/**
 * The v2 hero, from the Figma design: on a dashed 59px grid, a quiet audience
 * lens (All teams, Agencies, Web teams), the headline "Review, monitor / and
 * fix your sites." and three points on the left; on the right the URL form as
 * three square rows (field, agents, black button) inside a design tool's
 * selection box; the strip of teams that use it along the bottom. DM Sans
 * throughout, as the design sets it.
 *
 * Words first: everything readable is server HTML in its end state, and the
 * intro (the lines rise, an agent draws the selection, the rows drop in)
 * only animates into it. The busywork section's stage holds the hero and
 * scans it into the page under review as you scroll.
 */
export default function V2Hero() {
  const { audienceId, setAudienceId } = useAudience();

  const activeAudience = HERO_AUDIENCES.find((item) => item.id === audienceId) ?? HERO_AUDIENCES[0];

  function handleSelectAudience(next: HeroAudienceId) {
    try {
      if (next === audienceId) return;
      setAudienceId(next);
      analytics.trackEvent(AnalyticsEvents.HERO_AUDIENCE_SELECTED, {
        audience: next,
        source: AnalyticsSource.HERO,
      });
    } catch {
      setAudienceId(next);
    }
  }

  function handleDemoClick() {
    try {
      analytics.trackEvent(AnalyticsEvents.BOOK_DEMO_CLICKED, {
        audience: audienceId,
        source: AnalyticsSource.HERO,
      });
    } catch {
      // Analytics errors must never block navigation.
    }
  }

  try {
    return (
      <section className={s.hero} aria-labelledby="v2-hero-heading" data-v2-drag-bounds="">
        <div className={s.grid} aria-hidden="true" />

        <div className={s.content}>
          <div className={s.main}>
            <div className={s.copy}>
              <div className={s.lens} role="group" aria-label="Choose your team type" data-hero-lens="">
                {HERO_AUDIENCES.map((item) => {
                  const selected = item.id === audienceId;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      className={s.lensButton}
                      aria-pressed={selected}
                      data-active={selected ? "" : undefined}
                      onClick={() => handleSelectAudience(item.id)}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>

              <h1 id="v2-hero-heading" className={s.headline}>
                {HERO_HEADLINE.map((line, index) => (
                  <span key={line.before} className={s.line} data-line={index}>
                    <span className={s.word}>{line.before}</span>
                    {line.after ? (
                      <>
                        {" "}
                        <span className={s.word}>{line.after}</span>
                      </>
                    ) : null}
                    {index < HERO_HEADLINE.length - 1 ? <span className={s.space}> </span> : null}
                  </span>
                ))}
              </h1>

              <ul className={s.points}>
                {activeAudience.points.map((point, index) => (
                  <li key={index}>{point}</li>
                ))}
              </ul>

              <p className={s.demoLine} data-hero-demo="">
                <span>{activeAudience.demoPrompt}</span>{" "}
                <Link href={activeAudience.demoHref} className={s.demoLink} onClick={handleDemoClick}>
                  {activeAudience.demoCta}
                </Link>
              </p>
            </div>

            <HeroSelection>
              <div id="hero-scan" className={s.form}>
                <HeroForm
                  variant="stack"
                  submitLabel={HERO_SUBMIT}
                  placeholder={HERO_URL_PLACEHOLDER}
                  middle={<HeroAgents />}
                  segment={audienceId}
                />
              </div>
            </HeroSelection>
          </div>

          <HeroTrusted />
        </div>
      </section>
    );
  } catch {
    return null;
  }
}
