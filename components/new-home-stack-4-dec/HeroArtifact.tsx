"use client";

import type { CSSProperties } from "react";
import { AgentIcon, agentColors } from "@/components/home-new-2026/AgentIcons";
import { useInView } from "@/components/monitoring-home-2026/useInView";
import styles from "./HeroArtifact.module.css";
import { HERO_AGENTS, SAMPLE_SITE } from "./content";

/**
 * Hero visual for /new-home-stack-4-dec: the URL going in. One app window.
 * "brightsmile.com" is typed into the URL field and Start scan is pressed.
 * The seven first-scan agents light up and run, each landing on a result,
 * while the site's pages are scanned. It ends on a summary that hands off to
 * the rest of the page: ready for your team's review, with a count.
 *
 * Plays once when the reader reaches it, then holds the end frame. The whole
 * sequence is CSS keyframes keyed to one clock: each element gets its moment
 * as a custom property below. Every animated element's base style is its END
 * state, so reduced motion (animations off) shows the finished scan, and
 * `.idle` holds the first frame until the picture is on screen. Authored at a
 * fixed 1120x460 stage that steps down with container queries, and stacks on
 * phones.
 *
 * All numbers are sample numbers for a sample site.
 */

/* ------------------------------------------------------------ timeline (ms) */

/** The first character lands. Before it, an empty field and a caret. */
const TYPE_AT = 450;
/** The pause before the button press, after the last character. */
const PRESS_PAUSE = 300;
/** The first agent starts this long after the press. */
const RUN_AFTER_PRESS = 220;
/** Gaps between agent starts: they shrink, so the wave speeds up. */
const RUN_GAPS: readonly number[] = [0, 120, 100, 85, 70, 60, 50];
/** The summary lands this long after the last agent's result. */
const SUMMARY_PAUSE = 350;

/**
 * Gap before each character. Uneven, like a person typing, with a longer
 * pause before the dot.
 */
function typeGap(char: string, index: number): number {
  if (index === 0) return 0;
  return 44 + ((index * 37) % 5) * 7 + (char === "." ? 90 : 0);
}

/** When each character of the site lands. */
const CHARS: readonly { char: string; at: number; key: string }[] = (() => {
  let at = TYPE_AT;
  return Array.from(SAMPLE_SITE).map((char, index) => {
    at += typeGap(char, index);
    return { char, at, key: `${index}-${char}` };
  });
})();

const LAST_CHAR_AT = CHARS.at(-1)?.at ?? TYPE_AT;
const PRESS_AT = LAST_CHAR_AT + PRESS_PAUSE;

/**
 * What each agent finds on the sample site, and how long it runs. Results
 * land out of order on purpose: agents run in parallel. Sample numbers.
 */
const AGENT_RESULTS: Readonly<Record<string, { found: number; runs: number }>> = {
  "Link Checker": { found: 1, runs: 1300 },
  "Image Inspector": { found: 3, runs: 1700 },
  "Mobile Inspector": { found: 2, runs: 900 },
  Accessibility: { found: 4, runs: 2100 },
  "AI Visibility": { found: 0, runs: 1500 },
  Proofreader: { found: 1, runs: 1100 },
  "Consistency Checker": { found: 2, runs: 1600 },
};

type AgentRow = { name: string; found: number; run: number; done: number };

const AGENT_ROWS: readonly AgentRow[] = (() => {
  let run = PRESS_AT + RUN_AFTER_PRESS;
  return HERO_AGENTS.map((name, index) => {
    run += RUN_GAPS[index] ?? 50;
    const result = AGENT_RESULTS[name] ?? { found: 0, runs: 1200 };
    return { name, found: result.found, run, done: run + result.runs };
  });
})();

const FIRST_RUN_AT = AGENT_ROWS[0]?.run ?? PRESS_AT;
const LAST_DONE_AT = Math.max(PRESS_AT, ...AGENT_ROWS.map((row) => row.done));
const SUMMARY_AT = LAST_DONE_AT + SUMMARY_PAUSE;

/**
 * The pages of the sample site, scanned while the agents run, and what was
 * found on each. The per-page counts add up to the agents' total.
 */
const PAGES: readonly { path: string; found: number; scan: number }[] = [
  { path: "/", found: 3, scan: FIRST_RUN_AT + 150 },
  { path: "/services", found: 2, scan: FIRST_RUN_AT + 550 },
  { path: "/book", found: 4, scan: FIRST_RUN_AT + 900 },
  { path: "/about", found: 1, scan: FIRST_RUN_AT + 1200 },
  { path: "/team", found: 1, scan: FIRST_RUN_AT + 1450 },
  { path: "/blog", found: 2, scan: FIRST_RUN_AT + 1650 },
];

const TOTAL_FOUND = AGENT_ROWS.reduce((sum, row) => sum + row.found, 0);

/** Tiny UI labels. Plain words, no dashes. */
const LABELS = {
  scheme: "https://",
  start: "Start scan",
  agents: "Agents",
  pages: "Pages",
  waiting: "Waiting",
  running: "Running",
  ready: "Ready for your team's review",
} as const;

function ms(value: number): string {
  return `${Math.round(value)}ms`;
}

function found(count: number): string {
  return `${count} found`;
}

function CheckGlyph({ size = 10 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </svg>
  );
}

/** The accessible summary of the picture, built from the same data it shows. */
function describe(): string {
  try {
    const results = AGENT_ROWS.map((row) => `${row.name}, ${row.found ? `${row.found} found` : "nothing found"}`).join("; ");
    return `A sample scan. ${SAMPLE_SITE} is typed into the URL field and the scan starts. ${AGENT_ROWS.length} agents check ${PAGES.length} pages: ${results}. The scan ends ready for your team's review, with ${TOTAL_FOUND} issues found.`;
  } catch {
    return `A sample scan of ${SAMPLE_SITE}, ready for your team's review.`;
  }
}

/** One agent's row: icon, name, and its status going waiting, running, result. */
function AgentRowView({ row }: { row: AgentRow }) {
  const { color, tint } = agentColors(row.name);
  const style = { "--c": color, "--t": tint, "--run": ms(row.run), "--done": ms(row.done) } as CSSProperties;
  return (
    <li className={styles.agent} style={style}>
      <span className={styles.agentTile}>
        <AgentIcon name={row.name} size={15} />
        <span className={styles.agentCover} />
      </span>
      <span className={styles.agentName}>{row.name}</span>
      <span className={styles.status}>
        <span className={`${styles.chip} ${styles.waiting}`}>{LABELS.waiting}</span>
        <span className={`${styles.chip} ${styles.running}`}>{LABELS.running}</span>
        {row.found ? (
          <span className={`${styles.chip} ${styles.result}`}>{found(row.found)}</span>
        ) : (
          <span className={`${styles.chip} ${styles.result} ${styles.clear}`}>
            <CheckGlyph size={11} />
          </span>
        )}
      </span>
    </li>
  );
}

export default function HeroArtifact() {
  const { ref, inView } = useInView<HTMLDivElement>({ once: true, threshold: 0.4 });

  try {
    const clock = {
      "--press": ms(PRESS_AT),
      "--summary": ms(SUMMARY_AT),
      "--type-at": ms(CHARS[0]?.at ?? TYPE_AT),
    } as CSSProperties;

    return (
      <div ref={ref} className={`${styles.root} ${inView ? "" : styles.idle}`} style={clock}>
        <div className={styles.frame} role="img" aria-label={describe()}>
          <div className={styles.stage} aria-hidden="true">
            <div className={styles.window}>
              <div className={styles.chrome}>
                <span className={styles.lights}>
                  <i />
                  <i />
                  <i />
                </span>
              </div>

              <div className={styles.body}>
                {/* The lead: the URL going in, then the press. */}
                <div className={styles.urlRow}>
                  <span className={styles.field}>
                    <span className={styles.scheme}>{LABELS.scheme}</span>
                    <span className={styles.typed}>
                      <span className={styles.caretStart} />
                      {CHARS.map((item, index) => (
                        <span
                          key={item.key}
                          className={styles.char}
                          style={{ "--at": ms(item.at), "--caret": ms((CHARS[index + 1]?.at ?? PRESS_AT) - item.at) } as CSSProperties}
                        >
                          {item.char}
                        </span>
                      ))}
                    </span>
                  </span>
                  <span className={styles.button}>{LABELS.start}</span>
                </div>

                {/* The seven agents, each going waiting, running, result. */}
                <div className={styles.agents}>
                  <span className={styles.heading}>{LABELS.agents}</span>
                  <ul className={styles.agentList}>
                    {AGENT_ROWS.map((row) => (
                      <AgentRowView key={row.name} row={row} />
                    ))}
                  </ul>
                </div>

                {/* The pages being scanned, then the summary. */}
                <div className={styles.pages}>
                  <span className={styles.heading}>{LABELS.pages}</span>
                  <ul className={styles.pageGrid}>
                    {PAGES.map((page) => (
                      <li key={page.path} className={styles.page} style={{ "--scan": ms(page.scan) } as CSSProperties}>
                        <span className={styles.thumb}>
                          <i className={styles.thumbNav} />
                          <i className={styles.thumbHero} />
                          <i className={styles.thumbLine} />
                          <i className={styles.thumbLineShort} />
                          <span className={styles.thumbVeil} />
                          <span className={styles.badge}>{page.found}</span>
                        </span>
                        <span className={styles.path}>{page.path}</span>
                      </li>
                    ))}
                  </ul>

                  <div className={styles.summary}>
                    <span className={styles.summaryIcon}>
                      <CheckGlyph size={14} />
                    </span>
                    <span className={styles.summaryText}>
                      <b>{LABELS.ready}</b>
                      <span>
                        {TOTAL_FOUND} issues found on {PAGES.length} pages
                      </span>
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  } catch {
    return null;
  }
}
