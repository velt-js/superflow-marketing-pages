"use client";

import Image from "next/image";
import { Fragment, useId, useRef, useState, type KeyboardEvent } from "react";
import { MonoLabel } from "@/components/new-home-stack-4-dec-v2/primitives";
import type { StackQuote } from "./testimonials.content";
import s from "./Testimonials.module.css";

/** The quote, with each hyphenated word kept whole so it never breaks at the hyphen. */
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

/**
 * The quote pager: one big quote at a time in display type, the person's
 * photo on an avatar card with their name and role as mono labels, and a row
 * of pill tabs (one per company) to switch. Nothing plays on its own.
 *
 * Every quote is in the server HTML, stacked in one grid cell, so the box is
 * as tall as the longest quote and switching never moves the pills. Hidden
 * quotes are `inert`, so neither a screen reader nor Tab lands in them.
 * Tabs follow the ARIA tabs pattern: arrows, Home and End move between them.
 */
export default function QuotePager({ quotes, labelledBy }: { quotes: readonly StackQuote[]; labelledBy: string }) {
  const baseId = useId();
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  const select = (index: number, focus: boolean) => {
    const count = quotes.length;
    if (count === 0) return;
    const next = ((index % count) + count) % count;
    setActive(next);
    if (focus) tabs.current[next]?.focus();
  };

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      event.preventDefault();
      select(index + 1, true);
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      event.preventDefault();
      select(index - 1, true);
    } else if (event.key === "Home") {
      event.preventDefault();
      select(0, true);
    } else if (event.key === "End") {
      event.preventDefault();
      select(quotes.length - 1, true);
    }
  };

  try {
    return (
      <div className={s.pager}>
        <div className={s.panels}>
          {quotes.map((quote, index) => {
            const isActive = index === active;
            return (
              <figure
                key={quote.id}
                id={`${baseId}-panel-${index}`}
                role="tabpanel"
                aria-labelledby={`${baseId}-tab-${index}`}
                className={s.panel}
                data-active={isActive ? "true" : "false"}
                inert={!isActive}
              >
                <blockquote className={s.quote}>
                  <p className={s.quoteText}>
                    <QuoteWords text={quote.quote} />
                  </p>
                </blockquote>
                {quote.body ? <p className={s.quoteBody}>{quote.body}</p> : null}
                {quote.stats && quote.stats.length > 0 ? (
                  <ul className={s.quoteStats}>
                    {quote.stats.map((stat) => (
                      <li key={stat.label} className={s.quoteStat}>
                        <span className={s.quoteStatValue}>{stat.value}</span>
                        <MonoLabel as="span">
                          {stat.label}
                        </MonoLabel>
                      </li>
                    ))}
                  </ul>
                ) : null}
                <figcaption className={s.person}>
                  <span className={s.avatarCard}>
                    <span className={s.avatarPhoto}>
                      <Image
                        src={quote.photo}
                        alt=""
                        width={160}
                        height={160}
                        sizes="160px"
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
              </figure>
            );
          })}
        </div>

        <div role="tablist" aria-labelledby={labelledBy} className={s.tabs}>
          {quotes.map((quote, index) => {
            const isActive = index === active;
            return (
              <button
                key={quote.id}
                ref={(node) => {
                  tabs.current[index] = node;
                }}
                type="button"
                role="tab"
                id={`${baseId}-tab-${index}`}
                aria-selected={isActive}
                aria-controls={`${baseId}-panel-${index}`}
                tabIndex={isActive ? 0 : -1}
                className={s.tab}
                onClick={() => select(index, false)}
                onKeyDown={(event) => onKeyDown(event, index)}
              >
                {quote.company}
              </button>
            );
          })}
        </div>
      </div>
    );
  } catch {
    return null;
  }
}
