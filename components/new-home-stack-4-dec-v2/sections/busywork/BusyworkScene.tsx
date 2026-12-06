"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { AI_CHAT, HERO_AGENTS, SAMPLE_SITE } from "@/components/new-home-stack-4-dec/content";
import {
  AgentCursor,
  BrowserFrame,
  clamp,
  CommentBubble,
  cursorColor,
  DottedGrid,
  prefersReducedMotion,
  watchVisibility,
} from "@/components/new-home-stack-4-dec-v2/primitives";
import { BUBBLE_TIME_NOW } from "@/components/new-home-stack-4-dec-v2/content";
import { APPROVER_NAME, CHAT_SOURCE } from "../ai-agent/ai-agent.content";
import {
  BUSYWORK_ALT_TAG,
  BUSYWORK_APPROVED,
  BUSYWORK_CHIPS,
  BUSYWORK_FIX_LINES,
  BUSYWORK_STEPS,
  BUSYWORK_TEAM_LINE,
  BUSYWORK_TYPO_FIXED,
  busyworkApprove,
  busyworkSummary,
} from "./busywork.content";
import { PIN_SCREENS, PIN_SPOTS, STEP_TARGETS, type CursorId, type Layout, type PinId } from "./layout";
import { PersonAvatar, PersonCursor } from "./PersonCursor";
import { FINDING_IDS, placeVars, STORY_PINS, storyAt, type Story } from "./story";
import s from "./Busywork.module.css";

/** The agent's cursor color: the same one it wears in the hero. */
function agentColor(who: string) {
  const index = HERO_AGENTS.indexOf(who);
  return cursorColor(index < 0 ? 0 : index);
}

/** How many fixes the AI agent makes: the numbers on the page all read this. */
const FIX_COUNT = FINDING_IDS.length;

/** The finished picture: what the server renders and reduced motion keeps. */
const FINAL = storyAt(1);

/** The phone layout's media query: the style's one breakpoint. */
const PHONE_QUERY = "(max-width: 1023px)";

function Check({ size = 10 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 10 10" fill="none" aria-hidden="true">
      <path d="M2 5.2l2 2L8 3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** A small arrow: handed on to a person. */
function HandOn({ size = 10 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 10 10" fill="none" aria-hidden="true">
      <path d="M2 5h6M5.5 2.5L8 5 5.5 7.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** A plain eight-point spark, standing in for the AI tool's mark (as in the AI agent section). */
function Spark({ size = 12 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true">
      <path d="M12 3v18M3 12h18M5.6 5.6l12.8 12.8M18.4 5.6L5.6 18.4" />
    </svg>
  );
}

/** The sample client page, as gray wireframe blocks, with the alt tags the fix adds. Decorative. */
function SamplePage() {
  return (
    <div className={s.page} aria-hidden="true">
      <span className={`${s.wire} ${s.wLogo}`} />
      <span className={`${s.wire} ${s.wLink} ${s.wLink1}`} />
      <span className={`${s.wire} ${s.wLink} ${s.wLink2}`} />
      <span className={`${s.wire} ${s.wLink} ${s.wLink3}`} />
      <span className={`${s.wire} ${s.wNavBtn}`} />
      <span className={`${s.wire} ${s.wHead1}`} />
      <span className={`${s.wire} ${s.wHead2}`} />
      <span className={`${s.wire} ${s.wText1}`} />
      <span className={`${s.wire} ${s.wText2}`} />
      <span className={`${s.wire} ${s.wButton}`} />
      <span className={`${s.wire} ${s.wImage}`} />
      <span className={`${s.wire} ${s.wCard} ${s.wCard1}`} />
      <span className={`${s.wire} ${s.wCard} ${s.wCard2}`} />
      <span className={`${s.wire} ${s.wCard} ${s.wCard3}`} />
      <span className={`${s.altTag} ${s.alt1}`}>{BUSYWORK_ALT_TAG}</span>
      <span className={`${s.altTag} ${s.alt2}`}>{BUSYWORK_ALT_TAG}</span>
      <span className={`${s.altTag} ${s.alt3}`}>{BUSYWORK_ALT_TAG}</span>
    </div>
  );
}

/**
 * One comment on the page: the click ring, the bubble, and for a finding the
 * chip it shrinks to once fixed: Fixed, then Passed once the recheck
 * confirms it. A team comment stays a bubble; the panel says it went to people.
 */
function Pin({ id, team, tone, children }: { id: PinId; team: boolean; tone: string; children: ReactNode }) {
  const spot = PIN_SPOTS[id];
  return (
    <li
      className={s.pin}
      data-pin={id}
      data-kind={team ? "team" : "finding"}
      data-side={spot.d.side}
      data-m-side={spot.m.side}
      data-stage={FINAL.pins[id]}
      style={{ "--dx": `${spot.d.x}%`, "--dy": `${spot.d.y}%`, "--mx": `${spot.m.x}%`, "--my": `${spot.m.y}%`, "--tone": tone } as CSSProperties}
    >
      <span className={s.ring} aria-hidden="true" />
      <div className={s.bubbleAnchor}>
        <div className={s.bubbleWrap}>{children}</div>
        {team ? null : (
          <span className={s.chip}>
            <Check />
            <span className={s.chipSwap}>
              <span className={s.chipFixed}>{BUSYWORK_CHIPS.fixed}</span>
              <span className={s.chipPassed}>{BUSYWORK_CHIPS.passed}</span>
            </span>
          </span>
        )}
      </div>
    </li>
  );
}

/** One cursor's layer: the size of its box (the page or the panel), moved by its place (see the CSS). */
function Cursor({ id, children }: { id: CursorId; children: ReactNode }) {
  const state = FINAL.cursors[id];
  return (
    <span className={s.cursor} data-cursor={id} data-off={state.on ? undefined : ""} style={placeVars(state.at) as CSSProperties}>
      <span className={s.tip}>{children}</span>
    </span>
  );
}

/**
 * The Busywork picture, told by scrolling. The stage pins (position: sticky,
 * never a scroll lock) for two and a half screens while three steps play
 * over the sample client site:
 *   1. Human + agent review: agents and people leave comments in the same
 *      frame, taking turns. One list of comments, two kinds of reviewer.
 *   2. Get it fixed with Superflow MCP: an AI agent's panel slides in, reads
 *      the comments and fixes the agents' findings one by one. Each comment
 *      shrinks to a Fixed chip as its line lands and the page changes with it (the
 *      button links, the typo is spelled right, the images get alt tags).
 *      Tone and design go to people. Your cursor presses Approve.
 *   3. Recheck: the panel leaves, a line sweeps down the page, each Fixed
 *      chip turns Passed as the line reaches it, and the summary lands.
 * The progress bar above says which step you are on, and each step scrolls
 * to itself when clicked. Scrolling back up plays it backward.
 *
 * Every state is a pure function of scroll progress (./story). A passive,
 * rAF-throttled scroll listener, bound only while the stage is on screen,
 * writes `--p` on the bar and the recheck line's transform, and flips data
 * attributes when the state changes; CSS transitions do the moving. Never
 * React state.
 *
 * The server renders the finished picture with nothing pinned, which is
 * also what reduced motion and no JavaScript keep. The comments and the
 * panel are real text, so a screen reader reads the whole story.
 */
export default function BusyworkScene() {
  const trackRef = useRef<HTMLDivElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const track = trackRef.current;
    const sticky = stickyRef.current;
    if (!track || !sticky || prefersReducedMotion()) return undefined;

    const one = <T extends HTMLElement>(selector: string) => track.querySelector<T>(selector);
    const all = (selector: string) => Array.from(track.querySelectorAll<HTMLElement>(selector));
    const scene = one("[data-scene]");
    const bar = one("[data-steps]");
    const panel = one("[data-panel]");
    const approve = one("[data-approve]");
    const scan = one("[data-scan]");
    const summary = one("[data-summary]");
    if (!scene || !bar || !panel || !approve || !scan || !summary) return undefined;
    const pins = all("[data-pin]");
    const lines = all("[data-line]");
    const cursors = all("[data-cursor]");
    const steps = all("[data-step-item]");
    const buttons = Array.from(bar.querySelectorAll<HTMLButtonElement>("button[data-goto]"));
    const phone = window.matchMedia(PHONE_QUERY);

    let lastKey = "";
    let frame = 0;
    let listening = false;

    const apply = (story: Story) => {
      scene.dataset.step = String(story.step);
      scene.dataset.fixed = story.fixed.join(" ");
      steps.forEach((item, index) => {
        const n = index + 1;
        item.dataset.state = n < story.step ? "done" : n === story.step ? "current" : "next";
        if (n === story.step) item.setAttribute("aria-current", "step");
        else item.removeAttribute("aria-current");
      });
      for (const pin of pins) {
        const stage = story.pins[pin.dataset.pin as PinId];
        if (stage) pin.dataset.stage = stage;
      }
      panel.toggleAttribute("data-off", !story.panel);
      for (const line of lines) line.toggleAttribute("data-off", !story.lines[line.dataset.line as keyof Story["lines"]]);
      approve.toggleAttribute("data-wait", !story.approved);
      scan.toggleAttribute("data-on", story.scanning);
      summary.toggleAttribute("data-off", !story.summary);
      scene.toggleAttribute("data-done", story.summary);
      for (const cursor of cursors) {
        const state = story.cursors[cursor.dataset.cursor as CursorId];
        if (!state) continue;
        cursor.toggleAttribute("data-off", !state.on);
        for (const [name, value] of Object.entries(placeVars(state.at))) cursor.style.setProperty(name, value);
      }
    };

    /** Pinned scroll range in px: the track's height past the stage's. */
    const range = () => Math.max(1, track.offsetHeight - sticky.offsetHeight);

    const update = () => {
      frame = 0;
      const p = clamp(-track.getBoundingClientRect().top / range(), 0, 1);
      const layout: Layout = phone.matches ? "m" : "d";
      const story = storyAt(p, layout);
      bar.style.setProperty("--p", p.toFixed(4));
      scan.style.transform = `translateY(${((story.sweep - 1) * 100).toFixed(2)}%)`;
      if (story.key === lastKey) return;
      lastKey = story.key;
      apply(story);
    };
    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };

    const goTo = (event: MouseEvent) => {
      const target = STEP_TARGETS[Number((event.currentTarget as HTMLElement).dataset.goto)];
      if (target === undefined) return;
      const top = window.scrollY + track.getBoundingClientRect().top + target * range();
      window.scrollTo({ top: Math.round(top), behavior: "smooth" });
    };

    // Arm: pin the stage and jump to the state for where the page is, with
    // transitions off for that first frame so nothing plays on load.
    track.style.setProperty("--bw-pin", `${PIN_SCREENS * 100}svh`);
    track.dataset.armed = "";
    scene.dataset.instant = "";
    update();
    let settle = window.requestAnimationFrame(() => {
      settle = window.requestAnimationFrame(() => {
        delete scene.dataset.instant;
      });
    });
    for (const button of buttons) {
      button.disabled = false;
      button.addEventListener("click", goTo);
    }

    const onLayout = () => {
      lastKey = "";
      schedule();
    };
    phone.addEventListener("change", onLayout);

    const listen = (on: boolean) => {
      if (on === listening) return;
      listening = on;
      if (on) {
        window.addEventListener("scroll", schedule, { passive: true });
        window.addEventListener("resize", schedule, { passive: true });
      } else {
        window.removeEventListener("scroll", schedule);
        window.removeEventListener("resize", schedule);
      }
    };
    // Off screen, stop listening, after one last update so a fast scroll
    // past still leaves the story at its start or its end.
    const stopWatching = watchVisibility(track, (visible) => {
      listen(visible);
      schedule();
    });

    return () => {
      stopWatching();
      listen(false);
      phone.removeEventListener("change", onLayout);
      window.cancelAnimationFrame(frame);
      window.cancelAnimationFrame(settle);
      for (const button of buttons) {
        button.removeEventListener("click", goTo);
        button.disabled = true;
      }
      delete track.dataset.armed;
      delete scene.dataset.instant;
      track.style.removeProperty("--bw-pin");
      scan.style.removeProperty("transform");
    };
  }, []);

  try {
    return (
      <div ref={trackRef} className={s.track}>
        <div ref={stickyRef} className={s.sticky}>
          <DottedGrid trail />
          <div className={s.scene} data-scene="" data-step={FINAL.step} data-fixed={FINAL.fixed.join(" ")} data-done="">
            <ol className={s.steps} data-steps="" style={{ "--p": 1 } as CSSProperties}>
              {BUSYWORK_STEPS.map((label, index) => {
                const n = index + 1;
                const state = n < FINAL.step ? "done" : n === FINAL.step ? "current" : "next";
                return (
                  <li
                    key={label.full}
                    className={s.step}
                    data-step-item=""
                    data-state={state}
                    aria-current={state === "current" ? "step" : undefined}
                    style={{ "--i": index } as CSSProperties}
                  >
                    <button type="button" className={s.stepButton} data-goto={index} disabled>
                      <span className={s.stepNum}>{String(n).padStart(2, "0")}</span>
                      <span className={s.stepFull}>{label.full}</span>
                      <span className={s.stepShort} aria-hidden="true">
                        {label.short}
                      </span>
                    </button>
                    <span className={s.stepLine} aria-hidden="true">
                      <span className={s.stepFill} />
                    </span>
                  </li>
                );
              })}
            </ol>

            <div className={s.canvas}>
              <BrowserFrame skeleton="none" className={s.frame} style={{ width: "100%" }}>
                <SamplePage />
              </BrowserFrame>
              <span className={s.url} aria-hidden="true">
                {SAMPLE_SITE}
              </span>

              <div className={s.scanClip} aria-hidden="true">
                <span className={s.scan} data-scan="" />
              </div>

              <ul className={s.pins} aria-label={SAMPLE_SITE}>
                {STORY_PINS.map(({ id, pin }) => {
                  const team = pin.by === "team";
                  return (
                    <Pin key={id} id={id} team={team} tone={team ? "var(--v2-ink)" : `var(--v2-c-${agentColor(pin.who)})`}>
                      {team ? (
                        <CommentBubble
                          author={pin.who}
                          avatar={<PersonAvatar who={pin.who} size={30} className={s.bubblePhoto} />}
                          time={BUBBLE_TIME_NOW}
                          width="auto"
                          className={s.bubble}
                        >
                          {pin.text}
                        </CommentBubble>
                      ) : (
                        <CommentBubble author={pin.who} agent={pin.who} time={BUBBLE_TIME_NOW} width="auto" className={s.bubble}>
                          {id === "typo" ? (
                            <span className={s.swap}>
                              <span className={s.wordOld}>{pin.text}</span>
                              <span className={s.wordNew} aria-hidden="true">
                                {BUSYWORK_TYPO_FIXED}
                              </span>
                            </span>
                          ) : (
                            pin.text
                          )}
                        </CommentBubble>
                      )}
                    </Pin>
                  );
                })}
              </ul>

              <div className={s.cursors} aria-hidden="true">
                {STORY_PINS.map(({ id, pin }) => (
                  <Cursor key={id} id={pin.who as CursorId}>
                    {pin.by === "team" ? <PersonCursor who={pin.who} /> : <AgentCursor name={pin.who} color={agentColor(pin.who)} />}
                  </Cursor>
                ))}
              </div>

              <div className={s.panel} data-panel="" aria-label={`${AI_CHAT.tool}, ${CHAT_SOURCE}`} role="group">
                <div className={s.panelHead}>
                  <span className={s.toolMark}>
                    <Spark />
                  </span>
                  <span className={s.toolName}>{AI_CHAT.tool}</span>
                  <span className={s.toolSource}>{CHAT_SOURCE}</span>
                </div>
                <div className={s.panelBody}>
                  <ul className={s.fixList}>
                    {FINDING_IDS.map((id) => (
                      <li key={id} className={s.fixLine} data-line={id}>
                        <span className={s.tick}>
                          <Check size={9} />
                        </span>
                        {BUSYWORK_FIX_LINES[id]}
                      </li>
                    ))}
                    <li className={`${s.fixLine} ${s.teamLine}`} data-line="team">
                      <span className={s.tick}>
                        <HandOn size={9} />
                      </span>
                      {BUSYWORK_TEAM_LINE}
                    </li>
                  </ul>
                  <span className={s.approve} data-approve="">
                    <span className={s.approveIcon}>
                      <Check size={11} />
                    </span>
                    <span className={s.approveSwap}>
                      <span className={s.approveTo}>{busyworkApprove(FIX_COUNT)}</span>
                      <span className={s.approveDone}>{BUSYWORK_APPROVED}</span>
                    </span>
                  </span>
                </div>
                <div className={s.panelCursors} aria-hidden="true">
                  <Cursor id="You">
                    <PersonCursor who={APPROVER_NAME} />
                  </Cursor>
                </div>
              </div>

              <p className={s.summary} data-summary="">
                <Check size={11} />
                {busyworkSummary(FIX_COUNT)}
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  } catch {
    return null;
  }
}
