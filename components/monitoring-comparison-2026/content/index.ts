// Registry of monitoring comparison pages, by slug. The preview route reads
// from here. Add a page by importing its content object and listing it.

import type { MonitoringComparisonPage } from "../types";
import { ACQUIA_WEB_GOVERNANCE_PAGE } from "./acquia-web-governance";
import { CONDUCTOR_MONITORING_PAGE } from "./conductor-monitoring";
import { LITTLE_WARDEN_PAGE } from "./little-warden";
import { MANAGEWP_PAGE } from "./managewp";
import { OH_DEAR_PAGE } from "./oh-dear";
import { SILKTIDE_PAGE } from "./silktide";
import { SITECHECKER_PAGE } from "./sitechecker";
import { SITEIMPROVE_PAGE } from "./siteimprove";
import { UPTIMEROBOT_PAGE } from "./uptimerobot";
import { VISUALPING_PAGE } from "./visualping";
import { LAYOUT_SAMPLE, LAYOUT_SAMPLE_NO_PRICING } from "./layout-sample";

export const MONITORING_COMPARISON_PAGES: MonitoringComparisonPage[] = [
  SITEIMPROVE_PAGE,
  SILKTIDE_PAGE,
  ACQUIA_WEB_GOVERNANCE_PAGE,
  OH_DEAR_PAGE,
  UPTIMEROBOT_PAGE,
  VISUALPING_PAGE,
  LITTLE_WARDEN_PAGE,
  MANAGEWP_PAGE,
  SITECHECKER_PAGE,
  CONDUCTOR_MONITORING_PAGE,
  LAYOUT_SAMPLE,
  LAYOUT_SAMPLE_NO_PRICING,
];

/**
 * Find a monitoring comparison page by slug.
 *
 * @param slug - The slug from the URL.
 * @returns The page object, or null when no page has that slug.
 */
export function getMonitoringComparisonPage(slug: string): MonitoringComparisonPage | null {
  try {
    return MONITORING_COMPARISON_PAGES.find((page) => page.slug === slug) ?? null;
  } catch {
    return null;
  }
}

/** Every registered slug, for static params. */
export function getMonitoringComparisonSlugs(): string[] {
  try {
    return MONITORING_COMPARISON_PAGES.map((page) => page.slug);
  } catch {
    return [];
  }
}
