import { NextResponse } from "next/server";

import {
  getAllAlternativeSlugs,
  getAllBlogSlugs,
  getAllBugBookSlugs,
  getAllCaseStudySlugs,
  getAllChecklistSlugs,
  getAllComparisonPreviewsForHub,
  getAllComparisonSlugs,
  getAllFeatureSlugs,
  getAllIntegrationPreviewSlugs,
  getAllReviewSlugs,
} from "@/sanity/lib/queries";
import { isHeldIntegrationSlug } from "@/lib/integration-holds";
import { SITE_URL } from "@/app/_seo/schema";
import { liveTools, toolPath } from "@/lib/tools/registry";
import { findToolContent } from "@/lib/tools/content";
import { MCP_PATH } from "@/lib/tools/api-catalog";
import { REPORT_PAGE_TITLE, SAMPLE_REPORT_PATH } from "@/components/sample-report/sampleReport.content";
import { resolveSolutionSummaries } from "@/lib/solutions/resolve";
import { SOLUTIONS_BASE_PATH, solutionPath } from "@/lib/solutions/seed";
import type { SolutionSummary } from "@/lib/solutions/types";
import { MONITORING_COMPARISON_LINKS } from "@/components/monitoring-comparison-2026/catalog";

/** Title of the /solutions index row (matches the nav and footer link). */
const SOLUTIONS_INDEX_TITLE = "All solutions";

export const revalidate = 3600;

function unique(values: string[]): string[] {
  return Array.from(new Set(values.filter(Boolean)));
}

async function safeFetch(fn: () => Promise<string[]>): Promise<string[]> {
  try {
    return await fn();
  } catch {
    return [];
  }
}

/** Minimal shape of a 2026 comparison-class catalog entry. */
type ComparisonCatalogItem = { _type?: string; slug?: string };

/** The 2026 comparison/alternative catalog, empty on fetch failure. */
async function safeFetchComparisonCatalog(): Promise<ComparisonCatalogItem[]> {
  try {
    return (await getAllComparisonPreviewsForHub()) as ComparisonCatalogItem[];
  } catch {
    return [];
  }
}

/**
 * The solutions pages (CMS summaries merged over the seed), empty on failure.
 * The resolver already falls back to the seed on a CMS error; this guard
 * keeps the whole index rendering if that ever changes.
 */
async function safeFetchSolutionSummaries(): Promise<SolutionSummary[]> {
  try {
    return await resolveSolutionSummaries();
  } catch {
    return [];
  }
}

function toTitle(slug: string): string {
  return slug
    .split("-")
    .map((part) => (part.length ? part[0].toUpperCase() + part.slice(1) : part))
    .join(" ");
}

/**
 * One section of the index.
 *
 * Each line carries the HTML page AND its Markdown copy. An agent reading this
 * file is about to fetch every URL in it, and the Markdown copy is the cheaper,
 * cleaner fetch - but it will only use it if it is told the copy exists, which
 * is what the trailing `.md` link does. The HTML stays first because it is the
 * canonical document.
 */
function section(
  heading: string,
  links: { path: string; title: string; markdown?: boolean }[],
): string {
  if (!links.length) return "";
  const body = links
    .map((l) => {
      const url = `${SITE_URL}${l.path === "/" ? "" : l.path}`;
      // A link to a document is a promise the document exists, so entries
      // that opt out (`markdown: false`) get the page URL only. The two tool
      // pages with no hand-authored copy are the current case.
      if (l.markdown === false) return `- [${l.title}](${url})`;
      // The homepage has no slug to suffix, so its copy is at /index.md.
      const md = l.path === "/" ? "/index.md" : `${l.path}.md`;
      return `- [${l.title}](${url}): ${SITE_URL}${md}`;
    })
    .join("\n");
  return `## ${heading}\n${body}\n`;
}

export async function GET() {
  const [
    blogSlugs,
    bugBookSlugs,
    integrationSlugsCms,
    solutionSummaries,
    caseStudySlugsCms,
    alternativeSlugsCms,
    comparisonSlugsCms,
    reviewSlugs,
    checklistSlugs,
    featureSlugs,
    comparisonCatalog,
  ] = await Promise.all([
    safeFetch(getAllBlogSlugs),
    safeFetch(getAllBugBookSlugs),
    safeFetch(getAllIntegrationPreviewSlugs),
    safeFetchSolutionSummaries(),
    safeFetch(getAllCaseStudySlugs),
    safeFetch(getAllAlternativeSlugs),
    safeFetch(getAllComparisonSlugs),
    safeFetch(getAllReviewSlugs),
    safeFetch(getAllChecklistSlugs),
    safeFetch(getAllFeatureSlugs),
    safeFetchComparisonCatalog(),
  ]);

  // 2026 comparison classes serve at the root hubs alongside the legacy
  // documents (see app/comparisons/[slug] and app/alternative/[slug]).
  const catalogAlternativeSlugs = comparisonCatalog
    .filter((item) => item?._type === "comparisonPreviewAlternativesPage")
    .map((item) => item.slug ?? "");
  const catalogComparisonSlugs = comparisonCatalog
    .filter((item) => item?._type !== "comparisonPreviewAlternativesPage")
    .map((item) => item.slug ?? "");

  const core = [
    { path: "/", title: "Home" },
    { path: "/mcp", title: "MCP Server" },
    { path: "/pricing", title: "Pricing" },
    { path: "/security", title: "Security" },
    { path: "/book-demo", title: "Book a demo" },
    { path: "/demo", title: "Product demo" },
    { path: "/calculator", title: "ROI calculator" },
    { path: "/build-vs-buy", title: "Build vs buy: website QA agents" },
    { path: SAMPLE_REPORT_PATH, title: REPORT_PAGE_TITLE },
    { path: "/affiliate", title: "Affiliate program" },
    { path: "/blog", title: "Blog" },
    { path: "/bug-book", title: "The Bug Book" },
    { path: "/privacy", title: "Privacy policy" },
    { path: "/terms", title: "Terms of service" },
  ];

  const integrations = unique(integrationSlugsCms)
    .filter((slug) => !isHeldIntegrationSlug(slug))
    .map((slug) => ({
      path: `/integrations/${slug}`,
      title: `${toTitle(slug)} integration`,
    }));

  // The /solutions index first, then every page under it by its nav label
  // (the seed and CMS both carry one, so no slug-to-title guessing here).
  const solutions = [
    { path: SOLUTIONS_BASE_PATH, title: SOLUTIONS_INDEX_TITLE },
    ...solutionSummaries
      .filter((summary) => summary?.slug)
      .map((summary) => ({
        path: solutionPath(summary.slug),
        title: summary.navLabel || toTitle(summary.slug),
      })),
  ];

  const alternatives = unique([
    ...alternativeSlugsCms,
    ...catalogAlternativeSlugs,
  ]).map((slug) => ({
    path: `/alternative/${slug}`,
    title: toTitle(slug),
  }));

  // The monitoring comparison pages are written in code, not Sanity, and
  // carry their own labels (toTitle would write "Uptimerobot").
  const monitoringComparisonSlugs = new Set(
    MONITORING_COMPARISON_LINKS.map((link) => link.publicSlug),
  );
  const comparisons = [
    ...unique([...comparisonSlugsCms, ...catalogComparisonSlugs])
      .filter((slug) => !monitoringComparisonSlugs.has(slug))
      .map((slug) => ({
        path: `/comparisons/${slug}`,
        title: toTitle(slug),
      })),
    ...MONITORING_COMPARISON_LINKS.map((link) => ({
      path: link.href,
      title: link.label,
    })),
  ];

  const caseStudies = unique(caseStudySlugsCms).map((slug) => ({
    path: `/case-study/${slug}`,
    title: toTitle(slug),
  }));

  const reviews = unique(reviewSlugs).map((slug) => ({
    path: `/${slug}`,
    title: toTitle(slug),
  }));

  const features = unique(featureSlugs).map((slug) => ({
    path: `/${slug}`,
    title: toTitle(slug),
  }));

  const blogs = unique(blogSlugs).map((slug) => ({
    path: `/blog/${slug}`,
    title: toTitle(slug),
  }));

  const bugBook = unique(bugBookSlugs).map((slug) => ({
    path: `/bug-book/${slug}`,
    title: toTitle(slug),
  }));

  const checklists = unique(checklistSlugs).map((slug) => ({
    path: `/${slug}`,
    title: toTitle(slug),
  }));

  // Only tools that actually work. A "coming soon" entry here points an
  // agent at a page that does not exist yet.
  const tools = liveTools().map((tool) => ({
    path: toolPath(tool.slug),
    title: tool.name,
    // Two live tools ship no hand-authored copy yet (see lib/tools/content).
    markdown: Boolean(findToolContent(tool.slug)),
  }));

  const body = [
    "# Superflow",
    "> Superflow is a website and creative-asset review tool. Teams leave contextual feedback, record videos, sync tasks to PM tools, and ship faster with fewer review rounds.",
    "",
    "Superflow supports review on live websites, staging environments, PDFs, images, videos, and Lottie animations. Comments sync two-way with Asana, ClickUp, Monday, Slack, Webflow, and Google Tag Manager.",
    "",
    `Full page content is available in one fetch at ${SITE_URL}/llms-full.txt`,
    "",
    "## How to read this site as Markdown",
    "",
    "Every page below publishes a Markdown copy written for machines rather than a transcription of the page: what it is, the facts that distinguish it, how to start, and the questions it answers. Two ways to ask for one:",
    "",
    "- Append `.md` to the page path. The homepage is at " + `${SITE_URL}/index.md`,
    "- Or request the page itself with the header `Accept: text/markdown`",
    "",
    `Machine-readable discovery: ${SITE_URL}/.well-known/agent-card.json, ${SITE_URL}/.well-known/mcp/server-card.json, ${SITE_URL}/.well-known/api-catalog`,
    "",
    `Free tools, with a Markdown copy of each tool page for agents: ${SITE_URL}/tools.md`,
    "",
    `Those tools are also callable: an MCP server at ${SITE_URL}${MCP_PATH} (Streamable HTTP, no account and no API key) and an HTTP endpoint per tool. Reference: ${SITE_URL}/tools/mcp — Markdown copy: ${SITE_URL}/tools/mcp.md`,
    "",
    section("Core pages", core),
    section("Free tools", tools),
    section("Features", features),
    section("Review surfaces", reviews),
    section("Integrations", integrations),
    section("Solutions", solutions),
    section("Alternatives", alternatives),
    section("Comparisons", comparisons),
    section("Case studies", caseStudies),
    section("Checklists", checklists),
    section("Blog", blogs),
    section("Bug Book", bugBook),
  ]
    .filter(Boolean)
    .join("\n");

  return new NextResponse(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=0, s-maxage=3600",
    },
  });
}
