import Link from "next/link";
import styles from "@/components/home-new-2026/Sections.module.css";
import ReportCard from "@/components/monitoring-home-2026/ReportCard";
import own from "./AfterLaunch.module.css";
import AfterLaunchSchedule from "./AfterLaunchSchedule";
import AfterLaunchTimeline from "./AfterLaunchTimeline";
import { StackCard, StackGrid, StackHeader } from "./StackLayout";
import { AFTER_CARDS, AFTER_CTA, AFTER_EYEBROW, AFTER_HEADER_SUB, AFTER_HEADING } from "./content";

/*
 * 5 / After launch. A centered header, then three cards: the checks on a
 * schedule (a week ticking on, the uptime pulse), the checks after a deploy
 * (the page changes, the checks run again, the alert lands in Slack), and a
 * wide card with the monitoring homepage's client report (Northwind Studio's
 * October report for Bright Smile Dental, the same sample client this page
 * follows) beside a link to a sample report.
 */

/**
 * Where "See a sample report" goes. There is no standalone sample report in
 * the repo yet, so it opens the report section of /monitoring, which shows
 * the client report and what goes in it.
 */
const SAMPLE_REPORT_HREF = "/monitoring#report";

const HEADING_ID = "after-launch-heading";

export default function AfterLaunchSection() {
  return (
    <section className={`${styles.section} ${styles.tinted}`} id="after-launch" aria-labelledby={HEADING_ID}>
      <div className={styles.inner}>
        <StackHeader id={HEADING_ID} eyebrow={AFTER_EYEBROW} heading={AFTER_HEADING} sub={AFTER_HEADER_SUB} />
        <StackGrid>
          <StackCard title={AFTER_CARDS.schedule.title} text={AFTER_CARDS.schedule.text}>
            <AfterLaunchSchedule />
          </StackCard>
          <StackCard title={AFTER_CARDS.deploy.title} text={AFTER_CARDS.deploy.text}>
            <AfterLaunchTimeline />
          </StackCard>
          <StackCard
            wide
            split
            title={AFTER_CARDS.report.title}
            text={AFTER_CARDS.report.text}
            action={
              <Link href={SAMPLE_REPORT_HREF} className={own.cta}>
                {AFTER_CTA}
              </Link>
            }
          >
            <div className={own.reportFit}>
              <ReportCard />
            </div>
          </StackCard>
        </StackGrid>
      </div>
    </section>
  );
}
