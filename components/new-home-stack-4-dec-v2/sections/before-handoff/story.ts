import { hasFinePointer, prefersReducedMotion } from "@/components/new-home-stack-4-dec-v2/primitives";

/*
 * Plays a Before handoff picture's story once when it comes into view, holds
 * the last frame, and replays it from the start when a mouse hovers its card.
 *
 * It only writes `data-story` on the picture, never React state:
 *   "waiting" the first frame (CSS hides what has not happened yet),
 *   "play"    CSS runs the story's delays; once they end, the base style
 *             (the finished picture) shows.
 * A replay goes "waiting", forces one style flush, then "play", so every
 * animation and transition starts again from its first frame. A hover while
 * the story is still playing does nothing, so nothing jumps.
 *
 * The finished picture is the base style. Reduced motion and browsers without
 * IntersectionObserver show it and never replay. A picture already on screen
 * at load starts finished (nothing blinks out) and replays on hover.
 */
export function playStory(
  element: HTMLElement,
  {
    threshold = 0.45,
    delay = 0,
    duration,
    host,
  }: {
    threshold?: number;
    /** Wait this long (ms) after coming into view, so the card can land first. */
    delay?: number;
    /** How long one play lasts (ms); hovers inside it are ignored. */
    duration: number;
    /** What a mouse hovers to replay: the card. */
    host: HTMLElement | null;
  },
): () => void {
  try {
    if (prefersReducedMotion() || typeof IntersectionObserver === "undefined") return () => undefined;

    let timer = 0;
    let playingUntil = 0;
    let observer: IntersectionObserver | null = null;

    const play = () => {
      window.clearTimeout(timer);
      observer?.disconnect();
      observer = null;
      element.dataset.story = "waiting";
      // Flush styles so "play" starts every animation from its first frame.
      void element.offsetWidth;
      element.dataset.story = "play";
      playingUntil = performance.now() + duration;
    };

    if (element.getBoundingClientRect().top >= window.innerHeight) {
      element.dataset.story = "waiting";
      observer = new IntersectionObserver(
        (entries) => {
          if (!entries.some((entry) => entry.isIntersecting)) return;
          observer?.disconnect();
          observer = null;
          timer = window.setTimeout(play, delay);
        },
        { threshold },
      );
      observer.observe(element);
    }

    const onEnter = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" || !hasFinePointer()) return;
      if (performance.now() < playingUntil) return;
      play();
    };
    host?.addEventListener("pointerenter", onEnter);

    return () => {
      observer?.disconnect();
      window.clearTimeout(timer);
      host?.removeEventListener("pointerenter", onEnter);
      delete element.dataset.story;
    };
  } catch {
    return () => undefined;
  }
}
