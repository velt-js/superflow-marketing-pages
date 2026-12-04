/*
 * Play a picture's short story once, when it scrolls into view, and hold the
 * last frame. Shared by the At handoff and After launch pictures.
 *
 * The contract with the CSS:
 * - The end frame is the base style. Server HTML, no JS, reduced motion and a
 *   picture already scrolled past all show it, and nothing here runs.
 * - Every element that changes during the story carries `data-seq="<step>"`.
 *   Arming sets `data-off` on each of them (the CSS draws their first frame
 *   from it) and `data-play="armed"` on the root, under which the CSS turns
 *   transitions off so the first frame lands at once.
 * - When the root is in view, `data-play="run"` lets transitions run, and the
 *   story calls `show(step)` on its cues, which removes `data-off` from that
 *   step's elements so they ease to their base style.
 * - After the story's last cue `data-play` is removed: what is left is the
 *   base style, the same picture the story ended on.
 *
 * DOM writes only through attributes, no React state, so nothing re-renders.
 */

import { prefersReducedMotion } from "../../primitives/motion";

/** Schedules `fn` at `ms` from now (in a story: from the story's start). */
export type Cue = (ms: number, fn: () => void) => void;

export type Story = {
  /** The picture being played. */
  root: HTMLElement;
  /** Removes `data-off` from every element of a step. */
  show: (step: string) => void;
  /** Plays the cursor click (arrow dip) on an element for 220ms. */
  click: (cursor: Element | null) => void;
  cue: Cue;
  /** Registers something to stop (an animation) if the story is cut short. */
  onStop: (fn: () => void) => void;
};

/** How long the click lasts on a cursor (ms), as in the hero. */
const CLICK_MS = 220;

/**
 * Arms `root` and runs `story` once it is in view. `story` returns the time
 * of its last frame (ms); the root is handed back to its base style then.
 * Returns the cleanup, which also restores the end frame.
 */
export function playOnce(
  root: HTMLElement,
  story: (tools: Story) => number,
  {
    threshold = 0.4,
    delay = 0,
  }: {
    threshold?: number;
    /** Wait this long after it comes into view (ms), e.g. for a card's rise to land. */
    delay?: number;
  } = {},
): () => void {
  try {
    if (prefersReducedMotion() || typeof IntersectionObserver === "undefined") return () => undefined;
    // Already scrolled past (a reload halfway down): keep the end frame.
    if (root.getBoundingClientRect().bottom < 0) return () => undefined;

    const parts = Array.from(root.querySelectorAll<HTMLElement>("[data-seq]"));
    const timers: number[] = [];
    const stops: (() => void)[] = [];
    const restore = () => {
      parts.forEach((part) => {
        delete part.dataset.off;
      });
      root.querySelectorAll<HTMLElement>("[data-click]").forEach((cursor) => {
        delete cursor.dataset.click;
      });
      delete root.dataset.play;
    };

    root.dataset.play = "armed";
    parts.forEach((part) => {
      part.dataset.off = "";
    });

    const cue: Cue = (ms, fn) => {
      timers.push(
        window.setTimeout(() => {
          try {
            fn();
          } catch {
            restore();
          }
        }, ms),
      );
    };
    const tools: Story = {
      root,
      cue,
      onStop: (fn) => {
        stops.push(fn);
      },
      show: (step) => {
        parts.forEach((part) => {
          if (part.dataset.seq === step) delete part.dataset.off;
        });
      },
      click: (cursor) => {
        if (!(cursor instanceof HTMLElement)) return;
        cursor.dataset.click = "";
        timers.push(
          window.setTimeout(() => {
            delete cursor.dataset.click;
          }, CLICK_MS),
        );
      },
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        observer.disconnect();
        cue(delay, () => {
          root.dataset.play = "run";
          cue(story(tools), restore);
        });
      },
      { threshold, rootMargin: "0px 0px -40px 0px" },
    );
    observer.observe(root);

    return () => {
      observer.disconnect();
      timers.forEach((timer) => window.clearTimeout(timer));
      stops.forEach((stop) => {
        try {
          stop();
        } catch {
          // Already gone.
        }
      });
      restore();
    };
  } catch {
    return () => undefined;
  }
}
