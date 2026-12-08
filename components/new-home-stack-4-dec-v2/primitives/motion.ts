/*
 * Small motion helpers shared by the v2 primitives. Plain functions, no React
 * state: every effect here writes to the DOM through refs, never re-renders.
 */

/** True when the reader asked for reduced motion. Safe on the server. */
export function prefersReducedMotion(): boolean {
  try {
    return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch {
    return true;
  }
}

/** True on a mouse or trackpad: hover-driven effects only run there. */
export function hasFinePointer(): boolean {
  try {
    return typeof window !== "undefined" && window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  } catch {
    return false;
  }
}

/** The v2 theme root an element sits in (rendered by V2Root), if any. */
export function findV2Root(element: Element | null): HTMLElement | null {
  try {
    return (element?.closest("[data-v2-root]") as HTMLElement | null) ?? null;
  } catch {
    return null;
  }
}

/**
 * Calls `onChange(true)` when the element comes on screen and `false` when it
 * leaves. Used to pause constant motion off screen. Returns the cleanup.
 * Without IntersectionObserver it reports "visible" once and never pauses.
 * @param element - What to watch.
 * @param onChange - Called with the new visibility.
 * @param rootMargin - Grows or shrinks the viewport box, as in IntersectionObserver.
 */
export function watchVisibility(
  element: Element,
  onChange: (visible: boolean) => void,
  rootMargin = "0px",
): () => void {
  if (typeof IntersectionObserver === "undefined") {
    onChange(true);
    return () => undefined;
  }
  const observer = new IntersectionObserver(
    (entries) => {
      try {
        const entry = entries[entries.length - 1];
        onChange(Boolean(entry?.isIntersecting));
      } catch {
        onChange(true);
      }
    },
    { rootMargin, threshold: 0 },
  );
  observer.observe(element);
  return () => observer.disconnect();
}

/** Clamp a number between two bounds. */
export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/** easeInOutSine, used for the cursor paths. */
export function easeInOutSine(t: number): number {
  return -(Math.cos(Math.PI * t) - 1) / 2;
}
