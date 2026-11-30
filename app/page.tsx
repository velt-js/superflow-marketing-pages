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
  buildNewHomeFaq,
} from "@/components/home-new-2026/content";
import { buildPageMetadata } from "@/app/_seo/page-metadata";
import { JsonLd } from "@/app/_seo/JsonLd";
import { PageJsonLd } from "@/app/_seo/PageJsonLd";
import { SITE_TITLE_WITH_BRAND, buildFaqPageSchema } from "@/app/_seo/schema";

// The 2026 homepage, built from the October 2026 stages/product/pricing
// report. It was drafted at /new-home-2026, which now 308s here. Copy lives in
// components/home-new-2026/content.ts, which /index.md reads too.
//
// NOTE: app/page.tsx shares the ROOT route segment with app/layout.tsx, so the
// layout's `title.template` ("%s | Superflow") does NOT apply here (Next.js only
// applies a template to CHILD segments). We therefore pass the brand suffix in
// the title ourselves; buildPageMetadata detects it and emits an absolute
// title. metadataBase, icons, and the site-wide Organization/WebSite JSON-LD
// stay inherited from app/layout.tsx.
const PAGE_TITLE_WITH_BRAND = SITE_TITLE_WITH_BRAND;

export const metadata = buildPageMetadata({
  title: PAGE_TITLE_WITH_BRAND,
  description: PAGE_DESCRIPTION,
  path: NEW_HOME_PATH,
});

const FAQ_ITEMS = buildNewHomeFaq(SITE_AGENTS_PRICE_LABEL);
const FAQ_SCHEMA = buildFaqPageSchema(FAQ_ITEMS);

export default function HomePage() {
  return (
    <main>
      <PageJsonLd
        name={PAGE_TITLE_WITH_BRAND}
        description={PAGE_DESCRIPTION}
        path={NEW_HOME_PATH}
      />
      <JsonLd id="ld-faq-home" data={FAQ_SCHEMA} />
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
