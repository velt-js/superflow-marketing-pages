import type { ReactNode } from "react";
import {
  AFTER_CARDS,
  AFTER_CTA,
  AFTER_EYEBROW,
  AFTER_HEADER_SUB,
  AFTER_HEADING,
} from "@/components/new-home-stack-4-dec/content";
import { AudienceText } from "../AudienceContext";
import { MonoLabel, PillButton, Reveal, RevealGroup, RuledHeading, V2Section, V2Text } from "../primitives";
import { DeployPicture, ReportPicture, SchedulePicture } from "./after-launch/Pictures";
import { VisualDiffShowcase } from "./after-launch/VisualDiffShowcase";
import { REPORT_TEXT_BY_AUDIENCE, SAMPLE_REPORT_HREF } from "./after-launch/afterLaunch.content";
import s from "./after-launch/AfterLaunch.module.css";

const HEADING_ID = "v2-after-launch-heading";

/** The three ideas, each with its picture. */
const CARDS: readonly { key: string; title: string; text: ReactNode; picture: ReactNode }[] = [
  { key: "schedule", ...AFTER_CARDS.schedule, picture: <SchedulePicture /> },
  { key: "deploy", ...AFTER_CARDS.deploy, picture: <DeployPicture /> },
  {
    key: "report",
    title: AFTER_CARDS.report.title,
    text: <AudienceText byAudience={REPORT_TEXT_BY_AUDIENCE} />,
    picture: <ReportPicture />,
  },
];

/**
 * 05 / After launch. The header puts the heading on the left and the sample
 * report pill on the right. Under it, three cards (title + line at the top
 * inside each card, matching Sections 1A and 1B, followed by its picture
 * panel), then the full-width visual change history and diff showcase in the
 * same unified card shell.
 *
 * Motion is small: the header fades up, the cards rise in
 * with a stagger, and each picture plays one short story once in view.
 */
export default function AfterLaunch() {
  try {
    return (
      <V2Section id="after-launch" labelledBy={HEADING_ID} className={s.section}>
        <div className={s.head}>
          <Reveal className={s.headMain}>
            <MonoLabel tone="blue" className={s.eyebrow}>
              {AFTER_EYEBROW}
            </MonoLabel>
            <RuledHeading id={HEADING_ID} size="h2" className={s.heading}>
              {AFTER_HEADING}
            </RuledHeading>
            <V2Text variant="intro" className={s.headerSub}>
              {AFTER_HEADER_SUB}
            </V2Text>
          </Reveal>
          <Reveal className={s.headSide} delay={120}>
            <PillButton href={SAMPLE_REPORT_HREF} variant="outline" blockOnMobile className={s.cta}>
              {AFTER_CTA}
            </PillButton>
          </Reveal>
        </div>

        <RevealGroup as="ul" className={s.cards}>
          {CARDS.map((card) => (
            <li key={card.key} className={s.card}>
              <div className={s.cardLead}>
                <h3 className={s.cardTitle}>{card.title}.</h3>{" "}
                <p className={s.cardText}>{card.text}</p>
              </div>
              {card.picture}
            </li>
          ))}
        </RevealGroup>

        <Reveal className={s.diffFeature}>
          <div className={`${s.cardLead} ${s.diffLead}`}>
            <h3 className={s.cardTitle}>{AFTER_CARDS.history.title}.</h3>{" "}
            <p className={s.cardText}>{AFTER_CARDS.history.text}</p>
          </div>
          <VisualDiffShowcase />
        </Reveal>
      </V2Section>
    );
  } catch {
    return null;
  }
}
