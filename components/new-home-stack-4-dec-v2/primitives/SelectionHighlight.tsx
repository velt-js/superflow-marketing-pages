"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { prefersReducedMotion } from "./motion";
import s from "./SelectionHighlight.module.css";

/**
 * The blue text-selection highlight that grows across a key phrase when its
 * heading comes into view: a light blue box sweeps from the left edge to the
 * right over 2s (the style's expo-out curve), with a selection handle at each
 * end; the right handle rides the growing edge. Once only.
 *
 * Wrap a short phrase inside a heading: it does not wrap onto two lines.
 * The highlight is fully drawn by default (no JS, reduced motion); JS resets
 * it to empty only when the phrase is still below the fold, then grows it
 * when half of it is on screen. Built from transform and clip-path only.
 */
export function SelectionHighlight({ className, children }: { className?: string; children: ReactNode }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const mark = ref.current;
    if (!mark || prefersReducedMotion() || typeof IntersectionObserver === "undefined") return undefined;
    if (mark.getBoundingClientRect().top < window.innerHeight * 0.75) return undefined;

    // The right handle travels the phrase's width; measured once, written to
    // the mark itself (its only children are the box and the handles).
    const sync = () => mark.style.setProperty("--v2-sel-w", `${mark.offsetWidth}px`);
    sync();
    mark.dataset.state = "empty";

    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        sync();
        mark.dataset.state = "grow";
        observer.disconnect();
      },
      { threshold: 0.5 },
    );
    observer.observe(mark);
    return () => {
      observer.disconnect();
      delete mark.dataset.state;
    };
  }, []);

  try {
    return (
      <span ref={ref} className={[s.mark, className].filter(Boolean).join(" ")}>
        <span className={s.fill} aria-hidden="true" />
        <span className={s.text}>{children}</span>
        <span className={`${s.handle} ${s.start}`} aria-hidden="true" />
        <span className={`${s.handle} ${s.end}`} aria-hidden="true" />
      </span>
    );
  } catch {
    return null;
  }
}
