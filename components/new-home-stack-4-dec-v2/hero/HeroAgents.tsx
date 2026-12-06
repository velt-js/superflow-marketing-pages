import { HERO_AGENTS } from "@/components/new-home-stack-4-dec/content";
import { HERO_AGENTS_LABEL } from "../content";
import s from "./HeroAgents.module.css";

/**
 * The agents that run on a scan, listed under the hero form, as the live
 * homepage's "7 agents will run" card does: a mono label, then every agent
 * as a chip with a green check. The list comes from the same HERO_AGENTS the
 * picture's cursors read, so the two cannot disagree.
 *
 * Server HTML in its end state. The chips fade up one after another on
 * load (CSS only); reduced motion shows them still.
 */
export default function HeroAgents() {
  try {
    const labelId = "v2-hero-agents-label";
    return (
      <div className={s.card}>
        <p id={labelId} className={s.label}>
          {HERO_AGENTS_LABEL(HERO_AGENTS.length)}
        </p>
        <ul className={s.list} aria-labelledby={labelId}>
          {HERO_AGENTS.map((name, index) => (
            <li key={name} className={s.chip} style={{ "--i": index } as React.CSSProperties}>
              <span className={s.check} aria-hidden="true">
                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M5 12.5l4.5 4.5L19 7.5" />
                </svg>
              </span>
              {name}
            </li>
          ))}
        </ul>
      </div>
    );
  } catch {
    return null;
  }
}
