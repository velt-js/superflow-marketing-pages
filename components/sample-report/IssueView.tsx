"use client";

import { useEffect, useId, useRef, useState } from "react";
import {
  COMMENTS_TAB,
  COPIED,
  COPY_FIX,
  HOW_TO_FIX,
  NEXT_SPOT,
  NO_COMMENTS,
  OPEN_ON_SITE,
  PAGES_COUNT,
  PREVIOUS_SPOT,
  SPOT_OF,
  WHERE_TAB,
  type Issue,
  type IssueSpot,
} from "./sampleReport.content";
import { PersonAvatar } from "@/components/new-home-stack-4-dec-v2/sections/busywork/PersonCursor";
import { SitePreview } from "./SitePreview";
import s from "./SampleReport.module.css";

/** How many page chips show before "+N". */
const CHIPS_SHOWN = 3;

/** The width the screenshot's page is drawn at before it is shrunk to fit (see SitePreview's .mini). */
const SHOT_WIDTH = 960;

/**
 * An open issue: how to fix it (with a prompt to copy for a coding agent),
 * then two tabs. Where lists the pages it is on and shows each as a
 * screenshot with the spot ringed; "Open on site" shows that page in the
 * left pane. Comments holds what agents and people said about it.
 */
export function IssueView({ issue, agent, onOpen }: { issue: Issue; agent: string; onOpen: (spot: IssueSpot) => void }) {
  const [tab, setTab] = useState<"where" | "comments">("where");
  const [spot, setSpot] = useState(0);
  const [allChips, setAllChips] = useState(false);
  const [copied, setCopied] = useState(false);
  const copyTimer = useRef(0);
  const frameRef = useRef<HTMLDivElement>(null);
  const id = useId();

  useEffect(() => () => window.clearTimeout(copyTimer.current), []);

  // Shrink the screenshot's page to the frame's width, and slide it so the
  // ringed spot sits in the middle. Written straight to the frame, no render.
  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return undefined;
    const fit = () => {
      const k = frame.clientWidth / SHOT_WIDTH;
      frame.style.setProperty("--k", String(k));
      const page = frame.firstElementChild as HTMLElement | null;
      const hit = frame.querySelector<HTMLElement>("[data-hit]");
      if (!page || !hit || !k) return;
      const view = frame.clientHeight / k;
      let top = 0;
      for (let node: HTMLElement | null = hit; node && node !== page; node = node.offsetParent as HTMLElement | null) top += node.offsetTop;
      const shift = Math.min(Math.max(0, top + hit.offsetHeight / 2 - view / 2), Math.max(0, page.offsetHeight - view));
      frame.style.setProperty("--shift", `${shift.toFixed(0)}px`);
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(frame);
    return () => observer.disconnect();
  }, [tab, spot]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(issue.prompt);
      setCopied(true);
      window.clearTimeout(copyTimer.current);
      copyTimer.current = window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  try {
    const current = issue.spots[spot] ?? issue.spots[0];
    const chips = allChips ? issue.spots : issue.spots.slice(0, CHIPS_SHOWN);
    const hidden = issue.spots.length - chips.length;
    const go = (step: number) => setSpot((value) => (value + step + issue.spots.length) % issue.spots.length);

    return (
      <div className={s.issueBody}>
        <div className={s.fix}>
          <p className={s.fixLabel}>{HOW_TO_FIX}</p>
          <p className={s.fixText}>{issue.fix}</p>
          <button type="button" className={s.copy} onClick={copy} aria-live="polite">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <rect x="5" y="5" width="9" height="9" rx="2" stroke="currentColor" strokeWidth="1.5" />
              <path d="M11 3.5V3a1 1 0 0 0-1-1H3a1 1 0 0 0-1 1v7a1 1 0 0 0 1 1h.5" stroke="currentColor" strokeWidth="1.5" />
            </svg>
            {copied ? COPIED : COPY_FIX}
          </button>
        </div>

        <div className={s.tabs} role="tablist" aria-label={issue.problem}>
          {(["where", "comments"] as const).map((name) => (
            <button
              key={name}
              type="button"
              role="tab"
              id={`${id}-${name}`}
              aria-selected={tab === name}
              aria-controls={`${id}-${name}-panel`}
              className={s.tab}
              onClick={() => setTab(name)}
            >
              {name === "where" ? WHERE_TAB(issue.pages) : COMMENTS_TAB}
              {name === "comments" ? <span className={s.tabCount}>{issue.comments.length}</span> : null}
            </button>
          ))}
        </div>

        {tab === "where" ? (
          <div role="tabpanel" id={`${id}-where-panel`} aria-labelledby={`${id}-where`} className={s.where}>
            <div className={s.whereHead}>
              <span className={s.whereProblem}>{issue.problem}</span>
              <span className={s.whereCount}>{PAGES_COUNT(issue.pages)}</span>
            </div>
            <div className={s.pageChips}>
              {chips.map((item, index) => (
                <button
                  key={`${item.path}-${index}`}
                  type="button"
                  className={s.pageChip}
                  aria-pressed={index === spot}
                  onClick={() => setSpot(index)}
                >
                  {item.path}
                </button>
              ))}
              {hidden > 0 ? (
                <button type="button" className={s.moreChips} onClick={() => setAllChips(true)}>
                  +{hidden}
                </button>
              ) : null}
            </div>

            <div className={s.shot}>
              <div className={s.shotFrame} ref={frameRef}>
                <SitePreview path={current.path} highlight={current.target} tag={agent} mini />
              </div>
              <span className={s.shotLabel}>
                {current.path} · {SPOT_OF(spot + 1, issue.spots.length)}
              </span>
              <button type="button" className={s.openOnSite} onClick={() => onOpen(current)}>
                {OPEN_ON_SITE}
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
                  <path d="M3.5 8.5l5-5M4.5 3.5h4v4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
              {issue.spots.length > 1 ? (
                <>
                  <button type="button" className={`${s.shotNav} ${s.shotPrev}`} aria-label={PREVIOUS_SPOT} onClick={() => go(-1)}>
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                      <path d="M10 3.5L5.5 8l4.5 4.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </button>
                  <button type="button" className={`${s.shotNav} ${s.shotNext}`} aria-label={NEXT_SPOT} onClick={() => go(1)}>
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                      <path d="M6 3.5L10.5 8 6 12.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </button>
                </>
              ) : null}
            </div>
          </div>
        ) : (
          <div role="tabpanel" id={`${id}-comments-panel`} aria-labelledby={`${id}-comments`} className={s.comments}>
            {issue.comments.length === 0 ? <p className={s.empty}>{NO_COMMENTS}</p> : null}
            {issue.comments.map((comment, index) => (
              <div key={index} className={s.comment}>
                {comment.kind === "team" ? (
                  <PersonAvatar who={comment.who} size={28} className={s.commentFace} />
                ) : (
                  <span className={s.commentAgent} aria-hidden="true">
                    {comment.who.slice(0, 1)}
                  </span>
                )}
                <div>
                  <p className={s.commentMeta}>
                    <strong>{comment.who}</strong> {comment.time}
                  </p>
                  <p className={s.commentText}>{comment.text}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  } catch {
    return null;
  }
}
