// Title and description for a published monitoring comparison page. The route,
// the hub card, llms-full.txt and the Markdown copy all read these, so the
// four never differ.

import { monitoringComparisonLabel } from "./catalog";
import type { MonitoringComparisonPage } from "./types";

/**
 * The browser and search title.
 *
 * @param page - The page content.
 * @returns "Superflow vs <name>: Site Monitoring Compared".
 */
export function monitoringComparisonMetaTitle(page: MonitoringComparisonPage): string {
  try {
    return `${monitoringComparisonLabel(page.competitor.name)}: Site Monitoring Compared`;
  } catch {
    return "Site Monitoring Compared";
  }
}

/**
 * The search description: what the page compares and when the facts were read.
 *
 * @param page - The page content.
 * @returns One or two sentences, about 150 characters.
 */
export function monitoringComparisonMetaDescription(page: MonitoringComparisonPage): string {
  try {
    const name = page.competitor.name;
    const kind = page.competitor.kind ? ` (${page.competitor.kind})` : "";
    const checked = page.checkedOn ? ` Vendor facts read ${page.checkedOn}.` : "";
    return `How Superflow compares with ${name}${kind}: what each checks, how often, alerts, client reports and price.${checked}`;
  } catch {
    return "How Superflow compares with another site monitoring tool.";
  }
}
