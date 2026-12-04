"use client";

import { useEffect, useRef } from "react";
import { ShopifyMark, WebflowMark, WordPressMark } from "@/components/integration-2026/IntegrationBrandMarks";
import { HERO_AGENTS } from "@/components/new-home-stack-4-dec/content";
import { PAID_SITE_TIER } from "@/components/pricing-2026/site-agents-data";
import {
  AgentCursor,
  AppTile,
  BrowserFrame,
  DotPattern,
  Reveal,
  cursorColor,
  easeInOutSine,
  prefersReducedMotion,
  watchVisibility,
} from "../../primitives";
import s from "./Ask.module.css";

/** The agent that tours the sites: the first of the hero's agents, in its hero color. */
const TOUR_AGENT = 0;

/**
 * Where the cursor goes, in the stage's own 525x560 box (px). It visits each
 * site in turn and rests on the CMS tiles; the first point is its home, where
 * it sits still under reduced motion.
 */
const TOUR: readonly { x: number; y: number }[] = [
  { x: 372, y: 214 },
  { x: 150, y: 118 },
  { x: 236, y: 300 },
  { x: 122, y: 432 },
  { x: 446, y: 440 },
  { x: 318, y: 176 },
  { x: 54, y: 290 },
  { x: 214, y: 488 },
  { x: 470, y: 80 },
  { x: 404, y: 330 },
];

/** Move time of a leg (ms), as on the hero: about 1.5s, a little longer on odd legs. */
function legMove(leg: number): number {
  return 1500 + (leg % 2 ? 180 : 0);
}

/** Rest after a leg (ms): 420 to 700, varied but the same on every visit. */
function legPause(leg: number): number {
  return 420 + ((leg * 97) % 281);
}

/** How long the click dip lasts (ms). */
const CLICK_MS = 220;
/** The tour starts this long after the collage first comes on screen, once the pieces have landed (ms). */
const TOUR_DELAY_MS = 1200;

/**
 * The contact band's collage, made from our own pieces: the paid price in
 * huge outline type, three client sites as wireframe browsers, the CMS tiles
 * they are built on, and one agent cursor touring them and clicking, on a dot
 * pattern that brightens around the pointer. Decorative: the heading beside
 * it says it all.
 *
 * Motion: the pieces rise and pop in once when the collage comes into view
 * (Reveal, so no JS and reduced motion show them in place). Then the cursor
 * tours, from one rAF loop writing a transform to its wrapper, paused while
 * the collage is off screen and never started with reduced motion. Phones
 * draw the same stage at 0.66 scale.
 */
export default function AskCollage() {
  const rootRef = useRef<HTMLDivElement>(null);
  const moverRef = useRef<HTMLDivElement>(null);
  const cursorRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const mover = moverRef.current;
    const cursor = cursorRef.current;
    if (!root || !mover || !cursor || prefersReducedMotion()) return undefined;

    const home = TOUR[0] ?? { x: 0, y: 0 };
    let clock = -TOUR_DELAY_MS;
    let last = 0;
    let frame = 0;
    let leg = 0;
    let legStart = 0;
    let from = home;
    let clicking = false;

    const tick = (now: number) => {
      // A private clock, so a pause off screen does not make the cursor jump.
      clock += last ? Math.min(now - last, 64) : 16;
      last = now;
      if (clock >= 0) {
        let move = legMove(leg);
        let pause = legPause(leg);
        while (clock - legStart >= move + pause) {
          from = TOUR[(leg + 1) % TOUR.length] ?? from;
          legStart += move + pause;
          leg += 1;
          move = legMove(leg);
          pause = legPause(leg);
        }
        const elapsed = clock - legStart;
        const to = TOUR[(leg + 1) % TOUR.length] ?? from;
        const t = easeInOutSine(Math.min(1, elapsed / move));
        const x = from.x + (to.x - from.x) * t - home.x;
        const y = from.y + (to.y - from.y) * t - home.y;
        mover.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;

        // Click on every other stop, just after arriving.
        const click = leg % 2 === 1 && elapsed >= move && elapsed < move + CLICK_MS;
        if (click !== clicking) {
          clicking = click;
          if (click) cursor.dataset.click = "";
          else delete cursor.dataset.click;
        }
      }
      frame = window.requestAnimationFrame(tick);
    };

    const run = (on: boolean) => {
      window.cancelAnimationFrame(frame);
      frame = 0;
      last = 0;
      if (on) frame = window.requestAnimationFrame(tick);
    };
    const stopWatching = watchVisibility(root, run);

    return () => {
      stopWatching();
      window.cancelAnimationFrame(frame);
      mover.style.transform = "";
      delete cursor.dataset.click;
    };
  }, []);

  const agent = HERO_AGENTS[TOUR_AGENT];
  const home = TOUR[0] ?? { x: 0, y: 0 };

  try {
    return (
      <div ref={rootRef} className={s.collage} aria-hidden="true">
        <DotPattern spotlight />
        <div className={s.stage}>
          <Reveal className={`${s.piece} ${s.outlinePrice}`} delay={0}>
            <span className={s.outlineText}>{PAID_SITE_TIER.price}</span>
          </Reveal>

          <Reveal className={s.piece} style={{ left: 8, top: 26 }} delay={120}>
            <BrowserFrame skeleton="page" className={s.frame} style={{ width: 270, rotate: "-4deg" }} />
          </Reveal>
          <Reveal className={s.piece} style={{ left: 290, top: 128 }} delay={240}>
            <BrowserFrame skeleton="list" className={s.frame} style={{ width: 220, rotate: "5deg" }} />
          </Reveal>
          <Reveal className={s.piece} style={{ left: 74, top: 334 }} delay={360}>
            <BrowserFrame skeleton="page" className={s.frame} style={{ width: 250, rotate: "3deg" }} />
          </Reveal>

          <Reveal variant="pop" className={s.piece} style={{ left: 0, top: 236 }} delay={300}>
            <AppTile style={{ rotate: "-6deg" }}>
              <WebflowMark size={30} />
            </AppTile>
          </Reveal>
          <Reveal variant="pop" className={s.piece} style={{ left: 440, top: 34 }} delay={420}>
            <AppTile style={{ rotate: "5deg" }}>
              <WordPressMark size={30} />
            </AppTile>
          </Reveal>
          <Reveal variant="pop" className={s.piece} style={{ left: 420, top: 410 }} delay={540}>
            <AppTile style={{ rotate: "-4deg" }}>
              <ShopifyMark size={30} />
            </AppTile>
          </Reveal>

          {agent ? (
            <div className={s.piece} style={{ left: home.x, top: home.y }}>
              <div ref={moverRef} className={s.mover}>
                <AgentCursor ref={cursorRef} name={agent} color={cursorColor(TOUR_AGENT)} />
              </div>
            </div>
          ) : null}
        </div>
      </div>
    );
  } catch {
    return null;
  }
}
