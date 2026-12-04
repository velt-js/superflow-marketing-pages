"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { hasFinePointer, prefersReducedMotion, watchVisibility } from "./motion";
import s from "./Textures.module.css";

/** How many lit cells the pointer trail recycles. */
const TRAIL_POOL = 12;
/** How long a cell stays lit before it starts to fade (ms). */
const TRAIL_HOLD_MS = 600;

/**
 * The faint dotted grid of a "canvas" section: 1px dotted lines every 60px
 * (45px on phones), drawn with CSS masks, no DOM per cell. Fills its nearest
 * positioned ancestor; put it first inside a `position: relative` box.
 *
 * `trail` lights the cell under the pointer and fades it out over 600ms,
 * like a design tool's hover. Mouse and trackpad only, never with reduced
 * motion, and its listener is only bound while the grid is on screen.
 * `cell` overrides the cell size in px.
 */
export function DottedGrid({
  trail = false,
  cell,
  className,
  style,
}: {
  trail?: boolean;
  cell?: number;
  className?: string;
  style?: CSSProperties;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const grid = ref.current;
    const host = grid?.parentElement;
    if (!trail || !grid || !host || !hasFinePointer() || prefersReducedMotion()) return undefined;

    const cells = Array.from(grid.querySelectorAll<HTMLElement>("[data-v2-cell]"));
    const timers = new Map<HTMLElement, number>();
    let next = 0;
    let lastKey = "";
    let frame = 0;
    let pointer: { x: number; y: number } | null = null;
    let size = 60;

    const readSize = () => {
      const value = parseFloat(getComputedStyle(grid).getPropertyValue("--v2-cell"));
      size = Number.isFinite(value) && value > 0 ? value : 60;
    };

    const paint = () => {
      frame = 0;
      if (!pointer) return;
      const rect = grid.getBoundingClientRect();
      const col = Math.floor((pointer.x - rect.left) / size);
      const row = Math.floor((pointer.y - rect.top) / size);
      if (col < 0 || row < 0 || col * size > rect.width || row * size > rect.height) return;
      const key = `${col}:${row}`;
      if (key === lastKey) return;
      lastKey = key;
      const lit = cells[next];
      next = (next + 1) % cells.length;
      if (!lit) return;
      window.clearTimeout(timers.get(lit));
      lit.style.transform = `translate(${col * size}px, ${row * size}px)`;
      lit.dataset.lit = "";
      timers.set(
        lit,
        window.setTimeout(() => {
          delete lit.dataset.lit;
        }, TRAIL_HOLD_MS),
      );
    };

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      pointer = { x: event.clientX, y: event.clientY };
      if (!frame) frame = window.requestAnimationFrame(paint);
    };
    const onLeave = () => {
      pointer = null;
      lastKey = "";
    };

    let bound = false;
    const bind = (on: boolean) => {
      if (on === bound) return;
      bound = on;
      if (on) {
        readSize();
        host.addEventListener("pointermove", onMove, { passive: true });
        host.addEventListener("pointerleave", onLeave);
        window.addEventListener("resize", readSize);
      } else {
        host.removeEventListener("pointermove", onMove);
        host.removeEventListener("pointerleave", onLeave);
        window.removeEventListener("resize", readSize);
      }
    };
    const stopWatching = watchVisibility(grid, bind);

    return () => {
      stopWatching();
      bind(false);
      window.cancelAnimationFrame(frame);
      timers.forEach((timer) => window.clearTimeout(timer));
    };
  }, [trail]);

  try {
    const vars = (cell ? { ...style, "--v2-cell": `${cell}px` } : style) as CSSProperties | undefined;
    return (
      <div ref={ref} className={[s.grid, className].filter(Boolean).join(" ")} style={vars} aria-hidden="true">
        {trail ? Array.from({ length: TRAIL_POOL }, (_, index) => <span key={index} data-v2-cell="" className={s.cell} />) : null}
      </div>
    );
  } catch {
    return null;
  }
}

/**
 * The 14px dot pattern of a statement or contact band. Fills its nearest
 * positioned ancestor. Dots fade out away from a 350px circle; with
 * `spotlight` the circle follows the pointer and the dots right under it
 * brighten (mouse only, not with reduced motion). Otherwise the circle sits
 * still in the middle.
 */
export function DotPattern({
  spotlight = false,
  className,
  style,
}: {
  spotlight?: boolean;
  className?: string;
  style?: CSSProperties;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const dots = ref.current;
    const host = dots?.parentElement;
    if (!spotlight || !dots || !host || !hasFinePointer() || prefersReducedMotion()) return undefined;

    let frame = 0;
    let pointer = { x: 0, y: 0 };

    const paint = () => {
      frame = 0;
      const rect = dots.getBoundingClientRect();
      // Written to the dots element itself, which has no children, so the
      // custom properties recalc two pseudo-elements and nothing else.
      dots.style.setProperty("--v2-px", `${pointer.x - rect.left}px`);
      dots.style.setProperty("--v2-py", `${pointer.y - rect.top}px`);
    };
    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      pointer = { x: event.clientX, y: event.clientY };
      dots.dataset.lit = "";
      if (!frame) frame = window.requestAnimationFrame(paint);
    };
    const onLeave = () => {
      delete dots.dataset.lit;
    };

    let bound = false;
    const bind = (on: boolean) => {
      if (on === bound) return;
      bound = on;
      if (on) {
        host.addEventListener("pointermove", onMove, { passive: true });
        host.addEventListener("pointerleave", onLeave);
      } else {
        host.removeEventListener("pointermove", onMove);
        host.removeEventListener("pointerleave", onLeave);
      }
    };
    dots.dataset.follow = "";
    const stopWatching = watchVisibility(dots, bind);

    return () => {
      stopWatching();
      bind(false);
      window.cancelAnimationFrame(frame);
    };
  }, [spotlight]);

  try {
    return <div ref={ref} className={[s.dots, className].filter(Boolean).join(" ")} style={style} aria-hidden="true" />;
  } catch {
    return null;
  }
}
