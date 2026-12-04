// /new-home-stack-4-dec - a draft homepage drawn from the Dec 4, 2026 stack:
// one client site on one timeline, from the agents' first review through the
// client's sign-off to checks after launch. Noindex and out of the sitemap
// while it is a draft. Copy lives in components/new-home-stack-4-dec/content.ts,
// which the page's Markdown copy reads too.

import SiteNav from "@/components/home-2026/SiteNav";
import Hero from "@/components/home-2026/Hero";
import TestimonialsSection from "@/components/home-2026/TestimonialsSection";
import TrustSection from "@/components/home-2026/TrustSection";
import IntegrationsSection from "@/components/home-2026/IntegrationsSection";
import FaqSection from "@/components/home-2026/FaqSection";
import SiteFooter from "@/components/home-2026/SiteFooter";
import IntercomButton from "@/components/home/IntercomButton";
import { SITE_AGENTS_PRICE_LABEL } from "@/components/pricing-2026/site-agents-data";
import BusyworkSection from "@/components/new-home-stack-4-dec/BusyworkSection";
import BeforeHandoffSection from "@/components/new-home-stack-4-dec/BeforeHandoffSection";
import AtHandoffSection from "@/components/new-home-stack-4-dec/AtHandoffSection";
import AfterLaunchSection from "@/components/new-home-stack-4-dec/AfterLaunchSection";
import AiAgentSection from "@/components/new-home-stack-4-dec/AiAgentSection";
import AskSection from "@/components/new-home-stack-4-dec/AskSection";
import {
  HERO_AGENTS,
  HERO_HEADLINE_LINES,
  HERO_PROOF_LINE,
  HERO_SUBHEAD,
  LAST_ASK_HEADING,
  LAST_ASK_SUB,
  PAGE_DESCRIPTION,
  PAGE_TITLE,
  STACK_HOME_PATH,
  buildStackFaq,
} from "@/components/new-home-stack-4-dec/content";
import { buildPageMetadata } from "@/app/_seo/page-metadata";

export const metadata = buildPageMetadata({
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  path: STACK_HOME_PATH,
  noindex: true,
});

const FAQ_ITEMS = buildStackFaq(SITE_AGENTS_PRICE_LABEL);

export default function NewHomeStackPage() {
  return (
    <main>
      <SiteNav />
      <Hero
        headlineLines={HERO_HEADLINE_LINES}
        subhead={HERO_SUBHEAD}
        staticArtifact="new-home-stack-4-dec"
        staticArtifactLight
        compactHeadline
        agentLabels={HERO_AGENTS}
        trustedLabel={HERO_PROOF_LINE}
      />
      <BusyworkSection />
      <BeforeHandoffSection />
      <AtHandoffSection />
      <AfterLaunchSection />
      <AiAgentSection />
      <AskSection />
      <TestimonialsSection />
      <TrustSection />
      <IntegrationsSection />
      <FaqSection items={FAQ_ITEMS} />
      <SiteFooter ctaHeading={LAST_ASK_HEADING} ctaSubtitle={LAST_ASK_SUB} />
      <IntercomButton />
    </main>
  );
}
