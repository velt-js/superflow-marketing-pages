"use client";

import { useEffect, useRef, type ElementType, type ReactNode } from "react";
import { clamp, hasFinePointer } from "./motion";
import s from "./SelectionBox.module.css";

/** The handles a design tool draws: four corners plus top and bottom middle. */
const HANDLES = ["tl", "tm", "tr", "bl", "bm", "br"] as const;

/** Dragging only from this width up, as on the reference site. */
const DRAG_MIN_WIDTH = 1024;

/**
 * A design tool's selection: a 1px dashed box with six square handles around
 * whatever it wraps (a heading, a card). `pad` sets the gap between the box
 * and its content: "sm" 8px 12px, "md" 18px 24px (default), "none" 0.
 * `frameClassName` styles the dashed frame alone (to fade it in on its own).
 *
 * With `draggable`, a mouse can drag it and its content around, clamped to
 * the nearest ancestor marked `data-v2-drag-bounds` (or its parent). Desktop
 * only (1024px and up); it snaps back on resize. Touch never drags, so text
 * selection and scrolling on phones are untouched.
 */
export function SelectionBox({
  as: Tag = "div",
  pad = "md",
  draggable = false,
  className,
  frameClassName,
  children,
}: {
  as?: ElementType;
  pad?: "none" | "sm" | "md";
  draggable?: boolean;
  className?: string;
  frameClassName?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const box = ref.current;
    if (!draggable || !box) return undefined;

    let offset = { x: 0, y: 0 };
    let drag: { id: number; startX: number; startY: number; minX: number; maxX: number; minY: number; maxY: number } | null =
      null;

    const enabled = () => hasFinePointer() && window.innerWidth >= DRAG_MIN_WIDTH;
    const sync = () => {
      if (enabled()) box.dataset.draggable = "";
      else delete box.dataset.draggable;
    };

    const onDown = (event: PointerEvent) => {
      if (!enabled() || event.pointerType !== "mouse" || event.button !== 0) return;
      const bounds = (box.parentElement?.closest("[data-v2-drag-bounds]") as HTMLElement | null) ?? box.parentElement;
      if (!bounds) return;
      const rect = box.getBoundingClientRect();
      const area = bounds.getBoundingClientRect();
      drag = {
        id: event.pointerId,
        startX: event.clientX - offset.x,
        startY: event.clientY - offset.y,
        minX: offset.x + (area.left - rect.left),
        maxX: offset.x + (area.right - rect.right),
        minY: offset.y + (area.top - rect.top),
        maxY: offset.y + (area.bottom - rect.bottom),
      };
      box.setPointerCapture(event.pointerId);
      box.dataset.dragging = "";
      event.preventDefault();
    };
    const onMove = (event: PointerEvent) => {
      if (!drag || event.pointerId !== drag.id) return;
      offset = {
        x: clamp(event.clientX - drag.startX, drag.minX, drag.maxX),
        y: clamp(event.clientY - drag.startY, drag.minY, drag.maxY),
      };
      box.style.transform = `translate3d(${offset.x}px, ${offset.y}px, 0)`;
    };
    const onUp = (event: PointerEvent) => {
      if (!drag || event.pointerId !== drag.id) return;
      drag = null;
      delete box.dataset.dragging;
      if (box.hasPointerCapture(event.pointerId)) box.releasePointerCapture(event.pointerId);
    };
    const onResize = () => {
      offset = { x: 0, y: 0 };
      box.style.transform = "";
      sync();
    };

    sync();
    box.addEventListener("pointerdown", onDown);
    box.addEventListener("pointermove", onMove);
    box.addEventListener("pointerup", onUp);
    box.addEventListener("pointercancel", onUp);
    window.addEventListener("resize", onResize);
    return () => {
      box.removeEventListener("pointerdown", onDown);
      box.removeEventListener("pointermove", onMove);
      box.removeEventListener("pointerup", onUp);
      box.removeEventListener("pointercancel", onUp);
      window.removeEventListener("resize", onResize);
    };
  }, [draggable]);

  try {
    return (
      <Tag ref={ref} className={[s.box, s[`pad-${pad}`], className].filter(Boolean).join(" ")}>
        <span className={[s.frame, frameClassName].filter(Boolean).join(" ")} aria-hidden="true">
          {HANDLES.map((handle) => (
            <span key={handle} className={`${s.handle} ${s[handle]}`} />
          ))}
        </span>
        {children}
      </Tag>
    );
  } catch {
    return null;
  }
}
