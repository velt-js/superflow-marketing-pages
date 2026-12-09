"use client";

import { useEffect, useMemo, useRef, type CSSProperties, type ReactNode } from "react";
import { useAudience } from "@/components/new-home-stack-4-dec-v2/AudienceContext";
import { exampleUseCaseFor } from "@/components/new-home-stack-4-dec-v2/exampleUseCases";
import { BrowserFrame, CommentBubble, MonoLabel, SelectionBox } from "@/components/new-home-stack-4-dec-v2/primitives";
import { BUBBLE_TIME_NOW } from "@/components/new-home-stack-4-dec-v2/content";
import { PersonAvatar } from "../busywork/PersonCursor";
import { sec } from "../busywork/playOnce";
import { playStory } from "../before-handoff/story";
import {
  GUEST_JOIN,
  GUEST_NAME_LABEL,
  GUEST_NO_ACCOUNT,
  GUEST_TAG,
  TAG_ELEMENT_LABEL,
} from "./humanReview.content";
import s from "./HumanReview.module.css";

/*
 * The three pictures of Human review, one idea each: a person tags a comment
 * to one element, a reviewer comments from a phone, a reviewer joins as a guest.
 * Adapts dynamically to the Hero audience tab (Med Spa vs. Enterprise Fleet).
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

function Initials({ initials, size }: { initials: string; size: number }) {
  return (
    <span className={s.initials} style={{ width: size, height: size, fontSize: Math.round(size * 0.38) }}>
      {initials}
    </span>
  );
}

function WireNav({ domain, compact = false }: { domain: string; compact?: boolean }) {
  return (
    <div className={s.wireNav}>
      <span className={s.wireLogo} />
      <span className={s.wireSite}>{domain}</span>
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

const TAG = { move: 0.1, travel: 0.95, click: 1.1, select: 1.15, bubble: 1.6 };
const TAG_LENGTH = TAG.bubble + 0.7;

export function TagPicture({ delay = 0 }: { delay?: number }) {
  const { audienceId } = useAudience();
  const example = exampleUseCaseFor(audienceId);
  const tagPin = example.humanTagPin;
  const label = `Your ${tagPin.who.toLowerCase()} selects a heading on ${example.domain} and pins a comment to it: ${tagPin.text}.`;

  try {
    return (
      <Story delay={delay} duration={TAG_LENGTH} className={s.tag} label={label}>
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
              <WireNav domain={example.domain} />
              <div className={s.target}>
                <SelectionBox pad="sm" className={s.select} frameClassName={s.selectFrame}>
                  <span className={s.elementChip}>{TAG_ELEMENT_LABEL}</span>
                  <span className={`${s.wire} ${s.wireHead}`} />
                  <span className={`${s.wire} ${s.wireHeadShort}`} />
                </SelectionBox>
                <div className={s.tagBubbleSpot}>
                  <div className={s.bubbleIn}>
                    <CommentBubble
                      author={tagPin.who}
                      avatar={<PersonAvatar who={tagPin.who} size={30} className={s.photo} />}
                      time={BUBBLE_TIME_NOW}
                      width="auto"
                      className={s.bubbleBelow}
                    >
                      {tagPin.text}
                    </CommentBubble>
                  </div>
                </div>
                <span className={s.tagCursorSpot}>
                  <span className={s.cursorMove}>
                    <ReviewerCursor who={tagPin.who} avatar={<PersonAvatar who={tagPin.who} size={16} className={s.tagPhoto} />} />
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

const MOBILE = { tap: 0.25, pin: 0.75, bubble: 0.9 };
const MOBILE_LENGTH = MOBILE.bubble + 0.8;

export function MobilePicture({ delay = 0 }: { delay?: number }) {
  const { audienceId } = useAudience();
  const example = exampleUseCaseFor(audienceId);
  const label = `On a phone, ${example.guestPerson} taps the button on ${example.domain} and asks: ${example.humanMobileComment}`;

  try {
    return (
      <Story delay={delay} duration={MOBILE_LENGTH} className={s.mobile} label={label}>
        <div
          className={s.phone}
          aria-hidden="true"
          style={{ "--tap": sec(MOBILE.tap), "--pin": sec(MOBILE.pin), "--bubble": sec(MOBILE.bubble) } as CSSProperties}
        >
          <span className={s.speaker} />
          <div className={s.screen}>
            <WireNav domain={example.domain} compact />
            <span className={`${s.wire} ${s.mHead}`} />
            <span className={`${s.wire} ${s.mHeadShort}`} />
            <span className={`${s.wire} ${s.mLine}`} />
            <span className={`${s.wire} ${s.mLineShort}`} />
            <div className={s.mButton}>
              <span className={s.mButtonText} />
              <span className={s.tapSpot}>
                <span className={s.touch} />
                <span className={s.ring} />
                <span className={s.pinDot}>{example.guestInitials}</span>
                <div className={s.mBubbleSpot}>
                  <div className={s.bubbleIn}>
                    <CommentBubble
                      author={example.guestPerson}
                      avatar={<Initials initials={example.guestInitials} size={30} />}
                      time={BUBBLE_TIME_NOW}
                      width="auto"
                      className={`${s.bubbleBelow} ${s.mBubble}`}
                    >
                      {example.humanMobileComment}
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

const TYPE_START = 0.3;
const TYPE_GAP = 0.06;

export function GuestPicture({ delay = 0 }: { delay?: number }) {
  const { audienceId } = useAudience();
  const example = exampleUseCaseFor(audienceId);
  const person = example.guestPerson;
  const typedAt = TYPE_START + person.length * TYPE_GAP;
  const guest = { move: typedAt - 0.3, travel: 0.95, click: typedAt + 0.7, bubble: typedAt + 1.0 };
  const guestLength = guest.bubble + 0.7;

  const nameChars = useMemo(
    () =>
      Array.from(person).map((char, index) => ({
        key: index,
        char,
        at: sec(TYPE_START + index * TYPE_GAP),
      })),
    [person],
  );

  const label = `${person} joins the review as a guest, with no account, and comments: ${example.humanGuestComment}`;

  try {
    return (
      <Story delay={delay} duration={guestLength} className={s.guest} label={label}>
        <div
          className={s.guestStage}
          aria-hidden="true"
          style={
            {
              "--move": sec(guest.move),
              "--travel": sec(guest.travel),
              "--click": sec(guest.click),
              "--bubble": sec(guest.bubble),
              "--typed": sec(typedAt),
              "--gap": sec(TYPE_GAP),
            } as CSSProperties
          }
        >
          <div className={s.sheet}>
            <div className={s.sheetHead}>
              <span className={s.wireLogo} />
              <b className={s.sheetTitle}>{`Review ${example.domain}`}</b>
            </div>
            <MonoLabel as="span" className={s.fieldLabel}>
              {GUEST_NAME_LABEL}
            </MonoLabel>
            <p className={s.field}>
              {nameChars.map((char) => (
                <span key={char.key} className={s.char} style={{ "--at": char.at } as CSSProperties}>
                  {char.char}
                </span>
              ))}
            </p>
            <span className={s.join}>
              {GUEST_JOIN}
              <span className={s.joinCursorSpot}>
                <span className={s.cursorMove}>
                  <ReviewerCursor who={person} avatar={<Initials initials={example.guestInitials} size={16} />} />
                </span>
              </span>
            </span>
            <span className={s.noAccount}>{GUEST_NO_ACCOUNT}</span>
          </div>

          <div className={s.guestBubbleSpot}>
            <div className={s.bubbleIn}>
              <div className={s.guestBubble}>
                <span className={s.guestAvatar}>
                  <Initials initials={example.guestInitials} size={30} />
                </span>
                <div className={s.guestBody}>
                  <p className={s.guestMeta}>
                    <span className={s.guestName}>{person}</span>
                    <span className={s.guestTag}>{GUEST_TAG}</span>
                    <span className={s.guestTime}>{BUBBLE_TIME_NOW}</span>
                  </p>
                  <p className={s.guestMessage}>{example.humanGuestComment}</p>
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
