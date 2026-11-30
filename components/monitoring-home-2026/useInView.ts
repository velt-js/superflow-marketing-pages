"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Whether an element is on screen, and whether the reader asked for reduced
 * motion. Drives the animated sections on /monitoring-home-page, so an
 * animation starts when the reader reaches it rather than on page load.
 *
 * @param once - Keep `inView` true after the first time the element shows.
 * @param threshold - How much of the element must show to count.
 */
export function useInView<T extends HTMLElement = HTMLDivElement>({
  once = false,
  threshold = 0.35,
}: { once?: boolean; threshold?: number } = {}) {
  const ref = useRef<T | null>(null);
  const [inView, setInView] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element || typeof IntersectionObserver === "undefined") return undefined;

    const observer = new IntersectionObserver(
      ([entry]) => {
        try {
          const visible = Boolean(entry?.isIntersecting);
          if (once && visible) observer.disconnect();
          setInView((previous) => (once ? previous || visible : visible));
        } catch {
          setInView(true);
        }
      },
      { threshold },
    );
    observer.observe(element);

    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onMotionChange = () => {
      try {
        setReducedMotion(query.matches);
      } catch {
        setReducedMotion(true);
      }
    };
    onMotionChange();
    query.addEventListener("change", onMotionChange);

    return () => {
      observer.disconnect();
      query.removeEventListener("change", onMotionChange);
    };
  }, [once, threshold]);

  return { ref, inView, reducedMotion };
}
