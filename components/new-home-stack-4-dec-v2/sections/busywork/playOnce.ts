import { prefersReducedMotion } from "@/components/new-home-stack-4-dec-v2/primitives";

/*
 * Plays a picture's short story once, when it comes into view, and holds the
 * last frame. Shared by the Busywork and Before handoff pictures.
 *
 * The finished picture is the base style. This only writes
 * `data-story="waiting"` (CSS hides the moving parts) while the picture is
 * still below the fold, then `data-story="play"` (CSS runs the delays) once
 * enough of it is on screen. With reduced motion, without
 * IntersectionObserver, or when the picture is already on screen at load, it
 * does nothing, so the finished picture shows and nothing blinks out.
 * Never touches React state.
 */
export function playOnce(
  element: HTMLElement,
  { threshold = 0.35, delay = 0 }: { threshold?: number; delay?: number } = {},
): () => void {
  try {
    if (prefersReducedMotion() || typeof IntersectionObserver === "undefined") return () => undefined;
    if (element.getBoundingClientRect().top < window.innerHeight) return () => undefined;

    element.dataset.story = "waiting";
    let timer = 0;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        observer.disconnect();
        timer = window.setTimeout(() => {
          element.dataset.story = "play";
        }, delay);
      },
      { threshold },
    );
    observer.observe(element);

    return () => {
      observer.disconnect();
      window.clearTimeout(timer);
      delete element.dataset.story;
    };
  } catch {
    return () => undefined;
  }
}

/** Seconds as a CSS time, rounded to the millisecond. */
export function sec(value: number): string {
  return `${Math.round(value * 1000)}ms`;
}
