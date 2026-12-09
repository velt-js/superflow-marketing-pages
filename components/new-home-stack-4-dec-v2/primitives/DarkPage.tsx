"use client";

import { useEffect, useRef, type CSSProperties, type ElementType, type ReactNode } from "react";
import { findV2Root } from "./motion";

/** How long glass drops its blur while the theme fades (ms): the fade plus slack. */
const SWITCHING_MS = 850;

/**
 * The whole-page dark flip. While this section crosses the middle of the
 * screen, the page (the V2Root) fades to near-black over 0.8s, every `--v2-*`
 * color token flips, and it fades back when the section leaves, in both
 * scroll directions. Use it on one section per page only.
 *
 * Inside, read the tokens (`var(--v2-ink)`, `var(--v2-surface)` for a panel)
 * and the content follows. `band` is the IntersectionObserver rootMargin that
 * decides "on screen": by default a narrow center band (`-48% 0px -48% 0px`)
 * watching `[data-v2-dark-target]` (falling back to the section itself), so
 * section padding does not keep the page dark after the panel has moved past
 * viewport center and the next light section (#ask) is already on screen.
 *
 * The color change is the point, so it still happens with reduced motion,
 * only faster (0.2s). Glass blur is switched off during each fade.
 */
export function DarkPage({
  as: Tag = "section",
  id,
  labelledBy,
  band = "-48% 0px -48% 0px",
  className,
  style,
  children,
}: {
  as?: ElementType;
  id?: string;
  labelledBy?: string;
  band?: string;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = ref.current;
    const root = findV2Root(section);
    if (!section || !root || typeof IntersectionObserver === "undefined") return undefined;

    const target = section.querySelector<HTMLElement>("[data-v2-dark-target]") ?? section;
    let timer = 0;
    const set = (dark: boolean) => {
      const next = dark ? "dark" : "light";
      if (root.dataset.v2Theme === next) return;
      root.dataset.v2Switching = "";
      root.dataset.v2Theme = next;
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        delete root.dataset.v2Switching;
      }, SWITCHING_MS);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[entries.length - 1];
        if (entry) set(entry.isIntersecting);
      },
      { rootMargin: band, threshold: 0 },
    );
    observer.observe(target);

    return () => {
      observer.disconnect();
      window.clearTimeout(timer);
      delete root.dataset.v2Switching;
      root.dataset.v2Theme = "light";
    };
  }, [band]);

  try {
    return (
      <Tag ref={ref} id={id} aria-labelledby={labelledBy} className={className} style={style} data-v2-dark-page="">
        {children}
      </Tag>
    );
  } catch {
    return null;
  }
}
