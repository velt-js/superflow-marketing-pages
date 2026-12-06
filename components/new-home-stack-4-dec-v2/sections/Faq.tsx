// v2 section: questions. The same questions as before,
// buildStackFaq(SITE_AGENTS_PRICE_LABEL), as an accordion built from the
// reference site's row list: large question rows split by 1px dotted rules, a
// blue plus that turns into a cross, the answer in body text. The heading and
// the contact line sit beside it and stay in view while the list scrolls.
// The shared FaqSection emits no structured data, so neither does this.

import { SITE_AGENTS_PRICE_LABEL } from "@/components/pricing-2026/site-agents-data";
import { buildStackFaq } from "@/components/new-home-stack-4-dec/content";
import { Reveal, RuledHeading, V2Section, V2Text } from "@/components/new-home-stack-4-dec-v2/primitives";
import FaqAccordion from "./faq/FaqAccordion";
import FaqContact from "./faq/FaqContact";
import { FAQ_CONTACT_PROMPT, FAQ_HEADING } from "./faq/faq.content";
import s from "./faq/Faq.module.css";

const FAQ_ITEMS = buildStackFaq(SITE_AGENTS_PRICE_LABEL);
const HEADING_ID = "v2-faq-heading";

export default function Faq() {
  try {
    return (
      <V2Section labelledBy={HEADING_ID}>
        <div className={s.layout}>
          <div className={s.intro}>
            <Reveal>
              <RuledHeading id={HEADING_ID} size="h2" rules={false}>
                {FAQ_HEADING}
              </RuledHeading>
            </Reveal>
            <Reveal delay={150} className={s.contact}>
              <V2Text variant="secondary">{FAQ_CONTACT_PROMPT}</V2Text>
              <FaqContact />
            </Reveal>
          </div>
          <FaqAccordion items={FAQ_ITEMS} />
        </div>
      </V2Section>
    );
  } catch {
    return null;
  }
}
