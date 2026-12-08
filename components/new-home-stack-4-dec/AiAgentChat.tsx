"use client";

import { useInView } from "@/components/monitoring-home-2026/useInView";
import s from "./AiAgent.module.css";
import { AI_CHAT } from "./content";

/** Header label after the tool's name: where the findings come from. */
const MCP_LABEL = "· Superflow MCP";

function Check({ size = 10 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </svg>
  );
}

/** A plain eight-point spark, standing in for the AI tool's mark. */
function Spark({ size = 14 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true">
      <path d="M12 3v18M3 12h18M5.6 5.6l12.8 12.8M18.4 5.6L5.6 18.4" />
    </svg>
  );
}

/**
 * A chat with the agency's AI agent, reading Superflow's findings over MCP.
 * In order, once the reader reaches it: the team's ask, the agent's answer
 * (the 404 it found and the link it changed), the Approve and Reject buttons,
 * Approve being pressed, and Superflow checking the page again. The press is
 * the point: a person approves the change before it ships. The buttons are
 * part of the picture, not real buttons. Under reduced motion it shows the
 * approved, checked end state.
 */
export default function AiAgentChat() {
  const { ref, inView, reducedMotion } = useInView({ once: true, threshold: 0.5 });
  const playing = inView || reducedMotion;

  return (
    <div
      ref={ref}
      className={`${s.chat} ${playing ? s.chatIn : ""}`}
      role="img"
      aria-label={`Sample chat in ${AI_CHAT.tool}. You ask: ${AI_CHAT.ask}. The agent answers: ${AI_CHAT.answer} You press ${AI_CHAT.approve}. ${AI_CHAT.recheck}.`}
    >
      <div className={s.chatHead} aria-hidden="true">
        <span className={s.chatLogo}>
          <Spark />
        </span>
        <b>{AI_CHAT.tool}</b>
        <span>{MCP_LABEL}</span>
      </div>

      <div className={s.chatBody} aria-hidden="true">
        <p className={s.ask}>{AI_CHAT.ask}</p>

        <div className={s.answer}>
          <span className={s.answerAvatar}>
            <Spark size={12} />
          </span>
          <p>{AI_CHAT.answer}</p>
        </div>

        <div className={s.actions}>
          <span className={s.approve}>
            <span className={s.approveIcon}>
              <Check size={12} />
            </span>
            {AI_CHAT.approve}
          </span>
          <span className={s.reject}>{AI_CHAT.reject}</span>
        </div>

        <p className={s.recheck}>
          <span className={s.tick}>
            <Check />
          </span>
          {AI_CHAT.recheck}
        </p>
      </div>
    </div>
  );
}
