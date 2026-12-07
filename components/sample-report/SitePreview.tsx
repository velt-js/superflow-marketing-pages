import type { CSSProperties } from "react";
import { PREVIEW, type PreviewTarget } from "./sampleReport.content";
import s from "./SitePreview.module.css";

/** The page heading the sample site shows at a path: its own name, or the home heading. */
export function previewHeading(path: string): string {
  try {
    if (path === "/") return PREVIEW.heading;
    const last = path.split("/").filter(Boolean).pop() ?? "";
    const words = last.replace(/-/g, " ");
    return words.charAt(0).toUpperCase() + words.slice(1);
  } catch {
    return PREVIEW.heading;
  }
}

/**
 * The made-up client site, drawn in HTML: a dental practice's page with a
 * hero, three blog cards and a footer. The report's left pane shows it at
 * full size, and each issue's Where tab shows it shrunk, as a screenshot.
 *
 * `highlight` outlines one part of the page (an issue's spot), tagged with
 * the agent that found it. Every part a spot can name carries
 * `data-target`, so the pane can scroll to it. Not real: no link here goes
 * anywhere, so every control is drawn, not interactive, and the whole of it
 * is hidden from screen readers: the report on the right says everything.
 */
export function SitePreview({
  path,
  highlight,
  tag,
  mini = false,
}: {
  path: string;
  highlight?: PreviewTarget | null;
  tag?: string;
  mini?: boolean;
}) {
  try {
    const mark = (target: PreviewTarget) =>
      highlight === target ? { "data-target": target, "data-hit": "", "data-tag": tag ?? "" } : { "data-target": target };
    return (
      <div className={`${s.site} ${mini ? s.mini : ""}`} aria-hidden="true">
        <header className={s.bar}>
          <span className={s.brand} {...mark("title")}>
            <span className={s.logo} aria-hidden="true" />
            <span className={s.brandText}>
              <span className={s.brandName}>{PREVIEW.brand}</span>
              <span className={s.brandTag}>{PREVIEW.tagline}</span>
            </span>
          </span>
          <span className={s.menu}>
            <span className={s.menuIcon} aria-hidden="true" />
            {PREVIEW.menu}
          </span>
        </header>

        <section className={s.hero}>
          <p className={s.eyebrow} {...mark("eyebrow")}>
            {PREVIEW.eyebrow}
          </p>
          <p className={s.heading}>{previewHeading(path)}</p>
          <p className={s.subhead} {...mark("subhead")}>
            {PREVIEW.subhead}
          </p>
          <div className={s.actions}>
            <span className={s.book} {...mark("book")}>
              {PREVIEW.book}
            </span>
            <span className={s.guide} {...mark("guide")}>
              {PREVIEW.guide}
            </span>
          </div>
          <p className={s.call} {...mark("phone")}>
            {PREVIEW.phoneLead} <strong>{PREVIEW.phone}</strong>
            {PREVIEW.phoneTail}
          </p>
        </section>

        <section className={s.blog}>
          <p className={s.blogHeading}>{PREVIEW.cardsHeading}</p>
          <div className={s.cards}>
            {PREVIEW.cards.map((card, index) => (
              <div key={card.title} className={s.card} {...mark(`card${index + 1}` as PreviewTarget)}>
                <span className={s.cardImage} style={{ "--hue": `${160 + index * 14}` } as CSSProperties} />
                <span className={s.cardDate}>{card.date}</span>
                <span className={s.cardTitle}>{card.title}</span>
              </div>
            ))}
          </div>
        </section>

        <footer className={s.footer}>
          <span>{PREVIEW.footer}</span>
          <span className={s.socials} {...mark("footerLink")}>
            {PREVIEW.footerLinks.map((name) => (
              <span key={name} className={s.social} title={name} />
            ))}
          </span>
        </footer>
      </div>
    );
  } catch {
    return null;
  }
}
