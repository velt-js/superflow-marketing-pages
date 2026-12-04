"use client";

import type { CSSProperties } from "react";
import styles from "@/components/home-new-2026/Sections.module.css";
import { AgentIcon, agentColors } from "@/components/home-new-2026/AgentIcons";
import { useInView } from "@/components/monitoring-home-2026/useInView";
import own from "./BeforeHandoffSection.module.css";
import {
  BEFORE_CUSTOM_CHECK,
  BEFORE_EYEBROW,
  BEFORE_FINDINGS,
  BEFORE_HEADING,
  BEFORE_SUB,
  BEFORE_TEAM_COMMENT,
  SAMPLE_SITE,
  type Finding,
} from "./content";

/*
 * 03 / Before handoff. Text on the left; on the right, the findings the
 * agents left on the sample client site, and the team deciding on each one.
 *
 * Timing runs in CSS: every row reads its delays from custom properties set
 * here, and the whole picture sits paused on its first frame until the reader
 * reaches it. Each animated part has its END state as the base style, so
 * reduced motion (which turns the animations off) shows the decided list.
 */

/** The agent name on the row written by the agency's own check. */
const CUSTOM_AGENT = "Your check";

/** Seconds between rows arriving. */
const ROW_GAP = 0.45;
/** Seconds after the last row lands before the first decision. */
const DECIDE_PAUSE = 0.6;
/** Seconds between decisions. */
const DECIDE_GAP = 0.9;

/** When row `index` arrives and when its decision is made, in seconds. */
function rowTiming(index: number): CSSProperties {
  try {
    const decideAt = BEFORE_FINDINGS.length * ROW_GAP + DECIDE_PAUSE + index * DECIDE_GAP;
    return { "--arrive": `${index * ROW_GAP}s`, "--decide": `${decideAt}s` } as CSSProperties;
  } catch {
    return {};
  }
}

/** The team comment lands after the last decision. */
const COMMENT_AT = `${BEFORE_FINDINGS.length * ROW_GAP + DECIDE_PAUSE + BEFORE_FINDINGS.length * DECIDE_GAP}s`;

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

/**
 * One finding: who found it, what it is, and the team's call on it. The
 * Accept and Reject buttons are drawn, not real: the chosen one presses, then
 * both give way to the decision. The decision is real text, so a screen
 * reader hears the finished list.
 */
function FindingRow({ finding, index }: { finding: Finding; index: number }) {
  const custom = finding.agent === CUSTOM_AGENT;
  const accepted = finding.decision === "accept";

  return (
    <li className={`${own.row} ${accepted ? "" : own.rowRejected}`} style={rowTiming(index)}>
      <AgentTile agent={finding.agent} />
      <div className={own.rowText}>
        <span className={own.rowAgent}>{finding.agent}</span>
        <span className={own.rowIssue}>{finding.text}</span>
        {custom ? <span className={own.customChip}>{BEFORE_CUSTOM_CHECK}</span> : null}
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
 * The picture: a findings card for the sample site with one row per agent
 * finding (one from the agency's own check, shown with its rule as a dashed
 * chip), then a teammate's comment pinned under it. Rows arrive one by one,
 * then the team accepts or rejects each in turn, then the comment lands.
 */
function FindingsPicture() {
  const { ref, inView } = useInView<HTMLDivElement>({ once: true, threshold: 0.4 });

  return (
    <div ref={ref} className={`${own.picture} ${inView ? "" : own.idle}`}>
      <div className={own.card}>
        <div className={own.cardHead}>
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
    <section className={`${styles.section} ${styles.tinted}`} id="before-handoff">
      <div className={`${styles.inner} ${own.grid}`}>
        <div className={own.copy}>
          <div className={styles.eyebrow}>{BEFORE_EYEBROW}</div>
          <h2 className={styles.h2}>{BEFORE_HEADING}</h2>
          <p className={styles.sub}>{BEFORE_SUB}</p>
        </div>
        <FindingsPicture />
      </div>
    </section>
  );
}
