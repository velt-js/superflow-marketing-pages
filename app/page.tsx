import SiteNav from "@/components/home-2026/SiteNav";
import Hero from "@/components/home-2026/Hero";
import TestimonialsSection from "@/components/home-2026/TestimonialsSection";
import TrustSection from "@/components/home-2026/TrustSection";
import IntegrationsSection from "@/components/home-2026/IntegrationsSection";
import FaqSection from "@/components/home-2026/FaqSection";
import SiteFooter from "@/components/home-2026/SiteFooter";
import IntercomButton from "@/components/home/IntercomButton";
import { FIRST_SCAN_AGENTS } from "@/components/home-new-2026/content";
import { SITE_AGENTS_PRICE_LABEL } from "@/components/pricing-2026/site-agents-data";
import {
  CadenceSection,
  LoopSection,
  MonitoringCompareSection,
  MonitoringReportSection,
  MonitoringStagesSection,
  RulesSection,
  UpVsRightSection,
  WatchSection,
} from "@/components/monitoring-home-2026/Sections";
import {
  HERO_HEADLINE_LINES,
  HERO_SUBHEAD,
  MONITORING_HOME_PATH,
  PAGE_DESCRIPTION,
  PAGE_TITLE,
  buildMonitoringHomeFaq,
} from "@/components/monitoring-home-2026/content";
import { buildPageMetadata } from "@/app/_seo/page-metadata";
import { JsonLd } from "@/app/_seo/JsonLd";
import { PageJsonLd } from "@/app/_seo/PageJsonLd";
import { ORG_NAME, buildFaqPageSchema } from "@/app/_seo/schema";

// The homepage leads with monitoring: the compliance, legal, content and UX
// issues an uptime check cannot see. It was drafted at /monitoring-home-page,
// which now redirects here. The homepage it replaced is kept, noindex, at
// /home-backup-1-dec. Copy lives in components/monitoring-home-2026/content.ts,
// which /index.md reads too.
//
// NOTE: app/page.tsx shares the ROOT route segment with app/layout.tsx, so the
// layout's `title.template` ("%s | Superflow") does NOT apply here (Next.js only
// applies a template to CHILD segments). We therefore pass the brand suffix in
// the title ourselves; buildPageMetadata detects it and emits an absolute
// title. metadataBase, icons, and the site-wide Organization/WebSite JSON-LD
// stay inherited from app/layout.tsx.
const PAGE_TITLE_WITH_BRAND = `${PAGE_TITLE} | ${ORG_NAME}`;

export const metadata = buildPageMetadata({
  title: PAGE_TITLE_WITH_BRAND,
  description: PAGE_DESCRIPTION,
  path: MONITORING_HOME_PATH,
});

const FAQ_ITEMS = buildMonitoringHomeFaq(SITE_AGENTS_PRICE_LABEL);
const FAQ_SCHEMA = buildFaqPageSchema(FAQ_ITEMS);

export default function HomePage() {
  return (
    <main>
      <PageJsonLd
        name={PAGE_TITLE_WITH_BRAND}
        description={PAGE_DESCRIPTION}
        path={MONITORING_HOME_PATH}
      />
      <JsonLd id="ld-faq-home" data={FAQ_SCHEMA} />
      <SiteNav />
      <Hero
        headlineLines={HERO_HEADLINE_LINES}
        subhead={HERO_SUBHEAD}
        staticArtifact="monitoring-home"
        staticArtifactLight
        compactHeadline
        agentLabels={FIRST_SCAN_AGENTS}
      />
      <UpVsRightSection />
      <WatchSection />
      <CadenceSection />
      <LoopSection />
      <RulesSection />
      <MonitoringReportSection />
      <MonitoringCompareSection />
      <MonitoringStagesSection />
      <TestimonialsSection />
      <TrustSection />
      <IntegrationsSection />
      <FaqSection items={FAQ_ITEMS} />
      <SiteFooter />
      <IntercomButton />
    </main>
  );
}
