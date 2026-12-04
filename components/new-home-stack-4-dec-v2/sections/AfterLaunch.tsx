import type { ReactNode } from "react";
import {
  AFTER_CARDS,
  AFTER_CTA,
  AFTER_EYEBROW,
  AFTER_HEADER_SUB,
  AFTER_HEADING,
  AFTER_TIMELINE,
} from "@/components/new-home-stack-4-dec/content";
import { MonoLabel, PillButton, Reveal, RevealGroup, RuledHeading, V2Section, V2Text } from "../primitives";
import { DeployPicture, ReportPicture, SchedulePicture } from "./after-launch/Pictures";
import { SAMPLE_REPORT_HREF } from "./after-launch/afterLaunch.content";
import s from "./after-launch/AfterLaunch.module.css";

const HEADING_ID = "v2-after-launch-heading";

/** The three ideas, each with its picture. */
const CARDS: readonly { key: string; title: string; text: string; picture: ReactNode }[] = [
  { key: "schedule", ...AFTER_CARDS.schedule, picture: <SchedulePicture /> },
  { key: "deploy", ...AFTER_CARDS.deploy, picture: <DeployPicture /> },
  { key: "report", ...AFTER_CARDS.report, picture: <ReportPicture /> },
];

/**
 * 05 / After launch, in the reference site's news-card layout. The header
 * puts the big ruled heading on the left and the intro with the sample
 * report pill on the right. Under it, the launch timeline as a mono spec
 * line, then three cards: a picture panel, a 24px title with its dotted
 * rule, and one muted line.
 *
 * Motion is small: the header and the timeline fade up, the cards rise in
 * with a stagger, and each picture plays one short story once in view.
 */
export default function AfterLaunch() {
  try {
    return (
      <V2Section id="after-launch" labelledBy={HEADING_ID} className={s.section}>
        <div className={s.head}>
          <div className={s.headMain}>
            <Reveal variant="fade">
              <MonoLabel className={s.eyebrow}>{AFTER_EYEBROW}</MonoLabel>
            </Reveal>
            <Reveal>
              <RuledHeading id={HEADING_ID} size="h2" className={s.heading}>
                {AFTER_HEADING}
              </RuledHeading>
            </Reveal>
          </div>
          <Reveal className={s.headSide} delay={120}>
            <V2Text variant="intro">{AFTER_HEADER_SUB}</V2Text>
            <PillButton href={SAMPLE_REPORT_HREF} variant="outline" blockOnMobile className={s.cta}>
              {AFTER_CTA}
            </PillButton>
          </Reveal>
        </div>

        <RevealGroup as="ol" variant="fade" stagger={70} maxDelay={210} className={s.timeline}>
          {AFTER_TIMELINE.map((step) => (
            <li key={step} className={s.step}>
              <span className={s.stepNode} aria-hidden="true" />
              <MonoLabel as="span">{step}</MonoLabel>
            </li>
          ))}
        </RevealGroup>

        <RevealGroup as="ul" className={s.cards}>
          {CARDS.map((card) => (
            <li key={card.key} className={s.card}>
              {card.picture}
              <RuledHeading as="h3" size="row" className={s.cardTitle}>
                {card.title}
              </RuledHeading>
              <V2Text variant="small" className={s.cardText}>
                {card.text}
              </V2Text>
            </li>
          ))}
        </RevealGroup>
      </V2Section>
    );
  } catch {
    return null;
  }
}
