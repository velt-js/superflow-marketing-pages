"use client";

import { useEffect, useState } from "react";

/**
 * A counter that goes up by one every `intervalMs` while `running` is true.
 * Drives the live mocks on /monitoring-home-page (the uptime log, the week
 * sweep). Starts from `from` each time the component mounts.
 *
 * @param intervalMs - Time between ticks.
 * @param running - Tick only while true (off screen or reduced motion: false).
 * @param from - The first value.
 */
export function useTicker(intervalMs: number, running: boolean, from = 0) {
  const [tick, setTick] = useState(from);

  useEffect(() => {
    if (!running) return undefined;
    const timer = window.setInterval(() => {
      try {
        setTick((current) => current + 1);
      } catch {
        window.clearInterval(timer);
      }
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [intervalMs, running]);

  return tick;
}
