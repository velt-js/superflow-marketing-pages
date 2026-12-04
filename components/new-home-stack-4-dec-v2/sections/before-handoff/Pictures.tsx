"use client";

import { Fragment, useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { AgentIcon, agentColors } from "@/components/home-new-2026/AgentIcons";
import {
  BEFORE_CUSTOM_CHECK,
  BEFORE_FINDINGS,
  BEFORE_TEAM_COMMENT,
  HERO_AGENTS,
  type Finding,
} from "@/components/new-home-stack-4-dec/content";
import { AgentCursor, CommentBubble, MonoLabel, SelectionBox, cursorColor } from "@/components/new-home-stack-4-dec-v2/primitives";
import { BUBBLE_TIME_NOW } from "@/components/new-home-stack-4-dec-v2/content";
import { PersonAvatar } from "../busywork/PersonCursor";
import { playOnce, sec } from "../busywork/playOnce";
import {
  BEFORE_ACCEPT,
  BEFORE_AGENT_DONE,
  BEFORE_CHECK_LABEL,
  BEFORE_DECIDED,
  BEFORE_REJECT,
} from "./beforeHandoff.content";
import s from "./BeforeHandoff.module.css";

/*
 * The three pictures of Before handoff, one idea each. Each plays its short
 * story once when it is on screen and holds the last frame (see
 * ../busywork/playOnce). `delay` lets a picture wait for its card to finish
 * rising. The finished picture is the base style: no JS and reduced motion
 * show it.
 */

/** The agent name v1 gives the finding from the agency's own rule. */
const CUSTOM_AGENT = "Your check";
const CUSTOM_FINDING = BEFORE_FINDINGS.find((finding) => finding.agent === CUSTOM_AGENT);

/** A picture element that plays once, after `delay` ms. */
function Story({ delay, className, children }: { delay: number; className: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = ref.current;
    if (!element) return undefined;
    return playOnce(element, { threshold: 0.45, delay });
  }, [delay]);
  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}

function TickGlyph() {
  return (
    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </svg>
  );
}

/* ------------------------------------------------------------ 1. agents */

/** Seconds between agents finishing. */
const AGENT_GAP = 0.32;

/**
 * The seven first-scan agents as a stack of their cursors, each with a status
 * at the end of its row. They start dim and waiting, and finish one by one.
 */
export function AgentsPicture({ delay = 0 }: { delay?: number }) {
  try {
    return (
      <Story delay={delay} className={s.agents}>
        <ul className={s.agentList}>
          {HERO_AGENTS.map((agent, index) => (
            <li key={agent} className={s.agentRow} style={{ "--done": sec(0.35 + index * AGENT_GAP) } as CSSProperties}>
              <span className={s.agentCursor}>
                <AgentCursor name={agent} color={cursorColor(index)} />
              </span>
              <span className={s.srOnly}>{`${agent}: ${BEFORE_AGENT_DONE}`}</span>
              <span className={s.status} aria-hidden="true">
                <span className={s.waitRing} />
                <span className={s.doneTick}>
                  <TickGlyph />
                </span>
              </span>
            </li>
          ))}
        </ul>
      </Story>
    );
  } catch {
    return null;
  }
}

/* ------------------------------------------------------ 2. custom check */

/** Seconds per typed character, and when typing starts. */
const TYPE_GAP = 0.034;
const TYPE_START = 0.35;

/**
 * The rule split into words of characters, each with the time it appears.
 * Words stay whole so the line wraps between them.
 */
const RULE_WORDS = (() => {
  try {
    let at = 0;
    return BEFORE_CUSTOM_CHECK.split(" ").map((word, wordIndex, words) => {
      const chars = Array.from(word).map((char, charIndex) => ({
        key: charIndex,
        char,
        delay: sec(TYPE_START + (at + charIndex) * TYPE_GAP),
      }));
      at += chars.length + 1;
      return { key: `${wordIndex}-${word}`, space: wordIndex < words.length - 1, chars };
    });
  } catch {
    return [];
  }
})();

/** When the rule is fully typed, and when its finding lands. */
const TYPED_AT = TYPE_START + BEFORE_CUSTOM_CHECK.length * TYPE_GAP;
const FOUND_AT = TYPED_AT + 0.6;

/**
 * The agency's rule typed into a field that sits selected, as in a design
 * tool, then the first thing the rule finds, left as a comment.
 */
export function CheckPicture({ delay = 0 }: { delay?: number }) {
  try {
    return (
      <Story delay={delay} className={s.check}>
        <div style={{ "--typed": sec(TYPED_AT), "--gap": sec(TYPE_GAP), "--found": sec(FOUND_AT) } as CSSProperties}>
          <SelectionBox pad="sm" className={s.checkBox}>
            <MonoLabel as="span" className={s.checkLabel}>
              {BEFORE_CHECK_LABEL}
            </MonoLabel>
            <p className={s.field}>
              <span className={s.srOnly}>{BEFORE_CUSTOM_CHECK}</span>
              <span aria-hidden="true">
                {RULE_WORDS.map((word) => (
                  <Fragment key={word.key}>
                    <span className={s.word}>
                      {word.chars.map((char) => (
                        <span key={char.key} className={s.char} style={{ "--at": char.delay } as CSSProperties}>
                          {char.char}
                        </span>
                      ))}
                    </span>
                    {word.space ? " " : null}
                  </Fragment>
                ))}
              </span>
            </p>
          </SelectionBox>
          {CUSTOM_FINDING ? (
            <div className={s.found}>
              <CommentBubble
                author={CUSTOM_FINDING.agent}
                avatar={
                  <span className={s.customAvatar}>
                    <TickGlyph />
                  </span>
                }
                time={BUBBLE_TIME_NOW}
                width="auto"
              >
                {CUSTOM_FINDING.text}
              </CommentBubble>
            </div>
          ) : null}
        </div>
      </Story>
    );
  } catch {
    return null;
  }
}

/* ---------------------------------------------------------- 3. decisions */

/** Seconds between rows arriving, then before and between decisions. */
const ROW_GAP = 0.12;
const DECIDE_START = 0.9;
const DECIDE_GAP = 0.5;
const NOTE_AT = DECIDE_START + BEFORE_FINDINGS.length * DECIDE_GAP + 0.2;

/** The agent's icon on its tint, or a tick for the agency's own rule. */
function FindingAvatar({ agent }: { agent: string }) {
  if (agent === CUSTOM_AGENT) {
    return (
      <span className={`${s.findingAvatar} ${s.customAvatar}`} aria-hidden="true">
        <TickGlyph />
      </span>
    );
  }
  return (
    <span className={s.findingAvatar} style={{ backgroundColor: agentColors(agent).tint }} aria-hidden="true">
      <AgentIcon name={agent} size={13} />
    </span>
  );
}

function FindingRow({ finding, index }: { finding: Finding; index: number }) {
  const accepted = finding.decision === "accept";
  return (
    <li
      className={s.finding}
      data-decision={finding.decision}
      style={{ "--arrive": sec(index * ROW_GAP), "--decide": sec(DECIDE_START + index * DECIDE_GAP) } as CSSProperties}
    >
      <FindingAvatar agent={finding.agent} />
      <span className={s.findingText}>
        <b className={s.findingAgent}>{finding.agent}</b>
        <span className={s.findingIssue}>{finding.text}</span>
      </span>
      <span className={s.pills} aria-hidden="true">
        <span className={`${s.pill} ${s.pillAccept} ${accepted ? s.chosen : s.other}`}>{BEFORE_ACCEPT}</span>
        <span className={`${s.pill} ${s.pillReject} ${accepted ? s.other : s.chosen}`}>{BEFORE_REJECT}</span>
      </span>
      <span className={s.srOnly}>{BEFORE_DECIDED[finding.decision]}</span>
    </li>
  );
}

/**
 * The findings for the sample site, each with Accept and Reject. The rows
 * arrive, then the team decides each in turn (one is rejected), then a
 * teammate's own note lands as a comment.
 */
export function DecidePicture({ delay = 0 }: { delay?: number }) {
  try {
    return (
      <Story delay={delay} className={s.decide}>
        <ul className={s.findings}>
          {BEFORE_FINDINGS.map((finding, index) => (
            <FindingRow key={finding.text} finding={finding} index={index} />
          ))}
        </ul>
        <div className={s.note} style={{ "--note": sec(NOTE_AT) } as CSSProperties}>
          <CommentBubble
            author={BEFORE_TEAM_COMMENT.who}
            avatar={<PersonAvatar who={BEFORE_TEAM_COMMENT.who} size={30} className={s.notePhoto} />}
            time={BUBBLE_TIME_NOW}
            width="auto"
          >
            {BEFORE_TEAM_COMMENT.text}
          </CommentBubble>
        </div>
      </Story>
    );
  } catch {
    return null;
  }
}
