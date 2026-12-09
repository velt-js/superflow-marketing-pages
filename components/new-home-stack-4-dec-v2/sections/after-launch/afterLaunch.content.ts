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

/* --------------------------------------------------------- visual diff */

export type VisualDiffVersionId = "v14" | "v13" | "v12";

export type VisualDiffSceneId =
  | "agencies-v14"
  | "agencies-v13"
  | "agencies-v12"
  | "webteams-v14"
  | "webteams-v13"
  | "webteams-v12";

export type VisualDiffSnapshot = {
  id: VisualDiffVersionId;
  shortLabel: string;
  prevLabel: string;
  timeLabel: string;
  prevTimeLabel: string;
  source: string;
  status: "broken" | "clean";
  statusBadge: string;
  compareTitle: string;
  changed: string;
  broke: string;
  scene: VisualDiffSceneId;
};

export type VisualDiffAudienceData = {
  pagePath: string;
  brandName: string;
  brandMark: string;
  brandAccent: "dark" | "blue";
  snapshots: readonly VisualDiffSnapshot[];
};

const AGENCIES_VISUAL_DIFF: VisualDiffAudienceData = {
  pagePath: "lumieremedspa.com/book",
  brandName: "Lumiere Med Spa",
  brandMark: "L",
  brandAccent: "dark",
  snapshots: [
    {
      id: "v14",
      shortLabel: "v14",
      prevLabel: "v13",
      timeLabel: "Today 2:14 PM",
      prevTimeLabel: "Yesterday",
      source: "Webflow publish",
      status: "broken",
      statusBadge: "2 issues",
      compareTitle: "v13 (Clean) vs. v14 (2 issues)",
      changed: "Hero promo banner added (+84px height) and chat script updated.",
      broke: "Book a visit CTA covered by chat widget at 390px, and Meta Pixel fired before cookie consent.",
      scene: "agencies-v14",
    },
    {
      id: "v13",
      shortLabel: "v13",
      prevLabel: "v12",
      timeLabel: "Yesterday",
      prevTimeLabel: "Tue 11:05 AM",
      source: "Scheduled snapshot",
      status: "clean",
      statusBadge: "Clean",
      compareTitle: "v12 (1 issue) vs. v13 (Clean)",
      changed: "Austin Clinic link restored and treatment card spacing fixed.",
      broke: "0 regressions across mobile layout, links, and cookie consent.",
      scene: "agencies-v13",
    },
    {
      id: "v12",
      shortLabel: "v12",
      prevLabel: "v11",
      timeLabel: "Tue 11:05 AM",
      prevTimeLabel: "Mon 9:00 AM",
      source: "Client CMS edit",
      status: "broken",
      statusBadge: "1 issue",
      compareTitle: "v11 (Clean) vs. v12 (1 issue)",
      changed: "Pricing table edited by client.",
      broke: "Austin Clinic card link returns HTTP 404.",
      scene: "agencies-v12",
    },
  ],
};

const WEB_TEAMS_VISUAL_DIFF: VisualDiffAudienceData = {
  pagePath: "meridiancloud.com/pricing",
  brandName: "Meridian Cloud",
  brandMark: "M",
  brandAccent: "blue",
  snapshots: [
    {
      id: "v14",
      shortLabel: "v14",
      prevLabel: "v13",
      timeLabel: "Today 3:40 PM",
      prevTimeLabel: "Yesterday",
      source: "Marketing CMS deploy",
      status: "broken",
      statusBadge: "2 issues",
      compareTitle: "v13 (Clean) vs. v14 (2 issues)",
      changed: "Tier toggle script updated in CMS.",
      broke: "Request SSO Demo form failed to submit (JS TypeError) and toggle contrast dropped to 3.1:1.",
      scene: "webteams-v14",
    },
    {
      id: "v13",
      shortLabel: "v13",
      prevLabel: "v12",
      timeLabel: "Yesterday",
      prevTimeLabel: "Mon 4:15 PM",
      source: "Scheduled snapshot",
      status: "clean",
      statusBadge: "Clean",
      compareTitle: "v12 (1 issue) vs. v13 (Clean)",
      changed: "EU footer privacy opt-out link patched across regional locales.",
      broke: "0 regressions across forms, contrast, and EU privacy links.",
      scene: "webteams-v13",
    },
    {
      id: "v12",
      shortLabel: "v12",
      prevLabel: "v11",
      timeLabel: "Mon 4:15 PM",
      prevTimeLabel: "Fri 10:00 AM",
      source: "Legal template deploy",
      status: "broken",
      statusBadge: "1 issue",
      compareTitle: "v11 (Clean) vs. v12 (1 issue)",
      changed: "Footer legal template updated.",
      broke: "Privacy opt-out link returns HTTP 404 on EU locales.",
      scene: "webteams-v12",
    },
  ],
};

/** Interactive visual diff history tailored to the selected hero audience tab. */
export const VISUAL_DIFF_BY_AUDIENCE: Readonly<Record<HeroAudienceId, VisualDiffAudienceData>> = {
  all: AGENCIES_VISUAL_DIFF,
  agencies: AGENCIES_VISUAL_DIFF,
  "web-teams": WEB_TEAMS_VISUAL_DIFF,
};

