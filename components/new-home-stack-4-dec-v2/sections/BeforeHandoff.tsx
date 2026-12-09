import type { ReactNode } from "react";
import {
  BEFORE_CARDS,
  BEFORE_EYEBROW,
  BEFORE_HEADER_SUB,
  BEFORE_HEADING,
} from "@/components/new-home-stack-4-dec/content";
import {
  MonoLabel,
  Reveal,
  RevealGroup,
  RuledHeading,
  SelectionBox,
  V2Section,
  V2Text,
} from "@/components/new-home-stack-4-dec-v2/primitives";
import { AgentsPicture, CheckPicture, DecidePicture } from "./before-handoff/Pictures";
import { TriggerPicture } from "./before-handoff/TriggerPicture";
import s from "./before-handoff/BeforeHandoff.module.css";

/** The heading broken after each sentence, so each takes its own ruled line. */
const HEADING_LINES = BEFORE_HEADING.split(/(?<=\.)\s+/).filter(Boolean);

/** Card stagger, as the reference's card grid (ms). */
const STAGGER = 150;
/** A picture starts once its card has landed: the rise plus its stagger (ms). */
const PICTURE_DELAY = 350;

type Card = { key: keyof typeof BEFORE_CARDS; picture: (delay: number) => ReactNode; replayable?: boolean };

const CARDS: readonly Card[] = [
  { key: "agents", picture: (delay) => <AgentsPicture delay={delay} />, replayable: true },
  { key: "custom", picture: (delay) => <CheckPicture delay={delay} />, replayable: true },
  { key: "decide", picture: (delay) => <DecidePicture delay={delay} />, replayable: true },
  { key: "trigger", picture: () => <TriggerPicture /> },
];

/**
 * 1A. Review with agents: agents review first, your team decides, triggered from anywhere.
 *
 * The header (eyebrow, heading, intro), then a balanced 2x2 bento grid of four
 * light cards: Built-in QA agents, Your own rules, You decide, and Trigger from
 * anywhere. Cards rise in with a 150ms stagger. Hovering a card selects it (a
 * dashed frame with handles, the title turns blue) and replays animated pictures.
 */
export default function BeforeHandoff() {
  try {
    return (
      <V2Section
        id="before-handoff"
        labelledBy="before-handoff-heading"
        style={{ paddingTop: "calc(var(--v2-section-y) * 2 / 3)" }}
      >
        <Reveal className={s.header}>
          <div className={s.headerMain}>
            <MonoLabel tone="blue" className={s.eyebrow}>
              {BEFORE_EYEBROW}
            </MonoLabel>
            <RuledHeading id="before-handoff-heading" size="h2" lines={HEADING_LINES} className={s.heading} />
            <V2Text variant="intro" className={s.headerSub}>
              {BEFORE_HEADER_SUB}
            </V2Text>
          </div>
        </Reveal>

        <RevealGroup className={s.grid} stagger={STAGGER}>
          {CARDS.map((card, index) => (
            <div key={card.key} className={s.item} data-replay-host={card.replayable ? "" : undefined}>
              <SelectionBox pad="none" className={s.cardBox} frameClassName={s.hoverFrame}>
                <article className={s.card}>
                  <div className={s.cardLead}>
                    <h3 className={s.cardTitle}>{BEFORE_CARDS[card.key].title}.</h3>{" "}
                    <p className={s.cardText}>{BEFORE_CARDS[card.key].text}</p>
                  </div>
                  <div className={s.slot}>{card.picture(PICTURE_DELAY + index * STAGGER)}</div>
                </article>
              </SelectionBox>
            </div>
          ))}
        </RevealGroup>
      </V2Section>
    );
  } catch {
    return null;
  }
}
