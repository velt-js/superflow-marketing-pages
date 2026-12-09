// Short labels for the v2 "After launch" pictures. Every sentence of the
// section comes from components/new-home-stack-4-dec/content.ts; this file
// only holds the words drawn inside the three pictures and their text
// alternatives.
//
// House rules: short plain words, one idea per sentence, no dashes.

import { AFTER_CARDS, SAMPLE_AGENCY, SAMPLE_CLIENT, SAMPLE_SITE } from "@/components/new-home-stack-4-dec/content";
import { SAMPLE_REPORT_PATH } from "@/components/sample-report/sampleReport.content";
import type { HeroAudienceId } from "../../content";

/** Where "See a sample report" goes: the sample report page, on made-up data. */
export const SAMPLE_REPORT_HREF = SAMPLE_REPORT_PATH;

/* ------------------------------------------------------------- schedule */

export const WEEK_DAYS: readonly string[] = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
export const SCHEDULE_SCOPE = "Every page";
export const SCHEDULE_TIME = "Daily, 6:00 am";
export const UPTIME_LABEL = "Uptime";
export const UPTIME_EVERY = "Every 5 min";
export const SCHEDULE_PICTURE_LABEL =
  "A week of daily checks, Monday to Sunday, each one passed. An uptime check runs every 5 minutes.";

/* --------------------------------------------------------------- deploy */

export type DeployRow = { path: string; time: string };

/** Newest first. The first row is the deploy the picture checks again. */
export const DEPLOY_ROWS: readonly DeployRow[] = [
  { path: "/services", time: "2:14 pm" },
  { path: "/about", time: "11:30 am" },
  { path: "/contact", time: "9:05 am" },
];
export const DEPLOY_HEAD = "Deploys";
export const DEPLOY_LABEL = "Deployed";
export const CHECKED_LABEL = "Checked again";
export const DEPLOY_PICTURE_LABEL = `A deploy changes /services on ${SAMPLE_SITE}. An agent checks the page again right after.`;

/* --------------------------------------------------------------- report */

export const LOGO_SLOT = "Your logo";
export const REPORT_MONTH = "October";
/** First letter of the agency's name, drawn as its logo mark. */
export const AGENCY_MARK = SAMPLE_AGENCY.slice(0, 1).toUpperCase();
export const REPORT_PICTURE_LABEL = `The monthly report for ${SAMPLE_CLIENT}, with the ${SAMPLE_AGENCY} logo at the top.`;

/** Monthly report card description tailored to the selected hero audience tab. */
export const REPORT_TEXT_BY_AUDIENCE: Record<HeroAudienceId, string> = {
  all: AFTER_CARDS.report.text,
  agencies: "With your logo, ready for clients.",
  "web-teams": "With your logo, ready for leadership.",
};
