"use client";

import { Fragment, useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { AI_CHAT, HERO_AGENTS } from "@/components/new-home-stack-4-dec/content";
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
import { useAudience } from "@/components/new-home-stack-4-dec-v2/AudienceContext";
import { BUBBLE_TIME_NOW } from "@/components/new-home-stack-4-dec-v2/content";
import { exampleUseCaseFor } from "@/components/new-home-stack-4-dec-v2/exampleUseCases";
import { APPROVER_NAME, CHAT_SOURCE } from "../ai-agent/ai-agent.content";
import {
  BUSYWORK_AGENT_BADGE,
  BUSYWORK_APPROVED,
  BUSYWORK_CHIPS,
  BUSYWORK_LOOP_LABEL,
  BUSYWORK_SCAN_LABEL,
  BUSYWORK_STEPS,
  BUSYWORK_WCAG_TAG,
  busyworkApprove,
  busyworkSummary,
} from "./busywork.content";
import { createHeroScan } from "./heroScan";
import { introPhase, splitProgress, storyToWhole, TOTAL_SCREENS, type IntroPhase } from "./intro";
import { PIN_SPOTS, STEP_TARGETS, type CursorId, type Layout, type PinId } from "./layout";
import { PersonAvatar, PersonCursor } from "./PersonCursor";
import { FINDING_IDS, placeVars, STORY_PINS, storyAt, type Story } from "./story";
import s from "./Busywork.module.css";

const AGENT_COLOR_INDEX: Readonly<Record<string, number>> = {
  "Data Privacy": 5,
  "Mobile Inspector": 2,
  Accessibility: 3,
};

/** The agent's cursor color: distinct per QA agent across the canvas. */
function agentColor(who: string) {
  if (who in AGENT_COLOR_INDEX) return cursorColor(AGENT_COLOR_INDEX[who]);
  const index = HERO_AGENTS.indexOf(who);
  return cursorColor(index < 0 ? 0 : index);
}

/** How many fixes the AI agent makes: the numbers on the page all read this. */
const FIX_COUNT = FINDING_IDS.length;

/** The finished picture: what the server renders and reduced motion keeps. */
const FINAL = storyAt(1);

/** The phone layout's media query: the style's one breakpoint. */
const PHONE_QUERY = "(max-width: 1023px)";

/** Scroll windows for the two connecting rails in Track C (Review -> Fix -> Recheck). */
const RAIL_SEGMENTS = [
  { from: 0, span: 0.35 },
  { from: 0.35, span: 0.33 },
] as const;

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

/** Crisp robot icon for AI QA agent comments and pins so they separate from humans at a glance. */
function RobotIcon({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3.5v2.5" />
      <circle cx="12" cy="2.6" r="1.1" fill="currentColor" stroke="none" />
      <rect x="4" y="6" width="16" height="13" rx="3.5" />
      <circle cx="9.2" cy="12" r="1.35" fill="currentColor" stroke="none" />
      <circle cx="14.8" cy="12" r="1.35" fill="currentColor" stroke="none" />
      <path d="M9.5 15.6h5" />
    </svg>
  );
}

/** Continuous loop icon for the post-deploy repeat badge. */
function LoopIcon({ size = 11 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M13.5 8a5.5 5.5 0 1 1-1.6-3.9" />
      <path d="M13.5 2.5v3h-3" />
    </svg>
  );
}

/**
 * The sample page's wireframe blocks, keyed by id. The page draws them, and
 * the intro's overlay draws a twin of each that flies in from the hero part
 * it stands for (./heroScan): the same id, the same classes.
 */
const WIRES: readonly { id: string; className: string }[] = [
  { id: "logo", className: s.wLogo },
  { id: "link1", className: `${s.wLink} ${s.wLink1}` },
  { id: "link2", className: `${s.wLink} ${s.wLink2}` },
  { id: "link3", className: `${s.wLink} ${s.wLink3}` },
  { id: "navBtn", className: s.wNavBtn },
  { id: "head1", className: s.wHead1 },
  { id: "head2", className: s.wHead2 },
  { id: "head3", className: s.wHead3 },
  { id: "text1", className: s.wText1 },
  { id: "text2", className: s.wText2 },
  { id: "input", className: s.wInput },
  { id: "button", className: s.wButton },
  ...[1, 2, 3, 4, 5, 6, 7].map((n) => ({ id: `chip${n}`, className: `${s.wChip} ${s[`wChip${n}`]}` })),
  { id: "proof", className: s.wProof },
  { id: "card1", className: `${s.wCard} ${s.wCard1}` },
  { id: "card2", className: `${s.wCard} ${s.wCard2}` },
  { id: "card3", className: `${s.wCard} ${s.wCard3}` },
];

/** The sample page: the hero it was scanned from, as gray wireframe blocks, with WCAG pass tags once fixed. Decorative. */
function SamplePage() {
  return (
    <div className={s.page} aria-hidden="true">
      {WIRES.map((wire) => (
        <span key={wire.id} className={`${s.wire} ${wire.className}`} data-wire={wire.id} />
      ))}
      <span className={`${s.altTag} ${s.alt1}`}>{BUSYWORK_WCAG_TAG}</span>
      <span className={`${s.altTag} ${s.alt2}`}>{BUSYWORK_WCAG_TAG}</span>
      <span className={`${s.altTag} ${s.alt3}`}>{BUSYWORK_WCAG_TAG}</span>
    </div>
  );
}

/**
 * The intro's layer over the whole stage: the scan line, with its label, and
 * a twin of every page block (placed and moved by ./heroScan). Decorative.
 */
function ScanLayer() {
  return (
    <div className={s.morph} data-morph="" aria-hidden="true">
      <span className={s.beam} data-beam="">
        <span className={s.beamLabel}>{BUSYWORK_SCAN_LABEL}</span>
      </span>
      {WIRES.map((wire, index) => (
        <span
          key={wire.id}
          className={`${s.wire} ${wire.className} ${s.twin}`}
          data-twin={wire.id}
          style={{ "--i": index % 6 } as CSSProperties}
        />
      ))}
      <canvas className={s.dust} data-dust="" />
    </div>
  );
}

/**
 * One comment on the page: the click ring, a visible comment pin marker on
 * the element, the comment bubble (distinct blue robot bubble for QA agents,
 * crisp white photo bubble for humans), and what it shrinks to once handled.
 */
function Pin({
  id,
  who,
  face,
  tone,
  children,
}: {
  id: PinId;
  who: string;
  face?: ReactNode;
  tone: string;
  children: ReactNode;
}) {
  const team = Boolean(face);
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
      <span className={`${s.pinMarker} ${team ? s.humanPin : s.agentPin}`} aria-hidden="true">
        {team ? <PersonAvatar who={who} size={18} className={s.pinPhoto} /> : <RobotIcon size={12} />}
      </span>
      <div className={s.bubbleAnchor}>
        <div className={s.bubbleWrap}>{children}</div>
        {team ? (
          <span className={s.face}>{face}</span>
        ) : (
          <span className={s.chip}>
            <Check size={12} />
            <span className={s.chipSwap}>
              <span className={s.chipFixed}>{BUSYWORK_CHIPS.fixed}</span>
              <span className={s.chipPassed}>{BUSYWORK_CHIPS.passed}</span>
            </span>
          </span>
        )}
      </div>
      {team ? null : (
        <span className={s.dot}>
          <Check size={12} />
        </span>
      )}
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
 * The hero and the Busywork picture, told by scrolling. One stage holds both
 * and pins (position: sticky, never a scroll lock) once the hero's bottom
 * meets the screen's, so a hero taller than the screen scrolls through first.
 *
 * Intro (./intro, ./heroScan): a scan line runs down the hero and turns what
 * it passes into gray wireframe; the blocks then fly into a browser frame
 * that fades in around them, and the page they make is the sample client
 * site.
 *
 * Then the story, three steps over that page:
 *   1. Human + agent review: agents and people leave comments in the same
 *      frame, taking turns. One list of comments, two kinds of reviewer.
 *   2. Fix with Superflow MCP: an AI agent's panel slides in and
 *      fixes the agents' findings one by one. Each comment shrinks to a
 *      Fixed chip as its line lands and the page changes with it (the
 *      button links, the typo is spelled right, the images get alt tags).
 *      Tone and design go to people. Your cursor presses Approve.
 *   3. Recheck: the panel leaves, a line sweeps down the page, each Fixed
 *      chip turns Passed as the line reaches it, and the summary lands.
 * The progress bar above says which step you are on, and each step scrolls
 * to itself when clicked. Scrolling back up plays it all backward.
 *
 * Every state is a pure function of scroll progress. A passive,
 * rAF-throttled scroll listener, bound only while the stage is on screen,
 * writes transforms, clip-paths and a few custom properties, and flips data
 * attributes when the state changes; CSS transitions do the rest. Never
 * React state.
 *
 * The server renders the hero, then the finished picture below it with
 * nothing pinned, which is also what reduced motion and no JavaScript keep.
 * The comments and the panel are real text, so a screen reader reads the
 * whole story.
 */
export default function BusyworkScene({ hero, heading }: { hero?: ReactNode; heading: string }) {
  const { audienceId } = useAudience();
  const example = exampleUseCaseFor(audienceId);
  const trackRef = useRef<HTMLDivElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const track = trackRef.current;
    const sticky = stickyRef.current;
    if (!track || !sticky || prefersReducedMotion()) return undefined;

    const one = <T extends HTMLElement>(selector: string) => track.querySelector<T>(selector);
    const all = (selector: string) => Array.from(track.querySelectorAll<HTMLElement>(selector));
    const story = one("[data-story]");
    const scene = one("[data-scene]");
    const bar = one("[data-steps]");
    const panel = one("[data-panel]");
    const approve = one("[data-approve]");
    const scan = one("[data-scan]");
    const summary = one("[data-summary]");
    const morphLayer = one("[data-morph]");
    if (!story || !scene || !bar || !panel || !approve || !scan || !summary || !morphLayer) return undefined;
    const pins = all("[data-pin]");
    const lines = all("[data-line]");
    const cursors = all("[data-cursor]");
    const steps = all("[data-step-item]");
    const railFills = Array.from(bar.querySelectorAll<HTMLElement>("[data-rail-fill]"));
    const lastRailScales = railFills.map(() => "");
    const buttons = Array.from(bar.querySelectorAll<HTMLButtonElement>("button[data-goto]"));
    const phone = window.matchMedia(PHONE_QUERY);

    // Arm: lay the picture over the hero and pin them together. Without a
    // hero there is nothing to scan, so the finished picture stays as served.
    track.style.setProperty("--bw-pin", `${TOTAL_SCREENS * 100}svh`);
    track.dataset.armed = "";
    const heroScan = createHeroScan(sticky);
    if (!heroScan) {
      delete track.dataset.armed;
      track.style.removeProperty("--bw-pin");
      return undefined;
    }

    let lastKey = "";
    let lastPhase: IntroPhase | "" = "";
    let lastSweepStr = "";
    let frame = 0;
    let listening = false;
    let dirty = false;
    /** The stage's height (the hero's) and the screen's (the story's own box is one screen tall). */
    let stageH = 0;
    let screenH = 0;
    /** The fixed site nav: the scan line starts below it. */
    const navH = 64;

    const applyStory = (state: Story) => {
      scene.dataset.step = String(state.step);
      scene.dataset.fixed = state.fixed.join(" ");
      steps.forEach((item, index) => {
        const n = index + 1;
        item.dataset.state = n < state.step ? "done" : n === state.step ? "current" : "next";
        if (n === state.step) item.setAttribute("aria-current", "step");
        else item.removeAttribute("aria-current");
      });
      for (const pin of pins) {
        const stage = state.pins[pin.dataset.pin as PinId];
        if (stage) pin.dataset.stage = stage;
      }
      panel.toggleAttribute("data-off", !state.panel);
      for (const line of lines) line.toggleAttribute("data-off", !state.lines[line.dataset.line as keyof Story["lines"]]);
      approve.toggleAttribute("data-wait", !state.approved);
      scan.toggleAttribute("data-on", state.scanning);
      summary.toggleAttribute("data-off", !state.summary);
      scene.toggleAttribute("data-done", state.summary);
      for (const cursor of cursors) {
        const place = state.cursors[cursor.dataset.cursor as CursorId];
        if (!place) continue;
        cursor.toggleAttribute("data-off", !place.on);
        for (const [name, value] of Object.entries(placeVars(place.at))) cursor.style.setProperty(name, value);
      }
    };

    /** Sizes the track and the pin from the stage (the hero) and the screen. */
    const layout = () => {
      stageH = sticky.offsetHeight;
      screenH = story.offsetHeight;
      track.style.setProperty("--bw-stage", `${stageH}px`);
      sticky.style.setProperty("--bw-top", `${Math.min(0, screenH - stageH)}px`);
      heroScan.measure();
    };

    /** Scroll before the stage pins (the hero below the first screen), in px. */
    const before = () => Math.max(0, stageH - screenH);
    /** Pinned scroll in px: the track's height past the stage's. */
    const range = () => Math.max(1, track.offsetHeight - stageH);
    const whole = () => clamp((-track.getBoundingClientRect().top - before()) / range(), 0, 1);

    /** Auto-settle if the reader stops mid-transition (scan or morph wireframe). */
    const SETTLE_IDLE_MS = 360;
    const SETTLE_DURATION_MS = 420;
    let idleTimer: number | null = null;
    let autoRaf = 0;
    let autoScrolling = false;
    let pointerHeld = false;
    let lastScrollY = window.scrollY;
    let scrollDir = 1;

    const clearIdle = () => {
      if (idleTimer !== null) {
        window.clearTimeout(idleTimer);
        idleTimer = null;
      }
    };

    const cancelAutoScroll = () => {
      clearIdle();
      if (autoRaf) {
        window.cancelAnimationFrame(autoRaf);
        autoRaf = 0;
      }
      autoScrolling = false;
    };

    const animateScrollTo = (targetY: number) => {
      cancelAutoScroll();
      const startY = window.scrollY;
      const delta = Math.round(targetY) - startY;
      if (Math.abs(delta) < 2) return;
      const startTime = performance.now();
      autoScrolling = true;

      const tick = (now: number) => {
        const t = clamp((now - startTime) / SETTLE_DURATION_MS, 0, 1);
        const eased = 1 - Math.pow(1 - t, 3);
        window.scrollTo(0, Math.round(startY + delta * eased));
        if (t < 1) {
          autoRaf = window.requestAnimationFrame(tick);
        } else {
          autoRaf = 0;
          autoScrolling = false;
        }
      };
      autoRaf = window.requestAnimationFrame(tick);
    };

    const settleIfMidIntro = () => {
      idleTimer = null;
      if (pointerHeld || autoScrolling) return;
      const { q } = splitProgress(whole());
      if (q <= 0.02 || q >= 0.99) return;
      const trackTop = window.scrollY + track.getBoundingClientRect().top + before();
      const finishForward = scrollDir >= 0 || q >= 0.4;
      const targetWhole = finishForward ? storyToWhole(0.05) : 0;
      animateScrollTo(trackTop + targetWhole * range());
    };

    const update = () => {
      frame = 0;
      if (dirty) {
        dirty = false;
        layout();
        lastKey = "";
      }
      const { q, p } = splitProgress(whole());
      const phase = introPhase(q);
      if (phase !== lastPhase) {
        // The hero may have moved at rest (fonts, a dragged headline).
        if (lastPhase === "rest") heroScan.measure();
        sticky.dataset.intro = phase;
        lastPhase = phase;
      }
      heroScan.draw(q, phase, before() + navH, stageH);

      if (!autoScrolling && !pointerHeld && q > 0.02 && q < 0.99) {
        clearIdle();
        idleTimer = window.setTimeout(settleIfMidIntro, SETTLE_IDLE_MS);
      }

      const layoutName: Layout = phone.matches ? "m" : "d";
      const state = storyAt(p, layoutName);
      for (let idx = 0; idx < railFills.length; idx += 1) {
        const seg = RAIL_SEGMENTS[idx];
        if (!seg) continue;
        const fill = clamp((p - seg.from) / seg.span, 0, 1);
        const str = `scaleX(${fill.toFixed(3)})`;
        if (str !== lastRailScales[idx]) {
          lastRailScales[idx] = str;
          railFills[idx].style.transform = str;
        }
      }
      const sweepStr = `translateY(${((state.sweep - 1) * 100).toFixed(2)}%)`;
      if (sweepStr !== lastSweepStr) {
        lastSweepStr = sweepStr;
        scan.style.transform = sweepStr;
      }
      if (state.key === lastKey) return;
      lastKey = state.key;
      applyStory(state);
    };
    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    const relayout = () => {
      dirty = true;
      schedule();
    };

    const onScroll = () => {
      const y = window.scrollY;
      if (y !== lastScrollY) {
        if (!autoScrolling) scrollDir = y > lastScrollY ? 1 : -1;
        lastScrollY = y;
      }
      if (!autoScrolling) clearIdle();
      schedule();
    };

    const onPointerDown = () => {
      pointerHeld = true;
      cancelAutoScroll();
    };

    const onPointerUp = () => {
      pointerHeld = false;
      schedule();
    };

    const onUserInterrupt = () => {
      if (autoScrolling) cancelAutoScroll();
    };

    const goTo = (event: MouseEvent) => {
      cancelAutoScroll();
      const target = STEP_TARGETS[Number((event.currentTarget as HTMLElement).dataset.goto)];
      if (target === undefined) return;
      const top = window.scrollY + track.getBoundingClientRect().top + before() + storyToWhole(target) * range();
      window.scrollTo({ top: Math.round(top), behavior: "smooth" });
    };

    // Jump to the state for where the page is, with transitions off for
    // that first frame so nothing plays on load.
    scene.dataset.instant = "";
    morphLayer.dataset.instant = "";
    layout();
    update();
    let settle = window.requestAnimationFrame(() => {
      settle = window.requestAnimationFrame(() => {
        delete scene.dataset.instant;
        delete morphLayer.dataset.instant;
      });
    });
    for (const button of buttons) {
      button.disabled = false;
      button.addEventListener("click", goTo);
    }

    phone.addEventListener("change", relayout);
    const resized = new ResizeObserver(relayout);
    resized.observe(sticky);

    const listen = (on: boolean) => {
      if (on === listening) return;
      listening = on;
      if (on) {
        window.addEventListener("scroll", onScroll, { passive: true });
        window.addEventListener("resize", relayout, { passive: true });
        window.addEventListener("wheel", onUserInterrupt, { passive: true });
        window.addEventListener("touchstart", onPointerDown, { passive: true });
        window.addEventListener("touchend", onPointerUp, { passive: true });
        window.addEventListener("pointerdown", onPointerDown, { passive: true });
        window.addEventListener("pointerup", onPointerUp, { passive: true });
        window.addEventListener("keydown", onUserInterrupt);
      } else {
        cancelAutoScroll();
        window.removeEventListener("scroll", onScroll);
        window.removeEventListener("resize", relayout);
        window.removeEventListener("wheel", onUserInterrupt);
        window.removeEventListener("touchstart", onPointerDown);
        window.removeEventListener("touchend", onPointerUp);
        window.removeEventListener("pointerdown", onPointerDown);
        window.removeEventListener("pointerup", onPointerUp);
        window.removeEventListener("keydown", onUserInterrupt);
      }
    };
    // Off screen, stop listening, after one last update so a fast scroll
    // past still leaves the story at its start or its end.
    const stopWatching = watchVisibility(track, (visible) => {
      track.toggleAttribute("data-visible", visible);
      listen(visible);
      schedule();
    });

    return () => {
      stopWatching();
      listen(false);
      cancelAutoScroll();
      resized.disconnect();
      phone.removeEventListener("change", relayout);
      window.cancelAnimationFrame(frame);
      window.cancelAnimationFrame(settle);
      for (const button of buttons) {
        button.removeEventListener("click", goTo);
        button.disabled = true;
      }
      heroScan.reset();
      delete track.dataset.armed;
      delete track.dataset.visible;
      delete scene.dataset.instant;
      delete morphLayer.dataset.instant;
      delete sticky.dataset.intro;
      track.style.removeProperty("--bw-pin");
      track.style.removeProperty("--bw-stage");
      sticky.style.removeProperty("--bw-top");
      scan.style.removeProperty("transform");
    };
  }, []);

  try {
    return (
      <div ref={trackRef} className={s.track}>
        <div ref={stickyRef} className={s.sticky}>
          {hero}
          <section id="busywork" className={s.section} data-story="" aria-labelledby="busywork-heading">
            <DottedGrid trail className={s.grid} />
            <div className={s.scene} data-scene="" data-step={FINAL.step} data-fixed={FINAL.fixed.join(" ")} data-done="">
              <div className={s.flowWrap}>
                <div className={s.flowHead}>
                  <h2 id="busywork-heading" className={s.flowHeading}>
                    {heading}
                  </h2>
                  <span className={s.loopBadge}>
                    <LoopIcon size={11} />
                    <span>{BUSYWORK_LOOP_LABEL}</span>
                  </span>
                </div>

                <ol className={s.steps} data-steps="">
                  {BUSYWORK_STEPS.map((label, index) => {
                    const n = index + 1;
                    const state = n < FINAL.step ? "done" : n === FINAL.step ? "current" : "next";
                    const seg = RAIL_SEGMENTS[index];
                    return (
                      <Fragment key={label.full}>
                        <li
                          className={s.step}
                          data-step-item=""
                          data-state={state}
                          aria-current={state === "current" ? "step" : undefined}
                        >
                          <button type="button" className={s.stepButton} data-goto={index} disabled>
                            <span className={s.stepDot} aria-hidden="true">
                              <span className={s.stepCheck}>
                                <Check size={10} />
                              </span>
                            </span>
                            <span className={s.stepFull}>{label.full}</span>
                            <span className={s.stepShort} aria-hidden="true">
                              {label.short}
                            </span>
                          </button>
                        </li>
                        {seg ? (
                          <li className={s.flowRail} aria-hidden="true">
                            <span className={s.flowFill} data-rail-fill="" />
                          </li>
                        ) : null}
                      </Fragment>
                    );
                  })}
                </ol>
              </div>

              <div className={s.canvas}>
                <BrowserFrame skeleton="none" className={s.frame} style={{ width: "100%" }}>
                  <SamplePage />
                </BrowserFrame>
                <div className={s.url} aria-hidden="true">
                  <span className={s.urlDomain}>{example.busyworkUrl}</span>
                  <span className={s.siteQueue}>{example.busyworkQueue}</span>
                </div>

                <div className={s.scanClip} aria-hidden="true">
                  <span className={s.scan} data-scan="" />
                </div>

                <ul className={s.pins} aria-label={example.busyworkUrl}>
                  {STORY_PINS.map(({ id, pin }) => {
                    const team = pin.by === "team";
                    const dynamicText = example.busyworkPins[id]?.text ?? pin.text;
                    return (
                      <Pin
                        key={id}
                        id={id}
                        who={pin.who}
                        face={team ? <PersonAvatar who={pin.who} size={32} className={s.facePhoto} /> : undefined}
                        tone={team ? "var(--v2-ink)" : "var(--v2-blue)"}
                      >
                        {team ? (
                          <CommentBubble
                            author={pin.who}
                            avatar={<PersonAvatar who={pin.who} size={30} className={s.bubblePhoto} />}
                            time={BUBBLE_TIME_NOW}
                            width="auto"
                            className={`${s.bubble} ${s.humanBubble}`}
                          >
                            {dynamicText}
                          </CommentBubble>
                        ) : (
                          <CommentBubble
                            author={pin.who}
                            agent={pin.who}
                            badge={BUSYWORK_AGENT_BADGE}
                            avatar={
                              <span className={s.robotAvatar}>
                                <RobotIcon size={16} />
                              </span>
                            }
                            time={BUBBLE_TIME_NOW}
                            width="auto"
                            className={`${s.bubble} ${s.agentBubble}`}
                          >
                            {dynamicText}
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
                        {example.busyworkFixLines[id]}
                      </li>
                    ))}
                    <li className={`${s.fixLine} ${s.teamLine}`} data-line="team">
                      <span className={s.tick}>
                        <HandOn size={9} />
                      </span>
                      {example.busyworkTeamLine}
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
          </section>
          <ScanLayer />
        </div>
      </div>
    );
  } catch {
    return null;
  }
}
