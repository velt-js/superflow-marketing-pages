// /site-care-sample-report - a sample Superflow site care report on made-up
// data, laid out like the real report: the client's site on the left, the
// report on the right. "See a sample report" on the homepage links here.
//
// Noindex and out of the sitemap for now. It was kept out while the homepage
// was a draft; whether to index it now is still open.
//
// Data: components/sample-report/sampleReport.content.ts, which the page's
// Markdown copy reads too.

import { buildPageMetadata } from "@/app/_seo/page-metadata";
import V2Root from "@/components/new-home-stack-4-dec-v2/V2Root";
import V2Nav from "@/components/new-home-stack-4-dec-v2/nav/V2Nav";
import Footer from "@/components/new-home-stack-4-dec-v2/sections/Footer";
import { PillButton } from "@/components/new-home-stack-4-dec-v2/primitives";
import SampleReport from "@/components/sample-report/SampleReport";
import {
  REPORT_INTRO,
  REPORT_PAGE_DESCRIPTION,
  REPORT_PAGE_TITLE,
  SAMPLE_REPORT_PATH,
} from "@/components/sample-report/sampleReport.content";
import s from "@/components/sample-report/SampleReport.module.css";

export const metadata = buildPageMetadata({
  title: REPORT_PAGE_TITLE,
  description: REPORT_PAGE_DESCRIPTION,
  path: SAMPLE_REPORT_PATH,
  noindex: true,
});

export default function SiteCareSampleReportPage() {
  return (
    <V2Root>
      <V2Nav />
      <div className={s.page}>
        <div className={s.intro}>
          <span className={s.introLabel}>{REPORT_INTRO.label}</span>
          <p className={s.introNote}>{REPORT_INTRO.note}</p>
          <PillButton href={REPORT_INTRO.cta.href} size="sm" className={s.introCta}>
            {REPORT_INTRO.cta.label}
          </PillButton>
        </div>
        <SampleReport />
      </div>
      <Footer />
    </V2Root>
  );
}
