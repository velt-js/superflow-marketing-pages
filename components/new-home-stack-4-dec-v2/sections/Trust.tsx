// v2 section: trust. The shared home-2026 TrustSection's words (mirrored in
// ./trust/trust.content.ts) in that section's own layout - the heading
// centered over four cards, the buttons under them - drawn in the v2 style:
// "a human" selected in blue, gray cards, each icon in a small white tile.

import {
  PillButton,
  Reveal,
  RevealGroup,
  RuledHeading,
  SelectionHighlight,
  V2Section,
} from "@/components/new-home-stack-4-dec-v2/primitives";
import { TRUST_CTAS, TRUST_HEADING, TRUST_HIGHLIGHT, TRUST_PILLARS } from "./trust/trust.content";
import { TRUST_ICONS } from "./trust/TrustIcons";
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
        <Reveal className={s.head}>
          <RuledHeading id={HEADING_ID} size="h2" align="center" rules={false} className={s.heading}>
            <TrustHeadingText />
          </RuledHeading>
        </Reveal>

        <RevealGroup as="ul" variant="rise" stagger={80} className={s.cards}>
          {TRUST_PILLARS.map((pillar) => (
            <li key={pillar.id} className={s.card} data-pillar={pillar.id}>
              <span className={s.icon}>{TRUST_ICONS[pillar.id]}</span>
              <h3 className={s.title}>{pillar.title}</h3>
              <p className={s.text}>{pillar.description}</p>
            </li>
          ))}
        </RevealGroup>

        <Reveal delay={150} className={s.ctas}>
          <PillButton href={TRUST_CTAS.primary.href} variant="primary" blockOnMobile>
            {TRUST_CTAS.primary.label}
          </PillButton>
          <PillButton href={TRUST_CTAS.secondary.href} variant="outline" blockOnMobile>
            {TRUST_CTAS.secondary.label}
          </PillButton>
        </Reveal>
      </V2Section>
    );
  } catch {
    return null;
  }
}
