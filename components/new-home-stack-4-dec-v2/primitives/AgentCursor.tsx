import type { CSSProperties, Ref } from "react";
import s from "./AgentCursor.module.css";

/** The seven multiplayer colors. One per agent; use them nowhere else. */
export const CURSOR_COLORS = ["sky", "green", "violet", "pink", "teal", "yellow", "orange"] as const;
export type CursorColor = (typeof CURSOR_COLORS)[number];

/** A stable color for the n-th cursor in a scene. */
export function cursorColor(index: number): CursorColor {
  return CURSOR_COLORS[((index % CURSOR_COLORS.length) + CURSOR_COLORS.length) % CURSOR_COLORS.length] ?? "sky";
}

/**
 * A multiplayer cursor: a colored arrow with a name tag, as in a design tool.
 * On this page the agents are the cursors (name = "Link Checker" and so on).
 *
 * Static by itself. To move it, write `transform` to the element you pass
 * `ref` to (or to a wrapper) from one rAF loop. Set `data-click` on it for
 * ~220ms to play the click: the arrow dips to 0.9 and the tag nudges 1px.
 * Decorative: it is aria-hidden, so say in text whatever it means.
 */
export function AgentCursor({
  name,
  color,
  size = "md",
  className,
  style,
  ref,
}: {
  name: string;
  color: CursorColor;
  /** md: 13px tag; sm: 11px tag (the phone scale). */
  size?: "md" | "sm";
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLSpanElement>;
}) {
  try {
    return (
      <span
        ref={ref}
        className={[s.cursor, s[color], s[size], className].filter(Boolean).join(" ")}
        style={style}
        aria-hidden="true"
      >
        <svg className={s.arrow} width="15" height="17" viewBox="0 0 15 17" fill="none">
          <path
            d="M1.2 1.1 13.3 7.6c.5.3.4 1-.1 1.1l-5 1.2c-.2 0-.4.2-.5.4l-2.3 4.6c-.2.5-1 .4-1.1-.1L1.2 1.1Z"
            fill="currentColor"
            stroke="#ffffff"
            strokeWidth="1"
            strokeLinejoin="round"
          />
        </svg>
        <span className={s.tag}>{name}</span>
      </span>
    );
  } catch {
    return null;
  }
}
