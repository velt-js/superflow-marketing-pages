"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import {
  HANDOFF_APPROVED_AT,
  HANDOFF_CLIENT_COMMENT,
  SAMPLE_CLIENT,
  SAMPLE_CLIENT_PERSON,
  SAMPLE_SITE,
} from "@/components/new-home-stack-4-dec/content";
import { AgentCursor, BrowserFrame, CommentBubble, SelectionBox } from "../../primitives";
import { BUBBLE_TIME_NOW } from "../../content";
import {
  APPROVED_BY,
  APPROVED_LABEL,
  APPROVED_PAGE,
  APPROVE_LABEL,
  CLIENT_INITIALS,
  CLIENT_TAG,
} from "./handoff.content";
import { playOnce } from "./playOnce";
import s from "./AtHandoff.module.css";

/**
 * The client's cursor color. Agents own the seven multiplayer colors, so the
 * one person in the picture is drawn in ink: people are ink, agents are color.
 */
const CLIENT_CURSOR_STYLE = { "--v2-cursor": "#1d1d1f", "--v2-cursor-ink": "#ffffff" } as CSSProperties;

/** Story timing (ms from the moment the picture is in view). */
const T = {
  /** Cursor travels from the corner to the page's button. */
  toButton: 1100,
  /** It rests on the button: click, pin, comment. */
  rest: 1300,
  /** Then travels to Approve. */
  toApprove: 950,
  /** Settle after the approval lands. */
  settle: 700,
};

/** Ease of every cursor leg: a soft in-out, like the hero's easeInOutSine. */
const CURSOR_EASE = "cubic-bezier(0.37, 0, 0.63, 1)";

function TickGlyph() {
  return (
    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </svg>
  );
}

/**
 * The At handoff picture. A wireframe of the client's page in a browser; the
 * client's cursor (ink, tagged "Client") comes in, clicks the page's button,
 * and a pin and a comment bubble with the client's question land there. The
 * cursor then moves to the approval card below and clicks Approve: the button
 * fills, the record line with the name and time is written, and a dashed
 * selection frame settles around the card.
 *
 * Plays once when it is in view and holds the last frame, which is the base
 * style (server HTML, no JS and reduced motion all show it). The cursor's path
 * is one WAAPI animation on transform, measured from the DOM so it fits any
 * width; every other change is a CSS transition on transform and opacity.
 */
export default function HandoffPicture({ label }: { label: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return undefined;

    return playOnce(root, ({ cue, show, click, onStop }) => {
      const mover = root.querySelector<HTMLElement>("[data-handoff-cursor]");
      const cursor = mover?.firstElementChild ?? null;
      const button = root.querySelector<HTMLElement>("[data-handoff-target]");
      if (!mover || !button || typeof mover.animate !== "function") {
        show("cursor");
        show("comment");
        show("bubble");
        show("approve");
        return 0;
      }

      // Measure with the cursor at rest (its end place, beside Approve).
      const home = mover.getBoundingClientRect();
      const target = button.getBoundingClientRect();
      const box = root.getBoundingClientRect();
      const toButton = {
        x: target.left + target.width * 0.62 - home.left,
        y: target.top + target.height * 0.55 - home.top,
      };
      const fromCorner = { x: box.right - 24 - home.left, y: box.bottom + 12 - home.top };
      const at = (point: { x: number; y: number }) => `translate3d(${point.x.toFixed(1)}px, ${point.y.toFixed(1)}px, 0)`;

      const total = T.toButton + T.rest + T.toApprove;
      const path = mover.animate(
        [
          { transform: at(fromCorner), offset: 0, easing: CURSOR_EASE },
          { transform: at(toButton), offset: T.toButton / total },
          { transform: at(toButton), offset: (T.toButton + T.rest) / total, easing: CURSOR_EASE },
          { transform: "translate3d(0, 0, 0)", offset: 1 },
        ],
        { duration: total, fill: "both" },
      );
      onStop(() => path.cancel());

      show("cursor");
      cue(T.toButton + 60, () => click(cursor));
      cue(T.toButton + 180, () => show("comment"));
      cue(T.toButton + 360, () => show("bubble"));
      cue(total + 40, () => click(cursor));
      cue(total + 160, () => show("approve"));
      cue(total + T.settle, () => path.cancel());
      return total + T.settle;
    }, { delay: 400 });
  }, []);

  try {
    return (
      <div ref={ref} className={s.picture} role="img" aria-label={label}>
        <div className={s.window} aria-hidden="true">
          <BrowserFrame skeleton="none" className={s.frame}>
            <div className={s.page}>
              <div className={s.pageNav}>
                <span className={s.pageLogo} />
                <span className={s.pageSite}>{SAMPLE_SITE}</span>
                <span className={s.pageLinks}>
                  <span />
                  <span />
                  <span />
                </span>
              </div>
              <div className={s.pageHero}>
                <div className={s.pageCopy}>
                  <span className={`${s.wire} ${s.wireHead}`} />
                  <span className={`${s.wire} ${s.wireHeadShort}`} />
                  <span className={`${s.wire} ${s.wireLine}`} />
                  <span className={`${s.wire} ${s.wireLineShort}`} />
                  {/* The spot the client clicks. The pin and the comment hang
                      off it, so they land on it at any width. */}
                  <div className={s.pageButton} data-handoff-target="">
                    <span className={s.pageButtonText} />
                    <span className={s.pin} data-seq="comment">
                      {CLIENT_INITIALS}
                    </span>
                    <div className={s.bubbleSpot}>
                      <div className={s.bubbleTilt} data-seq="bubble">
                        <CommentBubble
                          author={SAMPLE_CLIENT_PERSON}
                          time={BUBBLE_TIME_NOW}
                          avatar={CLIENT_INITIALS}
                          width="auto"
                          className={s.bubble}
                        >
                          {HANDOFF_CLIENT_COMMENT}
                        </CommentBubble>
                      </div>
                    </div>
                  </div>
                </div>
                <span className={s.pageImage} />
              </div>
              <div className={s.pageCards}>
                <span />
                <span />
                <span />
              </div>
            </div>
          </BrowserFrame>
        </div>

        <div className={s.recordSpot} aria-hidden="true">
          <SelectionBox pad="sm" className={s.selection} frameClassName={s.selectionFrame}>
            <div className={s.record}>
              <div className={s.recordHead}>
                <span className={s.recordAvatar}>{CLIENT_INITIALS}</span>
                <span className={s.recordWho}>
                  <b>{APPROVED_PAGE}</b>
                  <span>{SAMPLE_CLIENT}</span>
                </span>
                <span className={s.approve} data-seq="approve">
                  <span className={s.approveIdle}>{APPROVE_LABEL}</span>
                  <span className={s.approveDone}>
                    <TickGlyph />
                    {APPROVED_LABEL}
                  </span>
                  <span className={s.cursorHome}>
                    <span className={s.cursorMover} data-handoff-cursor="" data-seq="cursor">
                      <AgentCursor name={CLIENT_TAG} color="orange" style={CLIENT_CURSOR_STYLE} />
                    </span>
                  </span>
                </span>
              </div>
              <p className={s.recordLine} data-seq="approve">
                <b>{APPROVED_BY}</b>
                <span>{HANDOFF_APPROVED_AT}</span>
              </p>
            </div>
          </SelectionBox>
        </div>
      </div>
    );
  } catch {
    return null;
  }
}
