import type { CSSProperties, ReactNode } from "react";
import { AgentIcon, agentColors } from "@/components/home-new-2026/AgentIcons";
import s from "./CommentBubble.module.css";

/**
 * A glass comment bubble, as left on a canvas: a 30px avatar, a bold name, a
 * gray time stamp and a 12px message, in a 281px bubble with its tail corner
 * at the bottom left. On this page a finding is a comment: pass `agent` with
 * the agent's name and the avatar shows that agent's icon. For a person, pass
 * `avatar` (any node, such as initials) instead.
 *
 * `width="auto"` lets it shrink to its text. Glass blur turns off by itself
 * while the page's theme flips.
 */
export function CommentBubble({
  author,
  time,
  agent,
  avatar,
  badge,
  width = "md",
  className,
  style,
  children,
}: {
  author: string;
  time?: string;
  /** Agent name; shows its icon as the avatar when no custom avatar is given. */
  agent?: string;
  avatar?: ReactNode;
  /** Optional short pill beside the author (for example, "AI"). */
  badge?: string;
  width?: "md" | "auto";
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}) {
  try {
    const tint = agent && !avatar ? agentColors(agent).tint : undefined;
    return (
      <div className={[s.bubble, width === "auto" ? s.auto : "", className].filter(Boolean).join(" ")} style={style}>
        <span className={s.avatar} style={tint ? { backgroundColor: tint } : undefined} aria-hidden="true">
          {avatar ?? (agent ? <AgentIcon name={agent} size={16} /> : null)}
        </span>
        <div className={s.body}>
          <p className={s.meta}>
            <span className={s.author}>{author}</span>
            {badge ? <span className={s.badge}>{badge}</span> : null}
            {time ? <span className={s.time}>{time}</span> : null}
          </p>
          <p className={s.message}>{children}</p>
        </div>
      </div>
    );
  } catch {
    return null;
  }
}
