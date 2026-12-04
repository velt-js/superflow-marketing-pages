"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { AsanaMark, ClickUpMark, SlackMark, WebflowMark, WordPressMark } from "@/components/integration-2026/IntegrationBrandMarks";
import { HERO_AGENTS } from "@/components/new-home-stack-4-dec/content";
import { AgentCursor, cursorColor } from "../primitives/AgentCursor";
import { AppTile } from "../primitives/AppTile";
import { BrowserFrame } from "../primitives/BrowserFrame";
import { CommentBubble } from "../primitives/CommentBubble";
import { easeInOutSine, prefersReducedMotion, watchVisibility } from "../primitives/motion";
import { BUBBLE_TIME_NOW, HERO_FINDINGS, HERO_TOGGLE_LABEL } from "../content";
import {
  CURSOR_REACH,
  CURSOR_WAYPOINTS,
  SCENE_CURSORS,
  SCENE_PIECES,
  type PhonePlace,
  type ScenePiece,
} from "./scene";
import s from "./Hero.module.css";

const APP_ICONS: Record<string, ReactNode> = {
  slack: <SlackMark size={30} />,
  wordpress: <WordPressMark size={30} />,
  webflow: <WebflowMark size={30} />,
  clickup: <ClickUpMark size={30} />,
  asana: <AsanaMark size={30} />,
};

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

/** The custom properties that place a piece on desktop and on phones. */
function placeVars(x: number, y: number, phone: PhonePlace, at: number, tilt = 0, index = 0): CSSProperties {
  return {
    "--x": `${x}%`,
    "--y": `${y}%`,
    "--px": phone ? `${phone.x}%` : "0%",
    "--pt": phone && phone.top !== undefined ? `${phone.top}px` : "auto",
    "--pb": phone && phone.bottom !== undefined ? `${phone.bottom}px` : "auto",
    "--at": `${at}ms`,
    "--tilt": `${tilt}deg`,
    // Idle float: each piece bobs on its own period, out of step with the rest.
    "--fd": `${fixed(7 + noise(index + 1) * 3)}s`,
    "--fdelay": `${fixed(-noise(index + 7) * 8)}s`,
    "--fx": `${fixed((noise(index + 3) - 0.5) * 5)}px`,
    "--fy": `${fixed(-6 - noise(index + 5) * 2)}px`,
    "--fr": `${fixed((noise(index + 9) - 0.5) * 1.6)}deg`,
  } as CSSProperties;
}

function Piece({ piece, index }: { piece: ScenePiece; index: number }) {
  const style = placeVars(piece.x, piece.y, piece.phone, piece.at, piece.tilt, index);
  const kindClass = piece.kind === "tile" ? s.popIn : s.riseIn;
  return (
    <div className={`${s.piece} ${kindClass} ${piece.phone ? "" : s.desktopOnly}`} style={style}>
      <div className={s.float}>
        {piece.kind === "frame" ? (
          <BrowserFrame skeleton={piece.skeleton} style={{ width: piece.width }} />
        ) : piece.kind === "tile" ? (
          <AppTile>{APP_ICONS[piece.app]}</AppTile>
        ) : piece.kind === "bubble" ? (
          <Bubble finding={piece.finding} />
        ) : (
          <span className={s.toggle}>
            {HERO_TOGGLE_LABEL}
            <span className={s.switch} />
          </span>
        )}
      </div>
    </div>
  );
}

function Bubble({ finding }: { finding: number }) {
  const pin = HERO_FINDINGS[finding];
  if (!pin) return null;
  return (
    <CommentBubble author={pin.who} agent={pin.who} time={BUBBLE_TIME_NOW}>
      {pin.text}
    </CommentBubble>
  );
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
 * The picture around the hero headline: wireframe browsers, app tiles,
 * agent findings as comment bubbles, a toggle, and the seven agents as
 * multiplayer cursors that drift between waypoints and click.
 *
 * `layer="back"` draws the still pieces (behind the words); `layer="front"`
 * draws the cursors (above them, never catching the pointer). Both are
 * decorative and hidden from screen readers; the words say it all.
 *
 * Motion: pieces fade or pop in on load (CSS, base style is the end state),
 * then bob slowly (CSS keyframes, paused off screen). Cursors move from one
 * rAF loop that writes transforms to refs, paused while the hero is off
 * screen. Reduced motion: no entrance, no bob, cursors rest at home.
 */
export default function HeroScene({ layer }: { layer: "back" | "front" }) {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;
    const hero = root.parentElement ?? root;

    if (layer === "back") {
      // Floats are CSS; only pause them while the hero is off screen.
      return watchVisibility(hero, (visible) => {
        if (visible) delete root.dataset.paused;
        else root.dataset.paused = "";
      });
    }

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
  }, [layer]);

  try {
    if (layer === "back") {
      return (
        <div ref={rootRef} className={s.sceneBack} aria-hidden="true">
          {SCENE_PIECES.map((piece, index) => (
            <Piece key={`${piece.kind}-${index}`} piece={piece} index={index} />
          ))}
        </div>
      );
    }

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
