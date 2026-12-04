import {
  HANDOFF_CARDS,
  HANDOFF_EYEBROW,
  HANDOFF_HEADER_SUB,
  HANDOFF_HEADING,
} from "@/components/new-home-stack-4-dec/content";
import { MonoLabel, Reveal, RevealGroup, RuledHeading, V2Section, V2Text } from "../primitives";
import HandoffPicture from "./at-handoff/HandoffPicture";
import { HANDOFF_PICTURE_LABEL } from "./at-handoff/handoff.content";
import s from "./at-handoff/AtHandoff.module.css";

const HEADING_ID = "v2-at-handoff-heading";

/** The two ideas of the section, in the order the picture plays them. */
const POINTS = [HANDOFF_CARDS.comment, HANDOFF_CARDS.record] as const;

/**
 * 04 / At handoff, in the reference site's feature layout: a big ruled
 * heading with its intro and two dotted-rule rows on the left, and on the
 * right the picture of the client's visit (a comment pinned to the page, then
 * the approval on record). On phones the picture follows the words.
 *
 * The words are server HTML in their end state; they rise in on scroll. The
 * picture plays its story once when it is in view.
 */
export default function AtHandoff() {
  try {
    return (
      <V2Section id="at-handoff" labelledBy={HEADING_ID} width="narrow" className={s.section}>
        <div className={s.layout}>
          <div className={s.text}>
            <Reveal variant="fade">
              <MonoLabel className={s.eyebrow}>{HANDOFF_EYEBROW}</MonoLabel>
            </Reveal>
            <Reveal>
              <RuledHeading id={HEADING_ID} size="h2" className={s.heading}>
                {HANDOFF_HEADING}
              </RuledHeading>
            </Reveal>
            <Reveal delay={100}>
              <V2Text variant="intro" className={s.sub}>
                {HANDOFF_HEADER_SUB}
              </V2Text>
            </Reveal>
            <RevealGroup as="ol" variant="fade" stagger={120} className={s.points}>
              {POINTS.map((point, index) => (
                <li key={point.title} className={s.point}>
                  <MonoLabel as="span" tone="faint" className={s.pointIndex}>
                    {String(index + 1).padStart(2, "0")}
                  </MonoLabel>
                  <span className={s.pointBody}>
                    <RuledHeading as="h3" size="row" rules={false} className={s.pointTitle}>
                      {point.title}
                    </RuledHeading>
                    <V2Text variant="small" className={s.pointText}>
                      {point.text}
                    </V2Text>
                  </span>
                </li>
              ))}
            </RevealGroup>
          </div>

          <Reveal className={s.media} delay={150}>
            <HandoffPicture label={HANDOFF_PICTURE_LABEL} />
          </Reveal>
        </div>
      </V2Section>
    );
  } catch {
    return null;
  }
}
