"use client";

import { Fragment, type CSSProperties } from "react";
import styles from "@/components/home-new-2026/Sections.module.css";
import { AgentIcon, agentColors } from "@/components/home-new-2026/AgentIcons";
import { useInView } from "@/components/monitoring-home-2026/useInView";
import own from "./BeforeHandoffSection.module.css";
import { StackCard, StackGrid, StackHeader } from "./StackLayout";
import {
  BEFORE_CARDS,
  BEFORE_CUSTOM_CHECK,
  BEFORE_EYEBROW,
  BEFORE_FINDINGS,
  BEFORE_HEADER_SUB,
  BEFORE_HEADING,
  BEFORE_TEAM_COMMENT,
  HERO_AGENTS,
  SAMPLE_SITE,
  type Finding,
} from "./content";

/*
 * 03 / Before handoff. A centered header, then three cards: the seven agents
 * of a first scan, a check the agency writes in plain words (and what it
 * found), and, across the row, the findings list the team decides on.
 *
 * Timing runs in CSS: each picture reads its delays from custom properties
 * set here, and sits paused on its first frame until the reader reaches it.
 * Each animated part has its END state as the base style, so reduced motion
 * (which turns the animations off) shows the finished picture.
 */

/** The agent name on the row written by the agency's own check. */
const CUSTOM_AGENT = "Your check";

/** The finding the agency's own check produced. */
const CUSTOM_FINDING = BEFORE_FINDINGS.find((finding) => finding.agent === CUSTOM_AGENT);

/** Seconds between agents ticking on, in the agents card. */
const AGENT_GAP = 0.3;

/** Seconds per character while the custom rule is written. */
const TYPE_GAP = 0.035;
/** When the custom rule is saved, and its finding arrives, in seconds. */
const TYPE_START = 0.3;
const SAVED_AT = TYPE_START + BEFORE_CUSTOM_CHECK.length * TYPE_GAP + 0.3;
const FOUND_AT = SAVED_AT + 0.6;

/**
 * The rule split into words of characters, each with the time it appears.
 * Spaces count toward the timing but sit outside the words, so the line can
 * break between them.
 */
const RULE_WORDS = (() => {
  try {
    const words = BEFORE_CUSTOM_CHECK.split(" ");
    const out: { key: string; space: boolean; chars: { key: number; char: string; delay: string }[] }[] = [];
    let at = 0;
    words.forEach((word, wordIndex) => {
      const chars = Array.from(word).map((char, charIndex) => {
        const delay = TYPE_START + (at + charIndex) * TYPE_GAP;
        return { key: charIndex, char, delay: `${Math.round(delay * 1000) / 1000}s` };
      });
      at += chars.length + 1;
      out.push({ key: `${wordIndex}-${word}`, space: wordIndex < words.length - 1, chars });
    });
    return out;
  } catch {
    return [];
  }
})();

/** Seconds between rows arriving, in the findings card. */
const ROW_GAP = 0.45;
/** Seconds after the last row lands before the first decision. */
const DECIDE_PAUSE = 0.6;
/** Seconds between decisions. */
const DECIDE_GAP = 0.9;

/** Seconds as a CSS custom property value. */
function seconds(value: number): string {
  return `${Math.round(value * 1000) / 1000}s`;
}

/** When findings row `index` arrives and when its decision is made. */
function rowTiming(index: number): CSSProperties {
  try {
    const decideAt = BEFORE_FINDINGS.length * ROW_GAP + DECIDE_PAUSE + index * DECIDE_GAP;
    return { "--arrive": seconds(index * ROW_GAP), "--decide": seconds(decideAt) } as CSSProperties;
  } catch {
    return {};
  }
}

/** The team comment lands after the last decision. */
const COMMENT_AT = seconds(BEFORE_FINDINGS.length * ROW_GAP + DECIDE_PAUSE + BEFORE_FINDINGS.length * DECIDE_GAP);

function TickGlyph({ size = 10 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </svg>
  );
}

function CrossGlyph({ size = 9 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-hidden="true">
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  );
}

/** The agent's icon tile, or a dashed tile for the agency's own check. */
function AgentTile({ agent }: { agent: string }) {
  if (agent === CUSTOM_AGENT) {
    return (
      <span className={`${own.agentTile} ${own.agentTileCustom}`} aria-hidden="true">
        <TickGlyph size={12} />
      </span>
    );
  }
  const { tint } = agentColors(agent);
  return (
    <span className={own.agentTile} style={{ background: tint }} aria-hidden="true">
      <AgentIcon name={agent} size={15} />
    </span>
  );
}

/** A picture that waits on its first frame until the reader reaches it. */
function usePicture() {
  const { ref, inView } = useInView<HTMLDivElement>({ once: true, threshold: 0.4 });
  return { ref, className: `${own.picture} ${inView ? "" : own.idle}` };
}

/* ------------------------------------------------------------ 1. agents */

/** The seven first-scan agents, each ticking on in turn. */
function AgentsPicture() {
  const { ref, className } = usePicture();
  return (
    <div ref={ref} className={`${className} ${own.agents}`}>
      <div className={own.panel}>
        <div className={own.panelHead}>
          <b>First scan</b>
          <span className={own.site}>{SAMPLE_SITE}</span>
        </div>
        <ul className={own.agentList}>
          {HERO_AGENTS.map((agent, index) => (
            <li key={agent} className={own.agentRow} style={{ "--arrive": seconds(0.2 + index * AGENT_GAP) } as CSSProperties}>
              <AgentTile agent={agent} />
              <span className={own.agentName}>{agent}</span>
              <span className={own.agentDone}>
                <TickGlyph size={9} />
                <span className={own.srOnly}>done</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/* ------------------------------------------------------ 2. custom check */

/**
 * The rule, written one character at a time. Words are kept whole so the
 * line wraps between them; the characters are hidden from screen readers,
 * which read the plain sentence beside them instead.
 */
function TypedRule() {
  return (
    <>
      <span className={own.srOnly}>{BEFORE_CUSTOM_CHECK}</span>
      <span aria-hidden="true">
        {RULE_WORDS.map((word) => (
          <Fragment key={word.key}>
            <span className={own.word}>
              {word.chars.map((char) => (
                <span key={char.key} className={own.char} style={{ "--arrive": char.delay } as CSSProperties}>
                  {char.char}
                </span>
              ))}
            </span>
            {word.space ? " " : null}
          </Fragment>
        ))}
        <span className={own.caret} />
      </span>
    </>
  );
}

/** The agency's rule being written as a dashed chip, then what it found. */
function CustomCheckPicture() {
  const { ref, className } = usePicture();
  return (
    <div
      ref={ref}
      className={className}
      style={{ "--saved": seconds(SAVED_AT), "--found": seconds(FOUND_AT) } as CSSProperties}
    >
      <div className={own.panel}>
        <div className={own.panelHead}>
          <b>New check</b>
          <span className={own.saved}>
            <TickGlyph size={9} />
            Saved
          </span>
        </div>
        <div className={own.ruleBody}>
          <p className={own.ruleChip}>
            <TypedRule />
          </p>
        </div>
      </div>
      {CUSTOM_FINDING ? (
        <div className={`${own.panel} ${own.foundPanel}`}>
          <div className={own.foundRow}>
            <AgentTile agent={CUSTOM_FINDING.agent} />
            <span className={own.rowText}>
              <span className={own.rowAgent}>{CUSTOM_FINDING.agent}</span>
              <span className={own.rowIssue}>{CUSTOM_FINDING.text}</span>
            </span>
          </div>
        </div>
      ) : null}
    </div>
  );
}

/* ---------------------------------------------------------- 3. decisions */

/**
 * One finding: who found it, what it is, and the team's call on it. The
 * Accept and Reject buttons are drawn, not real: the chosen one presses, then
 * both give way to the decision. The decision is real text, so a screen
 * reader hears the finished list.
 */
function FindingRow({ finding, index }: { finding: Finding; index: number }) {
  const accepted = finding.decision === "accept";

  return (
    <li className={`${own.row} ${accepted ? "" : own.rowRejected}`} style={rowTiming(index)}>
      <AgentTile agent={finding.agent} />
      <div className={own.rowText}>
        <span className={own.rowAgent}>{finding.agent}</span>
        <span className={own.rowIssue}>{finding.text}</span>
      </div>
      <div className={own.decision}>
        <span className={own.actions} aria-hidden="true">
          <span className={`${own.button} ${accepted ? own.buttonChosenAccept : ""}`}>Accept</span>
          <span className={`${own.button} ${accepted ? "" : own.buttonChosenReject}`}>Reject</span>
        </span>
        <span className={`${own.status} ${accepted ? own.statusAccepted : own.statusRejected}`}>
          {accepted ? <TickGlyph /> : <CrossGlyph />}
          {accepted ? "Accepted" : "Rejected"}
        </span>
      </div>
    </li>
  );
}

/**
 * The findings for the sample site, one row per finding, then a teammate's
 * comment pinned under it. Rows arrive one by one, then the team accepts or
 * rejects each in turn, then the comment lands.
 */
function FindingsPicture() {
  const { ref, className } = usePicture();

  return (
    <div ref={ref} className={`${className} ${own.findings}`}>
      <div className={own.panel}>
        <div className={own.panelHead}>
          <b>Findings</b>
          <span className={own.site}>{SAMPLE_SITE}</span>
        </div>
        <ul className={own.rows}>
          {BEFORE_FINDINGS.map((finding, index) => (
            <FindingRow key={finding.text} finding={finding} index={index} />
          ))}
        </ul>
      </div>
      <div className={own.comment} style={{ "--arrive": COMMENT_AT } as CSSProperties}>
        <span className={own.commentPin} aria-hidden="true">
          {BEFORE_TEAM_COMMENT.who.slice(0, 1)}
        </span>
        <p className={own.commentBody}>
          <b>{BEFORE_TEAM_COMMENT.who}</b>
          <span>{BEFORE_TEAM_COMMENT.text}</span>
        </p>
      </div>
    </div>
  );
}

/** 03 / Before handoff: agents review first, the team decides. */
export default function BeforeHandoffSection() {
  return (
    <section className={`${styles.section} ${styles.tinted}`} id="before-handoff" aria-labelledby="before-handoff-heading">
      <div className={styles.inner}>
        <StackHeader id="before-handoff-heading" eyebrow={BEFORE_EYEBROW} heading={BEFORE_HEADING} sub={BEFORE_HEADER_SUB} />
        <StackGrid>
          <StackCard title={BEFORE_CARDS.agents.title} text={BEFORE_CARDS.agents.text}>
            <AgentsPicture />
          </StackCard>
          <StackCard title={BEFORE_CARDS.custom.title} text={BEFORE_CARDS.custom.text}>
            <CustomCheckPicture />
          </StackCard>
          <StackCard title={BEFORE_CARDS.decide.title} text={BEFORE_CARDS.decide.text} wide split>
            <FindingsPicture />
          </StackCard>
        </StackGrid>
      </div>
    </section>
  );
}
