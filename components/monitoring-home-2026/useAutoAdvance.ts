"use client";

import { useCallback, useEffect, useState } from "react";
import { useInView } from "./useInView";

/**
 * Steps through `count` items on a timer, for the tabbed showcases on
 * /monitoring-home-page.
 *
 * - Plays only while the section is on screen.
 * - Stops for good once the reader picks an item: from then on they drive.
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
  const [picked, setPicked] = useState(false);

  const playing = !picked && inView && !reducedMotion && count > 1;

  // One timer per item: when it fires, move on and arm the next one.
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

  /** The reader picked an item: show it and stop the timer for good. */
  const pick = useCallback((index: number) => {
    try {
      setActive(index);
      setPicked(true);
    } catch {
      setActive(0);
    }
  }, []);

  return { ref, active, pick, playing, inView, reducedMotion };
}
