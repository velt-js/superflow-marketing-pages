"use client";

import { useCallback, useEffect, useState } from "react";
import { useInView } from "./useInView";

/**
 * Steps through `count` items on a timer, for the tabbed showcases on
 * /monitoring-home-page.
 *
 * - Plays only while the section is on screen.
 * - By default, stops for good once the reader picks an item: from then on
 *   they drive. With `stopOnPick: false`, a pick restarts the timer from the
 *   picked item instead.
 * - Never plays when the reader asks for reduced motion.
 *
 * @param count - How many items there are.
 * @param intervalMs - How long each item stays before the next.
 * @param options.stopOnPick - Whether a pick stops the timer for good.
 * @returns The ref to put on the section, the active index, a picker for
 *   clicks, and whether the timer is running (for the progress bars).
 */
export function useAutoAdvance(
  count: number,
  intervalMs: number,
  { stopOnPick = true }: { stopOnPick?: boolean } = {},
) {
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

  /** The reader picked an item: show it, and stop the timer if asked to. */
  const pick = useCallback(
    (index: number) => {
      try {
        setActive(index);
        if (stopOnPick) setPicked(true);
      } catch {
        setActive(0);
      }
    },
    [stopOnPick],
  );

  return { ref, active, pick, playing, inView, reducedMotion };
}
