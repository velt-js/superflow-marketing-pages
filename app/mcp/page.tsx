// /mcp: Dedicated Product MCP feature page on the Superflow v2 light canvas.
// All copy, setup snippets, use cases, playbooks, tool categories, guardrails,
// and FAQs live in components/mcp-2026/content.ts and are shared with /mcp.md.

import V2Root from "@/components/new-home-stack-4-dec-v2/V2Root";
import V2Nav from "@/components/new-home-stack-4-dec-v2/nav/V2Nav";
import Footer from "@/components/new-home-stack-4-dec-v2/sections/Footer";
import IntercomButton from "@/components/home/IntercomButton";
import McpPageClient from "@/components/mcp-2026/McpPageClient";
import {
  MCP_DOCS_HREF,
  MCP_FAQ_ITEMS,
  MCP_PAGE_DESCRIPTION,
  MCP_PAGE_PATH,
  MCP_PAGE_TITLE,
} from "@/components/mcp-2026/content";
import { buildPageMetadata } from "@/app/_seo/page-metadata";
import { JsonLd } from "@/app/_seo/JsonLd";
import { PageJsonLd } from "@/app/_seo/PageJsonLd";
import { ORG_ID, SITE_URL, buildFaqPageSchema } from "@/app/_seo/schema";

export const revalidate = 60;

export const metadata = buildPageMetadata({
  title: MCP_PAGE_TITLE,
  description: MCP_PAGE_DESCRIPTION,
  path: MCP_PAGE_PATH,
});

const MCP_FAQ_SCHEMA = buildFaqPageSchema(
  MCP_FAQ_ITEMS.map(({ question, answer }) => ({ question, answer })),
);

const MCP_SOFTWARE_SCHEMA: Record<string, unknown> = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "Superflow MCP Server",
  url: `${SITE_URL}${MCP_PAGE_PATH}`,
  applicationCategory: "DeveloperApplication",
  operatingSystem: "Web, macOS, Linux, Windows",
  description: MCP_PAGE_DESCRIPTION,
  softwareHelp: `${SITE_URL}${MCP_DOCS_HREF}`,
  creator: { "@id": ORG_ID },
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
    description:
      "Read-only MCP included free on Starter; full Read & Write MCP included on Growth, Scale, and Enterprise.",
  },
};

export default function McpPage() {
  try {
    return (
      <V2Root>
        <PageJsonLd
          name={`${MCP_PAGE_TITLE} | Superflow`}
          description={MCP_PAGE_DESCRIPTION}
          path={MCP_PAGE_PATH}
          trail={[{ name: "MCP Server", url: `${SITE_URL}${MCP_PAGE_PATH}` }]}
        />
        <JsonLd id="ld-mcp-software" data={MCP_SOFTWARE_SCHEMA} />
        <JsonLd id="ld-mcp-faq" data={MCP_FAQ_SCHEMA} />

        <V2Nav />
        <main>
          <McpPageClient />
        </main>
        <Footer />
        <IntercomButton />
      </V2Root>
    );
  } catch {
    return null;
  }
}
