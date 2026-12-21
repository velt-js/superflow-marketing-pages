// The ten published monitoring comparison pages: slug and name only, so the
// footers, the sitemap and llms.txt can link to them without loading the page
// content. The content registry (content/index.ts) builds its published list
// from this file, in this order.

/** Where the pages live. They share the hub with the other comparisons. */
export const MONITORING_COMPARISON_BASE_PATH = "/comparisons";

/** The old preview address. The ten pages redirect from it. */
export const MONITORING_COMPARISON_PREVIEW_PATH = "/preview/monitoring-comparison";

export type MonitoringComparisonCatalogEntry = {
  /** The content slug, e.g. "oh-dear". */
  slug: string;
  /** The competitor's name as the page heading shows it. */
  name: string;
};

export const MONITORING_COMPARISON_CATALOG: readonly MonitoringComparisonCatalogEntry[] = [
  { slug: "siteimprove", name: "Siteimprove" },
  { slug: "silktide", name: "Silktide" },
  { slug: "acquia-web-governance", name: "Acquia Web Governance" },
  { slug: "oh-dear", name: "Oh Dear" },
  { slug: "uptimerobot", name: "UptimeRobot" },
  { slug: "visualping", name: "Visualping" },
  { slug: "little-warden", name: "Little Warden" },
  { slug: "managewp", name: "ManageWP" },
  { slug: "sitechecker", name: "Sitechecker" },
  { slug: "conductor-monitoring", name: "Conductor Monitoring" },
];

const PUBLIC_SLUG_PREFIX = "superflow-vs-";

/**
 * The slug a page has under /comparisons.
 *
 * @param slug - The content slug, e.g. "oh-dear".
 * @returns The public slug, e.g. "superflow-vs-oh-dear".
 */
export function monitoringComparisonPublicSlug(slug: string): string {
  return `${PUBLIC_SLUG_PREFIX}${slug}`;
}

/**
 * The content slug behind a public slug.
 *
 * @param publicSlug - The slug from the URL, e.g. "superflow-vs-oh-dear".
 * @returns The content slug, or null when the public slug is not one of the ten.
 */
export function monitoringComparisonSlugFromPublic(publicSlug: string): string | null {
  try {
    if (!publicSlug?.startsWith(PUBLIC_SLUG_PREFIX)) {
      return null;
    }
    const slug = publicSlug.slice(PUBLIC_SLUG_PREFIX.length);
    return MONITORING_COMPARISON_CATALOG.some((entry) => entry.slug === slug) ? slug : null;
  } catch {
    return null;
  }
}

/**
 * The site path of a page.
 *
 * @param slug - The content slug.
 * @returns The path, e.g. "/comparisons/superflow-vs-oh-dear".
 */
export function monitoringComparisonPath(slug: string): string {
  return `${MONITORING_COMPARISON_BASE_PATH}/${monitoringComparisonPublicSlug(slug)}`;
}

/**
 * The page heading and link label.
 *
 * @param name - The competitor's name.
 * @returns "Superflow vs <name>".
 */
export function monitoringComparisonLabel(name: string): string {
  return `Superflow vs ${name}`;
}

export type MonitoringComparisonLink = {
  slug: string;
  publicSlug: string;
  label: string;
  href: string;
};

/** One link per published page, in catalog order. */
export const MONITORING_COMPARISON_LINKS: readonly MonitoringComparisonLink[] =
  MONITORING_COMPARISON_CATALOG.map((entry) => ({
    slug: entry.slug,
    publicSlug: monitoringComparisonPublicSlug(entry.slug),
    label: monitoringComparisonLabel(entry.name),
    href: monitoringComparisonPath(entry.slug),
  }));
