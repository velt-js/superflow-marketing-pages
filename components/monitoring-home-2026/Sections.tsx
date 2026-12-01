import type { CSSProperties } from "react";
import styles from "@/components/home-new-2026/Sections.module.css";
import { STAGE_COLORS, STAGE_VISUALS } from "@/components/home-new-2026/Sections";
import { STAGES, STAGES_HEADLINE_LINES, STAGES_SUB } from "@/components/home-new-2026/content";
import own from "./Sections.module.css";
import CadenceShowcase from "./CadenceShowcase";
import LoopShowcase from "./LoopShowcase";
import ReportCard from "./ReportCard";
import RulesShowcase from "./RulesShowcase";
import UptimeCompare from "./UptimeCompare";
import {
  ALTERNATIVES,
  AREA_COLORS,
  CUSTOM_CHECK_TAG,
  CADENCE_HEADING,
  CADENCE_SUB,
  LOOP_HEADING,
  REPORT_HEADING,
  REPORT_POINTS,
  RULES_HEADING,
  RULES_SUB,
  UP_HEADING,
  UP_SUB,
  WATCH_AREAS,
  WATCH_HEADING,
  WATCH_SUB,
  type FeedTone,
} from "./content";

/*
 * Sections for /monitoring-home-page. They reuse the homepage section styles
 * (home-new-2026/Sections.module.css) so the draft reads as the same site;
 * the rules this page adds live in ./Sections.module.css.
 */

/** The issue's color, handed to CSS as a custom property. */
function toneStyle(tone: FeedTone): CSSProperties {
  return { "--tone": AREA_COLORS[tone] } as CSSProperties;
}

/** One card on the "What Superflow watches for" row. */
type WatchCard = { id: string; tone: FeedTone; tag: string; text: string };

/** Seconds for the row to scroll one full set of cards. */
const ROW_SECONDS = 110;

/**
 * Every sample issue as a card, taken one area at a time, so the row mixes
 * kinds of issue rather than running one kind after another.
 */
const ROW_CARDS: readonly WatchCard[] = (() => {
  const cards: WatchCard[] = [];
  const rounds = Math.max(...WATCH_AREAS.map((area) => area.examples.length));
  for (let round = 0; round < rounds; round += 1) {
    for (const area of WATCH_AREAS) {
      const text = area.examples[round];
      if (!text) continue;
      cards.push({
        id: `${area.id}-${round}`,
        tone: area.id,
        tag: area.id === "custom" ? CUSTOM_CHECK_TAG : area.title,
        text,
      });
    }
  }
  return cards;
})();

function Tick() {
  return (
    <span className={styles.tick} aria-hidden="true">
      <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M5 12.5l4.5 4.5L19 7.5" />
      </svg>
    </span>
  );
}

function Cross() {
  return (
    <span className={styles.cross} aria-hidden="true">
      <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
        <path d="M6 6l12 12M18 6L6 18" />
      </svg>
    </span>
  );
}

/** 02 / Uptime tools miss what is on the page: one page, two views. */
export function UpVsRightSection() {
  return (
    <section className={styles.section} id="up-vs-right">
      <div className={styles.inner}>
        <h2 className={`${styles.h2} ${styles.center}`}>{UP_HEADING}</h2>
        <p className={`${styles.sub} ${styles.center} ${own.narrow}`}>{UP_SUB}</p>
        <UptimeCompare />
      </div>
    </section>
  );
}

/** One card on the row. Custom checks get the dark card. */
function RowCard({ card, hidden = false }: { card: WatchCard; hidden?: boolean }) {
  return (
    <li
      className={`${own.rowCard} ${card.tone === "custom" ? own.rowCardCustom : ""}`}
      style={toneStyle(card.tone)}
      aria-hidden={hidden || undefined}
    >
      <span className={own.rowTag}>{card.tag}</span>
      <p>{card.text}</p>
    </li>
  );
}

/**
 * 03 / What Superflow watches for: the kinds of issue as a row of labels, then
 * one row of sample issues, edge to edge, that scrolls sideways on its own and
 * stops on hover. The row holds its cards twice, so the loop has no seam; the
 * copy is hidden from screen readers.
 */
export function WatchSection() {
  return (
    <section className={`${styles.section} ${styles.tinted}`} id="what-it-watches">
      <div className={styles.inner}>
        <h2 className={`${styles.h2} ${styles.center}`}>{WATCH_HEADING}</h2>
        <p className={`${styles.sub} ${styles.center}`}>{WATCH_SUB}</p>
        <ul className={own.areas}>
          {WATCH_AREAS.map((area) => (
            <li key={area.id} className={own.area} style={toneStyle(area.id)}>
              {area.title}
            </li>
          ))}
        </ul>
      </div>
      <div className={own.row}>
        <ul className={own.rowTrack} style={{ "--row-seconds": `${ROW_SECONDS}s` } as CSSProperties}>
          {ROW_CARDS.map((card) => (
            <RowCard key={card.id} card={card} />
          ))}
          {ROW_CARDS.map((card) => (
            <RowCard key={`${card.id}-again`} card={card} hidden />
          ))}
        </ul>
      </div>
    </section>
  );
}

/** 04 / When it checks: tabs that step on their own, with a live mock each. */
export function CadenceSection() {
  return (
    <section className={styles.section} id="when-it-checks">
      <div className={styles.inner}>
        <h2 className={`${styles.h2} ${styles.center}`}>{CADENCE_HEADING}</h2>
        <p className={`${styles.sub} ${styles.center}`}>{CADENCE_SUB}</p>
        <CadenceShowcase />
      </div>
    </section>
  );
}

/** 05 / When something breaks: one issue, found to closed, step by step. */
export function LoopSection() {
  return (
    <section className={`${styles.section} ${styles.tinted}`} id="when-something-breaks">
      <div className={styles.inner}>
        <h2 className={`${styles.h2} ${styles.center}`}>{LOOP_HEADING}</h2>
        <LoopShowcase />
      </div>
    </section>
  );
}

/** 06 / Your own rules: a rule types itself in and runs on every page. */
export function RulesSection() {
  return (
    <section className={styles.section} id="your-rules">
      <div className={`${styles.inner} ${own.rulesGrid}`}>
        <div>
          <h2 className={styles.h2}>{RULES_HEADING}</h2>
          <p className={styles.sub}>{RULES_SUB}</p>
        </div>
        <RulesShowcase />
      </div>
    </section>
  );
}

/** 07 / The report that shows the client the work. */
export function MonitoringReportSection() {
  return (
    <section className={`${styles.section} ${styles.tinted}`} id="report">
      <div className={`${styles.inner} ${styles.reportGrid}`}>
        <div>
          <h2 className={styles.h2}>{REPORT_HEADING}</h2>
          <ul className={styles.checkList}>
            {REPORT_POINTS.map((point) => (
              <li key={point}>
                <Tick />
                {point}
              </li>
            ))}
          </ul>
        </div>
        <ReportCard />
      </div>
    </section>
  );
}

/** 08 / What agencies use today next to Superflow, one row each. */
export function MonitoringCompareSection() {
  return (
    <section className={styles.section} id="compare">
      <div className={styles.inner}>
        <h2 className={`${styles.h2} ${styles.center}`}>How Superflow compares</h2>
        <div className={styles.compare} role="table" aria-label="Superflow compared with what agencies use today">
          <div className={styles.compareHead} role="row">
            <span role="columnheader">What agencies use today</span>
            <span role="columnheader">With Superflow</span>
          </div>
          {ALTERNATIVES.map((alt) => (
            <div key={alt.name} className={styles.compareRow} role="row">
              <div className={styles.compareOld} role="cell">
                <b>{alt.name}</b>
                <span>
                  <Cross />
                  {alt.gap}
                </span>
              </div>
              <div className={styles.compareNew} role="cell">
                <Tick />
                {alt.answer}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/**
 * 09 / The three points Superflow checks a site, as a row. Same copy, colors
 * and visuals as the homepage's stages section, without its scroll steps.
 */
export function MonitoringStagesSection() {
  return (
    <section className={`${styles.section} ${styles.tinted}`} id="stages">
      <div className={styles.inner}>
        <h2 className={`${styles.h2} ${styles.center}`}>
          {STAGES_HEADLINE_LINES.map((line, index) => (
            <span key={line} className={styles.line}>
              {line}
              {index < STAGES_HEADLINE_LINES.length - 1 ? " " : null}
            </span>
          ))}
        </h2>
        <p className={`${styles.sub} ${styles.center} ${own.narrow}`}>{STAGES_SUB}</p>
        <ol className={own.stages}>
          {STAGES.map((stage, index) => {
            const Visual = STAGE_VISUALS[stage.id];
            return (
              <li key={stage.id} className={own.stage} style={{ "--stage": STAGE_COLORS[stage.id] } as CSSProperties}>
                <Visual />
                <div className={own.stageCopy}>
                  <span className={own.stageMark} aria-hidden="true">
                    <span className={own.stageNum}>{index + 1}</span>
                  </span>
                  <h3 className={styles.h3}>{stage.title}</h3>
                  <span className={own.stageWho}>{stage.audience}</span>
                  <p className={own.stageLine}>{stage.line}</p>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
