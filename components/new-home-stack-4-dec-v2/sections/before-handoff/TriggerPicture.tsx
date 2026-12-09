"use client";

import { useState } from "react";
import { useAudience } from "../../AudienceContext";
import { exampleUseCaseFor } from "../../exampleUseCases";
import {
  BEFORE_TRIGGERS,
  BEFORE_TRIGGER_COPY,
  DEFAULT_BEFORE_TRIGGER_ID,
  type BeforeTriggerId,
} from "./beforeHandoff.content";
import s from "./BeforeHandoff.module.css";

/** Single-path 24x24 glyphs keep the trigger grid ultra-lean on DOM nodes. */
const TRIGGER_ICON_PATHS: Readonly<Record<BeforeTriggerId, { d: string; filled?: boolean }>> = {
  manual: {
    d: "M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18M3 12h18M12 3a13.5 13.5 0 0 1 0 18a13.5 13.5 0 0 1 0-18",
  },
  github: {
    d: "M6 3.5a2.5 2.5 0 1 0 0 5a2.5 2.5 0 1 0 0-5M18 15.5a2.5 2.5 0 1 0 0 5a2.5 2.5 0 1 0 0-5M6 8.5v12M13 6h3a2 2 0 0 1 2 2v7.5",
  },
  vercel: {
    d: "M12 4.5L20.5 19.5H3.5Z",
    filled: true,
  },
  webhook: {
    d: "M13 2.5L4 13.5h8l-1 8 9-11h-8l1-8z",
  },
  mcp: {
    d: "M5.5 5h13a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2ZM8 9.5l3 2.5-3 2.5M13 14.5h3",
  },
  cms: {
    d: "M5 4h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2ZM3 9h18M9 9v11",
  },
};

function TriggerGlyph({ id }: { id: BeforeTriggerId }) {
  const icon = TRIGGER_ICON_PATHS[id];
  return (
    <svg
      className={s.triggerIcon}
      width="13"
      height="13"
      viewBox="0 0 24 24"
      fill={icon.filled ? "currentColor" : "none"}
      stroke={icon.filled ? "none" : "currentColor"}
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={icon.d} />
    </svg>
  );
}

/**
 * Interactive 4th card visual for Section 1A ("Trigger from anywhere.").
 * Lets visitors pick any of 6 trigger sources and preview the exact queued
 * scan payload for the active Hero audience's example domain, with zero
 * vertical layout shift between selections.
 */
export function TriggerPicture() {
  const { audienceId } = useAudience();
  const [activeId, setActiveId] = useState<BeforeTriggerId>(DEFAULT_BEFORE_TRIGGER_ID);

  try {
    const { domain } = exampleUseCaseFor(audienceId);
    const activeTrigger = BEFORE_TRIGGERS.find((item) => item.id === activeId) ?? BEFORE_TRIGGERS[1];
    const eventText = activeTrigger.event(domain);

    return (
      <div className={s.trigger}>
        <div className={s.triggerGrid} role="group" aria-label={BEFORE_TRIGGER_COPY.groupLabel}>
          {BEFORE_TRIGGERS.map((item) => {
            const active = item.id === activeTrigger.id;
            return (
              <button
                key={item.id}
                type="button"
                className={s.triggerPill}
                aria-pressed={active}
                onClick={() => setActiveId(item.id)}
              >
                <TriggerGlyph id={item.id} />
                <span className={s.triggerLabel}>{item.label}</span>
              </button>
            );
          })}
        </div>

        <div className={s.triggerFlow}>
          <span className={s.triggerChip}>{BEFORE_TRIGGER_COPY.flowChip}</span>
        </div>

        <div className={s.triggerQueue} aria-live="polite">
          <div className={s.triggerQueueHead}>
            <span className={s.triggerQueueTitle}>{BEFORE_TRIGGER_COPY.queueTitle}</span>
            <span className={s.triggerBadge}>{activeTrigger.label}</span>
            <span className={s.triggerTime}>{BEFORE_TRIGGER_COPY.queueTime}</span>
          </div>

          <p className={s.triggerEvent}>{eventText}</p>

          <div className={s.triggerQueueFoot}>
            <span className={s.triggerDomain}>{domain}</span>
            <span className={s.triggerLive}>
              <svg
                width="12"
                height="12"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M5 12.5l4.5 4.5L19 7.5" />
              </svg>
              {BEFORE_TRIGGER_COPY.liveStatus}
            </span>
          </div>
        </div>
      </div>
    );
  } catch {
    return null;
  }
}
