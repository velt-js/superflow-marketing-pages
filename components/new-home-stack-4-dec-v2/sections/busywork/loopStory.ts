import { prefersReducedMotion } from "@/components/new-home-stack-4-dec-v2/primitives";

/** Lengths of one loop's phases, in ms. */
export type LoopPhases = { play: number; hold: number; exit: number; pause: number };

/*
 * Plays a picture's story on a loop while it is on screen: play, hold the
 * finished picture, exit, a short empty pause, play again. Used by the
 * Busywork picture (Before handoff plays once, with ./playOnce).
 *
 * It only writes `data-story` on the element, never React state:
 *   "play"    CSS runs the story's keyframes; once they end the base style
 *             (the finished picture) shows, which is also the hold.
 *   "exit"    CSS runs the exit keyframes, which end hidden.
 *   "waiting" everything that moves is hidden; the empty page.
 * No attribute is the finished picture, still.
 *
 * Off screen, or while the tab is hidden, the timers stop and the picture
 * resets to "waiting"; when enough of it is back on screen it plays from the
 * start. If it is already on screen at load, it starts by holding the
 * finished picture, so nothing blinks out. Reduced motion and browsers
 * without IntersectionObserver get the finished picture and no loop.
 */
export function loopStory(element: HTMLElement, phases: LoopPhases, threshold = 0.4): () => void {
  try {
    if (prefersReducedMotion() || typeof IntersectionObserver === "undefined") return () => undefined;

    let timer = 0;
    let running = false;
    let onScreen = false;
    // Shown finished at load (already on screen): the first loop starts at the hold.
    let startHeld = element.getBoundingClientRect().top < window.innerHeight;
    if (!startHeld) element.dataset.story = "waiting";

    const later = (ms: number, next: () => void) => {
      window.clearTimeout(timer);
      timer = window.setTimeout(next, ms);
    };
    const play = () => {
      element.dataset.story = "play";
      later(phases.play + phases.hold, exit);
    };
    const exit = () => {
      element.dataset.story = "exit";
      later(phases.exit, () => {
        element.dataset.story = "waiting";
        later(phases.pause, play);
      });
    };
    const start = () => {
      if (running) return;
      running = true;
      if (startHeld) {
        startHeld = false;
        later(phases.hold, exit);
      } else {
        play();
      }
    };
    const stop = () => {
      window.clearTimeout(timer);
      if (!running && !startHeld) return;
      running = false;
      startHeld = false;
      element.dataset.story = "waiting";
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[entries.length - 1];
        if (!entry) return;
        onScreen = entry.isIntersecting;
        if (!onScreen) stop();
        else if (entry.intersectionRatio >= threshold && !document.hidden) start();
      },
      { threshold: [0, threshold] },
    );
    observer.observe(element);

    const onVisibility = () => {
      if (document.hidden) stop();
      else if (onScreen) start();
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      window.clearTimeout(timer);
      delete element.dataset.story;
    };
  } catch {
    return () => undefined;
  }
}
