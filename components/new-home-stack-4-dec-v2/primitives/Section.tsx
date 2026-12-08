import type { CSSProperties, ElementType, ReactNode } from "react";
import { DotPattern, DottedGrid } from "./Textures";
import s from "./Section.module.css";

/** Container widths: wide 1400px, narrow 1160px (ten columns), prose 688px. */
export type V2Width = "wide" | "narrow" | "prose";

/**
 * A centered column at one of the three container widths, with the 16px
 * gutter the style uses below 1432px. Use it inside V2Section, or alone.
 */
export function V2Container({
  width = "wide",
  className,
  children,
}: {
  width?: V2Width;
  className?: string;
  children: ReactNode;
}) {
  try {
    return <div className={[s.container, s[width], className].filter(Boolean).join(" ")}>{children}</div>;
  } catch {
    return null;
  }
}

/**
 * The shell of every v2 section: vertical rhythm, an optional band color and
 * an optional canvas texture behind the content, and a container.
 *
 * - `space`: "default" is 150px top and bottom (80px on phones), "tight" is
 *   half, "none" is 0. Use `style={{ paddingTop: ... }}` for one-offs.
 * - `tone`: "plain" (page color), "warm" (#fcf9f9, the one warm band) or
 *   "footer" (#fbfbfb). All three follow the dark flip.
 * - `texture`: "grid" (dotted 60px grid, `trail` lights cells under the
 *   pointer) or "dots" (14px dot pattern, `spotlight` follows the pointer).
 * - `width`: container width, or "full" for no container (you lay it out).
 */
export function V2Section({
  as: Tag = "section",
  id,
  labelledBy,
  space = "default",
  tone = "plain",
  texture = "none",
  trail = false,
  spotlight = false,
  width = "wide",
  className,
  innerClassName,
  style,
  children,
}: {
  as?: ElementType;
  id?: string;
  /** id of the section's heading, for aria-labelledby. */
  labelledBy?: string;
  space?: "default" | "tight" | "none";
  tone?: "plain" | "warm" | "footer";
  texture?: "none" | "grid" | "dots";
  trail?: boolean;
  spotlight?: boolean;
  width?: V2Width | "full";
  className?: string;
  innerClassName?: string;
  style?: CSSProperties;
  children: ReactNode;
}) {
  try {
    const classes = [s.section, s[`space-${space}`], s[`tone-${tone}`], className].filter(Boolean).join(" ");
    return (
      <Tag id={id} aria-labelledby={labelledBy} className={classes} style={style}>
        {texture === "grid" ? <DottedGrid trail={trail} /> : null}
        {texture === "dots" ? <DotPattern spotlight={spotlight} /> : null}
        {width === "full" ? (
          <div className={[s.full, innerClassName].filter(Boolean).join(" ")}>{children}</div>
        ) : (
          <V2Container width={width} className={innerClassName}>
            {children}
          </V2Container>
        )}
      </Tag>
    );
  } catch {
    return null;
  }
}
