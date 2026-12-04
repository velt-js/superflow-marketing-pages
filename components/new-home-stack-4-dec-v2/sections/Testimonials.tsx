// v2 section: testimonials. The shared home-2026 TestimonialsSection's words
// and figures (mirrored in ./testimonials/testimonials.content.ts), restyled:
// the heading and the agency figures on a dotted-rule sheet, then one big
// quote at a time over the dot pattern, as on the reference site's statement
// band, with the person on an avatar card and pill tabs to switch.

import {
  MonoLabel,
  PillButton,
  Reveal,
  RevealGroup,
  RuledHeading,
  V2Section,
  DotPattern,
} from "@/components/new-home-stack-4-dec-v2/primitives";
import QuotePager from "./testimonials/QuotePager";
import {
  AGENCY_METRICS,
  STACK_QUOTES,
  TESTIMONIALS_CTAS,
  TESTIMONIALS_HEADING_LINES,
} from "./testimonials/testimonials.content";
import s from "./testimonials/Testimonials.module.css";

const HEADING_ID = "v2-testimonials-heading";

export default function Testimonials() {
  try {
    return (
      <V2Section labelledBy={HEADING_ID} className={s.section}>
        <div className={s.top}>
          <div className={s.intro}>
            <Reveal>
              <RuledHeading id={HEADING_ID} size="h2" lines={TESTIMONIALS_HEADING_LINES} />
            </Reveal>
            <Reveal delay={150} className={s.ctas}>
              <PillButton href={TESTIMONIALS_CTAS.primary.href} variant="primary" blockOnMobile>
                {TESTIMONIALS_CTAS.primary.label}
              </PillButton>
              <PillButton href={TESTIMONIALS_CTAS.secondary.href} variant="outline" blockOnMobile>
                {TESTIMONIALS_CTAS.secondary.label}
              </PillButton>
            </Reveal>
          </div>

          <RevealGroup as="ul" stagger={100} className={s.metrics}>
            {AGENCY_METRICS.map((metric) => (
              <li key={metric.id} className={s.metric}>
                <span className={s.metricValue}>{metric.value}</span>
                <MonoLabel as="span">
                  {metric.label}
                </MonoLabel>
              </li>
            ))}
          </RevealGroup>
        </div>

        <Reveal variant="fade" className={s.stage}>
          <DotPattern spotlight />
          <QuotePager quotes={STACK_QUOTES} labelledBy={HEADING_ID} />
        </Reveal>
      </V2Section>
    );
  } catch {
    return null;
  }
}
