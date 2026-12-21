// Browser checks for the ten monitoring comparison pages
// (/comparisons/superflow-vs-<tool>).
//
// The pages are written in code, so nothing in Sanity lists them. This spec is
// what proves each one is served, indexable and linked: the page itself, its
// Markdown copy, the /comparisons hub, the footer, the sitemap and llms.txt.
// Expected names and counts come from the pages' own content modules.
//
// Run against the local production build (default) or any deployment:
//   npx playwright test tests/quality/monitoring-comparison.spec.ts
//   TOOLS_BASE_URL=https://usesuperflow.ai npx playwright test tests/quality/monitoring-comparison.spec.ts

import { test, expect, type Page } from "@playwright/test";
import {
  MONITORING_COMPARISON_BASE_PATH,
  MONITORING_COMPARISON_LINKS,
  MONITORING_COMPARISON_PREVIEW_PATH,
} from "../../components/monitoring-comparison-2026/catalog";
import {
  getPublishedMonitoringComparisonPages,
  getMonitoringComparisonSlugs,
} from "../../components/monitoring-comparison-2026/content";

/** Rendered copy must never contain these (case-insensitive). */
const BANNED_IN_BODY = ["one per row", "per row", "one per line", "seamless", "verification", "website monitoring"];

const PHONE_WIDTH = 375;
const PAGES = getPublishedMonitoringComparisonPages();

/** Collects uncaught page errors for the life of the page. */
function watchPageErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on("pageerror", (err) => errors.push(err.message));
  return errors;
}

/** How far the page is wider than the window, in pixels. */
async function sidewaysOverflow(page: Page): Promise<number> {
  return page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
}

test.describe("monitoring comparison pages", () => {
  test("the list of links and the page content name the same ten pages", () => {
    expect(MONITORING_COMPARISON_LINKS).toHaveLength(10);
    expect(PAGES.map((page) => page.slug)).toEqual(MONITORING_COMPARISON_LINKS.map((link) => link.slug));
    expect(PAGES.map((page) => `Superflow vs ${page.competitor.name}`)).toEqual(
      MONITORING_COMPARISON_LINKS.map((link) => link.label),
    );
  });

  for (const link of MONITORING_COMPARISON_LINKS) {
    test(`${link.href} is served, indexable and fits a desktop and a phone`, async ({ page }) => {
      const errors = watchPageErrors(page);
      const content = PAGES.find((entry) => entry.slug === link.slug);
      expect(content, `content for ${link.slug}`).toBeTruthy();

      await page.setViewportSize({ width: 1440, height: 900 });
      const response = await page.goto(link.href, { waitUntil: "domcontentloaded" });
      expect(response?.status()).toBe(200);

      await expect(page.locator("main")).toHaveCount(1);
      await expect(page.locator("h1")).toHaveCount(1);
      await expect(page.locator("h1")).toHaveText(link.label);

      // Indexable, with its own address as the canonical one.
      const robots = await page.locator('meta[name="robots"]').getAttribute("content").catch(() => null);
      expect(robots ?? "", "robots meta").not.toContain("noindex");
      const canonical = await page.locator('link[rel="canonical"]').getAttribute("href");
      expect(canonical ?? "").toMatch(new RegExp(`${link.href}$`));
      await expect(page).toHaveTitle(new RegExp(`^${link.label}: `));

      const schemas = (await page.locator('script[type="application/ld+json"]').allTextContents()).map((raw) =>
        JSON.parse(raw),
      );
      const faqSchema = schemas.find((schema) => schema["@type"] === "FAQPage");
      expect(faqSchema, "FAQPage JSON-LD").toBeTruthy();
      expect(faqSchema.mainEntity).toHaveLength(content?.faq?.length ?? 0);

      // Every source the page lists is linked from its Sources section.
      for (const source of content?.sources ?? []) {
        await expect(page.locator(`#sources a[href="${source.url}"]`).first(), `source ${source.n}`).toBeAttached();
      }

      const copy = (await page.locator("main").innerText()).toLowerCase();
      for (const phrase of BANNED_IN_BODY) {
        expect(copy, `banned phrase "${phrase}"`).not.toContain(phrase);
      }
      expect(copy).not.toMatch(/[\u2013\u2014]/);

      expect(await sidewaysOverflow(page)).toBeLessThanOrEqual(1);
      await page.setViewportSize({ width: PHONE_WIDTH, height: 812 });
      await expect(page.locator("h1")).toBeVisible();
      expect(await sidewaysOverflow(page), "sideways scroll on a phone").toBeLessThanOrEqual(1);

      expect(errors).toEqual([]);
    });
  }

  test("each page has a Markdown copy with its facts and sources", async ({ request }) => {
    for (const link of MONITORING_COMPARISON_LINKS) {
      const markdown = await request.get(`${link.href}.md`, { maxRedirects: 0 });
      expect(markdown.status(), `${link.href}.md`).toBe(200);
      expect(markdown.headers()["content-type"]).toContain("text/markdown");
      const body = await markdown.text();
      expect(body).toContain(`# ${link.label}`);
      expect(body).toContain("## Key facts");
      expect(body).toContain("## Sources");
      expect(body).not.toMatch(/[\u2013\u2014]/);
    }
  });

  test("the old preview addresses redirect, and only the layout samples stay as previews", async ({
    page,
    request,
  }) => {
    for (const link of MONITORING_COMPARISON_LINKS) {
      const old = await request.get(`${MONITORING_COMPARISON_PREVIEW_PATH}/${link.slug}`, { maxRedirects: 0 });
      expect(old.status(), `preview of ${link.slug}`).toBe(308);
      expect(old.headers()["location"]).toContain(link.href);
    }

    const samples = getMonitoringComparisonSlugs().filter(
      (slug) => !MONITORING_COMPARISON_LINKS.some((link) => link.slug === slug),
    );
    expect(samples.length).toBeGreaterThan(0);
    for (const slug of samples) {
      const response = await page.goto(`${MONITORING_COMPARISON_PREVIEW_PATH}/${slug}`, {
        waitUntil: "domcontentloaded",
      });
      expect(response?.status()).toBe(200);
      const robots = await page.locator('meta[name="robots"]').getAttribute("content");
      expect(robots ?? "").toContain("noindex");

      // A sample is never served as a public comparison.
      const publicSample = await request.get(`${MONITORING_COMPARISON_BASE_PATH}/superflow-vs-${slug}`, {
        maxRedirects: 0,
      });
      expect(publicSample.status(), `public address of ${slug}`).toBe(404);
    }
  });

  test("the comparisons hub and the footer link to all ten", async ({ page }) => {
    await page.goto(MONITORING_COMPARISON_BASE_PATH, { waitUntil: "domcontentloaded" });
    const group = page.locator("#monitoring-tools");
    await expect(group.locator("a")).toHaveCount(MONITORING_COMPARISON_LINKS.length);
    for (const link of MONITORING_COMPARISON_LINKS) {
      await expect(group.locator(`a[href="${link.href}"]`)).toContainText(link.label);
      await expect(page.locator(`footer a[href="${link.href}"]`).first()).toBeAttached();
    }

    const schemas = (await page.locator('script[type="application/ld+json"]').allTextContents()).map((raw) =>
      JSON.parse(raw),
    );
    const list = schemas.find((schema) => schema["@type"] === "ItemList");
    const urls: string[] = (list?.itemListElement ?? []).map((item: { url: string }) => item.url);
    for (const link of MONITORING_COMPARISON_LINKS) {
      expect(urls.some((url) => url.endsWith(link.href)), `ItemList entry for ${link.href}`).toBe(true);
    }
    expect(await sidewaysOverflow(page)).toBeLessThanOrEqual(1);
  });

  test("the sitemap and llms.txt list all ten", async ({ request }) => {
    const sitemap = await (await request.get("/sitemap.xml")).text();
    const llms = await (await request.get("/llms.txt")).text();
    const llmsFull = await (await request.get("/llms-full.txt")).text();
    for (const link of MONITORING_COMPARISON_LINKS) {
      expect(sitemap, `sitemap entry for ${link.href}`).toContain(`${link.href}</loc>`);
      expect(llms, `llms.txt entry for ${link.href}`).toContain(link.label);
      expect(llms).toContain(link.href);
      expect(llmsFull, `llms-full.txt entry for ${link.href}`).toContain(link.href);
    }
    expect(sitemap).not.toContain(MONITORING_COMPARISON_PREVIEW_PATH);
  });
});
