// /comparisons - the 2026 comparison hub, promoted from
// /preview/comparison (which now permanently redirects here, see
// next.config.ts). The single comparisonPreviewHub (Sanity) document
// plus the catalog of the vs and arbiter classes, rendered with
// ComparisonHubBody. Alternatives listicles live on their own hub at
// /alternative. Legacy comparisonPage documents keep serving at
// /comparisons/<slug> via the detail route's fallback.

import ComparisonHubBody, {
  type ComparisonHubExtraGroup,
} from "@/components/comparison-2026/ComparisonHubBody";
import {
  monitoringComparisonLabel,
  monitoringComparisonPath,
} from "@/components/monitoring-comparison-2026/catalog";
import { getPublishedMonitoringComparisonPages } from "@/components/monitoring-comparison-2026/content";
import type {
  ComparisonHubDoc,
  ComparisonHubItem,
} from "@/components/comparison-2026/types";
import {
  getAllComparisonPreviewsForHub,
  getComparisonPreviewHub,
} from "@/sanity/lib/queries";
import { buildPageMetadata } from "@/app/_seo/page-metadata";
import { PAGE_OG_IMAGES } from "@/app/_seo/og-images";
import { PageJsonLd } from "@/app/_seo/PageJsonLd";
import { JsonLd } from "@/app/_seo/JsonLd";
import { SITE_URL } from "@/app/_seo/schema";

export const revalidate = 60;

const BASE_PATH = "/comparisons";
const ALTERNATIVES_PATH = "/alternative";
const FALLBACK_TITLE = "Comparisons";
const FALLBACK_DESCRIPTION =
  "Superflow against the field, the field against itself, and the honest alternatives lists. Every claim from the vendor's own site, dated.";

/**
 * The monitoring comparison pages as one hub group. They are written in code
 * (components/monitoring-comparison-2026), so they do not come from Sanity.
 * Each card says what kind of tool the other one is.
 *
 * @returns The group, with one card per published page.
 */
function buildMonitoringGroup(): ComparisonHubExtraGroup {
  try {
    return {
      id: "monitoring-tools",
      heading: "Superflow vs site monitoring tools",
      lead: "Tools that watch live sites, each beside Superflow: what it checks, how often, alerts, client reports and price. Every fact about the other tool comes from its own pages, with the date it was read.",
      after: "comparisonPreviewVsPage",
      items: getPublishedMonitoringComparisonPages().map((page) => ({
        id: page.slug,
        title: monitoringComparisonLabel(page.competitor.name),
        href: monitoringComparisonPath(page.slug),
        blurb: page.hero?.summary,
      })),
    };
  } catch {
    return { id: "monitoring-tools", heading: "", lead: "", items: [] };
  }
}

/**
 * Build the ItemList JSON-LD so the hub is a crawlable index of the
 * published comparison pages.
 *
 * @param items - The published comparison catalog entries.
 * @param extraGroups - Groups of pages written in code, listed after the catalog.
 * @returns A schema.org ItemList node.
 */
function buildComparisonItemList(
  items: ComparisonHubItem[],
  extraGroups: ComparisonHubExtraGroup[] = [],
): Record<string, unknown> {
  const entries = [
    ...(items ?? []).map((item) => ({
      name: item?.title,
      url: `${SITE_URL}${BASE_PATH}/${item?.slug}`,
    })),
    ...extraGroups.flatMap((group) =>
      group.items.map((item) => ({
        name: item.title,
        url: `${SITE_URL}${item.href}`,
      })),
    ),
  ];
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: entries.map((entry, index) => ({
      "@type": "ListItem",
      position: index + 1,
      ...entry,
    })),
  };
}

export async function generateMetadata() {
  const doc = (await getComparisonPreviewHub()) as ComparisonHubDoc | null;
  return buildPageMetadata({
    title: doc?.metaTitle ?? doc?.title ?? FALLBACK_TITLE,
    description: doc?.metaDescription ?? doc?.subhead ?? FALLBACK_DESCRIPTION,
    path: BASE_PATH,
    ogImage: PAGE_OG_IMAGES.comparisons,
  });
}

export default async function ComparisonHubPage() {
  const [doc, items] = await Promise.all([
    getComparisonPreviewHub() as Promise<ComparisonHubDoc | null>,
    getAllComparisonPreviewsForHub() as Promise<ComparisonHubItem[]>,
  ]);

  // The alternatives class lives on its own hub at /alternative.
  const comparisonItems = (items ?? []).filter(
    (item) => item?._type !== "comparisonPreviewAlternativesPage",
  );

  const extraGroups = [buildMonitoringGroup()];

  const name = doc?.metaTitle ?? `${doc?.title ?? FALLBACK_TITLE} | Superflow`;
  const description = doc?.metaDescription ?? FALLBACK_DESCRIPTION;

  return (
    <>
      <PageJsonLd
        name={name}
        description={description}
        path={BASE_PATH}
        trail={[{ name: "Comparisons", url: `${SITE_URL}${BASE_PATH}` }]}
      />
      <JsonLd
        id="ld-itemlist-comparison-hub"
        data={buildComparisonItemList(comparisonItems, extraGroups)}
      />
      <ComparisonHubBody
        doc={doc}
        items={comparisonItems}
        visibleTypes={[
          "comparisonPreviewVsPage",
          "comparisonPreviewArbiterPage",
        ]}
        extraGroups={extraGroups}
        crossLinks={[
          {
            label: "Alternatives, ranked honestly: the listicle hub",
            href: ALTERNATIVES_PATH,
          },
        ]}
      />
    </>
  );
}
