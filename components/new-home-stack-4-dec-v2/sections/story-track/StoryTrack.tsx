"use client";

import Link from "next/link";
import { useEffect, useRef, type MouseEvent as ReactMouseEvent, type ReactNode } from "react";
import { clamp, prefersReducedMotion } from "@/components/new-home-stack-4-dec-v2/primitives";
import { analytics } from "@/lib/analytics/analytics-service";
import { AnalyticsEvents, AnalyticsSource } from "@/lib/analytics/events";
import { useAudience } from "../../AudienceContext";
import { HERO_AUDIENCES, type HeroAudienceId } from "../../content";
import s from "./StoryTrack.module.css";

export type StoryChapterId = "1a" | "1b" | "2" | "3";

const STEP_1B_LABEL_BY_AUDIENCE: Record<HeroAudienceId, string> = {
  all: "Review with team & clients",
  agencies: "Review with team & clients",
  "web-teams": "Review with your team",
};

export const STORY_CHAPTERS: readonly {
  id: StoryChapterId;
  sectionId: string;
  code: string;
  label: string;
  ariaLabel: string;
}[] = [
  {
    id: "1a",
    sectionId: "before-handoff",
    code: "1A.",
    label: "Review with agents",
    ariaLabel: "Jump to 1A. Review with agents",
  },
  {
    id: "1b",
    sectionId: "human-review",
    code: "1B.",
    label: STEP_1B_LABEL_BY_AUDIENCE.all,
    ariaLabel: `Jump to 1B. ${STEP_1B_LABEL_BY_AUDIENCE.all}`,
  },
  {
    id: "2",
    sectionId: "after-launch",
    code: "2.",
    label: "Monitor",
    ariaLabel: "Jump to 2. Monitor",
  },
  {
    id: "3",
    sectionId: "your-ai-agent",
    code: "3.",
    label: "Fix with MCP",
    ariaLabel: "Jump to 3. Fix with MCP",
  },
];

/** Height of the fixed V2Nav bar plus the sticky horizontal stepper bar (px). */
const SCROLL_JUMP_OFFSET = 122;

/** Minimum top clearance under the fixed site navbar when scrolling to #hero-scan (px). */
const HERO_SCROLL_CLEARANCE = 88;

/**
 * Wraps the four core story sections (1A, 1B, 2, 3) with a slim sticky
 * horizontal stepper bar docked right beneath the navbar:
 *   - Precision circular ring indicators (no checkmarks/ticks)
 *   - Parallel verb step labels with a dot after every number
 *   - Step 1B adapts to the selected Hero audience tab
 *   - Compact right-aligned Book demo and Scan free CTAs
 *   - Full-bleed bottom blue progress hairline updated via GPU scaleX
 *   - Unpins naturally once section 3 finishes, leaving section layouts untouched
 */
export default function StoryTrack({ children }: { children: ReactNode }) {
  const { audienceId } = useAudience();
  const trackRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLElement>(null);
  const fillRef = useRef<HTMLSpanElement>(null);
  const focusRafRef = useRef<number>(0);

  const activeAudience = HERO_AUDIENCES.find((item) => item.id === audienceId) ?? HERO_AUDIENCES[0];

  function handleDemoClick() {
    try {
      analytics.trackEvent(AnalyticsEvents.BOOK_DEMO_CLICKED, {
        audience: audienceId,
        source: AnalyticsSource.NAVBAR,
      });
    } catch {
      // Analytics errors must never block navigation.
    }
  }

  function handleScanClick(event: ReactMouseEvent<HTMLAnchorElement>) {
    try {
      analytics.trackEvent(AnalyticsEvents.NAV_CTA_CLICKED, {
        audience: audienceId,
        source: AnalyticsSource.NAVBAR,
      });
    } catch {
      // Analytics errors must never block navigation.
    }

    const target = document.getElementById("hero-scan");
    if (!target) return;
    event.preventDefault();

    const reduced = prefersReducedMotion();
    const rect = target.getBoundingClientRect();
    const armedTrack = target.closest<HTMLElement>("[data-armed]");
    const sticky = armedTrack?.firstElementChild as HTMLElement | null;

    let top: number;
    if (armedTrack && sticky) {
      // Hero sits inside Busywork's armed sticky stage; scroll back into the unscanned rest window.
      const trackTop = window.scrollY + armedTrack.getBoundingClientRect().top;
      const offsetInSticky = rect.top - sticky.getBoundingClientRect().top;
      const maxUnscannedScroll = trackTop + Math.max(0, sticky.offsetHeight - window.innerHeight);
      const desiredTop = Math.max(
        0,
        trackTop + offsetInSticky - Math.max(HERO_SCROLL_CLEARANCE, (window.innerHeight - rect.height) / 2),
      );
      top = Math.min(desiredTop, maxUnscannedScroll);
    } else {
      top = Math.max(
        0,
        window.scrollY + rect.top - Math.max(HERO_SCROLL_CLEARANCE, (window.innerHeight - rect.height) / 2),
      );
    }

    const targetTop = Math.round(top);
    window.scrollTo({ top: targetTop, behavior: reduced ? "auto" : "smooth" });

    const input = target.querySelector<HTMLInputElement>("input");
    if (!input) return;

    const canFocusNow = () => {
      const style = window.getComputedStyle(input);
      return style.visibility !== "hidden" && style.display !== "none";
    };

    if (focusRafRef.current) {
      window.cancelAnimationFrame(focusRafRef.current);
      focusRafRef.current = 0;
    }

    if ((reduced || Math.abs(window.scrollY - targetTop) <= 8) && canFocusNow()) {
      input.focus({ preventScroll: true });
      return;
    }

    const started = performance.now();
    const pollFocus = () => {
      const arrived = Math.abs(window.scrollY - targetTop) <= 8;
      if (arrived && canFocusNow()) {
        input.focus({ preventScroll: true });
        focusRafRef.current = 0;
        return;
      }
      if (performance.now() - started > 1800) {
        if (Math.abs(window.scrollY - targetTop) <= 80 && canFocusNow()) {
          input.focus({ preventScroll: true });
        }
        focusRafRef.current = 0;
        return;
      }
      focusRafRef.current = window.requestAnimationFrame(pollFocus);
    };
    focusRafRef.current = window.requestAnimationFrame(pollFocus);
  }

  useEffect(() => {
    const track = trackRef.current;
    const bar = barRef.current;
    const fill = fillRef.current;
    if (!track || !bar || !fill) return undefined;

    const reduced = prefersReducedMotion();
    const stepBtns = Array.from(bar.querySelectorAll<HTMLButtonElement>("button[data-step-id]"));
    const nodeEls = Array.from(bar.querySelectorAll<HTMLElement>("[data-step-ring]"));

    let sectionEls: HTMLElement[] = [];
    let sectionTops: number[] = [];
    let nodeStops: number[] = [];
    let trackEnd = 1;
    let raf = 0;
    let listening = false;
    let lastActive = -1;
    let lastVisible: boolean | null = null;
    let lastFillStr = "";

    const measure = () => {
      const trackRect = track.getBoundingClientRect();
      sectionEls = STORY_CHAPTERS.map((ch) => document.getElementById(ch.sectionId)).filter(
        (el): el is HTMLElement => Boolean(el),
      );
      sectionTops = sectionEls.map((el) => el.getBoundingClientRect().top - trackRect.top);
      trackEnd = Math.max(1, trackRect.height - window.innerHeight * 0.45);

      const barRect = bar.getBoundingClientRect();
      const barWidth = Math.max(1, barRect.width);
      nodeStops = nodeEls.map((ring) => {
        const r = ring.getBoundingClientRect();
        // Align the bottom hairline cleanly just past each node ring.
        return clamp((r.right - barRect.left + 12) / barWidth, 0.08, 0.98);
      });
    };

    const update = () => {
      raf = 0;
      if (!sectionTops.length) measure();
      if (!sectionTops.length) return;

      const trackRect = track.getBoundingClientRect();
      const vh = window.innerHeight;
      const eyeY = Math.max(160, vh * 0.34) - trackRect.top;

      let active = 0;
      for (let i = 0; i < sectionTops.length; i += 1) {
        if (eyeY >= sectionTops[i] - 24) active = i;
      }

      // Compute smooth continuous fill aligned to each step node position.
      let ratio = 1;
      if (!reduced && nodeStops.length === sectionTops.length) {
        const curTop = sectionTops[active] ?? 0;
        const nextTop = active + 1 < sectionTops.length ? sectionTops[active + 1] : trackEnd;
        const segLen = Math.max(1, nextTop - curTop);
        const segT = clamp((eyeY - curTop) / segLen, 0, 1);
        const startStop = nodeStops[active] ?? 0.14;
        const endStop = active + 1 < nodeStops.length ? nodeStops[active + 1] : 1;
        ratio = clamp(startStop + (endStop - startStop) * segT, nodeStops[0] ?? 0.12, 1);
      }

      const fillStr = `scaleX(${ratio.toFixed(4)})`;
      if (fillStr !== lastFillStr) {
        lastFillStr = fillStr;
        fill.style.transform = fillStr;
      }

      if (active !== lastActive) {
        lastActive = active;
        stepBtns.forEach((btn, idx) => {
          const state = idx < active ? "done" : idx === active ? "current" : "next";
          btn.dataset.state = state;
          if (state === "current") btn.setAttribute("aria-current", "step");
          else btn.removeAttribute("aria-current");
        });
      }

      const visible = trackRect.top < vh * 0.8 && trackRect.bottom > 140;
      if (visible !== lastVisible) {
        lastVisible = visible;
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
      const targetId = (event.currentTarget as HTMLButtonElement).dataset.stepTarget;
      if (!targetId) return;
      const section = document.getElementById(targetId);
      if (!section) return;
      const top = Math.max(0, window.scrollY + section.getBoundingClientRect().top - SCROLL_JUMP_OFFSET);
      window.scrollTo({ top: Math.round(top), behavior: reduced ? "auto" : "smooth" });
    };

    measure();
    update();

    const resized = new ResizeObserver(remeasure);
    resized.observe(track);
    resized.observe(bar);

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

    for (const btn of stepBtns) btn.addEventListener("click", onJump);

    return () => {
      observer?.disconnect();
      listen(false);
      resized.disconnect();
      window.cancelAnimationFrame(raf);
      if (focusRafRef.current) {
        window.cancelAnimationFrame(focusRafRef.current);
        focusRafRef.current = 0;
      }
      for (const btn of stepBtns) btn.removeEventListener("click", onJump);
      delete track.dataset.visible;
    };
  }, []);

  try {
    return (
      <div ref={trackRef} className={s.track}>
        <nav ref={barRef} className={s.bar} aria-label="How Superflow works">
          <div className={s.inner}>
            <div className={s.steps}>
              {STORY_CHAPTERS.map((ch, idx) => {
                const label = ch.id === "1b" ? STEP_1B_LABEL_BY_AUDIENCE[audienceId] : ch.label;
                const ariaLabel = ch.id === "1b" ? `Jump to ${ch.code} ${label}` : ch.ariaLabel;
                return (
                  <button
                    key={ch.id}
                    type="button"
                    className={s.step}
                    data-step-id={ch.id}
                    data-step-target={ch.sectionId}
                    data-state={idx === 0 ? "current" : "next"}
                    aria-current={idx === 0 ? "step" : undefined}
                    aria-label={ariaLabel}
                  >
                    <span className={s.ring} data-step-ring="" aria-hidden="true">
                      <span className={s.dot} />
                    </span>
                    <span className={s.text}>
                      <span className={s.code}>{ch.code}</span>
                      <span className={s.label}>{label}</span>
                    </span>
                  </button>
                );
              })}
            </div>
            <div className={s.actions}>
              <Link href={activeAudience.demoHref} className={s.ctaDemo} onClick={handleDemoClick}>
                Book demo
              </Link>
              <a href="#hero-scan" className={s.ctaScan} onClick={handleScanClick}>
                Scan free
              </a>
            </div>
          </div>
          <div className={s.progressTrack} aria-hidden="true">
            <span ref={fillRef} className={s.progressFill} />
          </div>
        </nav>

        {children}
      </div>
    );
  } catch {
    return null;
  }
}
