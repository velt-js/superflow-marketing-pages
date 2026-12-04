"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { HERO_AGENTS, SAMPLE_CLIENT_PERSON, SAMPLE_SITE } from "@/components/new-home-stack-4-dec/content";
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
import { BUSYWORK_CLIENT, BUSYWORK_CLIENT_SAYS, BUSYWORK_STEPS, BUSYWORK_VERDICTS } from "./busywork.content";
import { PIN_SCREENS, PIN_SPOTS, STEP_TARGETS, type CursorId, type PinId, type Verdict } from "./layout";
import { ClientCursor, PersonCursor } from "./PersonCursor";
import { FINAL_VERDICT, FINDINGS, placeVars, storyAt, type Story } from "./story";
import s from "./Busywork.module.css";

/** The agent's cursor color: the same one it wears in the hero. */
function agentColor(who: string) {
  const index = HERO_AGENTS.indexOf(who);
  return cursorColor(index < 0 ? 0 : index);
}

/** "Dana Wells" as "DW", for the client's avatar. */
const CLIENT_INITIALS = SAMPLE_CLIENT_PERSON.split(/\s+/)
  .map((word) => word.charAt(0))
  .join("")
  .slice(0, 2);

/** The finished picture: what the server renders and reduced motion keeps. */
const FINAL = storyAt(1);

/** Where a pin sits and which way its bubble opens, as custom properties. */
function pinStyle(id: PinId, tone: string): CSSProperties {
  const spot = PIN_SPOTS[id];
  return {
    "--dx": `${spot.d.x}%`,
    "--dy": `${spot.d.y}%`,
    "--mx": `${spot.m.x}%`,
    "--my": `${spot.m.y}%`,
    "--tone": tone,
  } as CSSProperties;
}

/** The sample client page, as gray wireframe blocks. Decorative. */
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
    </div>
  );
}

/** The badge a decided comment wears: a check or a cross and the word. */
function VerdictBadge({ verdict }: { verdict: Verdict }) {
  return (
    <span className={s.badge} data-kind={verdict}>
      <svg className={s.badgeIcon} width="10" height="10" viewBox="0 0 10 10" fill="none" aria-hidden="true">
        {verdict === "reject" ? (
          <path d="M2.5 2.5l5 5M7.5 2.5l-5 5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        ) : (
          <path d="M2 5.2l2 2L8 3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        )}
      </svg>
      {BUSYWORK_VERDICTS[verdict]}
    </span>
  );
}

/** One pin: the click ring, the comment and, once decided, its badge. */
function Pin({ id, tone, children }: { id: PinId; tone: string; children: ReactNode }) {
  const spot = PIN_SPOTS[id];
  return (
    <li
      className={s.pin}
      data-pin={id}
      data-side={spot.d.side}
      data-m-side={spot.m.side}
      data-verdict={FINAL_VERDICT[id]}
      style={pinStyle(id, tone)}
    >
      <span className={s.ring} aria-hidden="true" />
      <div className={s.bubbleAnchor}>
        <div className={s.bubbleWrap}>
          {children}
          <VerdictBadge verdict={FINAL_VERDICT[id]} />
        </div>
      </div>
    </li>
  );
}

/** One cursor's layer: the size of the page, moved by its place (see the CSS). */
function Cursor({ id, children }: { id: CursorId; children: ReactNode }) {
  const state = FINAL.cursors[id];
  return (
    <span className={s.cursor} data-cursor={id} data-off={state.on ? undefined : ""} style={placeVars(state.at) as CSSProperties}>
      <span className={s.tip}>{children}</span>
    </span>
  );
}

/**
 * The picture under the Busywork statement, told by scrolling. The stage pins
 * (position: sticky, never a scroll lock) for about two and a quarter screens
 * while the story plays over the sample client site:
 *   1. Agents flag: the agents' cursors come in and drop their findings.
 *   2. Team decides: two people visit the findings and accept most; the
 *      Copywriter rejects the one where the Proofreader flagged the clinic's
 *      own name.
 *   3. Client approves: the client's cursor comes in and leaves the last
 *      comment, approved.
 * The progress bar above says which step you are on, and each step scrolls to
 * itself when clicked. Scrolling back up plays it backward.
 *
 * Every state is a pure function of scroll progress (./story). A passive,
 * rAF-throttled scroll listener, bound only while the stage is on screen,
 * writes `--p` on the bar and flips data attributes when the state changes;
 * CSS transitions do the moving. Never React state.
 *
 * The server renders the finished picture with nothing pinned, which is
 * also what reduced motion and no JavaScript keep. The comments are a real
 * list, so a screen reader reads each one with its badge.
 */
export default function BusyworkScene() {
  const trackRef = useRef<HTMLDivElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const track = trackRef.current;
    const sticky = stickyRef.current;
    if (!track || !sticky || prefersReducedMotion()) return undefined;

    const scene = track.querySelector<HTMLElement>("[data-scene]");
    const bar = track.querySelector<HTMLElement>("[data-steps]");
    if (!scene || !bar) return undefined;
    const pins = Array.from(track.querySelectorAll<HTMLElement>("[data-pin]"));
    const cursors = Array.from(track.querySelectorAll<HTMLElement>("[data-cursor]"));
    const steps = Array.from(bar.querySelectorAll<HTMLElement>("[data-step-item]"));
    const buttons = Array.from(bar.querySelectorAll<HTMLButtonElement>("button[data-goto]"));

    let lastKey = "";
    let frame = 0;
    let listening = false;

    const apply = (story: Story) => {
      scene.dataset.step = String(story.step);
      steps.forEach((item, index) => {
        const n = index + 1;
        item.dataset.state = n < story.step ? "done" : n === story.step ? "current" : "next";
        if (n === story.step) item.setAttribute("aria-current", "step");
        else item.removeAttribute("aria-current");
      });
      for (const pin of pins) {
        const id = pin.dataset.pin as PinId;
        const state = story.pins[id];
        if (!state) continue;
        pin.toggleAttribute("data-hidden", !state.shown);
        pin.dataset.verdict = state.decided ? FINAL_VERDICT[id] : "none";
      }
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
      bar.style.setProperty("--p", p.toFixed(4));
      const story = storyAt(p);
      if (story.key === lastKey) return;
      lastKey = story.key;
      apply(story);
    };
    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };

    const goTo = (event: MouseEvent) => {
      const index = Number((event.currentTarget as HTMLElement).dataset.goto);
      const target = STEP_TARGETS[index];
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
      window.cancelAnimationFrame(frame);
      window.cancelAnimationFrame(settle);
      for (const button of buttons) {
        button.removeEventListener("click", goTo);
        button.disabled = true;
      }
      delete track.dataset.armed;
      delete scene.dataset.instant;
      track.style.removeProperty("--bw-pin");
    };
  }, []);

  try {
    return (
      <div ref={trackRef} className={s.track}>
        <div ref={stickyRef} className={s.sticky}>
          <DottedGrid trail />
          <div className={s.scene} data-scene="" data-step={FINAL.step}>
            <ol className={s.steps} data-steps="" style={{ "--p": 1 } as CSSProperties}>
              {BUSYWORK_STEPS.map((label, index) => {
                const n = index + 1;
                const state = n < FINAL.step ? "done" : n === FINAL.step ? "current" : "next";
                return (
                  <li
                    key={label}
                    className={s.step}
                    data-step-item=""
                    data-state={state}
                    aria-current={state === "current" ? "step" : undefined}
                    style={{ "--i": index } as CSSProperties}
                  >
                    <button type="button" className={s.stepButton} data-goto={index} disabled>
                      <span className={s.stepNum}>{String(n).padStart(2, "0")}</span>
                      <span className={s.stepLabel}>{label}</span>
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

              <ul className={s.pins} aria-label={SAMPLE_SITE}>
                {FINDINGS.map(({ id, pin }) => (
                  <Pin key={id} id={id} tone={`var(--v2-c-${agentColor(pin.who)})`}>
                    <CommentBubble author={pin.who} agent={pin.who} time={BUBBLE_TIME_NOW} width="auto" className={s.bubble}>
                      {pin.text}
                    </CommentBubble>
                  </Pin>
                ))}
                <Pin id="client" tone="var(--v2-blue)">
                  <CommentBubble
                    author={SAMPLE_CLIENT_PERSON}
                    avatar={<span className={s.clientAvatar}>{CLIENT_INITIALS}</span>}
                    time={BUSYWORK_CLIENT}
                    width="auto"
                    className={s.bubble}
                  >
                    {BUSYWORK_CLIENT_SAYS}
                  </CommentBubble>
                </Pin>
              </ul>

              <div className={s.cursors} aria-hidden="true">
                <Cursor id="Link Checker">
                  <AgentCursor name="Link Checker" color={agentColor("Link Checker")} />
                </Cursor>
                <Cursor id="Proofreader">
                  <AgentCursor name="Proofreader" color={agentColor("Proofreader")} />
                </Cursor>
                <Cursor id="Image Inspector">
                  <AgentCursor name="Image Inspector" color={agentColor("Image Inspector")} />
                </Cursor>
                <Cursor id="Copywriter">
                  <PersonCursor who="Copywriter" />
                </Cursor>
                <Cursor id="Designer">
                  <PersonCursor who="Designer" />
                </Cursor>
                <Cursor id="client">
                  <ClientCursor label={BUSYWORK_CLIENT} />
                </Cursor>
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
