// Registry of monitoring comparison pages, by slug. /comparisons/<public slug>
// serves the published pages; the preview route serves the layout samples.
// Add a page by importing its content object, listing it here and adding its
// slug and name to ../catalog.ts.

import {
  MONITORING_COMPARISON_CATALOG,
  monitoringComparisonSlugFromPublic,
} from "../catalog";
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

/**
 * The published pages, in catalog order. A page is published when the catalog
 * lists its slug, so the layout samples never are.
 */
export function getPublishedMonitoringComparisonPages(): MonitoringComparisonPage[] {
  try {
    return MONITORING_COMPARISON_CATALOG.map((entry) => getMonitoringComparisonPage(entry.slug)).filter(
      (page): page is MonitoringComparisonPage => page !== null && !page.sample,
    );
  } catch {
    return [];
  }
}

/**
 * Find a published page by the slug it has under /comparisons.
 *
 * @param publicSlug - The slug from the URL, e.g. "superflow-vs-oh-dear".
 * @returns The page, or null when the slug is not a published monitoring page.
 */
export function getPublishedMonitoringComparisonPage(publicSlug: string): MonitoringComparisonPage | null {
  try {
    const slug = monitoringComparisonSlugFromPublic(publicSlug);
    if (!slug) {
      return null;
    }
    const page = getMonitoringComparisonPage(slug);
    return page && !page.sample ? page : null;
  } catch {
    return null;
  }
}
