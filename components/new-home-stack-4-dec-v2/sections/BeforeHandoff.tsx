import type { ReactNode } from "react";
import {
  BEFORE_CARDS,
  BEFORE_EYEBROW,
  BEFORE_HEADER_SUB,
  BEFORE_HEADING,
} from "@/components/new-home-stack-4-dec/content";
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
import { AgentsPicture, CheckPicture, DecidePicture } from "./before-handoff/Pictures";
import s from "./before-handoff/BeforeHandoff.module.css";

/** The heading broken after each sentence, so each takes its own ruled line. */
const HEADING_LINES = BEFORE_HEADING.split(/(?<=\.)\s+/).filter(Boolean);

/** Card stagger, as the reference's card row (ms). */
const STAGGER = 150;
/** A picture starts once its card has landed: the rise plus its stagger (ms). */
const PICTURE_DELAY = 350;

type Card = { key: keyof typeof BEFORE_CARDS; picture: (delay: number) => ReactNode };

const CARDS: readonly Card[] = [
  { key: "agents", picture: (delay) => <AgentsPicture delay={delay} /> },
  { key: "custom", picture: (delay) => <CheckPicture delay={delay} /> },
  { key: "decide", picture: (delay) => <DecidePicture delay={delay} /> },
];

const CAPTION_BY_AUDIENCE = {
  agents: {
    all: EXAMPLE_USE_CASES.all.beforeCaptions.agents,
    agencies: EXAMPLE_USE_CASES.agencies.beforeCaptions.agents,
    "web-teams": EXAMPLE_USE_CASES["web-teams"].beforeCaptions.agents,
  },
  custom: {
    all: EXAMPLE_USE_CASES.all.beforeCaptions.custom,
    agencies: EXAMPLE_USE_CASES.agencies.beforeCaptions.custom,
    "web-teams": EXAMPLE_USE_CASES["web-teams"].beforeCaptions.custom,
  },
  decide: {
    all: EXAMPLE_USE_CASES.all.beforeCaptions.decide,
    agencies: EXAMPLE_USE_CASES.agencies.beforeCaptions.decide,
    "web-teams": EXAMPLE_USE_CASES["web-teams"].beforeCaptions.decide,
  },
} as const;

/**
 * 3. Before handoff: agents review first, your team decides.
 *
 * The header (eyebrow, heading, intro), then the reference's service
 * card row: three tall cards, each a title, a line of text and a small
 * picture of its idea, with a caption under the card. The cards are light,
 * so blue stays the page's accent. They rise in with a 150ms stagger; each
 * picture then plays once. On a mouse, hovering a card selects it (a dashed
 * frame with handles, the title turns blue) and replays its picture.
 */
export default function BeforeHandoff() {
  try {
    return (
      <V2Section
        id="before-handoff"
        labelledBy="before-handoff-heading"
        innerClassName="v2-story-inner"
        style={{ paddingTop: "calc(var(--v2-section-y) * 2 / 3)" }}
      >
        <div className={s.header}>
          <div className={s.headerMain}>
            <StoryChapterBadge chapterId="1a" label={BEFORE_EYEBROW} meta="Before launch" className={s.eyebrow} />
            <Reveal>
              <RuledHeading id="before-handoff-heading" size="h2" lines={HEADING_LINES} className={s.heading} />
              <V2Text variant="intro" className={s.headerSub}>
                {BEFORE_HEADER_SUB}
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
                    <h3 className={s.cardTitle}>{BEFORE_CARDS[card.key].title}.</h3>{" "}
                    <p className={s.cardText}>{BEFORE_CARDS[card.key].text}</p>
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
