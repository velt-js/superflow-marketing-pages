// v2 section: trust. The shared home-2026 TrustSection's words (mirrored in
// ./trust/trust.content.ts), restyled as the reference site's row list: the
// heading with "a human" selected in blue, beside four numbered rows split by
// 1px dotted rules.

import {
  MonoLabel,
  PillButton,
  Reveal,
  RevealGroup,
  RuledHeading,
  SelectionHighlight,
  V2Section,
} from "@/components/new-home-stack-4-dec-v2/primitives";
import { TRUST_CTAS, TRUST_HEADING, TRUST_HIGHLIGHT, TRUST_PILLARS } from "./trust/trust.content";
import s from "./trust/Trust.module.css";

const HEADING_ID = "v2-trust-heading";

/** The heading, with the highlighted phrase wrapped (or plain if it is not found). */
function TrustHeadingText() {
  const at = TRUST_HEADING.indexOf(TRUST_HIGHLIGHT);
  if (at < 0) return <>{TRUST_HEADING}</>;
  return (
    <>
      {TRUST_HEADING.slice(0, at)}
      <SelectionHighlight>{TRUST_HIGHLIGHT}</SelectionHighlight>
      {TRUST_HEADING.slice(at + TRUST_HIGHLIGHT.length)}
    </>
  );
}

export default function Trust() {
  try {
    return (
      <V2Section labelledBy={HEADING_ID} className={s.section}>
        <div className={s.layout}>
          <div className={s.intro}>
            <Reveal>
              <RuledHeading id={HEADING_ID} size="h2">
                <TrustHeadingText />
              </RuledHeading>
            </Reveal>
            <Reveal delay={150} className={s.ctas}>
              <PillButton href={TRUST_CTAS.primary.href} variant="primary" blockOnMobile>
                {TRUST_CTAS.primary.label}
              </PillButton>
              <PillButton href={TRUST_CTAS.secondary.href} variant="outline" blockOnMobile>
                {TRUST_CTAS.secondary.label}
              </PillButton>
            </Reveal>
          </div>

          <RevealGroup as="ol" variant="fade" stagger={100} className={s.rows}>
            {TRUST_PILLARS.map((pillar, index) => (
              <li key={pillar.id} className={s.row}>
                <MonoLabel as="span" className={s.index}>
                  {String(index + 1).padStart(2, "0")}
                </MonoLabel>
                <h3 className={s.title}>{pillar.title}</h3>
                <p className={s.text}>{pillar.description}</p>
              </li>
            ))}
          </RevealGroup>
        </div>
      </V2Section>
    );
  } catch {
    return null;
  }
}
