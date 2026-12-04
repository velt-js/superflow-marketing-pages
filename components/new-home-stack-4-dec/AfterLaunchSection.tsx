import Link from "next/link";
import styles from "@/components/home-new-2026/Sections.module.css";
import ReportCard from "@/components/monitoring-home-2026/ReportCard";
import own from "./AfterLaunch.module.css";
import AfterLaunchTimeline from "./AfterLaunchTimeline";
import { AFTER_CTA, AFTER_EYEBROW, AFTER_HEADING, AFTER_SUB } from "./content";

/*
 * 5 / After launch. Copy on the left: the heading, a four-stop timeline that
 * fills as it comes into view, and a link to a sample report. On the right,
 * the monitoring homepage's client report card (Northwind Studio's October
 * report for Bright Smile Dental, the same sample client this page follows):
 * its score ring fills, its numbers count up and the "sent" line lands last.
 */

/**
 * Where "See a sample report" goes. There is no standalone sample report in
 * the repo yet, so it opens the report section of /monitoring, which shows
 * the client report and what goes in it.
 */
const SAMPLE_REPORT_HREF = "/monitoring#report";

export default function AfterLaunchSection() {
  return (
    <section className={`${styles.section} ${styles.tinted}`} id="after-launch">
      <div className={`${styles.inner} ${own.split}`}>
        <div>
          <p className={`${styles.eyebrow} ${own.eyebrow}`}>{AFTER_EYEBROW}</p>
          <h2 className={styles.h2}>{AFTER_HEADING}</h2>
          <p className={styles.sub}>{AFTER_SUB}</p>
          <AfterLaunchTimeline />
          <Link href={SAMPLE_REPORT_HREF} className={own.cta}>
            {AFTER_CTA}
          </Link>
        </div>
        <ReportCard />
      </div>
    </section>
  );
}
