import type { CSSProperties } from "react";
import styles from "@/components/home-new-2026/Sections.module.css";
import { ClientReportVisual } from "@/components/home-new-2026/Visuals";
import own from "./Sections.module.css";
import {
  ALTERNATIVES,
  AREA_COLORS,
  CUSTOM_CHECK_TAG,
  CADENCE,
  CADENCE_HEADING,
  CADENCE_SUB,
  LOOP_HEADING,
  LOOP_STEPS,
  LOOP_SUB,
  REPORT_HEADING,
  REPORT_POINTS,
  REPORT_SUB,
  RULES,
  RULES_HEADING,
  RULES_SUB,
  SAME_SITE_FINDINGS,
  UPTIME_ROWS,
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

/** One card on the "What Superflow watches for" wall. */
type WatchCard = { id: string; tone: FeedTone; tag: string; text: string };

/** How many columns the wall has at full width, and how fast each one moves. */
const WALL_SECONDS: readonly number[] = [46, 54, 42, 50];

/**
 * Every sample issue as a card, dealt across the columns one area at a time,
 * so each column mixes kinds of issue rather than stacking one kind.
 */
const WALL_COLUMNS: readonly (readonly WatchCard[])[] = (() => {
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
  const columns: WatchCard[][] = WALL_SECONDS.map(() => []);
  cards.forEach((card, index) => columns[index % columns.length].push(card));
  return columns;
})();

/** Client reports go out monthly, so the sample report reads that way. */
const MONTHLY_REPORT = {
  meta: "Monthly report · Bright Smile Dental · October",
  unit: "month",
} as const;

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

/** 02 / Up is not right: an uptime check next to what Superflow found. */
export function UpVsRightSection() {
  return (
    <section className={styles.section} id="up-vs-right">
      <div className={styles.inner}>
        <h2 className={`${styles.h2} ${styles.center}`}>{UP_HEADING}</h2>
        <p className={`${styles.sub} ${styles.center} ${own.narrow}`}>{UP_SUB}</p>

        <div className={own.versus}>
          <div className={own.versusCard}>
            <div className={own.versusHead}>
              <span className={own.versusTool}>Uptime monitor</span>
              <span className={own.allGood}>
                <span className={own.greenDot} aria-hidden="true" />
                All good
              </span>
            </div>
            <p className={own.versusSite}>brightsmile.com</p>
            <dl className={own.uptimeRows}>
              {UPTIME_ROWS.map((row) => (
                <div key={row.label} className={own.uptimeRow}>
                  <dt>{row.label}</dt>
                  <dd>{row.value}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className={`${own.versusCard} ${own.versusOurs}`}>
            <div className={own.versusHead}>
              <span className={own.versusTool}>Superflow</span>
              <span className={own.foundCount}>{SAME_SITE_FINDINGS.length} issues</span>
            </div>
            <p className={own.versusSite}>brightsmile.com, the same morning</p>
            <ul className={own.findings}>
              {SAME_SITE_FINDINGS.map((finding) => (
                <li key={finding.issue}>
                  <span className={own.tag} style={toneStyle(finding.tone)}>
                    {finding.kind}
                  </span>
                  {finding.issue}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

/** One card on the wall. Custom checks get the dark card. */
function WallCard({ card, hidden = false }: { card: WatchCard; hidden?: boolean }) {
  return (
    <li
      className={`${own.wallCard} ${card.tone === "custom" ? own.wallCardCustom : ""}`}
      style={toneStyle(card.tone)}
      aria-hidden={hidden || undefined}
    >
      <span className={own.wallTag}>{card.tag}</span>
      <p>{card.text}</p>
    </li>
  );
}

/**
 * 03 / What Superflow watches for: the kinds of issue as a row of labels, then
 * a wall of sample issues that scrolls on its own. Each column holds its cards
 * twice, so the loop has no seam; the copy is hidden from screen readers.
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
        <div className={own.wall}>
          {WALL_COLUMNS.map((column, index) => (
            <div key={WALL_SECONDS[index]} className={own.wallColumn}>
              <ul
                className={`${own.wallTrack} ${index % 2 === 1 ? own.wallTrackDown : ""}`}
                style={{ "--wall-seconds": `${WALL_SECONDS[index]}s` } as CSSProperties}
              >
                {column.map((card) => (
                  <WallCard key={card.id} card={card} />
                ))}
                {column.map((card) => (
                  <WallCard key={`${card.id}-again`} card={card} hidden />
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/** 04 / When it checks: uptime, scheduled runs, changes, side by side. */
export function CadenceSection() {
  return (
    <section className={styles.section} id="when-it-checks">
      <div className={styles.inner}>
        <h2 className={`${styles.h2} ${styles.center}`}>{CADENCE_HEADING}</h2>
        <p className={`${styles.sub} ${styles.center}`}>{CADENCE_SUB}</p>
        <ul className={own.cadence}>
          {CADENCE.map((item) => (
            <li key={item.id} className={own.cadenceCard}>
              <span className={own.cadenceWhen}>{item.when}</span>
              <p className={styles.cardText}>{item.line}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** 05 / When something breaks: found, pinned, sent, fixed, checked again. */
export function LoopSection() {
  return (
    <section className={`${styles.section} ${styles.tinted}`} id="when-something-breaks">
      <div className={styles.inner}>
        <h2 className={`${styles.h2} ${styles.center}`}>{LOOP_HEADING}</h2>
        <p className={`${styles.sub} ${styles.center}`}>{LOOP_SUB}</p>
        <ol className={own.loop}>
          {LOOP_STEPS.map((step, index) => (
            <li key={step.title} className={own.loopStep}>
              <span className={`${own.loopNumber} ${index === LOOP_STEPS.length - 1 ? own.loopDone : ""}`}>
                {index === LOOP_STEPS.length - 1 ? (
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M5 12.5l4.5 4.5L19 7.5" />
                  </svg>
                ) : (
                  index + 1
                )}
              </span>
              <h3 className={styles.cardTitle}>{step.title}</h3>
              <p className={styles.cardText}>{step.line}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/** 06 / Your own rules, in plain words, checked on every run. */
export function RulesSection() {
  return (
    <section className={styles.section} id="your-rules">
      <div className={`${styles.inner} ${styles.reportGrid}`}>
        <div>
          <h2 className={styles.h2}>{RULES_HEADING}</h2>
          <p className={styles.sub}>{RULES_SUB}</p>
        </div>
        <div className={own.rulesCard} role="group" aria-label="Sample rules and how many pages pass each one">
          <div className={own.rulesHead}>
            <span>Your rules</span>
            <span>Pages passing</span>
          </div>
          <ul className={own.rules}>
            {RULES.map((item) => {
              const allPass = item.passed === item.total;
              return (
                <li key={item.rule} className={own.rule}>
                  <span className={own.ruleText}>{item.rule}</span>
                  <span className={`${own.ruleCount} ${allPass ? own.rulePass : own.ruleFail}`}>
                    {item.passed} of {item.total}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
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
          <p className={styles.sub}>{REPORT_SUB}</p>
          <ul className={styles.checkList}>
            {REPORT_POINTS.map((point) => (
              <li key={point}>
                <Tick />
                {point}
              </li>
            ))}
          </ul>
        </div>
        <ClientReportVisual period={MONTHLY_REPORT} />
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
