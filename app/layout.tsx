import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import "./globals.css";
import { JsonLd } from "@/app/_seo/JsonLd";
import {
  ORG_DESCRIPTION,
  ORG_OG_IMAGE_ALT,
  SITE_TITLE_WITH_BRAND,
  SITE_URL,
  buildOrganizationSchema,
  buildWebSiteSchema,
} from "@/app/_seo/schema";
import { v2DmSans, v2Inter, v2Mono } from "@/components/new-home-stack-4-dec-v2/fonts";
import { AmplitudePageView } from "@/components/scripts/AmplitudePageView";
import { SolutionsChromeProvider } from "@/components/solutions-2026/SolutionsChrome";
import { resolveSolutionSummaries } from "@/lib/solutions/resolve";
import { PageviewTracker } from "@/components/scripts/PageviewTracker";
import {
  GtmNoScript,
  ThirdPartyScripts,
} from "@/components/scripts/ThirdPartyScripts";
import { WebMcpProvider } from "@/components/webmcp/WebMcpProvider";

// Site-wide typography runs on one self-hosted sans + mono family
// (DM Sans display, Inter UI/body, JetBrains Mono labels) defined in
// components/new-home-stack-4-dec-v2/fonts.ts so every route shares the same
// prebuilt woff2 files with zero external Google Fonts CDN dependency.

// Site-wide fallbacks, taken verbatim from the homepage positioning in
// app/_seo/schema.ts. These apply to the homepage (which shares the root
// segment) and to any route that ships no title/description of its own, so
// they must stay identical to what app/page.tsx renders.
const DEFAULT_TITLE = SITE_TITLE_WITH_BRAND;
const DEFAULT_DESCRIPTION = ORG_DESCRIPTION;
const DEFAULT_OG_IMAGE = "/opengraph-image.png";
const DEFAULT_OG_IMAGE_ALT = ORG_OG_IMAGE_ALT;

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#000000",
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: DEFAULT_TITLE, template: "%s | Superflow" },
  description: DEFAULT_DESCRIPTION,
  openGraph: {
    type: "website",
    // og:url is page-specific, but the homepage is the only indexable route
    // that inherits this default (every other page overrides openGraph via
    // buildPageMetadata), so the site root is the correct value here.
    url: SITE_URL,
    siteName: "Superflow",
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    locale: "en_US",
    images: [
      { url: DEFAULT_OG_IMAGE, width: 1200, height: 630, alt: DEFAULT_OG_IMAGE_ALT },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    images: [{ url: DEFAULT_OG_IMAGE, alt: DEFAULT_OG_IMAGE_ALT }],
  },
  // Mirror the googleBot directives buildPageMetadata emits for every other
  // indexable page so the homepage is equally eligible for rich results.
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
};

// Site-wide JSON-LD — emitted once at the root so every page advertises
// the same Organization + WebSite identity. Per-page schemas (WebPage,
// BreadcrumbList, FAQPage, Product, etc.) are emitted by individual
// routes and reference the Organization / WebSite by @id.
const ORGANIZATION_SCHEMA = buildOrganizationSchema();
const WEBSITE_SCHEMA = buildWebSiteSchema();

/**
 * The solution pages the nav and footers link to, resolved once per request
 * (CMS merged over the seed, hidden documents removed). On any failure the
 * chrome keeps the seed summaries, so a CMS outage never blanks the menus.
 *
 * @returns The summaries, or null to keep the seed.
 */
async function loadSolutionsForChrome() {
  try {
    return await resolveSolutionSummaries();
  } catch {
    return null;
  }
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const solutions = await loadSolutionsForChrome();
  return (
    <html
      lang="en"
      className={`${v2Inter.variable} ${v2DmSans.variable} ${v2Mono.variable}`}
    >
      <body className={v2Inter.className} style={{ overflowX: "hidden" }}>
        <GtmNoScript />
        <JsonLd id="ld-organization" data={ORGANIZATION_SCHEMA} />
        <JsonLd id="ld-website" data={WEBSITE_SCHEMA} />
        <ThirdPartyScripts />
        <Suspense fallback={null}>
          <PageviewTracker />
          <AmplitudePageView />
        </Suspense>
        {/* Registers this site's tools with a WebMCP-capable browser. Renders
            nothing, and is inert everywhere the API is absent. */}
        <WebMcpProvider />
        <SolutionsChromeProvider solutions={solutions}>
          {children}
        </SolutionsChromeProvider>
      </body>
    </html>
  );
}