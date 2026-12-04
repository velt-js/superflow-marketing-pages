import type { ReactNode } from "react";
import shared from "@/components/home-new-2026/Sections.module.css";
import s from "./StackLayout.module.css";

/*
 * The layout every section on /new-home-stack-4-dec shares, taken from the
 * Figma frame: a centered header (eyebrow, heading, one line under it), then
 * the pictures in cards below it, full width. Cards sit two to a row, and a
 * `wide` card spans the row; `split` puts its words beside its picture.
 * Type and tokens come from home-new-2026/Sections.module.css.
 */

/** The centered header above a section's cards. */
export function StackHeader({
  id,
  eyebrow,
  heading,
  sub,
}: {
  /** Goes on the heading, for the section's aria-labelledby. */
  id: string;
  eyebrow?: string;
  heading: string;
  sub?: string;
}) {
  return (
    <header className={s.header}>
      {eyebrow ? <p className={shared.eyebrow}>{eyebrow}</p> : null}
      <h2 id={id} className={shared.h2}>
        {heading}
      </h2>
      {sub ? <p className={`${shared.sub} ${s.headerSub}`}>{sub}</p> : null}
    </header>
  );
}

/** The cards under a header. Two to a row on desktop, one on phones. */
export function StackGrid({ children }: { children: ReactNode }) {
  return <div className={s.grid}>{children}</div>;
}

/**
 * One card: a title and a line, then its picture.
 *
 * @param wide - Span the whole row.
 * @param split - With `wide`, words on the left and the picture on the right.
 * @param action - Optional link or button under the words.
 * @param bleed - The picture runs off the card's bottom edge and is cut
 *   there, so a tall picture (the client report) keeps the card short.
 */
export function StackCard({
  title,
  text,
  wide = false,
  split = false,
  action,
  bleed = false,
  children,
}: {
  title?: string;
  text?: string;
  wide?: boolean;
  split?: boolean;
  action?: ReactNode;
  bleed?: boolean;
  children?: ReactNode;
}) {
  const className = [s.card, wide ? s.wide : "", wide && split ? s.split : "", bleed ? s.bleed : ""]
    .filter(Boolean)
    .join(" ");
  return (
    <div className={className}>
      {title || text || action ? (
        <div className={s.words}>
          {title ? <h3 className={shared.cardTitle}>{title}</h3> : null}
          {text ? <p className={shared.cardText}>{text}</p> : null}
          {action ? <div className={s.action}>{action}</div> : null}
        </div>
      ) : null}
      {children ? <div className={s.visual}>{children}</div> : null}
    </div>
  );
}
