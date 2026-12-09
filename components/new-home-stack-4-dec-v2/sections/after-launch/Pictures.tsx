"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { AFTER_TIMELINE, HERO_AGENTS } from "@/components/new-home-stack-4-dec/content";
import { useAudience } from "../../AudienceContext";
import { exampleUseCaseFor } from "../../exampleUseCases";
import { AgentCursor, SelectionBox, cursorColor } from "../../primitives";
import { prefersReducedMotion } from "../../primitives/motion";
import { playOnce, type Story } from "./playOnce";
import {
  CHECKED_LABEL,
  DEPLOY_HEAD,
  DEPLOY_LABEL,
  LOGO_SLOT,
  REPORT_MONTH,
  SCHEDULE_PICTURE_LABEL,
  SCHEDULE_SCOPE,
  SCHEDULE_TIME,
  UPTIME_EVERY,
  UPTIME_LABEL,
  WEEK_DAYS,
} from "./afterLaunch.content";
import s from "./AfterLaunch.module.css";

/*
 * The three pictures of After launch, one idea each. Every one plays one
 * short story once when it is in view (playOnce) and holds its last frame,
 * which is the base style: server HTML, no JS and reduced motion show it.
 *
 * After the story, small loops keep each picture alive while it is on
 * screen (`data-live`, set by watchLive): the uptime row takes a check every
 * few seconds, a new deploy lands and is checked again, the report floats.
 * CSS runs them only under `[data-live]` with the story done, and never
 * under reduced motion.
 */

function TickGlyph({ size = 12 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </svg>
  );
}

/**
 * Runs a picture's story once, from a ref. Pass a module-level story, so the
 * effect never re-arms. `delay` lets the card's rise land first: the cards
 * rise 150ms apart, so each picture waits a little longer than the one before.
 */
function usePlayOnce(story: (tools: Story) => number, delay: number) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = ref.current;
    if (!root) return undefined;
    const stopStory = playOnce(root, story, { threshold: 0.5, delay });
    const stopLive = watchLive(root);
    return () => {
      stopStory();
      stopLive();
    };
  }, [story, delay]);
  return ref;
}

/**
 * Sets `data-live` on a picture while any of it is on screen, so its loops
 * stop when it scrolls away. Nothing under reduced motion.
 */
function watchLive(root: HTMLElement): () => void {
  if (prefersReducedMotion() || typeof IntersectionObserver === "undefined") return () => undefined;
  const observer = new IntersectionObserver((entries) => {
    const entry = entries[entries.length - 1];
    if (entry?.isIntersecting) root.dataset.live = "";
    else delete root.dataset.live;
  });
  observer.observe(root);
  return () => {
    observer.disconnect();
    delete root.dataset.live;
  };
}

/** Whether a picture's loop may run now: on screen, its story done, the tab in front. */
function loopReady(root: HTMLElement): boolean {
  return "live" in root.dataset && !root.dataset.play && document.visibilityState === "visible";
}

/* ---------------------------------------------------------------- schedule */

/** Gap between two days ticking on (ms). */
const DAY_STEP = 110;
/** Uptime bars along the bottom: one per check. */
const UPTIME_BARS = 28;

/** The week ticks on, one day after another. */
function scheduleStory({ cue, show }: Story): number {
  WEEK_DAYS.forEach((_, index) => cue(200 + index * DAY_STEP, () => show(`day-${index}`)));
  return 200 + WEEK_DAYS.length * DAY_STEP + 600;
}

/**
 * Daily or weekly checks: a week strip where Monday to Sunday tick on one
 * after another, and under it the uptime row with a bar per 5 minute check.
 */
export function SchedulePicture() {
  const ref = usePlayOnce(scheduleStory, 450);

  try {
    return (
      <div ref={ref} className={s.picture} role="img" aria-label={SCHEDULE_PICTURE_LABEL}>
        <div className={`${s.sheet} ${s.weekSheet}`} aria-hidden="true">
          <div className={s.sheetHead}>
            <span className={s.sheetTitle}>{SCHEDULE_SCOPE}</span>
            <span className={s.sheetMeta}>{SCHEDULE_TIME}</span>
          </div>
          <ol className={s.week}>
            {WEEK_DAYS.map((day, index) => (
              <li key={day} className={s.day}>
                <span className={s.dayName}>{day}</span>
                <span className={s.dayRing}>
                  <span className={s.dayTick} data-seq={`day-${index}`}>
                    <TickGlyph />
                  </span>
                </span>
              </li>
            ))}
          </ol>
          <div className={s.uptime}>
            <span className={s.uptimeLabel}>
              <span className={s.liveDot} />
              <b>{UPTIME_LABEL}</b>
              <span>{UPTIME_EVERY}</span>
            </span>
            <span className={s.uptimeBars}>
              {Array.from({ length: UPTIME_BARS }, (_, index) => (
                <span key={index} style={{ "--i": index } as CSSProperties} />
              ))}
            </span>
          </div>
        </div>
      </div>
    );
  } catch {
    return null;
  }
}

/* ------------------------------------------------------------------ deploy */

/** The agent that re-checks the page: the first one, as in the hero. */
const RECHECK_AGENT = HERO_AGENTS[0] ?? "";

/** How often a new deploy lands in the loop (ms). */
const DEPLOY_LOOP_MS = 6500;

/** The agent's cursor glides onto the new row, clicks, and the chip flips. */
function deployStory({ root, cue, show, click }: Story): number {
  const cursor = root.querySelector("[data-deploy-cursor] > *");
  show("cursor");
  cue(1000, () => click(cursor));
  cue(1120, () => show("checked"));
  return 1800;
}

/**
 * Checked again after each deploy: a short deploy log. Adapts domain and
 * paths to the active Hero audience tab.
 */
export function DeployPicture() {
  const { audienceId } = useAudience();
  const example = exampleUseCaseFor(audienceId);
  const deployRows = example.deployRows;
  const deployLabel = `A deploy changes ${deployRows[0]?.path ?? "/"} on ${example.domain}. An agent checks the page again right after.`;
  const ref = usePlayOnce(deployStory, 600);

  // The loop: every few seconds a new deploy lands on the top row (its chip
  // goes back to Deployed), and the agent comes back to check it again.
  useEffect(() => {
    const root = ref.current;
    if (!root || prefersReducedMotion()) return undefined;
    const timers: number[] = [];
    const at = (ms: number, fn: () => void) => {
      timers.push(window.setTimeout(fn, ms));
    };
    const loop = window.setInterval(() => {
      if (!loopReady(root)) return;
      const chip = root.querySelector<HTMLElement>('[data-seq="checked"]');
      const home = root.querySelector<HTMLElement>("[data-deploy-cursor]");
      const cursor = home?.firstElementChild;
      const row = chip?.closest("li");
      if (!chip || !home || !(cursor instanceof HTMLElement) || !row) return;
      home.dataset.leave = "";
      at(320, () => {
        root.dataset.reset = "";
        home.dataset.off = "";
        delete home.dataset.leave;
        chip.dataset.off = "";
        row.dataset.fresh = "";
      });
      at(380, () => delete root.dataset.reset);
      at(900, () => delete home.dataset.off);
      at(1900, () => {
        cursor.dataset.click = "";
        at(220, () => delete cursor.dataset.click);
      });
      at(2020, () => {
        delete chip.dataset.off;
        delete row.dataset.fresh;
      });
    }, DEPLOY_LOOP_MS);
    return () => {
      window.clearInterval(loop);
      timers.forEach((timer) => window.clearTimeout(timer));
    };
  }, [ref]);

  try {
    return (
      <div ref={ref} className={s.picture} role="img" aria-label={deployLabel}>
        <div className={`${s.sheet} ${s.deploySheet}`} aria-hidden="true">
          <div className={s.sheetHead}>
            <span className={s.sheetTitle}>{DEPLOY_HEAD}</span>
            <span className={s.sheetMeta}>{example.domain}</span>
          </div>
          <ul className={s.deploys}>
            {deployRows.map((row, index) => (
              <li key={row.path} className={`${s.deploy} ${index === 0 ? s.deployNew : ""}`}>
                <code className={s.deployPath}>{row.path}</code>
                <span className={s.deployTime}>{row.time}</span>
                <span className={s.chip} data-seq={index === 0 ? "checked" : undefined}>
                  <span className={s.chipIdle}>{DEPLOY_LABEL}</span>
                  <span className={s.chipDone}>
                    <TickGlyph size={10} />
                    {CHECKED_LABEL}
                  </span>
                  {index === 0 ? (
                    <span className={s.deployCursorHome}>
                      <span className={s.deployCursor} data-deploy-cursor="" data-seq="cursor">
                        <AgentCursor name={RECHECK_AGENT} color={cursorColor(0)} size="sm" />
                      </span>
                    </span>
                  ) : null}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    );
  } catch {
    return null;
  }
}

/* ------------------------------------------------------------------ report */

/** Heights of the report's small bar chart, in % of its box. */
const REPORT_BARS: readonly number[] = [46, 58, 52, 70, 64, 82];

/** The org logo drops into the empty slot, then the month's bars rise. */
function reportStory({ cue, show }: Story): number {
  cue(250, () => show("logo"));
  cue(550, () => show("bars"));
  return 1500;
}

/**
 * A monthly report for clients or leadership, adapting brand and org mark to
 * the active Hero audience tab.
 */
export function ReportPicture() {
  const { audienceId } = useAudience();
  const example = exampleUseCaseFor(audienceId);
  const reportLabel = `The monthly report for ${example.clientName}, with the ${example.orgName} logo at the top.`;
  const ref = usePlayOnce(reportStory, 750);

  try {
    return (
      <div ref={ref} className={`${s.picture} ${s.reportPicture}`} role="img" aria-label={reportLabel}>
        <div className={s.reportPage} aria-hidden="true">
          <SelectionBox pad="sm" className={s.logoSlot}>
            <span className={s.logoPlaceholder}>{LOGO_SLOT}</span>
            <span className={s.logo} data-seq="logo">
              <span className={s.logoMark}>{example.orgMark}</span>
              {example.orgName}
            </span>
          </SelectionBox>
          <p className={s.reportTitle}>{AFTER_TIMELINE[3]}</p>
          <p className={s.reportMeta}>
            {example.clientName} · {REPORT_MONTH}
          </p>
          <div className={s.reportStats}>
            <span />
            <span />
            <span />
          </div>
          <div className={s.reportChart} data-seq="bars">
            {REPORT_BARS.map((height, index) => (
              <span key={index} style={{ "--h": `${height}%`, "--i": index } as CSSProperties} />
            ))}
          </div>
          <span className={`${s.reportLine} ${s.reportLineLong}`} />
          <span className={s.reportLine} />
        </div>
      </div>
    );
  } catch {
    return null;
  }
}
