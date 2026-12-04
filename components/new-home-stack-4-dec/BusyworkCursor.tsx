import Image from "next/image";
import own from "./BusyworkSection.module.css";
import type { PinBy } from "./content";

/*
 * The cursor that leaves a pin in section 2 of /new-home-stack-4-dec: an
 * arrow pointer in the pin's color with a name tag beside it, the agent's
 * mark or the person's photo in the tag. Purely decorative, so it is hidden
 * from assistive tech; the pin it leaves carries the words. How it moves
 * lives in ./BusyworkSection.module.css.
 */

/** The agents' mark, the same one the hero uses. */
const AGENT_AVATAR = "/images/home-2026/hero/agent-avatar.svg";

/** A face for each person on the team, by role. Falls back to the first. */
const TEAM_AVATARS: Readonly<Record<string, string>> = {
  Copywriter: "/images/home-2026/feature-set/client-memory-avatar-1.png",
  Designer: "/images/home-2026/feature-set/client-memory-avatar-2.png",
};
const TEAM_AVATAR_FALLBACK = "/images/home-2026/hero/private-avatar.png";

/** Diameter (px) of the avatar in the name tag. */
const AVATAR_SIZE = 18;

/**
 * The pointer glyph, copied from the PointerCursor in
 * components/home-2026/SiteFooter.tsx: a filled arrow with a white outline
 * and a soft drop shadow. `filterId` must be unique on the page.
 */
function PointerGlyph({ filterId }: { filterId: string }) {
  return (
    <svg className={own.arrow} viewBox="0 0 43.2261 46.0104" aria-hidden="true">
      <g filter={`url(#${filterId})`}>
        <path
          d="M14.1983 32.2164L9.67915 9.49146C9.34462 7.80927 11.1439 6.51395 12.633 7.36489L32.5809 18.7637C34.1349 19.6517 33.8293 21.9776 32.0986 22.434L23.5931 24.6772C23.0988 24.8076 22.6732 25.1223 22.4036 25.5567L17.8594 32.8808C16.9027 34.4227 14.5522 33.9961 14.1983 32.2164Z"
          fill="var(--tone)"
        />
        <path
          d="M8.69833 9.68695C8.19656 7.16373 10.8953 5.22031 13.129 6.49652L33.0772 17.895C35.4083 19.227 34.9497 22.7161 32.3536 23.4008L23.8477 25.644C23.6008 25.7092 23.3877 25.8664 23.253 26.0834L18.7091 33.4077C17.2741 35.7204 13.7489 35.081 13.2179 32.4116L8.69833 9.68695Z"
          fill="none"
          stroke="#ffffff"
          strokeWidth="2"
          strokeLinecap="square"
        />
      </g>
      <defs>
        <filter
          id={filterId}
          x="0"
          y="0"
          width="43.2261"
          height="46.0104"
          filterUnits="userSpaceOnUse"
          colorInterpolationFilters="sRGB"
        >
          <feFlood floodOpacity="0" result="BackgroundImageFix" />
          <feColorMatrix
            in="SourceAlpha"
            type="matrix"
            values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
            result="hardAlpha"
          />
          <feOffset dy="2.54545" />
          <feGaussianBlur stdDeviation="3.81818" />
          <feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.16 0" />
          <feBlend mode="normal" in2="BackgroundImageFix" result="effect1_dropShadow" />
          <feBlend mode="normal" in="SourceGraphic" in2="effect1_dropShadow" result="shape" />
        </filter>
      </defs>
    </svg>
  );
}

/**
 * One cursor: the arrow, a click ring at its tip, and a tag with who it is.
 *
 * @param by - Agent or person; picks the motion, the color and the avatar.
 * @param who - The name on the tag, the same name the pin shows.
 * @param filterId - Unique id for the arrow's shadow filter.
 */
export default function BusyworkCursor({ by, who, filterId }: { by: PinBy; who: string; filterId: string }) {
  try {
    const avatar = by === "agent" ? AGENT_AVATAR : (TEAM_AVATARS[who] ?? TEAM_AVATAR_FALLBACK);
    return (
      <span className={`${own.cursor} ${by === "agent" ? own.cursorAgent : own.cursorTeam}`} aria-hidden="true">
        <span className={own.ring} />
        <PointerGlyph filterId={filterId} />
        <span className={own.tag}>
          <Image
            className={own.tagAvatar}
            src={avatar}
            alt=""
            width={AVATAR_SIZE}
            height={AVATAR_SIZE}
            unoptimized={avatar.endsWith(".svg")}
          />
          {who}
        </span>
      </span>
    );
  } catch {
    return null;
  }
}
