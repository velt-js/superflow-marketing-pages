import type { ElementType, ReactNode } from "react";
import s from "./Type.module.css";

/**
 * The tiny uppercase JetBrains Mono label ("spec sheet" eyebrow): 10px/500.
 * The only uppercase in the style. `tone="faint"` is the 40% gray used in the
 * footer; `size="micro"` is the 8px role tag under an avatar.
 */
export function MonoLabel({
  as: Tag = "p",
  tone = "ink",
  size = "label",
  className,
  children,
}: {
  as?: ElementType;
  tone?: "ink" | "faint" | "blue";
  size?: "label" | "micro";
  className?: string;
  children: ReactNode;
}) {
  try {
    return <Tag className={[s.mono, s[`mono-${tone}`], s[`mono-${size}`], className].filter(Boolean).join(" ")}>{children}</Tag>;
  } catch {
    return null;
  }
}

/** Heading sizes, from the type scale in theme.module.css. */
export type HeadingSize = "hero" | "display" | "h1" | "h2" | "sub" | "card" | "row";

/**
 * A big tight 700-weight heading. Pass `lines` to break where the copy says
 * (each line is a block, the accessible name still reads as one sentence),
 * or `children` to let it wrap. `rules` adds a 1px dotted rule under every
 * line, wrapped or not; the page uses none, so it is off by default.
 *
 * Sizes: hero (the hero headline), display (96px statements), h1, h2 (72px,
 * the section heading), sub (36px), card (36px/500 card title), row (24px/500
 * list row). All drop hard below 1024px. Color follows the dark flip; set
 * `tone="on-blue"` for white type on a blue card.
 */
export function RuledHeading({
  as: Tag = "h2",
  id,
  size = "h2",
  lines,
  align = "start",
  rules = false,
  tone = "ink",
  className,
  children,
}: {
  as?: ElementType;
  id?: string;
  size?: HeadingSize;
  lines?: readonly string[];
  align?: "start" | "center";
  rules?: boolean;
  tone?: "ink" | "on-blue";
  className?: string;
  children?: ReactNode;
}) {
  try {
    const classes = [
      s.heading,
      s[`size-${size}`],
      align === "center" ? s.center : "",
      rules ? s.ruled : "",
      tone === "on-blue" ? s.onBlue : "",
      className,
    ]
      .filter(Boolean)
      .join(" ");
    return (
      <Tag id={id} className={classes}>
        {lines
          ? lines.map((line, index) => (
              <span key={`${index}-${line}`} className={s.line}>
                {line}
                {index < lines.length - 1 ? " " : null}
              </span>
            ))
          : children}
      </Tag>
    );
  } catch {
    return null;
  }
}

/**
 * Running text at one of the style's paragraph roles:
 * lead (28px/500, the line under a heading), intro (20px muted, a section
 * intro, max 515px), secondary (18px at half opacity), body (the global size),
 * small (14px caption).
 */
export function V2Text({
  as: Tag = "p",
  variant = "body",
  align = "start",
  className,
  children,
}: {
  as?: ElementType;
  variant?: "lead" | "intro" | "secondary" | "body" | "small";
  align?: "start" | "center";
  className?: string;
  children: ReactNode;
}) {
  try {
    return (
      <Tag className={[s.text, s[`text-${variant}`], align === "center" ? s.center : "", className].filter(Boolean).join(" ")}>
        {children}
      </Tag>
    );
  } catch {
    return null;
  }
}
