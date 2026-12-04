"use client";

import { useEffect, useRef, type CSSProperties, type ElementType, type ReactNode } from "react";
import { prefersReducedMotion } from "./motion";
import s from "./Reveal.module.css";

/**
 * rise: up 40px and in (cards, blocks). fade: up 12px and in (comments).
 * pop: from 0.6 scale with a little overshoot (tiles, avatars).
 * left / right: slide 30px in from that side (bubbles beside a picture).
 */
export type RevealVariant = "rise" | "fade" | "pop" | "left" | "right";

/** Bottom inset of the trigger line, as on the reference site. */
const ROOT_MARGIN = "0px 0px -60px 0px";
/** Longest reveal transition plus a little slack (ms). */
const SETTLE_MS = 800;

/**
 * Hide `items` now and show them when `trigger` scrolls into view, each after
 * its own delay. Does nothing (so they stay visible) with reduced motion,
 * without IntersectionObserver, or when the trigger is already on screen or
 * above it: only content below the fold ever hides, so nothing blinks out.
 * Returns the cleanup.
 */
function armReveal(trigger: HTMLElement, items: HTMLElement[], variant: RevealVariant, delays: number[]): () => void {
  try {
    if (prefersReducedMotion() || typeof IntersectionObserver === "undefined") return () => undefined;
    if (trigger.getBoundingClientRect().top < window.innerHeight - 60) return () => undefined;

    items.forEach((item, index) => {
      item.dataset.v2Reveal = "hidden";
      item.dataset.v2RevealVariant = variant;
      item.style.transitionDelay = `${delays[index] ?? 0}ms`;
    });

    let settle = 0;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        items.forEach((item) => {
          item.dataset.v2Reveal = "shown";
        });
        observer.disconnect();
        // Once every item has landed, hand the elements back to their own
        // styles, so a card's hover transition is not held by the reveal's.
        settle = window.setTimeout(() => {
          items.forEach((item) => {
            delete item.dataset.v2Reveal;
            delete item.dataset.v2RevealVariant;
            item.style.transitionDelay = "";
          });
        }, Math.max(0, ...delays) + SETTLE_MS);
      },
      { threshold: 0.1, rootMargin: ROOT_MARGIN },
    );
    observer.observe(trigger);
    return () => {
      observer.disconnect();
      window.clearTimeout(settle);
    };
  } catch {
    return () => undefined;
  }
}

/**
 * Reveal on scroll: the child rises and fades in when it reaches the screen
 * (0.6s, the style's fade and rise curves), once. Its visible end state is the
 * base style, so it shows without JavaScript and with reduced motion. Use
 * `delay` (ms) to stagger siblings by hand, or RevealGroup to do it for you.
 * While it plays it owns `transform`, so if the child has its own transform
 * (a tilt), put the tilt on an element inside the Reveal.
 */
export function Reveal({
  as: Tag = "div",
  variant = "rise",
  delay = 0,
  className,
  style,
  children,
}: {
  as?: ElementType;
  variant?: RevealVariant;
  delay?: number;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return undefined;
    return armReveal(element, [element], variant, [delay]);
  }, [variant, delay]);

  try {
    return (
      <Tag ref={ref} className={[s.reveal, className].filter(Boolean).join(" ")} style={style}>
        {children}
      </Tag>
    );
  } catch {
    return null;
  }
}

/**
 * Reveals its direct children together when the group reaches the screen,
 * staggered by `stagger` ms each (default 150, the reference site's card
 * row) and capped at `maxDelay` (default 300) so a long list never drags.
 * The group element itself does not move; lay it out with `className`
 * (it is the grid or flex container).
 */
export function RevealGroup({
  as: Tag = "div",
  variant = "rise",
  stagger = 150,
  maxDelay = 300,
  className,
  style,
  children,
}: {
  as?: ElementType;
  variant?: RevealVariant;
  stagger?: number;
  maxDelay?: number;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const group = ref.current;
    if (!group) return undefined;
    const items = Array.from(group.children).filter((child): child is HTMLElement => child instanceof HTMLElement);
    const delays = items.map((_, index) => Math.min(index * stagger, maxDelay));
    return armReveal(group, items, variant, delays);
  }, [variant, stagger, maxDelay]);

  try {
    return (
      <Tag ref={ref} className={[s.group, className].filter(Boolean).join(" ")} style={style}>
        {children}
      </Tag>
    );
  } catch {
    return null;
  }
}
