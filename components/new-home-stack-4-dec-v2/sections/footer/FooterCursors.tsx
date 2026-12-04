"use client";

import { useEffect, useRef } from "react";
import { HERO_AGENTS } from "@/components/new-home-stack-4-dec/content";
import { AgentCursor, cursorColor, watchVisibility } from "../../primitives";
import s from "./Footer.module.css";

/** Which of the hero's agents rest beside the closing ask, in their hero colors. */
const RESTING_AGENTS = [1, 4] as const;

/**
 * Two agent cursors resting beside the closing ask, one by the heading and
 * one by the pill, bobbing slowly (CSS). The bob pauses while the footer is
 * off screen and never runs with reduced motion. Decorative.
 */
export default function FooterCursors() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const layer = ref.current;
    if (!layer) return undefined;
    return watchVisibility(layer.parentElement ?? layer, (visible) => {
      if (visible) delete layer.dataset.paused;
      else layer.dataset.paused = "";
    });
  }, []);

  try {
    return (
      <div ref={ref} className={s.cursors} data-paused="" aria-hidden="true">
        {RESTING_AGENTS.map((agentIndex, slot) => {
          const name = HERO_AGENTS[agentIndex];
          if (!name) return null;
          return (
            <span key={name} className={`${s.rest} ${slot === 0 ? s.restA : s.restB}`}>
              <AgentCursor name={name} color={cursorColor(agentIndex)} />
            </span>
          );
        })}
      </div>
    );
  } catch {
    return null;
  }
}
