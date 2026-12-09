"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { clamp, prefersReducedMotion } from "@/components/new-home-stack-4-dec-v2/primitives";
import s from "./StoryTrack.module.css";

export type StoryChapterId = "1a" | "1b" | "2" | "3";

export const STORY_CHAPTERS: readonly {
  id: StoryChapterId;
  sectionId: string;
  short: string;
  ariaLabel: string;
}[] = [
  { id: "1a", sectionId: "before-handoff", short: "1A · Agents", ariaLabel: "Jump to 1A. Review by agents" },
  { id: "1b", sectionId: "human-review", short: "1B · Humans", ariaLabel: "Jump to 1B. Review by humans" },
  { id: "2", sectionId: "after-launch", short: "2 · Monitor", ariaLabel: "Jump to 2. Monitor" },
  { id: "3", sectionId: "your-ai-agent", short: "3 · Fix MCP", ariaLabel: "Jump to 3. Fix with MCP" },
];

/**
 * Figma-style frame header eyebrow with a square vector anchor handle sitting
 * directly on StoryTrack's left guide line. Server-renders in "current" state
 * so no-JS and reduced-motion views stay crisp; StoryTrack updates
 * data-chapter-state live on scroll.
 */
export function StoryChapterBadge({
  chapterId,
  label,
  meta,
  className,
}: {
  chapterId: StoryChapterId;
  label: string;
  meta?: string;
  className?: string;
}) {
  try {
    return (
      <div
        className={[s.chapterRow, className].filter(Boolean).join(" ")}
        data-story-chapter={chapterId}
        data-chapter-state="current"
      >
        <span className={s.anchor} data-story-anchor={chapterId} aria-hidden="true" />
        <span className={s.frameBadge}>
          <span className={s.statusDot} aria-hidden="true" />
          <span>{label}</span>
        </span>
        {meta ? <span className={s.frameMeta}>{meta}</span> : null}
      </div>
    );
  } catch {
    return null;
  }
}

/**
 * Wraps the four core story sections (1A, 1B, 2, 3) with:
 *   1. A straight Figma vector dashed guide line that traces solid Superflow
 *      blue as you scroll from 1A's square handle down to 3's square handle.
 *   2. A whisper-thin floating right-hand tick meter visible only while the
 *      four chapters are on screen.
 */
export default function StoryTrack({ children }: { children: ReactNode }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const railFillRef = useRef<HTMLSpanElement>(null);
  const meterRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const track = trackRef.current;
    const railFill = railFillRef.current;
    const meter = meterRef.current;
    if (!track || !railFill || !meter) return undefined;

    const reduced = prefersReducedMotion();
    let railTop = 0;
    let railHeight = 0;
    let anchorYs: number[] = [];
    let chapterEls: HTMLElement[] = [];
    const meterBtns = Array.from(meter.querySelectorAll<HTMLButtonElement>("button[data-meter-id]"));
    let raf = 0;
    let listening = false;
    let lastActive = -1;
    let lastVisible: boolean | null = null;
    let lastFillStr = "";

    const measure = () => {
      const trackRect = track.getBoundingClientRect();
      chapterEls = STORY_CHAPTERS.map((ch) =>
        track.querySelector<HTMLElement>(`[data-story-chapter="${ch.id}"]`),
      ).filter((el): el is HTMLElement => Boolean(el));

      const anchors = STORY_CHAPTERS.map((ch) =>
        track.querySelector<HTMLElement>(`[data-story-anchor="${ch.id}"]`),
      ).filter((el): el is HTMLElement => Boolean(el));

      if (anchors.length < 2) return;

      const rects = anchors.map((el) => el.getBoundingClientRect());
      const first = rects[0];
      const last = rects[rects.length - 1];
      const railX = first.left + first.width / 2 - trackRect.left;
      railTop = first.top + first.height / 2 - trackRect.top;
      const railBottom = last.top + last.height / 2 - trackRect.top;
      railHeight = Math.max(0, railBottom - railTop);
      anchorYs = rects.map((r) => r.top + r.height / 2 - trackRect.top);

      track.style.setProperty("--rail-x", `${railX.toFixed(1)}px`);
      track.style.setProperty("--rail-top", `${railTop.toFixed(1)}px`);
      track.style.setProperty("--rail-height", `${railHeight.toFixed(1)}px`);
      track.dataset.railReady = "";
    };

    const update = () => {
      raf = 0;
      if (!anchorYs.length) measure();
      if (!anchorYs.length) return;

      const trackRect = track.getBoundingClientRect();
      const vh = window.innerHeight;
      const eyeY = vh * 0.42 - trackRect.top;

      const fill = reduced ? 1 : clamp((eyeY - railTop) / Math.max(1, railHeight), 0, 1);
      const fillStr = `scaleY(${fill.toFixed(3)})`;
      if (fillStr !== lastFillStr) {
        lastFillStr = fillStr;
        railFill.style.transform = fillStr;
      }

      let active = 0;
      for (let i = 0; i < anchorYs.length; i += 1) {
        if (eyeY + 18 >= anchorYs[i]) active = i;
      }

      if (active !== lastActive) {
        lastActive = active;
        chapterEls.forEach((el, idx) => {
          el.dataset.chapterState = idx < active ? "done" : idx === active ? "current" : "next";
        });
        meterBtns.forEach((btn, idx) => {
          const state = idx < active ? "done" : idx === active ? "current" : "next";
          btn.dataset.state = state;
          if (state === "current") btn.setAttribute("aria-current", "step");
          else btn.removeAttribute("aria-current");
        });
      }

      const visible = trackRect.top < vh * 0.72 && trackRect.bottom > vh * 0.28;
      if (visible !== lastVisible) {
        lastVisible = visible;
        meter.dataset.visible = visible ? "true" : "false";
        track.toggleAttribute("data-visible", visible);
      }
    };

    const schedule = () => {
      if (!raf) raf = window.requestAnimationFrame(update);
    };

    const remeasure = () => {
      measure();
      schedule();
    };

    const listen = (on: boolean) => {
      if (on === listening) return;
      listening = on;
      if (on) {
        window.addEventListener("scroll", schedule, { passive: true });
        window.addEventListener("resize", remeasure, { passive: true });
      } else {
        window.removeEventListener("scroll", schedule);
        window.removeEventListener("resize", remeasure);
      }
    };

    const onJump = (event: MouseEvent) => {
      const targetId = (event.currentTarget as HTMLButtonElement).dataset.meterTarget;
      if (!targetId) return;
      const section = document.getElementById(targetId);
      if (!section) return;
      const top = Math.max(0, window.scrollY + section.getBoundingClientRect().top - 84);
      window.scrollTo({ top: Math.round(top), behavior: reduced ? "auto" : "smooth" });
    };

    measure();
    update();

    const resized = new ResizeObserver(remeasure);
    resized.observe(track);

    const observer =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            (entries) => {
              const entry = entries[entries.length - 1];
              const isNear = Boolean(entry?.isIntersecting);
              listen(isNear);
              schedule();
            },
            { rootMargin: "200px 0px" },
          )
        : null;
    if (observer) observer.observe(track);
    else listen(true);

    for (const btn of meterBtns) btn.addEventListener("click", onJump);

    return () => {
      observer?.disconnect();
      listen(false);
      resized.disconnect();
      window.cancelAnimationFrame(raf);
      for (const btn of meterBtns) btn.removeEventListener("click", onJump);
      delete track.dataset.railReady;
      delete track.dataset.visible;
    };
  }, []);

  try {
    return (
      <div ref={trackRef} className={s.track}>
        <div className={s.rail} aria-hidden="true">
          <span className={s.railDashed} />
          <span ref={railFillRef} className={s.railFill} />
        </div>

        <div className={s.content}>{children}</div>

        <nav ref={meterRef} className={s.meter} aria-label="Story sections" data-visible="false">
          {STORY_CHAPTERS.map((ch) => (
            <button
              key={ch.id}
              type="button"
              className={s.meterBtn}
              data-meter-id={ch.id}
              data-meter-target={ch.sectionId}
              data-state="next"
              aria-label={ch.ariaLabel}
            >
              <span className={s.meterLabel}>{ch.short}</span>
              <span className={s.meterTick} aria-hidden="true" />
            </button>
          ))}
        </nav>
      </div>
    );
  } catch {
    return null;
  }
}
