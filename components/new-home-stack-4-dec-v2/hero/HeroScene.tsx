"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { HERO_AGENTS } from "@/components/new-home-stack-4-dec/content";
import { AgentCursor, cursorColor } from "../primitives/AgentCursor";
import { easeInOutSine, prefersReducedMotion, watchVisibility } from "../primitives/motion";
import { CURSOR_REACH, CURSOR_WAYPOINTS, SCENE_CURSORS, type PhonePlace } from "./scene";
import s from "./Hero.module.css";

/** How long the click (arrow dip) lasts at a waypoint (ms). */
const CLICK_MS = 220;
/** Phones draw the picture at this scale and shrink the cursor paths to match. */
const PHONE_SCALE = 0.6;
const PHONE_QUERY = "(max-width: 1023px)";

/**
 * Deterministic 0..1 noise, so the paths are the same on every visit. Rounded
 * to three places: Math.sin can differ in its last digits between the server
 * and the browser, and these values land in server-rendered styles.
 */
function noise(seed: number): number {
  const value = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return Math.round((value - Math.floor(value)) * 1000) / 1000;
}

/** A number for a style value: two decimals, so server and browser agree. */
function fixed(value: number): string {
  return value.toFixed(2);
}

/** The custom properties that place a cursor on desktop and on phones. */
function placeVars(x: number, y: number, phone: PhonePlace, at: number): CSSProperties {
  return {
    "--x": `${x}%`,
    "--y": `${y}%`,
    "--px": phone ? `${phone.x}%` : "0%",
    "--pt": phone && phone.top !== undefined ? `${phone.top}px` : "auto",
    "--pb": phone && phone.bottom !== undefined ? `${phone.bottom}px` : "auto",
    "--at": `${at}ms`,
  } as CSSProperties;
}

type Track = {
  mover: HTMLElement;
  cursor: HTMLElement;
  points: { x: number; y: number }[];
  leg: number;
  legStart: number;
  from: { x: number; y: number };
  clicking: boolean;
};

/** Move time of a leg (ms): 1500 + 130 per cursor, +180 on odd legs. */
function legMove(cursor: number, leg: number): number {
  return 1500 + 130 * cursor + (leg % 2 ? 180 : 0);
}

/** Rest time after a leg (ms): 420 to 700. */
function legPause(cursor: number, leg: number): number {
  return 420 + noise(cursor * 31 + leg) * 280;
}

/**
 * The agents around the hero headline: two multiplayer cursors on desktop
 * that drift between waypoints and click, above the words but never
 * catching the pointer. Decorative and hidden from screen readers; the
 * words say it all.
 *
 * Motion: each cursor fades in on load (CSS, base style is the end state),
 * then moves from one rAF loop that writes transforms to refs, paused while
 * the hero is off screen. Reduced motion: no entrance, cursors rest at home.
 */
export default function HeroScene() {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;
    const hero = root.parentElement ?? root;
    if (prefersReducedMotion()) return undefined;

    const movers = Array.from(root.querySelectorAll<HTMLElement>("[data-v2-mover]"));
    const phone = window.matchMedia(PHONE_QUERY);
    const tracks: Track[] = movers.map((mover, index) => {
      const points = Array.from({ length: CURSOR_WAYPOINTS }, (_, step) => ({
        x: (noise(index * 17 + step * 3 + 1) - 0.5) * 2 * CURSOR_REACH.x,
        y: (noise(index * 23 + step * 5 + 2) - 0.5) * 2 * CURSOR_REACH.y,
      }));
      return {
        mover,
        cursor: (mover.firstElementChild as HTMLElement | null) ?? mover,
        points,
        leg: 0,
        legStart: Number(mover.dataset.at ?? 0),
        from: { x: 0, y: 0 },
        clicking: false,
      };
    });

    let clock = 0;
    let last = 0;
    let frame = 0;

    const tick = (now: number) => {
      // Advance a private clock, so a pause off screen does not make the
      // cursors jump when they come back.
      clock += last ? Math.min(now - last, 64) : 16;
      last = now;
      const scale = phone.matches ? PHONE_SCALE : 1;

      tracks.forEach((track, index) => {
        let move = legMove(index, track.leg);
        let pause = legPause(index, track.leg);
        // Finish any legs that ended since the last frame.
        while (clock - track.legStart >= move + pause) {
          track.from = track.points[track.leg % track.points.length] ?? track.from;
          track.legStart += move + pause;
          track.leg += 1;
          move = legMove(index, track.leg);
          pause = legPause(index, track.leg);
        }
        const elapsed = clock - track.legStart;
        if (elapsed < 0) return;
        const to = track.points[track.leg % track.points.length] ?? track.from;
        const t = easeInOutSine(Math.min(1, elapsed / move));
        const x = (track.from.x + (to.x - track.from.x) * t) * scale;
        const y = (track.from.y + (to.y - track.from.y) * t) * scale;
        track.mover.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;

        // Click on every other waypoint, just after arriving.
        const clicking = track.leg % 2 === 1 && elapsed >= move && elapsed < move + CLICK_MS;
        if (clicking !== track.clicking) {
          track.clicking = clicking;
          if (clicking) track.cursor.dataset.click = "";
          else delete track.cursor.dataset.click;
        }
      });
      frame = window.requestAnimationFrame(tick);
    };

    const run = (on: boolean) => {
      window.cancelAnimationFrame(frame);
      frame = 0;
      last = 0;
      if (on) frame = window.requestAnimationFrame(tick);
    };
    const stopWatching = watchVisibility(hero, run);

    return () => {
      stopWatching();
      window.cancelAnimationFrame(frame);
    };
  }, []);

  try {
    return (
      <div ref={rootRef} className={s.sceneFront} aria-hidden="true">
        {SCENE_CURSORS.map((cursor, index) => {
          const name = HERO_AGENTS[index];
          if (!name || cursor.off) return null;
          return (
            <div
              key={name}
              className={`${s.piece} ${s.cursorIn} ${cursor.phone ? "" : s.desktopOnly}`}
              style={placeVars(cursor.x, cursor.y, cursor.phone, cursor.at)}
            >
              <div className={s.mover} data-v2-mover="" data-at={cursor.at}>
                <AgentCursor name={name} color={cursorColor(index)} />
              </div>
            </div>
          );
        })}
      </div>
    );
  } catch {
    return null;
  }
}
