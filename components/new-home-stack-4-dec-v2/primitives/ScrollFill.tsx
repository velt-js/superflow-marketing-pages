"use client";

import { useEffect, useRef, type ElementType } from "react";
import { clamp, prefersReducedMotion, watchVisibility } from "./motion";
import s from "./ScrollFill.module.css";

/** Scroll distance the pinned statement takes to fill, as on the reference site (px). */
const PIN_DESKTOP = 1875;
const PIN_MOBILE = 1125;

/**
 * The scroll-filled statement: big centered words start ghost gray and turn
 * ink one by one as you scroll, and go back as you scroll up. `text` is the
 * statement (display size), `sub` an optional smaller line that fills after
 * it.
 *
 * `pin` (default true) holds the statement in place for a long scroll, like
 * the reference: the section is a screen tall plus `pinDistance` px
 * (1875, or 1125 below 1024px), and the statement sits sticky in the middle.
 * That is position: sticky, not a scroll lock. With `pin={false}` it fills
 * as it crosses the screen, from 85% to 35% of the viewport height.
 *
 * Words are inked and nothing pins by default (server HTML, no JS, reduced
 * motion); JS dims the words and adds the pinned scroll only once it runs. Only a 16ms-throttled scroll listener while
 * the block is on screen, writing data attributes, never React state.
 */
export function ScrollFill({
  as: Tag = "h2",
  id,
  text,
  sub,
  pin = true,
  pinDistance,
  breakAtStops = false,
  className,
}: {
  as?: ElementType;
  id?: string;
  text: string;
  sub?: string;
  pin?: boolean;
  /** Override the pinned scroll distance in px (desktop and phone alike). */
  pinDistance?: number;
  /** Start each sentence on its own line, in both the statement and the sub. */
  breakAtStops?: boolean;
  className?: string;
}) {
  const outerRef = useRef<HTMLDivElement>(null);
  const blockRef = useRef<HTMLDivElement>(null);

  const headWords = text.split(/\s+/).filter(Boolean);
  const subWords = sub ? sub.split(/\s+/).filter(Boolean) : [];

  useEffect(() => {
    const outer = outerRef.current;
    const block = blockRef.current;
    if (!outer || !block || prefersReducedMotion()) return undefined;

    const words = Array.from(block.querySelectorAll<HTMLElement>("[data-v2-word]"));
    if (!words.length) return undefined;
    let shown = -1;
    let frame = 0;
    let last = 0;

    const distance = () => pinDistance ?? (window.innerWidth >= 1024 ? PIN_DESKTOP : PIN_MOBILE);
    if (pin) outer.style.setProperty("--v2-pin", `${distance()}px`);

    const update = () => {
      frame = 0;
      last = performance.now();
      const rect = (pin ? outer : block).getBoundingClientRect();
      const viewport = window.innerHeight;
      const progress = pin
        ? clamp(-rect.top / distance(), 0, 1)
        : clamp((viewport * 0.85 - rect.top) / (viewport * 0.5), 0, 1);
      const count = Math.ceil(progress * words.length);
      if (count === shown) return;
      const from = Math.min(count, shown < 0 ? 0 : shown);
      const to = Math.max(count, shown < 0 ? words.length : shown);
      for (let index = from; index < to; index += 1) {
        const word = words[index];
        if (!word) continue;
        if (index < count) word.dataset.on = "";
        else delete word.dataset.on;
      }
      shown = count;
    };

    const onScroll = () => {
      if (frame) return;
      const wait = Math.max(0, 16 - (performance.now() - last));
      frame = window.setTimeout(() => window.requestAnimationFrame(update), wait);
    };
    const onResize = () => {
      if (pin) outer.style.setProperty("--v2-pin", `${distance()}px`);
      update();
    };

    block.dataset.armed = "";
    if (pin) outer.dataset.armed = "";
    update();

    let bound = false;
    const bind = (on: boolean) => {
      if (on === bound) return;
      bound = on;
      if (on) {
        window.addEventListener("scroll", onScroll, { passive: true });
        window.addEventListener("resize", onResize);
        update();
      } else {
        window.removeEventListener("scroll", onScroll);
        window.removeEventListener("resize", onResize);
      }
    };
    const stopWatching = watchVisibility(outer, bind);

    return () => {
      stopWatching();
      bind(false);
      window.clearTimeout(frame);
      delete block.dataset.armed;
      delete outer.dataset.armed;
    };
  }, [pin, pinDistance, text, sub]);

  try {
    const renderWords = (list: string[], part: string) => {
      const words = list.map((word, position) => (
        <span key={`${part}-${position}`} data-v2-word="" className={s.word}>
          {word}
          {position < list.length - 1 ? " " : null}
        </span>
      ));
      if (!breakAtStops) return words;
      // Group the words into sentences, one block line each.
      const sentences: (typeof words)[] = [[]];
      list.forEach((word, position) => {
        sentences[sentences.length - 1].push(words[position]);
        if (/[.!?]$/.test(word) && position < list.length - 1) sentences.push([]);
      });
      return sentences.map((sentence, index) => (
        <span key={`${part}-line-${index}`} className={s.sentence}>
          {sentence}
        </span>
      ));
    };

    const block = (
      <div ref={blockRef} className={breakAtStops ? `${s.block} ${s.stops}` : s.block}>
        <Tag id={id} className={s.statement}>
          {renderWords(headWords, "h")}
        </Tag>
        {subWords.length ? <p className={s.sub}>{renderWords(subWords, "s")}</p> : null}
      </div>
    );

    return (
      <div ref={outerRef} className={[pin ? s.pinned : s.inline, className].filter(Boolean).join(" ")}>
        {pin ? <div className={s.sticky}>{block}</div> : block}
      </div>
    );
  } catch {
    return null;
  }
}
