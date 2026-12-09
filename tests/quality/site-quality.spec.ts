// Browser quality gate encoding the rendered rules from the three Superflow
// evaluation skills (.claude/skills/superflow-site-scorecard):
//   1. Impeccable Design (zero overflow, mobile DarkPage bounds, visible Busywork header)
//   2. Marketingskills CRO (HTTPS CTAs, Hero switcher, demo path, live integrations only)
//   3. Stop-Slop / Voice (zero em/en dashes or banned buzzwords in rendered body copy)
//
// Run against a local production build (default) or any deployment:
//   npx playwright test tests/quality
//   TOOLS_BASE_URL=https://usesuperflow.ai npx playwright test tests/quality

import { test, expect, type Page } from "@playwright/test";

const BANNED_RENDERED = [
  "one per row",
  "per row",
  "one per line",
  "seamless",
  "verification",
  "game-changer",
  "revolutionize",
  "supercharge",
  "unlock the power",
];

async function renderedBodyCopy(page: Page): Promise<string> {
  return page.evaluate(() => {
    const clone = document.body.cloneNode(true) as HTMLElement;
    clone.querySelectorAll("header, nav, footer, script, style, noscript").forEach((node) => node.remove());
    return (clone.innerText || clone.textContent || "").trim();
  });
}

test.describe("Superflow homepage quality gate", () => {
  test("passes desktop design, CRO, and copy-voice checks", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(err.message));

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await expect(page.locator("[data-armed]")).toBeAttached();

    // 1. Impeccable Design: zero console/page errors and zero horizontal overflow
    expect(errors).toEqual([]);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(1);

    // 2. CRO: dual-audience <title>, above-the-fold free scan + demo link, HTTPS app URLs
    const title = await page.title();
    expect(title.toLowerCase()).toContain("agenc");
    expect(title.toLowerCase()).toContain("web team");

    await expect(page.getByRole("button", { name: "Scan a site free" }).first()).toBeVisible();
    await expect(page.locator("[data-hero-demo] a[href^='/book-demo']")).toBeVisible();

    const insecureLinks = await page.evaluate(() => {
      return Array.from(document.querySelectorAll("a[href], form[action]"))
        .map((el) => el.getAttribute("href") || el.getAttribute("action") || "")
        .filter((url) => /^http:\/\/(app\.)?usesuperflow\.(com|ai)/i.test(url));
    });
    expect(insecureLinks).toEqual([]);

    // 3. CRO: Hero audience switcher updates bullets, demo CTA, report card, and dynamic example site live
    const reportCard = page.locator("#after-launch");
    const mcpSection = page.locator("#your-ai-agent");
    await expect(reportCard).toContainText("ready for clients or leadership.");
    await expect(mcpSection).toContainText("lumieremedspa.com");

    await page.getByRole("button", { name: "Agencies", exact: true }).click();
    await expect(page.locator("[data-hero-demo] a")).toHaveAttribute("href", "/book-demo?segment=agencies");
    await expect(reportCard).toContainText("ready for clients.");
    await expect(mcpSection).toContainText("lumieremedspa.com");

    await page.getByRole("button", { name: "Web teams", exact: true }).click();
    await expect(page.locator("[data-hero-demo] a")).toHaveAttribute("href", "/book-demo?segment=web-teams");
    await expect(reportCard).toContainText("ready for leadership.");
    await expect(mcpSection).toContainText("meridiancloud.com");

    // 4. CRO trust accuracy: no unbuilt Trello or Jira tiles in homepage integrations section
    const integrationsText = await page.locator('section[aria-labelledby="v2-integrations-heading"]').innerText();
    expect(integrationsText).not.toMatch(/\b(Trello|Jira)\b/);

    // 5. Design: Busywork heading is visible (not sr-only) and flow rail has 3 stages
    const headingBox = await page.locator("#busywork-heading").boundingBox();
    expect(headingBox).not.toBeNull();
    expect(headingBox!.width).toBeGreaterThan(40);
    expect(headingBox!.height).toBeGreaterThan(10);
    await expect(page.locator("#busywork [data-step-item]")).toHaveCount(3);

    // 6. Stop-Slop: zero em/en dashes and zero banned phrases in rendered body text
    const body = await renderedBodyCopy(page);
    expect(body).not.toMatch(/[\u2014\u2013]/);
    const lower = body.toLowerCase();
    for (const phrase of BANNED_RENDERED) {
      expect(lower, `Banned phrase "${phrase}" appeared in rendered homepage body`).not.toContain(phrase);
    }
  });

  test("passes mobile 390px overflow and consistent light-theme checks", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await expect(page.locator("[data-armed]")).toBeAttached();

    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(1);

    // Scroll to Fix with MCP (#your-ai-agent) and Pricing (#ask) and confirm no surprise dark flip
    await page.locator("#your-ai-agent").scrollIntoViewIfNeeded();
    await page.waitForTimeout(250);
    const themeAtAi = await page.locator("[data-v2-root]").getAttribute("data-v2-theme");
    expect(themeAtAi).toBe("light");

    await page.locator("#ask").scrollIntoViewIfNeeded();
    await page.waitForTimeout(250);
    const themeAtAsk = await page.locator("[data-v2-root]").getAttribute("data-v2-theme");
    expect(themeAtAsk).toBe("light");
  });

  test("auto-settles Hero-to-Busywork transition if user stops mid-scan", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await expect(page.locator("[data-armed]")).toBeAttached();
    await expect(page.getByRole("button", { name: "Scan a site free" }).first()).toBeVisible();

    // Scroll halfway into the scan/morph wireframe zone and stop
    await page.evaluate(() => {
      const track = document.querySelector<HTMLElement>("[data-armed]");
      const sticky = track?.firstElementChild as HTMLElement | null;
      const story = track?.querySelector<HTMLElement>("[data-story]");
      if (!track || !sticky || !story) return;
      const before = Math.max(0, sticky.offsetHeight - story.offsetHeight);
      const range = Math.max(1, track.offsetHeight - sticky.offsetHeight);
      const midIntroWhole = (0.75 / (0.75 + 1.55)) * 0.5;
      const top = window.scrollY + track.getBoundingClientRect().top + before + midIntroWhole * range;
      window.scrollTo({ top: Math.round(top), behavior: "instant" });
    });

    await expect
      .poll(
        () =>
          page.evaluate(() => {
            const track = document.querySelector<HTMLElement>("[data-armed]");
            return (track?.firstElementChild as HTMLElement | null)?.dataset.intro ?? null;
          }),
        { timeout: 4000 },
      )
      .toBe("story");
  });
});
