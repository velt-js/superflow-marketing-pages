// v2 section: testimonials. The shared home-2026 TestimonialsSection's words
// and figures (mirrored in ./testimonials/testimonials.content.ts), restyled:
// one light panel holds the heading, the CTAs and the four agency figures as
// small white cards; below it, every testimonial is its own light card (the
// before-handoff cards' panel language), Wonderist featured full width over
// the other three. All four are visible at once; nothing switches or plays.

import Image from "next/image";
import { Fragment } from "react";
import {
  MonoLabel,
  PillButton,
  Reveal,
  RevealGroup,
  RuledHeading,
  V2Section,
} from "@/components/new-home-stack-4-dec-v2/primitives";
import {
  AGENCY_METRICS,
  STACK_QUOTES,
  TESTIMONIALS_CTAS,
  TESTIMONIALS_HEADING_LINES,
  type StackQuote,
} from "./testimonials/testimonials.content";
import s from "./testimonials/Testimonials.module.css";

const HEADING_ID = "v2-testimonials-heading";

/** The quote, with each hyphenated word kept whole ("non-tech" never breaks). */
function QuoteWords({ text }: { text: string }) {
  const words = text.split(" ");
  return (
    <>
      {words.map((word, index) => (
        <Fragment key={`${index}-${word}`}>
          {word.includes("-") ? <span className={s.nowrap}>{word}</span> : word}
          {index < words.length - 1 ? " " : null}
        </Fragment>
      ))}
    </>
  );
}

/** The person at the foot of a card: photo on an avatar card, name and role in mono. */
function Person({ quote }: { quote: StackQuote }) {
  return (
    <figcaption className={s.person}>
      <span className={s.avatarCard}>
        <span className={s.avatarPhoto}>
          <Image
            src={quote.photo}
            alt=""
            width={120}
            height={120}
            sizes="120px"
            className={quote.photoFocus ? `${s.photo} ${s.photoZoom}` : s.photo}
            style={quote.photoFocus ? { transformOrigin: quote.photoFocus, objectPosition: quote.photoFocus } : undefined}
          />
        </span>
      </span>
      <span className={s.who}>
        <MonoLabel as="span">{quote.name}</MonoLabel>
        {quote.role ? (
          <MonoLabel as="span" tone="faint" size="micro">
            {quote.role}
          </MonoLabel>
        ) : null}
      </span>
    </figcaption>
  );
}

/**
 * One testimonial card. The featured one (it has a supporting line or stats)
 * spans the full width and sets its quote beside the supporting copy.
 */
function QuoteCard({ quote }: { quote: StackQuote }) {
  const featured = Boolean(quote.body || (quote.stats && quote.stats.length > 0));
  return (
    <li className={featured ? `${s.cardItem} ${s.featuredItem}` : s.cardItem}>
      <figure className={featured ? `${s.card} ${s.featured}` : s.card}>
        <blockquote className={s.quote}>
          <p className={s.quoteText}>
            <QuoteWords text={quote.quote} />
          </p>
        </blockquote>
        {featured ? (
          <div className={s.support}>
            {quote.body ? <p className={s.quoteBody}>{quote.body}</p> : null}
            {quote.stats && quote.stats.length > 0 ? (
              <ul className={s.quoteStats}>
                {quote.stats.map((stat) => (
                  <li key={stat.label} className={s.quoteStat}>
                    <span className={s.quoteStatValue}>{stat.value}</span>
                    <MonoLabel as="span">{stat.label}</MonoLabel>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        ) : null}
        <Person quote={quote} />
      </figure>
    </li>
  );
}

export default function Testimonials() {
  try {
    return (
      <V2Section labelledBy={HEADING_ID}>
        <div className={s.panel}>
          <div className={s.intro}>
            <Reveal>
              <RuledHeading id={HEADING_ID} size="h2" lines={TESTIMONIALS_HEADING_LINES} />
            </Reveal>
            <Reveal delay={150} className={s.ctas}>
              <PillButton href={TESTIMONIALS_CTAS.primary.href} variant="primary" blockOnMobile>
                {TESTIMONIALS_CTAS.primary.label}
              </PillButton>
              <PillButton href={TESTIMONIALS_CTAS.secondary.href} variant="outline" blockOnMobile>
                {TESTIMONIALS_CTAS.secondary.label}
              </PillButton>
            </Reveal>
          </div>

          <RevealGroup as="ul" stagger={100} className={s.metrics}>
            {AGENCY_METRICS.map((metric) => (
              <li key={metric.id} className={s.metric}>
                <span className={s.metricValue}>{metric.value}</span>
                <MonoLabel as="span">{metric.label}</MonoLabel>
              </li>
            ))}
          </RevealGroup>
        </div>

        <RevealGroup as="ul" stagger={120} maxDelay={360} className={s.cards}>
          {STACK_QUOTES.map((quote) => (
            <QuoteCard key={quote.id} quote={quote} />
          ))}
        </RevealGroup>
      </V2Section>
    );
  } catch {
    return null;
  }
}
