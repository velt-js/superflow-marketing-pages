/*
 * Shared time helper. The Busywork picture used to play on a timer from this
 * folder; it is scroll driven now, and only the Before handoff pictures still
 * read `sec` from here.
 */

/** Seconds as a CSS time, rounded to the millisecond. */
export function sec(value: number): string {
  return `${Math.round(value * 1000)}ms`;
}
