import Image from "next/image";
import s from "./Busywork.module.css";

/** A face for each person on the team, by role: the photos v1 used. */
export const TEAM_AVATARS: Readonly<Record<string, string>> = {
  Copywriter: "/images/home-2026/feature-set/client-memory-avatar-1.png",
  Designer: "/images/home-2026/feature-set/client-memory-avatar-2.png",
};
export const TEAM_AVATAR_FALLBACK = "/images/home-2026/hero/private-avatar.png";

/** A person's round photo, for a cursor tag or a comment bubble. */
export function PersonAvatar({ who, size, className }: { who: string; size: number; className?: string }) {
  try {
    return (
      <Image
        className={className}
        src={TEAM_AVATARS[who] ?? TEAM_AVATAR_FALLBACK}
        alt=""
        width={size}
        height={size}
      />
    );
  } catch {
    return null;
  }
}

/**
 * A person's cursor, told apart from the agents' colored ones: an ink arrow
 * and a dark tag carrying the person's photo. Built like AgentCursor (the
 * arrow tip is the element's origin) so the two move the same way.
 * Decorative: the comment it leaves carries the words.
 */
export function PersonCursor({ who }: { who: string }) {
  try {
    return (
      <span className={s.person} aria-hidden="true">
        <svg className={s.personArrow} width="15" height="17" viewBox="0 0 15 17" fill="none">
          <path
            d="M1.2 1.1 13.3 7.6c.5.3.4 1-.1 1.1l-5 1.2c-.2 0-.4.2-.5.4l-2.3 4.6c-.2.5-1 .4-1.1-.1L1.2 1.1Z"
            fill="currentColor"
            stroke="#ffffff"
            strokeWidth="1"
            strokeLinejoin="round"
          />
        </svg>
        <span className={s.personTag}>
          <PersonAvatar who={who} size={16} className={s.personPhoto} />
          {who}
        </span>
      </span>
    );
  } catch {
    return null;
  }
}

/**
 * The client's cursor: built like a person's, in the page's one blue, with a
 * plain tag. Decorative: the comment the client leaves carries the words.
 */
export function ClientCursor({ label }: { label: string }) {
  try {
    return (
      <span className={`${s.person} ${s.client}`} aria-hidden="true">
        <svg className={s.personArrow} width="15" height="17" viewBox="0 0 15 17" fill="none">
          <path
            d="M1.2 1.1 13.3 7.6c.5.3.4 1-.1 1.1l-5 1.2c-.2 0-.4.2-.5.4l-2.3 4.6c-.2.5-1 .4-1.1-.1L1.2 1.1Z"
            fill="currentColor"
            stroke="#ffffff"
            strokeWidth="1"
            strokeLinejoin="round"
          />
        </svg>
        <span className={`${s.personTag} ${s.clientTag}`}>{label}</span>
      </span>
    );
  } catch {
    return null;
  }
}
