"use client";

import type { CSSProperties, ComponentType } from "react";
import s from "./Showcase.module.css";
import { LOOP_STEPS } from "./content";
import { useAutoAdvance } from "./useAutoAdvance";

/*
 * "When something breaks": one issue followed from found to closed. A stage
 * on top shows the step; the five steps below fill in on their own while the
 * section is on screen, and a click jumps to a step. The issue is the same one
 * the hero finds: on harborlaw.com, the Book button opens a 404.
 */

const INTERVAL_MS = 4200;
const ISSUE = "Book button opens a 404";

function Check({ size = 10 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </svg>
  );
}

/** The client's page, with the Book button in one of three states. */
function MiniSite({ state }: { state: "scan" | "pinned" | "fixed" }) {
  return (
    <div className={s.miniSite}>
      <div className={s.miniChrome}>
        <span className={s.miniUrl}>harborlaw.com</span>
      </div>
      <div className={s.miniPage}>
        <span className={s.miniHeadline} />
        <span className={s.miniHeadlineShort} />
        <span className={s.miniLine} />
        <span className={s.miniLineShort} />
        <span className={`${s.miniButton} ${state === "fixed" ? s.miniButtonFixed : s.miniButtonBroken}`}>
          Book a consult
          <span className={`${s.miniPin} ${state === "fixed" ? s.miniPinFixed : ""}`}>
            {state === "fixed" ? <Check size={8} /> : null}
          </span>
        </span>
        <span className={s.miniImage} />
        {state === "scan" ? <span className={s.miniScan} /> : null}
      </div>
    </div>
  );
}

function FoundStage() {
  return (
    <div className={s.stageRow}>
      <MiniSite state="scan" />
      <div className={`${s.floatCard} ${s.floatLate}`}>
        <span className={s.agentChip}>Link Checker</span>
        <b>Opened &ldquo;Book a consult&rdquo;</b>
        <span className={s.floatMuted}>
          /book-consult answered <em className={s.code404}>404</em>
        </span>
      </div>
    </div>
  );
}

function PinnedStage() {
  return (
    <div className={s.stageRow}>
      <MiniSite state="pinned" />
      <div className={s.floatCard}>
        <span className={s.shot} aria-hidden="true">
          <span className={s.shotButton} />
        </span>
        <b>{ISSUE}</b>
        <span className={s.floatMuted}>UX · pinned on the page with a screenshot</span>
      </div>
    </div>
  );
}

function SentStage() {
  return (
    <div className={s.stageCenter}>
      <div className={s.slack}>
        <span className={s.slackAvatar}>S</span>
        <div className={s.slackBody}>
          <span className={s.slackMeta}>
            <b>Superflow</b> in #harbor-law · 6:02
          </span>
          <span>New issue on harborlaw.com</span>
          <span className={s.slackCard}>
            <span className={s.shot} aria-hidden="true">
              <span className={s.shotButton} />
            </span>
            <span className={s.slackCardText}>
              <b>{ISSUE}</b>
              <span className={s.slackLink}>Open on site</span>
            </span>
          </span>
        </div>
      </div>
      <ul className={s.channels}>
        {["Email", "Asana", "ClickUp", "Monday"].map((channel, index) => (
          <li key={channel} style={{ "--i": index } as CSSProperties}>
            {channel}
          </li>
        ))}
      </ul>
    </div>
  );
}

function FixedStage() {
  return (
    <div className={s.stageCenter}>
      <div className={s.editor}>
        <div className={s.editorBar}>
          <span />
          <span />
          <span />
          <b>Fix copied from Superflow</b>
        </div>
        <pre className={s.editorCode}>
          <span className={s.codeNote}>{"// Book button opens a 404 on /"}</span>
          <span className={s.codeDel}>{'- <a href="/book-consult">Book a consult</a>'}</span>
          <span className={s.codeAdd}>{'+ <a href="/consult">Book a consult</a>'}</span>
        </pre>
      </div>
      <span className={s.markFixed}>
        <Check size={10} />
        Mark fixed
      </span>
    </div>
  );
}

function CheckedStage() {
  return (
    <div className={s.stageRow}>
      <MiniSite state="fixed" />
      <div className={s.floatCard}>
        <span className={s.resolved}>
          <Check size={10} />
          Resolved
        </span>
        <b>{ISSUE}</b>
        <span className={s.floatMuted}>A rescan confirmed the fix. Closed in 1h 12m.</span>
      </div>
    </div>
  );
}

const STAGES: readonly ComponentType[] = [FoundStage, PinnedStage, SentStage, FixedStage, CheckedStage];

export default function LoopShowcase() {
  const { ref, active, pick, playing } = useAutoAdvance(LOOP_STEPS.length, INTERVAL_MS);
  const Stage = STAGES[active] ?? FoundStage;
  const fill = LOOP_STEPS.length > 1 ? active / (LOOP_STEPS.length - 1) : 0;

  return (
    <div ref={ref} className={s.loopLayout} style={{ "--interval": `${INTERVAL_MS}ms` } as CSSProperties}>
      <div className={s.stage} role="tabpanel" id="loop-panel" aria-labelledby={`loop-step-${active}`}>
        <div key={active} className={s.panelInner}>
          <Stage />
        </div>
      </div>

      <div className={s.steps} role="tablist" aria-label="What happens when something breaks">
        <span className={s.stepsTrack} aria-hidden="true">
          <span className={s.stepsFill} style={{ "--fill": fill } as CSSProperties} />
        </span>
        {LOOP_STEPS.map((step, index) => {
          const state = index < active ? s.stepDone : index === active ? s.stepOn : "";
          return (
            <button
              key={step.title}
              id={`loop-step-${index}`}
              type="button"
              role="tab"
              aria-selected={index === active}
              aria-controls="loop-panel"
              className={`${s.step} ${state}`}
              onClick={() => pick(index)}
            >
              <span className={s.stepNode}>
                {index < active || (index === active && index === LOOP_STEPS.length - 1) ? <Check size={12} /> : index + 1}
                {index === active && playing ? <span key={active} className={s.stepRing} /> : null}
              </span>
              <span className={s.stepTitle}>{step.title}</span>
              <span className={s.stepLine}>{step.line}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
