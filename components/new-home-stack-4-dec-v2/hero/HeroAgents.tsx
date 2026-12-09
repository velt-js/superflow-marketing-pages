"use client";

import { useEffect, useId, useRef, useState, type CSSProperties } from "react";
import { HERO_AGENTS } from "@/components/new-home-stack-4-dec/content";
import { HERO_AGENTS_LABEL, HERO_AGENTS_ROW } from "../content";
import s from "./HeroAgents.module.css";

/** The design's icons for the row. */
const ROBOT_ICON = "/images/new-home-v2/hero/lego.svg";
const CHEVRON_ICON = "/images/new-home-v2/hero/chevron.svg";

/**
 * The middle row of the hero form, from the Figma design: a robot icon,
 * "7 Agents" and a chevron, in a blue-bordered square row. Pressing it opens
 * a floating popover below the submit button listing the seven agents a scan
 * runs, with zero layout shift and zero overlap with the primary CTA. Escape,
 * a click elsewhere or tabbing away closes it.
 *
 * The list is in the server HTML (hidden until opened), so screen readers
 * and the hero scan always have the names. `data-hero-agents` and
 * `data-open` are what the scan reads (busywork/heroScan.ts).
 */
export default function HeroAgents() {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const listId = useId();
  const headingId = useId();

  useEffect(() => {
    if (!open) return undefined;
    const root = rootRef.current;
    const onPointer = (event: PointerEvent) => {
      if (root && !root.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      buttonRef.current?.focus();
    };
    const onFocus = (event: FocusEvent) => {
      if (root && !root.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    document.addEventListener("focusin", onFocus);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("focusin", onFocus);
    };
  }, [open]);

  try {
    const count = HERO_AGENTS.length;
    return (
      <div ref={rootRef} className={s.agents} data-hero-agents="" data-open={open ? "" : undefined}>
        <button
          ref={buttonRef}
          type="button"
          className={s.row}
          aria-expanded={open}
          aria-controls={listId}
          onClick={() => setOpen((value) => !value)}
        >
          <span className={s.rowLabel}>
            {/* eslint-disable-next-line @next/next/no-img-element -- an 18px icon from the design */}
            <img src={ROBOT_ICON} alt="" width={18} height={18} className={s.robot} />
            {HERO_AGENTS_ROW(count)}
          </span>
          {/* eslint-disable-next-line @next/next/no-img-element -- a 16px icon from the design */}
          <img src={CHEVRON_ICON} alt="" width={16} height={16} className={s.chevron} />
        </button>
        <div className={s.popover} data-hero-agents-popover="">
          <p id={headingId} className={s.popoverHeader}>
            <span className={s.popoverDot} aria-hidden="true" />
            {`${count} ${HERO_AGENTS_LABEL}`}
          </p>
          <ul id={listId} className={s.list} aria-labelledby={headingId}>
            {HERO_AGENTS.map((name, index) => (
              <li key={name} className={s.agent} style={{ "--i": index } as CSSProperties}>
                <span className={s.check} aria-hidden="true">
                  <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.8" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M5 12.5l4.5 4.5L19 7.5" />
                  </svg>
                </span>
                <span>{name}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    );
  } catch {
    return null;
  }
}
