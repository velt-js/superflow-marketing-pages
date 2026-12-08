// /home-backup-8-dec - the homepage as it was on Dec 8, 2026, before the
// design-canvas homepage replaced it at /. It leads with monitoring: the
// compliance, legal, content and UX issues an uptime check cannot see. Kept so
// the old page can be viewed or brought back. Noindex, out of the sitemap, and
// without the homepage's structured data, so search engines see one homepage.
// Copy lives in components/monitoring-home-2026/content.ts, which this page's
// Markdown copy reads too.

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

export const metadata = buildPageMetadata({
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  path: MONITORING_HOME_PATH,
  noindex: true,
});

const FAQ_ITEMS = buildMonitoringHomeFaq(SITE_AGENTS_PRICE_LABEL);

export default function HomeBackupDec8Page() {
  return (
    <main>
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
