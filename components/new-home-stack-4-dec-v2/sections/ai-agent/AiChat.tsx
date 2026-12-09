"use client";

import { useEffect, useRef } from "react";
import { AI_CHAT } from "@/components/new-home-stack-4-dec/content";
import { useAudience } from "../../AudienceContext";
import { exampleUseCaseFor } from "../../exampleUseCases";
import { AgentCursor, prefersReducedMotion } from "../../primitives";
import { APPROVER_NAME, CHAT_SOURCE } from "./ai-agent.content";
import s from "./AiAgent.module.css";

/** When the person's cursor clicks Approve, from the start of the play (ms). Matches the CSS. */
const CLICK_AT_MS = 3200;
/** How long the click dip lasts (ms), as on the hero's cursors. */
const CLICK_MS = 220;
/** When every step has landed (ms): the last step's delay plus its length, plus slack. */
const DONE_AT_MS = 7000;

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
 * The chat with the team's AI agent, reading Superflow's findings over MCP.
 * Adapts to the selected Hero audience tab (Med Spa vs. Enterprise Fleet).
 */
export default function AiChat() {
  const { audienceId } = useAudience();
  const chatCopy = exampleUseCaseFor(audienceId).aiChat;
  const ref = useRef<HTMLDivElement>(null);
  const youRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const chat = ref.current;
    if (!chat || prefersReducedMotion() || typeof IntersectionObserver === "undefined") return undefined;
    // Already on screen (a reload mid-page): leave the end state alone.
    if (chat.getBoundingClientRect().top < window.innerHeight) return undefined;

    const timers: number[] = [];
    chat.dataset.state = "idle";

    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        observer.disconnect();
        chat.dataset.state = "play";
        const you = youRef.current;
        if (you) {
          timers.push(
            window.setTimeout(() => {
              you.dataset.click = "";
            }, CLICK_AT_MS),
            window.setTimeout(() => {
              delete you.dataset.click;
            }, CLICK_AT_MS + CLICK_MS),
          );
        }
        timers.push(
          window.setTimeout(() => {
            chat.dataset.state = "done";
          }, DONE_AT_MS),
        );
      },
      { threshold: 0.45 },
    );
    observer.observe(chat);

    return () => {
      observer.disconnect();
      timers.forEach((timer) => window.clearTimeout(timer));
      delete chat.dataset.state;
    };
  }, []);

  try {
    return (
      <div
        ref={ref}
        className={s.chat}
        role="img"
        aria-label={`Sample chat in ${AI_CHAT.tool}. You ask: ${chatCopy.ask}. The agent answers: ${chatCopy.answer} You press ${AI_CHAT.approve}. ${chatCopy.recheck}. You ask: ${chatCopy.sendAsk}. The agent answers: ${chatCopy.sendAnswer}`}
      >
        <div className={s.chatHead} aria-hidden="true">
          <span className={s.toolMark}>
            <Spark size={12} />
          </span>
          <span className={s.toolName}>{AI_CHAT.tool}</span>
          <span className={s.toolSource}>{CHAT_SOURCE}</span>
        </div>

        <div className={s.chatBody} aria-hidden="true">
          <p className={`${s.step} ${s.ask}`}>{chatCopy.ask}</p>

          <div className={`${s.step} ${s.answer}`}>
            <span className={s.answerAvatar}>
              <Spark size={11} />
            </span>
            <p>{chatCopy.answer}</p>
          </div>

          <div className={`${s.step} ${s.actions}`}>
            <span className={s.approve}>
              <span className={s.approveIcon}>
                <Check size={12} />
              </span>
              {AI_CHAT.approve}
            </span>
            <span className={s.reject}>{AI_CHAT.reject}</span>
            <span className={s.you}>
              <AgentCursor ref={youRef} name={APPROVER_NAME} color="green" />
            </span>
          </div>

          <p className={`${s.step} ${s.recheck}`}>
            <span className={s.tick}>
              <Check size={10} />
            </span>
            {chatCopy.recheck}
          </p>

          <p className={`${s.step} ${s.ask} ${s.sendAsk}`}>{chatCopy.sendAsk}</p>

          <div className={`${s.step} ${s.answer} ${s.sendAnswer}`}>
            <span className={s.answerAvatar}>
              <Spark size={11} />
            </span>
            <p>{chatCopy.sendAnswer}</p>
          </div>
        </div>
      </div>
    );
  } catch {
    return null;
  }
}
