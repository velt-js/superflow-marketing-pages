"use client";

import { useCallback, useEffect, useState } from "react";
import { useInView } from "./useInView";

/**
 * Steps through `count` items on a timer, for the tabbed showcases on
 * /monitoring-home-page.
 *
 * - Plays only while the section is on screen.
 * - A pick shows that item and restarts the timer from it, so the rotation
 *   carries on from where the reader clicked.
 * - Never plays when the reader asks for reduced motion.
 *
 * @param count - How many items there are.
 * @param intervalMs - How long each item stays before the next.
 * @returns The ref to put on the section, the active index, a picker for
 *   clicks, and whether the timer is running (for the progress bars).
 */
export function useAutoAdvance(count: number, intervalMs: number) {
  const { ref, inView, reducedMotion } = useInView();
  const [active, setActive] = useState(0);

  const playing = inView && !reducedMotion && count > 1;

  // One timer per item: when it fires, move on and arm the next one. A pick
  // changes `active`, which clears this timer and arms a fresh one.
  useEffect(() => {
    if (!playing) return undefined;
    const timer = window.setTimeout(() => {
      try {
        setActive((current) => (current + 1) % count);
      } catch {
        setActive(0);
      }
    }, intervalMs);
    return () => window.clearTimeout(timer);
  }, [active, playing, count, intervalMs]);

  /** The reader picked an item: show it and restart the timer from it. */
  const pick = useCallback((index: number) => {
    try {
      setActive(index);
    } catch {
      setActive(0);
    }
  }, []);

  return { ref, active, pick, playing, inView, reducedMotion };
}
