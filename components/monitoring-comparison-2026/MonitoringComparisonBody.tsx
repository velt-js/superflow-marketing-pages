import SiteNav from "@/components/home-2026/SiteNav";
import SiteFooter from "@/components/home-2026/SiteFooter";
import FaqSection from "@/components/home-2026/FaqSection";
import cmp from "@/components/comparison-2026/comparison.module.css";

import s from "./MonitoringComparison.module.css";
import { competitorCell, listSources, superflowCell } from "./normalize";
import {
  AlertsSection,
  CadenceSection,
  CoverageSection,
  GlanceSection,
  HeroSection,
  MonitoringFinalCta,
  PricingSection,
  ReportsSection,
  ScopeSection,
  SourcesSection,
  StrengthsSection,
  type SectionContext,
} from "./Sections";
import type { MonitoringComparisonPage, RowId } from "./types";

/**
 * The monitoring comparison page: Superflow vs one tool that watches live
 * client sites. Built around what gets watched, how often, how you hear
 * about it and what the client sees.
 *
 * Order: nav, hero with the two pick cards, at a glance, the coverage
 * matrix, cadence lanes, alerts, client reports, scope and output, pricing,
 * the competitor's strengths, FAQ, sources, final CTA, footer.
 *
 * The page object carries the competitor's side only. Superflow's side of
 * every row comes from superflow-facts.ts.
 */
export default function MonitoringComparisonBody({ page }: { page: MonitoringComparisonPage }) {
  try {
    const sources = listSources(page);
    const known = new Set(sources.map((source) => source.n));
    const competitorName = page?.competitor?.name || "The other tool";
    const faq = (page?.faq ?? []).filter((item) => item?.question && item?.answer);
    const ctx: SectionContext = {
      page,
      competitorName,
      known,
      superflow: (id: RowId) => superflowCell(id),
      competitor: (id: RowId) => competitorCell(page, id, known),
    };

    return (
      <div className={`${cmp.page} ${s.root}`}>
        <SiteNav />
        <main>
          <HeroSection ctx={ctx} />
          <GlanceSection ctx={ctx} />
          <CoverageSection ctx={ctx} />
          <CadenceSection ctx={ctx} />
          <AlertsSection ctx={ctx} />
          <ReportsSection ctx={ctx} />
          <ScopeSection ctx={ctx} />
          <PricingSection ctx={ctx} />
          <StrengthsSection ctx={ctx} />
          {faq.length > 0 ? <FaqSection items={faq} /> : null}
          <SourcesSection sources={sources} competitorName={competitorName} checkedOn={page?.checkedOn} />
          <MonitoringFinalCta />
        </main>
        <SiteFooter />
      </div>
    );
  } catch {
    return null;
  }
}
