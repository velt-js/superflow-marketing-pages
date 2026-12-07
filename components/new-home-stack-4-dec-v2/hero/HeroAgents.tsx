"use client";

import { useEffect, useId, useRef, useState } from "react";
import { HERO_AGENTS } from "@/components/new-home-stack-4-dec/content";
import { HERO_AGENTS_LABEL } from "../content";
import s from "./HeroAgents.module.css";

/**
 * The agents a scan runs, in a bordered panel under the hero form, as the
 * live homepage's "7 agents will run" card: a mono header with a chevron,
 * then every agent on its own row with a green check. The list comes from
 * the same HERO_AGENTS the picture's cursors read.
 *
 * Closed at first, so the hero stays one screen tall. It opens when the
 * header is pressed, or when the reader starts on the URL field above it:
 * the moment they would want to know what will run. The names are in the
 * server HTML either way, so a screen reader and the scan always have them.
 */
export default function HeroAgents() {
  const [open, setOpen] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);
  const bodyId = useId();

  // Open when the URL field above takes focus (once; the reader can close it again).
  useEffect(() => {
    const field = cardRef.current?.closest("section")?.querySelector<HTMLInputElement>("form input");
    if (!field) return undefined;
    const onFocus = () => setOpen(true);
    field.addEventListener("focus", onFocus, { once: true });
    return () => field.removeEventListener("focus", onFocus);
  }, []);

  try {
    return (
      <div ref={cardRef} className={s.card} data-hero-agents="" data-open={open ? "" : undefined}>
        <button type="button" className={s.head} aria-expanded={open} aria-controls={bodyId} onClick={() => setOpen((value) => !value)}>
          <span className={s.label}>
            <strong>{HERO_AGENTS.length}</strong> {HERO_AGENTS_LABEL}
          </span>
          <svg className={s.chevron} width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
            <path d="M3.5 5.5L7 9l3.5-3.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
        <div id={bodyId} className={s.body}>
          <ul className={s.list} aria-label={`${HERO_AGENTS.length} ${HERO_AGENTS_LABEL}`}>
            {HERO_AGENTS.map((name) => (
              <li key={name} className={s.agent}>
                <span className={s.check} aria-hidden="true">
                  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M5 12.5l4.5 4.5L19 7.5" />
                  </svg>
                </span>
                {name}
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
