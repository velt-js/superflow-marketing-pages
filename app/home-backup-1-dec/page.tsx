// /home-backup-1-dec - the homepage as it was on Dec 1, 2026, before the
// monitoring homepage replaced it at /. Kept so the old page can be viewed or
// brought back. Noindex, out of the sitemap, and without the homepage's
// structured data, so search engines see one homepage. Copy lives in
// components/home-new-2026/content.ts.

import SiteNav from "@/components/home-2026/SiteNav";
import Hero from "@/components/home-2026/Hero";
import TestimonialsSection from "@/components/home-2026/TestimonialsSection";
import TrustSection from "@/components/home-2026/TrustSection";
import IntegrationsSection from "@/components/home-2026/IntegrationsSection";
import FaqSection from "@/components/home-2026/FaqSection";
import SiteFooter from "@/components/home-2026/SiteFooter";
import { SITE_AGENTS_PRICE_LABEL } from "@/components/pricing-2026/site-agents-data";
import IntercomButton from "@/components/home/IntercomButton";
import {
  AgentsSection,
  BuildOrBuySection,
  CompareSection,
  ReportSection,
  StagesSection,
  WhatYouGetSection,
  WhyNowSection,
} from "@/components/home-new-2026/Sections";
import {
  HERO_HEADLINE_LINES,
  HERO_SUBHEAD,
  FIRST_SCAN_AGENTS,
  NEW_HOME_PATH,
  PAGE_DESCRIPTION,
  PAGE_TITLE,
  buildNewHomeFaq,
} from "@/components/home-new-2026/content";
import { buildPageMetadata } from "@/app/_seo/page-metadata";

export const metadata = buildPageMetadata({
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  path: NEW_HOME_PATH,
  noindex: true,
});

const FAQ_ITEMS = buildNewHomeFaq(SITE_AGENTS_PRICE_LABEL);

export default function HomeBackupPage() {
  return (
    <main>
      <SiteNav />
      <Hero
        headlineLines={HERO_HEADLINE_LINES}
        subhead={HERO_SUBHEAD}
        staticArtifact="new-home-agents"
        staticArtifactLight
        compactHeadline
        agentLabels={FIRST_SCAN_AGENTS}
      />
      <StagesSection />
      <WhyNowSection />
      <WhatYouGetSection />
      <AgentsSection />
      <ReportSection />
      <CompareSection />
      <BuildOrBuySection />
      <TestimonialsSection />
      <TrustSection />
      <IntegrationsSection />
      <FaqSection items={FAQ_ITEMS} />
      <SiteFooter />
      <IntercomButton />
    </main>
  );
}
