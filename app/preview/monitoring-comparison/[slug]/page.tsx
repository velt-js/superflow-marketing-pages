import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { buildPageMetadata } from "@/app/_seo/page-metadata";
import MonitoringComparisonBody from "@/components/monitoring-comparison-2026/MonitoringComparisonBody";
import {
  getMonitoringComparisonPage,
  getMonitoringComparisonSlugs,
} from "@/components/monitoring-comparison-2026/content";

// Preview route for the monitoring comparison layout. It renders a content
// object from the registry by slug. Not indexed, not in the sitemap, the nav
// or the footer. An unknown slug is a 404.

type PageProps = {
  params: Promise<{ slug: string }>;
};

export const dynamicParams = false;

export function generateStaticParams() {
  return getMonitoringComparisonSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const page = getMonitoringComparisonPage(slug);
  const competitorName = page?.competitor?.name ?? "another tool";
  return buildPageMetadata({
    title: `Superflow vs ${competitorName} (preview)`,
    description: `Preview of the monitoring comparison layout: Superflow vs ${competitorName}.`,
    path: `/preview/monitoring-comparison/${slug}`,
    noindex: true,
  });
}

export default async function MonitoringComparisonPreviewPage({ params }: PageProps) {
  const { slug } = await params;
  const page = getMonitoringComparisonPage(slug);
  if (!page) {
    notFound();
  }
  return <MonitoringComparisonBody page={page} />;
}
