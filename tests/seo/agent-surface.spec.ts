// The machine-readable surface: Markdown copies, content negotiation, the
// .well-known endpoints, and the headers that advertise all of it.
//
// WHY THIS FILE EXISTS
//
// Every check here covers something that fails silently. A page renders
// perfectly in a browser while its .md twin 404s; a `Link` header added in
// next.config.ts REPLACES the one a route handler set, quietly dropping the
// canonical that stops an agent treating the copy and the page as competing
// documents (that exact regression happened once already, to the tool copies);
// proxy.ts is one regex away from swallowing /docs, which is reverse-proxied to
// Mintlify and publishes its own Markdown. None of it shows up in `tsc`, in
// `next build`, or on screen.
//
// Run against a local server (default) or any deployment:
//   npx playwright test tests/seo/agent-surface.spec.ts
//   TOOLS_BASE_URL=https://usesuperflow.ai npx playwright test tests/seo

import { test, expect, type APIRequestContext } from "@playwright/test";
import { MCP_PATH } from "../../lib/tools/api-catalog";

/** A browser's Accept header, verbatim from Chrome. */
const BROWSER_ACCEPT =
  "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8";

/**
 * One page per template, so a builder that breaks for exactly one document
 * type is caught. These are stable published slugs; if one is retired, replace
 * it rather than deleting the case.
 */
const PAGES_BY_TEMPLATE: { label: string; path: string }[] = [
  { label: "homepage", path: "/index" },
  { label: "static (pricing)", path: "/pricing" },
  { label: "static (security)", path: "/security" },
  { label: "feature page", path: "/ai-review-agents" },
  { label: "review surface", path: "/image-review" },
  { label: "blog post", path: "/blog/bugherd-alternatives-comparison" },
  { label: "comparison", path: "/comparisons/superflow-vs-bugherd" },
  { label: "monitoring comparison", path: "/comparisons/superflow-vs-oh-dear" },
  { label: "blog hub", path: "/blog" },
  { label: "integrations hub", path: "/integrations" },
];

/** Fetches a URL without following redirects. */
async function get(request: APIRequestContext, path: string, headers?: Record<string, string>) {
  return request.get(path, { headers, maxRedirects: 0 });
}

test.describe("Markdown copies", () => {
  for (const { label, path } of PAGES_BY_TEMPLATE) {
    test(`${label} publishes a Markdown copy at ${path}.md`, async ({ request }) => {
      const response = await get(request, `${path}.md`);

      expect(response.status()).toBe(200);
      expect(response.headers()["content-type"]).toContain("text/markdown");

      const body = await response.text();
      // An H1 and the provenance line are the two things every copy has. A
      // document missing either is a stub, and a stub that answers 200 is
      // worse than a 404 because nothing downstream notices.
      expect(body).toMatch(/^# \S/m);
      expect(body).toContain("published for AI agents and scripts");
      expect(body).toContain("## Key facts");
      // A builder that silently found no content still emits the scaffolding,
      // so assert there is actually a document here.
      expect(body.length).toBeGreaterThan(400);
    });
  }

  test("a Markdown copy points back at the HTML page as canonical", async ({ request }) => {
    const response = await get(request, "/ai-review-agents.md");
    const link = response.headers()["link"] ?? "";

    // The regression this guards: a config-level `Link` header matching the
    // same path replaces this one instead of adding to it.
    expect(link).toContain('rel="canonical"');
    expect(link).toContain("/ai-review-agents>");
  });

  test("the hand-authored tool copies still own /tools/*.md", async ({ request }) => {
    // proxy.ts must not route these to the generic generator: they are
    // generated at build time, served from the CDN, and written by hand.
    const response = await get(request, "/tools/utm-builder.md");

    expect(response.status()).toBe(200);
    expect(response.headers()["content-type"]).toContain("text/markdown");
    expect(response.headers()["link"] ?? "").toContain('rel="canonical"');
  });

  test("a path with no page 404s rather than serving a stub", async ({ request }) => {
    const response = await get(request, "/this-page-does-not-exist-9f3a.md");
    expect(response.status()).toBe(404);
  });

  test("a held integration has no Markdown copy either", async ({ request }) => {
    // HELD_INTEGRATION_SLUGS must gate every published surface, this one
    // included - otherwise the .md becomes the leak the HTML route prevents.
    const response = await get(request, "/integrations/figma.md");
    expect(response.status()).toBe(404);
  });
});

test.describe("Content negotiation", () => {
  test("Accept: text/markdown returns Markdown for the page URL", async ({ request }) => {
    const response = await get(request, "/ai-review-agents", { Accept: "text/markdown" });

    expect(response.status()).toBe(200);
    expect(response.headers()["content-type"]).toContain("text/markdown");
  });

  test("a weighted Accept still resolves to Markdown", async ({ request }) => {
    const response = await get(request, "/pricing", {
      Accept: "text/markdown;q=0.9, text/html;q=0.8",
    });
    expect(response.headers()["content-type"]).toContain("text/markdown");
  });

  test("a browser still gets HTML", async ({ request }) => {
    const response = await get(request, "/ai-review-agents", { Accept: BROWSER_ACCEPT });
    expect(response.headers()["content-type"]).toContain("text/html");
  });

  test("a wildcard Accept still gets HTML", async ({ request }) => {
    // curl's default. Negotiating this into Markdown would change what every
    // naive client sees.
    const response = await get(request, "/pricing", { Accept: "*/*" });
    expect(response.headers()["content-type"]).toContain("text/html");
  });
});

test.describe("Discovery endpoints", () => {
  test("the agent card names the real endpoints", async ({ request }) => {
    const response = await get(request, "/.well-known/agent-card.json");
    expect(response.status()).toBe(200);

    const card = (await response.json()) as {
      name?: string;
      skills?: unknown[];
      endpoints?: Record<string, string>;
    };
    expect(card.name).toBe("Superflow");
    expect(Array.isArray(card.skills) && card.skills.length).toBeTruthy();
    expect(card.endpoints?.mcp).toContain(MCP_PATH);
    expect(card.endpoints?.llmsTxt).toContain("/llms.txt");
  });

  test("the MCP server card lists the tools the server actually serves", async ({ request }) => {
    const response = await get(request, "/.well-known/mcp/server-card.json");
    expect(response.status()).toBe(200);

    const card = (await response.json()) as {
      url?: string;
      transport?: string;
      tools?: { name?: string; inputSchema?: unknown }[];
    };
    expect(card.url).toContain(MCP_PATH);
    expect(card.transport).toBe("http");

    const tools = card.tools ?? [];
    expect(tools.length).toBeGreaterThan(0);
    // A card that advertises a tool without a schema cannot be called from.
    for (const tool of tools) {
      expect(tool.name, "every advertised tool is named").toBeTruthy();
      expect(tool.inputSchema, `${tool.name} has an input schema`).toBeTruthy();
    }
  });

  test("the API catalog is a linkset", async ({ request }) => {
    const response = await get(request, "/.well-known/api-catalog");
    expect(response.status()).toBe(200);
    expect(response.headers()["content-type"]).toContain("linkset+json");

    const body = (await response.json()) as { linkset?: { anchor?: string }[] };
    expect((body.linkset ?? []).length).toBeGreaterThan(0);
    expect(body.linkset?.[0]?.anchor).toContain(MCP_PATH);
  });

  test("/.well-known/llms.txt points at the canonical index", async ({ request }) => {
    const response = await get(request, "/.well-known/llms.txt");
    expect(response.status()).toBe(200);
    expect(await response.text()).toContain("/llms.txt");
  });
});

test.describe("Advertising the surface", () => {
  test("an HTML page links its Markdown copy", async ({ request }) => {
    const html = await (await get(request, "/ai-review-agents")).text();
    expect(html).toContain('rel="alternate"');
    expect(html).toContain("/ai-review-agents.md");
  });

  test("an HTML page carries the discovery Link header", async ({ request }) => {
    const link = (await get(request, "/ai-review-agents")).headers()["link"] ?? "";
    for (const rel of ["llms-txt", "llms-full-txt", "agent-card", "mcp-server-card", "api-catalog"]) {
      expect(link, `Link header advertises rel="${rel}"`).toContain(`rel="${rel}"`);
    }
  });

  test("llms.txt names the Markdown copy of every page it lists", async ({ request }) => {
    const body = await (await get(request, "/llms.txt")).text();

    expect(body).toContain("/index.md");
    expect(body).toContain("Accept: text/markdown");

    const entries = body.split("\n").filter((line) => line.startsWith("- ["));
    expect(entries.length).toBeGreaterThan(20);

    // A link to a document is a promise the document exists. Assert the
    // promise rather than the suffix: llms.txt deliberately omits the copy
    // for the handful of pages that do not have one, and a suffix check
    // would let it start naming 404s instead.
    const named = entries
      .map((entry) => /(https:\/\/\S+\.md)\s*$/.exec(entry)?.[1])
      .filter((url): url is string => Boolean(url))
      .map((url) => new URL(url).pathname);

    expect(named.length).toBeGreaterThan(20);

    // Sample rather than fetch all ~550: enough to catch a whole section
    // wired up wrong, fast enough to stay in the suite.
    const sample = named.filter((_, index) => index % 17 === 0).slice(0, 25);
    for (const path of sample) {
      const response = await get(request, path);
      expect(response.status(), `llms.txt names ${path}, which must exist`).toBe(200);
    }
  });

  test("every page type in the sitemap has a Markdown copy", async ({ request }) => {
    // The coverage check. A new route added without a builder shows up here
    // and nowhere else: it renders fine, and only its .md 404s.
    const sitemap = await (await get(request, "/sitemap.xml")).text();
    const paths = Array.from(sitemap.matchAll(/<loc>([^<]+)<\/loc>/g))
      .map((match) => match[1].replace(/^https?:\/\/[^/]+/, "") || "/")
      // The docs are Mintlify's, and publish their own copies.
      .filter((path) => !path.startsWith("/docs"));

    expect(paths.length).toBeGreaterThan(100);

    // One representative per route shape, so the assertion stays fast while
    // still covering every template the sitemap knows about.
    const byShape = new Map<string, string>();
    for (const path of paths) {
      const shape = path === "/" ? "/" : path.split("/").slice(0, 3).join("/");
      if (!byShape.has(shape)) byShape.set(shape, path);
    }

    const missing: string[] = [];
    for (const path of byShape.values()) {
      const url = path === "/" ? "/index.md" : `${path}.md`;
      const response = await get(request, url);
      if (response.status() !== 200) missing.push(`${url} -> ${response.status()}`);
    }

    expect(missing, `sitemap URLs with no Markdown copy:\n${missing.join("\n")}`).toEqual([]);
  });

  test("robots.txt welcomes the crawlers that matter and names the endpoints", async ({
    request,
  }) => {
    const body = await (await get(request, "/robots.txt")).text();

    // Training crawlers, retrieval agents, and Common Crawl, which feeds most
    // open training corpora. Losing any one of these costs a different thing.
    for (const bot of [
      "GPTBot",
      "ChatGPT-User",
      "ClaudeBot",
      "Claude-User",
      "PerplexityBot",
      "Perplexity-User",
      "Google-Extended",
      "Applebot-Extended",
      "CCBot",
      "meta-externalagent",
    ]) {
      expect(body, `robots.txt names ${bot}`).toContain(`User-agent: ${bot}`);
    }

    expect(body).toContain("/llms.txt");
    expect(body).toContain("/.well-known/agent-card.json");
    // The MCP server is allowed back out of the blanket /api/ disallow.
    expect(body).toContain(`Allow: ${MCP_PATH}`);
  });
});

test.describe("Paths the proxy must not touch", () => {
  test("/docs is left to Mintlify", async ({ request }) => {
    // Mintlify publishes its own .md copies. Answering /docs/*.md from this app
    // would replace a real document with a 404.
    const response = await get(request, "/docs");
    expect(response.headers()["content-type"] ?? "").not.toContain("text/markdown");
  });

  test("the tools index keeps its own route", async ({ request }) => {
    const response = await get(request, "/tools.md");
    expect(response.status()).toBe(200);
    expect(await response.text()).toContain("# Superflow free tools");
  });
});

test.describe("Crawlable but not indexable", () => {
  // Search Console collected 299 /_next/static URLs, one per file per deploy
  // (Vercel's ?dpl= cache-buster mints a new set every release). The fix is a
  // noindex header, NOT a robots.txt disallow: Googlebot renders a page by
  // fetching its JS and CSS, so blocking them costs the rendered DOM.
  test("build output is noindex, and the image optimizer is not", async ({ request }) => {
    const page = await get(request, "/pricing");
    const html = await page.text();

    const chunk = /\/_next\/static\/chunks\/[^"']+\.js/.exec(html)?.[0];
    expect(chunk, "the page should reference a JS chunk").toBeTruthy();
    const js = await get(request, chunk!);
    expect(js.headers()["x-robots-tag"]).toContain("noindex");

    const css = /\/_next\/static\/chunks\/[^"']+\.css/.exec(html)?.[0];
    if (css) {
      expect((await get(request, css)).headers()["x-robots-tag"]).toContain("noindex");
    }

    // /_next/image serves this site's content images. Noindexing it would pull
    // the site's own photography out of Google Images, so the rule is scoped
    // to /_next/static and must never widen to cover this.
    const optimized = await get(
      request,
      "/_next/image?url=%2Fopengraph-image.png&w=640&q=75",
    );
    expect(optimized.headers()["x-robots-tag"]).toBeUndefined();

    // And a real page must never pick the header up.
    expect(page.headers()["x-robots-tag"]).toBeUndefined();
  });

  test("robots.txt does not block the assets Google renders with", async ({ request }) => {
    const body = await (await get(request, "/robots.txt")).text();
    expect(body).not.toContain("Disallow: /_next");
  });
});

test.describe("Pricing Product schema", () => {
  // Both Product nodes were reported invalid by Search Console from 2026-08-08
  // for a missing `image`, which is required and drops the item from rich
  // results entirely when absent.
  test("every Product node carries the fields Google requires", async ({ request }) => {
    const html = await (await get(request, "/pricing")).text();
    const products = [
      ...html.matchAll(/<script[^>]+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi),
    ]
      .map((match) => {
        try {
          return JSON.parse(
            match[1]
              .replace(/&quot;/g, '"')
              .replace(/&#x27;/g, "'")
              .replace(/&amp;/g, "&"),
          );
        } catch {
          return null;
        }
      })
      .filter((node) => node?.["@type"] === "Product");

    expect(products.length).toBe(2);
    for (const product of products) {
      const images = Array.isArray(product.image) ? product.image : [product.image];
      expect(images.length, `${product.name} needs an image`).toBeGreaterThan(0);
      for (const image of images) {
        // A consumer of this JSON-LD has no base to resolve a relative path.
        expect(image).toMatch(/^https:\/\//);
        expect((await get(request, new URL(image).pathname)).status()).toBe(200);
      }
      expect(product.name).toBeTruthy();
      expect(product.offers?.length, `${product.name} needs offers`).toBeGreaterThan(0);
      for (const offer of product.offers) {
        expect(offer.price).toBeDefined();
        expect(offer.priceCurrency).toBe("USD");
      }
    }
  });
});
