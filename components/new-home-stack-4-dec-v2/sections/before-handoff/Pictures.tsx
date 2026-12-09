"use client";

import { Fragment, useEffect, useMemo, useRef, type CSSProperties, type ReactNode } from "react";
import { AgentIcon, agentColors } from "@/components/home-new-2026/AgentIcons";
import { HERO_AGENTS, type Finding } from "@/components/new-home-stack-4-dec/content";
import { useAudience } from "@/components/new-home-stack-4-dec-v2/AudienceContext";
import { exampleUseCaseFor } from "@/components/new-home-stack-4-dec-v2/exampleUseCases";
import { CommentBubble, MonoLabel, SelectionBox } from "@/components/new-home-stack-4-dec-v2/primitives";
import { BUBBLE_TIME_NOW } from "@/components/new-home-stack-4-dec-v2/content";
import { PersonAvatar } from "../busywork/PersonCursor";
import { sec } from "../busywork/playOnce";
import { playStory } from "./story";
import {
  BEFORE_ACCEPT,
  BEFORE_AGENT_PASS,
  BEFORE_AGENT_RESULTS,
  BEFORE_CHECK_LABEL,
  BEFORE_DECIDED,
  BEFORE_REJECT,
  beforeAgentFound,
} from "./beforeHandoff.content";
import s from "./BeforeHandoff.module.css";

/*
 * The three pictures of Before handoff, one idea each. Each plays its short
 * story once when it is on screen, holds the last frame, and replays from the
 * start when a mouse hovers its card (see ./story). `delay` lets a picture
 * wait for its card to finish rising. The finished picture is the base style: no JS and reduced motion
 * show it.
 */

/** The agent name v1 gives the finding from the team's own rule. */
const CUSTOM_AGENT = "Your check";

/**
 * A picture that plays once in view and replays when a mouse hovers its card
 * (the nearest `[data-replay-host]`). `duration` is one play, in seconds.
 */
function Story({ delay, duration, className, children }: { delay: number; duration: number; className: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = ref.current;
    if (!element) return undefined;
    const host = element.closest<HTMLElement>("[data-replay-host]");
    return playStory(element, { threshold: 0.45, delay, duration: Math.round(duration * 1000), host });
  }, [delay, duration]);
  try {
    return (
      <div ref={ref} className={className}>
        {children}
      </div>
    );
  } catch {
    return null;
  }
}

function TickGlyph() {
  return (
    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </svg>
  );
}

/* ------------------------------------------------------------ 1. agents */

/** When the first agent starts, and the gap between starts (s). */
const AGENT_START = 0.25;
const AGENT_GAP = 0.15;
/** Each agent runs this share of its v1 run time, so the card plays briskly. */
const RUN_SCALE = 0.8;
/** One spinner turn (s); the CSS keyframes agree. */
const SPIN = 0.7;
/** Result pop length (s). */
const RESULT_POP = 0.5;

const AGENT_ROWS = HERO_AGENTS.map((agent, index) => {
  const result = BEFORE_AGENT_RESULTS[agent] ?? { found: 0, runs: 1200 };
  const start = AGENT_START + index * AGENT_GAP;
  const done = start + (result.runs / 1000) * RUN_SCALE;
  return { agent, found: result.found, start, done };
});
const AGENTS_LENGTH = Math.max(...AGENT_ROWS.map((row) => row.done)) + RESULT_POP;

function DoubleTickGlyph() {
  return (
    <svg width="16" height="12" viewBox="0 0 26 18" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M1.5 9.5l5 5L17 4" />
      <path d="M11 13.5l1 1L23.5 4" />
    </svg>
  );
}

/**
 * The seven first-scan agents, each its icon and name, as in the hero's
 * comment bubbles. They start waiting, run (a small spinner) and land on a
 * result out of order, as agents in parallel do: a green double tick when the
 * agent passes, or a caution mark and its count.
 */
export function AgentsPicture({ delay = 0 }: { delay?: number }) {
  try {
    return (
      <Story delay={delay} duration={AGENTS_LENGTH} className={s.agents}>
        <ul className={s.agentList}>
          {AGENT_ROWS.map((row) => (
            <li
              key={row.agent}
              className={s.agentRow}
              style={
                {
                  "--start": sec(row.start),
                  "--running": sec(row.done - row.start),
                  "--done": sec(row.done),
                  "--spins": ((row.done - row.start) / SPIN).toFixed(2),
                } as CSSProperties
              }
            >
              <span className={s.agentIcon} style={{ backgroundColor: agentColors(row.agent).tint }} aria-hidden="true">
                <AgentIcon name={row.agent} size={14} />
              </span>
              <span className={s.agentName}>{row.agent}</span>
              <span className={s.srOnly}>{`: ${row.found ? beforeAgentFound(row.found) : BEFORE_AGENT_PASS}`}</span>
              <span className={s.status} aria-hidden="true">
                <span className={s.waitRing} />
                <span className={s.spinner} />
                {row.found ? (
                  <span className={`${s.result} ${s.issues}`}>
                    <span className={s.caution}>!</span>
                    {row.found}
                  </span>
                ) : (
                  <span className={`${s.result} ${s.pass}`}>
                    <DoubleTickGlyph />
                  </span>
                )}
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
 * The team's rule typed into a field that sits selected, as in a design
 * tool, then the first thing the rule finds, left as a comment.
 */
export function CheckPicture({ delay = 0 }: { delay?: number }) {
  const { audienceId } = useAudience();
  const example = exampleUseCaseFor(audienceId);
  const customCheck = example.beforeCustomCheck;
  const customFinding = example.beforeFindings.find((finding) => finding.agent === CUSTOM_AGENT);

  const ruleWords = useMemo(() => {
    try {
      let at = 0;
      return customCheck.split(" ").map((word, wordIndex, words) => {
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
  }, [customCheck]);

  const typedAt = TYPE_START + customCheck.length * TYPE_GAP;
  const foundAt = typedAt + 0.6;

  try {
    return (
      <Story delay={delay} duration={foundAt + 0.6} className={s.check}>
        <div style={{ "--typed": sec(typedAt), "--gap": sec(TYPE_GAP), "--found": sec(foundAt) } as CSSProperties}>
          <SelectionBox pad="sm" className={s.checkBox}>
            <MonoLabel as="span" className={s.checkLabel}>
              {BEFORE_CHECK_LABEL}
            </MonoLabel>
            <p className={s.field}>
              <span className={s.srOnly}>{customCheck}</span>
              <span aria-hidden="true">
                {ruleWords.map((word) => (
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
          {customFinding ? (
            <div className={s.found}>
              <CommentBubble
                author={customFinding.agent}
                avatar={
                  <span className={s.customAvatar}>
                    <TickGlyph />
                  </span>
                }
                time={BUBBLE_TIME_NOW}
                width="auto"
              >
                {customFinding.text}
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

/** The agent's icon on its tint, or a tick for the team's own rule. */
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
  const { audienceId } = useAudience();
  const example = exampleUseCaseFor(audienceId);
  const findings = example.beforeFindings;
  const teamComment = example.beforeTeamComment;
  const noteAt = DECIDE_START + findings.length * DECIDE_GAP + 0.2;

  try {
    return (
      <Story delay={delay} duration={noteAt + 0.6} className={s.decide}>
        <ul className={s.findings}>
          {findings.map((finding, index) => (
            <FindingRow key={finding.text} finding={finding} index={index} />
          ))}
        </ul>
        <div className={s.note} style={{ "--note": sec(noteAt) } as CSSProperties}>
          <CommentBubble
            author={teamComment.who}
            avatar={<PersonAvatar who={teamComment.who} size={30} className={s.notePhoto} />}
            time={BUBBLE_TIME_NOW}
            width="auto"
          >
            {teamComment.text}
          </CommentBubble>
        </div>
      </Story>
    );
  } catch {
    return null;
  }
}
