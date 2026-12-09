import type { ReactNode } from "react";
import {
  Reveal,
  RevealGroup,
  RuledHeading,
  SelectionBox,
  V2Section,
  V2Text,
} from "@/components/new-home-stack-4-dec-v2/primitives";
import { AudienceText } from "../AudienceContext";
import { EXAMPLE_USE_CASES } from "../exampleUseCases";
import { StoryChapterBadge } from "./story-track/StoryTrack";
import {
  HUMAN_CARDS,
  HUMAN_EYEBROW,
  HUMAN_HEADER_SUB,
  HUMAN_HEADING,
} from "./human-review/humanReview.content";
import { GuestPicture, MobilePicture, TagPicture } from "./human-review/Pictures";
import s from "./human-review/HumanReview.module.css";

/** The heading broken after each sentence, so each takes its own ruled line. */
const HEADING_LINES = HUMAN_HEADING.split(/(?<=\.)\s+/).filter(Boolean);

/** Card stagger, as Before handoff's card row (ms). */
const STAGGER = 150;
/** A picture starts once its card has landed: the rise plus its stagger (ms). */
const PICTURE_DELAY = 350;

type Card = { key: keyof typeof HUMAN_CARDS; picture: (delay: number) => ReactNode };

const CARDS: readonly Card[] = [
  { key: "tag", picture: (delay) => <TagPicture delay={delay} /> },
  { key: "mobile", picture: (delay) => <MobilePicture delay={delay} /> },
  { key: "guest", picture: (delay) => <GuestPicture delay={delay} /> },
];

const CAPTION_BY_AUDIENCE = {
  tag: {
    all: EXAMPLE_USE_CASES.all.humanCaptions.tag,
    agencies: EXAMPLE_USE_CASES.agencies.humanCaptions.tag,
    "web-teams": EXAMPLE_USE_CASES["web-teams"].humanCaptions.tag,
  },
  mobile: {
    all: EXAMPLE_USE_CASES.all.humanCaptions.mobile,
    agencies: EXAMPLE_USE_CASES.agencies.humanCaptions.mobile,
    "web-teams": EXAMPLE_USE_CASES["web-teams"].humanCaptions.mobile,
  },
  guest: {
    all: EXAMPLE_USE_CASES.all.humanCaptions.guest,
    agencies: EXAMPLE_USE_CASES.agencies.humanCaptions.guest,
    "web-teams": EXAMPLE_USE_CASES["web-teams"].humanCaptions.guest,
  },
} as const;

/**
 * 4. Human review: people make the call, on any screen, and clients need no
 * account. It takes At handoff's place, between Before handoff and After
 * launch.
 *
 * Built like Before handoff: the header (eyebrow, heading, intro), then
 * three tall light cards, each a title, a line and a small picture, with a
 * caption under the card. The cards rise in with a 150ms stagger; each
 * picture then plays once. On a mouse, hovering a card selects it (a dashed
 * frame with handles, the title turns blue) and replays its picture.
 */
export default function HumanReview() {
  try {
    return (
      <V2Section
        id="human-review"
        labelledBy="human-review-heading"
        innerClassName="v2-story-inner"
        style={{ paddingTop: "calc(var(--v2-section-y) * 2 / 3)" }}
      >
        <div className={s.header}>
          <div className={s.headerMain}>
            <StoryChapterBadge chapterId="1b" label={HUMAN_EYEBROW} meta="Team and clients" className={s.eyebrow} />
            <Reveal>
              <RuledHeading id="human-review-heading" size="h2" lines={HEADING_LINES} className={s.heading} />
              <V2Text variant="intro" className={s.headerSub}>
                {HUMAN_HEADER_SUB}
              </V2Text>
            </Reveal>
          </div>
        </div>

        <RevealGroup className={s.grid} stagger={STAGGER}>
          {CARDS.map((card, index) => (
            <div key={card.key} className={s.item} data-replay-host="">
              <SelectionBox pad="none" className={s.cardBox} frameClassName={s.hoverFrame}>
                <article className={s.card}>
                  <div className={s.cardLead}>
                    <h3 className={s.cardTitle}>{HUMAN_CARDS[card.key].title}.</h3>{" "}
                    <p className={s.cardText}>{HUMAN_CARDS[card.key].text}</p>
                  </div>
                  <div className={s.slot}>{card.picture(PICTURE_DELAY + index * STAGGER)}</div>
                </article>
              </SelectionBox>
              <V2Text variant="small" className={s.caption}>
                <AudienceText byAudience={CAPTION_BY_AUDIENCE[card.key]} />
              </V2Text>
            </div>
          ))}
        </RevealGroup>
      </V2Section>
    );
  } catch {
    return null;
  }
}
