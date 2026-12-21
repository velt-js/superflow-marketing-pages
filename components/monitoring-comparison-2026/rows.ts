// Row labels and groups for the monitoring comparison layout. The ids match
// the shared contract, so the fact sheets, the copy and the page all speak
// about the same rows.

import type { CellState, RowId, SlotId } from "./types";

export type RowDef = {
  id: RowId;
  label: string;
  /**
   * A descriptive row answers "what" or "how much", not "does it". A plain
   * yes on it shows the note alone, with no mark.
   */
  descriptive?: boolean;
};

export type RowGroup = {
  id: string;
  title: string;
  rows: RowDef[];
};

/** The coverage matrix: what each product watches. */
export const COVERAGE_GROUPS: RowGroup[] = [
  {
    id: "up",
    title: "Is the site up?",
    rows: [
      { id: "uptime", label: "Uptime check" },
      { id: "ssl_expiry", label: "SSL certificate expiry" },
      { id: "domain_expiry", label: "Domain expiry" },
    ],
  },
  {
    id: "right",
    title: "Is each page right?",
    rows: [
      { id: "broken_links", label: "Broken links" },
      { id: "spelling", label: "Spelling and copy errors" },
      { id: "accessibility", label: "Accessibility" },
      { id: "seo", label: "SEO checks" },
      { id: "ai_visibility", label: "AI search readiness" },
      { id: "performance", label: "Page speed" },
      { id: "mobile_layout", label: "Mobile layout" },
      { id: "images", label: "Images" },
      { id: "consistency", label: "Brand and content consistency" },
      { id: "custom_rules", label: "Checks you write" },
      { id: "security", label: "Security checks" },
      { id: "privacy_compliance", label: "Privacy and cookie checks" },
    ],
  },
  {
    id: "changed",
    title: "Did something change?",
    rows: [
      { id: "change_detection", label: "Page change detection" },
      { id: "visual_compare", label: "Visual before and after" },
      { id: "deploy_checks", label: "Checks on deploy" },
    ],
  },
];

/** Scope, output and agency rows for the compact table. */
export const SCOPE_GROUPS: RowGroup[] = [
  {
    id: "scope",
    title: "Scope",
    rows: [
      { id: "whole_site", label: "Whole site crawl" },
      { id: "page_limits", label: "Page limits", descriptive: true },
      { id: "behind_login", label: "Pages behind a login" },
    ],
  },
  {
    id: "output",
    title: "Output",
    rows: [
      { id: "score", label: "Site score" },
      { id: "issue_detail", label: "What an issue shows", descriptive: true },
      { id: "history", label: "History kept", descriptive: true },
    ],
  },
  {
    id: "agency",
    title: "Agency and tools",
    rows: [
      { id: "multi_site", label: "Many client sites in one account" },
      { id: "integrations", label: "Integrations", descriptive: true },
      { id: "ai_use", label: "Use of AI", descriptive: true },
    ],
  },
];

/** The rows on each client report card. */
export const REPORT_ROWS: RowDef[] = [
  { id: "client_report", label: "Client report" },
  { id: "white_label", label: "White label" },
  { id: "report_schedule", label: "Schedule", descriptive: true },
  { id: "report_formats", label: "Formats", descriptive: true },
  { id: "status_page", label: "Public status page" },
];

export type SlotDef = {
  id: SlotId;
  label: string;
  /** Schedule slots sit on the time scale. Event slots follow them. */
  kind: "schedule" | "event";
};

/** The shared cadence scale, left to right. */
export const CADENCE_SLOTS: SlotDef[] = [
  { id: "continuous", label: "Around the clock", kind: "schedule" },
  { id: "minutes", label: "Every few minutes", kind: "schedule" },
  { id: "hourly", label: "Hourly", kind: "schedule" },
  { id: "daily", label: "Daily", kind: "schedule" },
  { id: "weekly", label: "Weekly", kind: "schedule" },
  { id: "deploy", label: "On deploy", kind: "event" },
  { id: "change", label: "On change", kind: "event" },
  { id: "manual", label: "By hand", kind: "event" },
];

/** The words shown beside each state mark. */
export const STATE_LABELS: Record<CellState, string> = {
  yes: "Yes",
  partial: "In part",
  no: "No",
  unknown: "Not stated on their site",
};

/** The order the marks are listed in, in the legend and the tallies. */
export const STATE_ORDER: CellState[] = ["yes", "partial", "no", "unknown"];
