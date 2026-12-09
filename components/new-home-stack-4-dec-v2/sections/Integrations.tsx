// v2 section: integrations. Keeps the exact section header copy and renders
// an interactive Hub-and-Spoke flow diagram connecting live site installs,
// Superflow's central QA hub, and downstream alerts, task boards, and MCP/API.

import {
  PillButton,
  Reveal,
  RuledHeading,
  V2Section,
  V2Text,
} from "@/components/new-home-stack-4-dec-v2/primitives";
import { IntegrationsFlow } from "./integrations/IntegrationsFlow";
import {
  INTEGRATIONS_CTA,
  INTEGRATIONS_SUBTITLE,
  INTEGRATIONS_TITLE,
} from "./integrations/integrations.content";
import s from "./integrations/Integrations.module.css";

const HEADING_ID = "v2-integrations-heading";

export default function Integrations() {
  try {
    return (
      <V2Section labelledBy={HEADING_ID} texture="grid">
        <header className={s.header}>
          <Reveal>
            <RuledHeading id={HEADING_ID} size="h2" align="center" className={s.heading}>
              {INTEGRATIONS_TITLE}
            </RuledHeading>
          </Reveal>
          <Reveal delay={150} className={s.aside}>
            <V2Text variant="intro">{INTEGRATIONS_SUBTITLE}</V2Text>
            <PillButton href={INTEGRATIONS_CTA.href} variant="outline" size="sm">
              {INTEGRATIONS_CTA.label}
            </PillButton>
          </Reveal>
        </header>

        <Reveal delay={200} className={s.flowWrap}>
          <IntegrationsFlow />
        </Reveal>
      </V2Section>
    );
  } catch {
    return null;
  }
}
