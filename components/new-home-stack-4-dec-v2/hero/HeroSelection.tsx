"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { HERO_AGENTS } from "@/components/new-home-stack-4-dec/content";
import { AgentCursor, cursorColor } from "../primitives";
import { clamp, hasFinePointer, prefersReducedMotion } from "../primitives/motion";
import s from "./Hero.module.css";

/** The grid's cell, as in the Figma design: the form's rows are one cell tall. */
export const GRID_CELL = 59;

/** Dragging only from this width up, as with the other selection boxes on the page. */
const DRAG_MIN_WIDTH = 1024;

/** The corner handles of the selection. */
const HANDLES = ["tl", "tr", "bl", "br"] as const;

/**
 * The design tool's selection around the hero form (Figma design): a 1px
 * blue frame one grid cell out from the form, with a square handle at each
 * corner.
 *
 * - On load an agent's cursor draws it, top left to bottom right (the CSS,
 *   in Hero.module.css; none of it under reduced motion).
 * - It lines the hero's dashed grid up with its own edges (`--grid-x`,
 *   `--grid-y` on the section), so the form's rows sit on the grid.
 * - With a mouse on a wide screen it drags by its frame and handles (not by
 *   the form inside it) and snaps to the grid, a cell at a time, kept
 *   inside the hero. A double click puts it back.
 */
export default function HeroSelection({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const frame = ref.current;
    const hero = frame?.closest<HTMLElement>("section");
    if (!frame || !hero) return undefined;

    let offset = { x: 0, y: 0 };
    let drag: { id: number; x: number; y: number; minX: number; maxX: number; minY: number; maxY: number } | null = null;

    const place = (next: { x: number; y: number }) => {
      offset = next;
      frame.style.transform = next.x || next.y ? `translate3d(${next.x}px, ${next.y}px, 0)` : "";
    };

    // Line the grid up with the frame where it rests (its transform aside).
    const alignGrid = () => {
      const area = hero.getBoundingClientRect();
      const rect = frame.getBoundingClientRect();
      const left = rect.left - offset.x - area.left;
      const top = rect.top - offset.y - area.top;
      const mod = (value: number) => ((value % GRID_CELL) + GRID_CELL) % GRID_CELL;
      hero.style.setProperty("--grid-x", `${mod(left).toFixed(1)}px`);
      hero.style.setProperty("--grid-y", `${mod(top).toFixed(1)}px`);
    };

    const enabled = () => hasFinePointer() && window.innerWidth >= DRAG_MIN_WIDTH;
    const sync = () => frame.toggleAttribute("data-draggable", enabled());

    // Only the frame itself and its handles grab, so the form inside still types and clicks.
    const grabs = (target: EventTarget | null) =>
      target === frame || (target instanceof HTMLElement && target.dataset.handle !== undefined);

    const onDown = (event: PointerEvent) => {
      if (!enabled() || event.pointerType !== "mouse" || event.button !== 0 || !grabs(event.target)) return;
      const rect = frame.getBoundingClientRect();
      const area = hero.getBoundingClientRect();
      drag = {
        id: event.pointerId,
        x: event.clientX - offset.x,
        y: event.clientY - offset.y,
        minX: offset.x + (area.left - rect.left),
        maxX: offset.x + (area.right - rect.right),
        minY: offset.y + (area.top - rect.top),
        maxY: offset.y + (area.bottom - rect.bottom),
      };
      frame.setPointerCapture(event.pointerId);
      frame.dataset.dragging = "";
      event.preventDefault();
    };
    const onMove = (event: PointerEvent) => {
      if (!drag || event.pointerId !== drag.id) return;
      const snap = (value: number, min: number, max: number) =>
        clamp(Math.round(value / GRID_CELL) * GRID_CELL, Math.ceil(min / GRID_CELL) * GRID_CELL, Math.floor(max / GRID_CELL) * GRID_CELL);
      const next = {
        x: snap(event.clientX - drag.x, drag.minX, drag.maxX),
        y: snap(event.clientY - drag.y, drag.minY, drag.maxY),
      };
      if (next.x !== offset.x || next.y !== offset.y) place(next);
    };
    const onUp = (event: PointerEvent) => {
      if (!drag || event.pointerId !== drag.id) return;
      drag = null;
      delete frame.dataset.dragging;
      if (frame.hasPointerCapture(event.pointerId)) frame.releasePointerCapture(event.pointerId);
    };
    const onDouble = (event: MouseEvent) => {
      if (grabs(event.target)) place({ x: 0, y: 0 });
    };
    const onResize = () => {
      place({ x: 0, y: 0 });
      sync();
      alignGrid();
    };

    sync();
    alignGrid();
    // The face loads after the first paint and moves the frame: line up again once it is in.
    document.fonts?.ready.then(alignGrid).catch(() => undefined);
    if (prefersReducedMotion()) frame.dataset.still = "";
    frame.addEventListener("pointerdown", onDown);
    frame.addEventListener("pointermove", onMove);
    frame.addEventListener("pointerup", onUp);
    frame.addEventListener("pointercancel", onUp);
    frame.addEventListener("dblclick", onDouble);
    window.addEventListener("resize", onResize);
    return () => {
      frame.removeEventListener("pointerdown", onDown);
      frame.removeEventListener("pointermove", onMove);
      frame.removeEventListener("pointerup", onUp);
      frame.removeEventListener("pointercancel", onUp);
      frame.removeEventListener("dblclick", onDouble);
      window.removeEventListener("resize", onResize);
      hero.style.removeProperty("--grid-x");
      hero.style.removeProperty("--grid-y");
    };
  }, []);

  try {
    return (
      <div ref={ref} className={s.selection} data-hero-selection="">
        {HANDLES.map((corner) => (
          <span key={corner} className={s.handle} data-handle={corner} aria-hidden="true" />
        ))}
        {/* The agent that draws the box on load, then leaves. */}
        <span className={s.drawer} aria-hidden="true">
          <AgentCursor name={HERO_AGENTS[0] ?? ""} color={cursorColor(0)} size="sm" className={s.drawerCursor} />
        </span>
        {children}
      </div>
    );
  } catch {
    return null;
  }
}
