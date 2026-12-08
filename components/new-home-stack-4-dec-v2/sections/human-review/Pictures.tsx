"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { SAMPLE_CLIENT_PERSON, SAMPLE_SITE } from "@/components/new-home-stack-4-dec/content";
import { BrowserFrame, CommentBubble, MonoLabel, SelectionBox } from "@/components/new-home-stack-4-dec-v2/primitives";
import { BUBBLE_TIME_NOW } from "@/components/new-home-stack-4-dec-v2/content";
import { PersonAvatar } from "../busywork/PersonCursor";
import { sec } from "../busywork/playOnce";
import { playStory } from "../before-handoff/story";
import {
  CLIENT_INITIALS,
  GUEST_COMMENT,
  GUEST_JOIN,
  GUEST_NAME_LABEL,
  GUEST_NO_ACCOUNT,
  GUEST_REVIEW_TITLE,
  GUEST_TAG,
  HUMAN_PICTURE_LABELS,
  MOBILE_COMMENT,
  TAG_ELEMENT_LABEL,
  TAG_PIN,
} from "./humanReview.content";
import s from "./HumanReview.module.css";

/*
 * The three pictures of Human review, one idea each: a person tags a comment
 * to one element, a client comments from a phone, a client joins as a guest.
 *
 * Each plays its short story once when it is on screen, holds the last frame,
 * and replays from the start when a mouse hovers its card. The story runner is
 * Before handoff's (../before-handoff/story), so the two card rows behave the
 * same. It only writes `data-story` ("waiting", then "play") on the picture;
 * the CSS draws the first frame from "waiting" and runs per-part delays under
 * "play". The finished picture is the base style: no JS and reduced motion
 * show it.
 */

/**
 * A picture that plays once in view and replays when a mouse hovers its card
 * (the nearest `[data-replay-host]`). `duration` is one play, in seconds. The
 * picture is one image to a screen reader; `label` says what it shows.
 */
function Story({
  delay,
  duration,
  className,
  label,
  children,
}: {
  delay: number;
  duration: number;
  className: string;
  label: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = ref.current;
    if (!element) return undefined;
    const host = element.closest<HTMLElement>("[data-replay-host]");
    return playStory(element, { threshold: 0.45, delay, duration: Math.round(duration * 1000), host });
  }, [delay, duration]);
  try {
    return (
      <div ref={ref} className={className} role="img" aria-label={label}>
        {children}
      </div>
    );
  } catch {
    return null;
  }
}

/**
 * A person's cursor, as the busywork picture draws one: an ink arrow and a
 * dark tag with the person's face (a photo or initials) and name. People are
 * ink; the seven colors belong to the agents. Decorative.
 */
function ReviewerCursor({ who, avatar }: { who: string; avatar: ReactNode }) {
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
          {avatar}
          {who}
        </span>
      </span>
    );
  } catch {
    return null;
  }
}

/** The client's initials in a round ink face, for a tag or a bubble. */
function Initials({ size }: { size: number }) {
  return (
    <span className={s.initials} style={{ width: size, height: size, fontSize: Math.round(size * 0.38) }}>
      {CLIENT_INITIALS}
    </span>
  );
}

/** A site's wireframe nav: a logo, the site's name, three links. */
function WireNav({ compact = false }: { compact?: boolean }) {
  return (
    <div className={s.wireNav}>
      <span className={s.wireLogo} />
      <span className={s.wireSite}>{SAMPLE_SITE}</span>
      {compact ? (
        <span className={s.burger}>
          <span />
          <span />
          <span />
        </span>
      ) : (
        <span className={s.wireLinks}>
          <span />
          <span />
          <span />
        </span>
      )}
    </div>
  );
}

/* ----------------------------------------------------------- 1. tag */

/** Story beats (s): the cursor arrives, clicks, the selection, the comment. */
const TAG = { move: 0.1, travel: 0.95, click: 1.1, select: 1.15, bubble: 1.6 };
const TAG_LENGTH = TAG.bubble + 0.7;

/**
 * Manual review. The sample site as a wireframe in a browser. Your
 * copywriter's cursor comes in and clicks the page's heading: it is selected
 * as in a design tool (a blue dashed box, handles, a "Heading" chip), then
 * the copywriter's comment lands under it, pinned to that element.
 */
export function TagPicture({ delay = 0 }: { delay?: number }) {
  try {
    return (
      <Story delay={delay} duration={TAG_LENGTH} className={s.tag} label={HUMAN_PICTURE_LABELS.tag}>
        <div
          aria-hidden="true"
          style={
            {
              "--move": sec(TAG.move),
              "--travel": sec(TAG.travel),
              "--click": sec(TAG.click),
              "--select": sec(TAG.select),
              "--bubble": sec(TAG.bubble),
            } as CSSProperties
          }
        >
          <BrowserFrame skeleton="none" className={s.tagFrame}>
            <div className={s.tagPage}>
              <WireNav />
              <div className={s.target}>
                <SelectionBox pad="sm" className={s.select} frameClassName={s.selectFrame}>
                  <span className={s.elementChip}>{TAG_ELEMENT_LABEL}</span>
                  <span className={`${s.wire} ${s.wireHead}`} />
                  <span className={`${s.wire} ${s.wireHeadShort}`} />
                </SelectionBox>
                <div className={s.tagBubbleSpot}>
                  <div className={s.bubbleIn}>
                    <CommentBubble
                      author={TAG_PIN.who}
                      avatar={<PersonAvatar who={TAG_PIN.who} size={30} className={s.photo} />}
                      time={BUBBLE_TIME_NOW}
                      width="auto"
                      className={s.bubbleBelow}
                    >
                      {TAG_PIN.text}
                    </CommentBubble>
                  </div>
                </div>
                <span className={s.tagCursorSpot}>
                  <span className={s.cursorMove}>
                    <ReviewerCursor who={TAG_PIN.who} avatar={<PersonAvatar who={TAG_PIN.who} size={16} className={s.tagPhoto} />} />
                  </span>
                </span>
              </div>
              <span className={`${s.wire} ${s.wireLine}`} />
              <span className={`${s.wire} ${s.wireLineShort}`} />
              <span className={s.wireCards}>
                <span />
                <span />
                <span />
              </span>
            </div>
          </BrowserFrame>
        </div>
      </Story>
    );
  } catch {
    return null;
  }
}

/* -------------------------------------------------------- 2. mobile */

/** Story beats (s): the finger lands, the ring, the pin and the comment. */
const MOBILE = { tap: 0.25, pin: 0.75, bubble: 0.9 };
const MOBILE_LENGTH = MOBILE.bubble + 0.8;

/**
 * Review on mobile. A phone showing the same site in its phone layout. A
 * finger taps the page's button (a soft dot and a ring), a pin drops where it
 * tapped, and the client's comment opens under it.
 */
export function MobilePicture({ delay = 0 }: { delay?: number }) {
  try {
    return (
      <Story delay={delay} duration={MOBILE_LENGTH} className={s.mobile} label={HUMAN_PICTURE_LABELS.mobile}>
        <div
          className={s.phone}
          aria-hidden="true"
          style={{ "--tap": sec(MOBILE.tap), "--pin": sec(MOBILE.pin), "--bubble": sec(MOBILE.bubble) } as CSSProperties}
        >
          <span className={s.speaker} />
          <div className={s.screen}>
            <WireNav compact />
            <span className={`${s.wire} ${s.mHead}`} />
            <span className={`${s.wire} ${s.mHeadShort}`} />
            <span className={`${s.wire} ${s.mLine}`} />
            <span className={`${s.wire} ${s.mLineShort}`} />
            <div className={s.mButton}>
              <span className={s.mButtonText} />
              <span className={s.tapSpot}>
                <span className={s.touch} />
                <span className={s.ring} />
                <span className={s.pinDot}>{CLIENT_INITIALS}</span>
                <div className={s.mBubbleSpot}>
                  <div className={s.bubbleIn}>
                    <CommentBubble
                      author={SAMPLE_CLIENT_PERSON}
                      avatar={<Initials size={30} />}
                      time={BUBBLE_TIME_NOW}
                      width="auto"
                      className={`${s.bubbleBelow} ${s.mBubble}`}
                    >
                      {MOBILE_COMMENT}
                    </CommentBubble>
                  </div>
                </div>
              </span>
            </div>
            <span className={s.mImage} />
          </div>
        </div>
      </Story>
    );
  } catch {
    return null;
  }
}

/* --------------------------------------------------------- 3. guest */

/** Story beats (s): the name is typed, the cursor goes to Join, the comment. */
const TYPE_START = 0.3;
const TYPE_GAP = 0.06;
const TYPED_AT = TYPE_START + SAMPLE_CLIENT_PERSON.length * TYPE_GAP;
const GUEST = { move: TYPED_AT - 0.3, travel: 0.95, click: TYPED_AT + 0.7, bubble: TYPED_AT + 1.0 };
const GUEST_LENGTH = GUEST.bubble + 0.7;

/** The guest's name, one character at a time, each with the time it shows. */
const NAME_CHARS = Array.from(SAMPLE_CLIENT_PERSON).map((char, index) => ({
  key: index,
  char,
  at: sec(TYPE_START + index * TYPE_GAP),
}));

/**
 * Guest mode. The review link opens a small sheet: a name field and "Join as
 * guest", with no account and no login. The client types a name, the cursor
 * clicks Join, and the client's first comment lands, tagged Guest.
 */
export function GuestPicture({ delay = 0 }: { delay?: number }) {
  try {
    return (
      <Story delay={delay} duration={GUEST_LENGTH} className={s.guest} label={HUMAN_PICTURE_LABELS.guest}>
        <div
          className={s.guestStage}
          aria-hidden="true"
          style={
            {
              "--move": sec(GUEST.move),
              "--travel": sec(GUEST.travel),
              "--click": sec(GUEST.click),
              "--bubble": sec(GUEST.bubble),
              "--typed": sec(TYPED_AT),
              "--gap": sec(TYPE_GAP),
            } as CSSProperties
          }
        >
          <div className={s.sheet}>
            <div className={s.sheetHead}>
              <span className={s.wireLogo} />
              <b className={s.sheetTitle}>{GUEST_REVIEW_TITLE}</b>
            </div>
            <MonoLabel as="span" className={s.fieldLabel}>
              {GUEST_NAME_LABEL}
            </MonoLabel>
            <p className={s.field}>
              {NAME_CHARS.map((char) => (
                <span key={char.key} className={s.char} style={{ "--at": char.at } as CSSProperties}>
                  {char.char}
                </span>
              ))}
            </p>
            <span className={s.join}>
              {GUEST_JOIN}
              <span className={s.joinCursorSpot}>
                <span className={s.cursorMove}>
                  <ReviewerCursor who={SAMPLE_CLIENT_PERSON} avatar={<Initials size={16} />} />
                </span>
              </span>
            </span>
            <span className={s.noAccount}>{GUEST_NO_ACCOUNT}</span>
          </div>

          <div className={s.guestBubbleSpot}>
            <div className={s.bubbleIn}>
              <div className={s.guestBubble}>
                <span className={s.guestAvatar}>
                  <Initials size={30} />
                </span>
                <div className={s.guestBody}>
                  <p className={s.guestMeta}>
                    <span className={s.guestName}>{SAMPLE_CLIENT_PERSON}</span>
                    <span className={s.guestTag}>{GUEST_TAG}</span>
                    <span className={s.guestTime}>{BUBBLE_TIME_NOW}</span>
                  </p>
                  <p className={s.guestMessage}>{GUEST_COMMENT}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Story>
    );
  } catch {
    return null;
  }
}
