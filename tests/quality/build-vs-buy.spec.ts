// Browser checks for /build-vs-buy.
//
// The page makes three promises a grep cannot check: the hero card counts the
// parts a prototype covers and the parts Superflow covers, the calculator's
// totals follow its sliders, and the layout holds on a phone. Expected numbers
// are computed from the page's own content module, so a price change moves the
// page and this spec together.
//
// Run against the local production build (default) or any deployment:
//   npx playwright test tests/quality/build-vs-buy.spec.ts
//   TOOLS_BASE_URL=https://usesuperflow.ai npx playwright test tests/quality/build-vs-buy.spec.ts

import { test, expect, type Page } from "@playwright/test";
import {
  BUILD_VS_BUY_FAQ,
  BUILD_VS_BUY_PATH,
  COST_FIELDS,
  COST_INITIAL,
  DEFAULT_PART_GROUP,
  HERO_COPY,
  PARTS,
  PART_COUNT,
  PART_GROUPS,
  PROTOTYPE_PART_COUNT,
  RUN_PAGES,
  computeCost,
  coveredLabel,
  partCountLabel,
  formatUsd,
} from "../../components/build-vs-buy-2026/content";

/** Rendered copy must never contain these (case-insensitive). */
const BANNED_IN_BODY = ["one per row", "per row", "one per line", "seamless", "verification", "website monitoring"];

const PHONE_VIEWPORTS = [
  { name: "375px", width: 375, height: 812 },
  { name: "390px", width: 390, height: 844 },
] as const;

/** The page's own copy, without the shared nav and footer. */
async function mainCopy(page: Page): Promise<string> {
  return page.locator("main").innerText();
}

/** Collects uncaught page errors for the life of the page. */
function watchPageErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on("pageerror", (err) => errors.push(err.message));
  return errors;
}

test.describe("/build-vs-buy", () => {
  test("renders one main, one h1, the 17 parts and the FAQ schema with no page errors", async ({ page }) => {
    const errors = watchPageErrors(page);

    await page.setViewportSize({ width: 1440, height: 900 });
    const response = await page.goto(BUILD_VS_BUY_PATH, { waitUntil: "domcontentloaded" });
    expect(response?.status()).toBe(200);

    await expect(page.locator("main")).toHaveCount(1);
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator("h1")).toHaveText(HERO_COPY.headline);

    await expect(page.locator("#parts li[data-part]")).toHaveCount(PARTS.length);
    for (const anchor of ["parts", "speed", "accuracy", "cost", "when-to-build", "faq"]) {
      await expect(page.locator(`#${anchor}`), `#${anchor} section`).toHaveCount(1);
    }

    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(1);

    const schemas = await page.locator('script[type="application/ld+json"]').allTextContents();
    const faqSchema = schemas.map((raw) => JSON.parse(raw)).find((schema) => schema["@type"] === "FAQPage");
    expect(faqSchema, "FAQPage JSON-LD").toBeTruthy();
    expect(faqSchema.mainEntity).toHaveLength(BUILD_VS_BUY_FAQ.length);

    const copy = (await mainCopy(page)).toLowerCase();
    for (const phrase of BANNED_IN_BODY) {
      expect(copy, `banned phrase "${phrase}"`).not.toContain(phrase);
    }
    expect(copy).not.toMatch(/[\u2013\u2014]/);

    expect(errors).toEqual([]);
  });

  test("the hero card counts a prototype's parts, then all of them for Superflow", async ({ page }) => {
    await page.goto(BUILD_VS_BUY_PATH, { waitUntil: "domcontentloaded" });

    const card = page.locator("[data-hero-stack]");
    const count = card.locator("[data-hero-stack-count]");
    const prototype = card.getByRole("button", { name: "A prototype" });
    const superflow = card.getByRole("button", { name: "Superflow" });

    await expect(count).toHaveText(coveredLabel(PROTOTYPE_PART_COUNT));
    await expect(prototype).toHaveAttribute("aria-pressed", "true");
    await expect(card.locator('[data-covered="true"]')).toHaveCount(PROTOTYPE_PART_COUNT);

    // The button is server-rendered, so a click can land before React attaches
    // its handler. Click until the card has answered.
    await expect(async () => {
      await superflow.click();
      await expect(card).toHaveAttribute("data-view", "superflow", { timeout: 1000 });
    }).toPass();

    await expect(count).toHaveText(coveredLabel(PART_COUNT));
    await expect(superflow).toHaveAttribute("aria-pressed", "true");
    await expect(card.locator('[data-covered="true"]')).toHaveCount(PART_COUNT);

    await prototype.click();
    await expect(count).toHaveText(coveredLabel(PROTOTYPE_PART_COUNT));
  });

  test("the parts map opens on the infrastructure and shows one group at a time", async ({ page }) => {
    await page.goto(BUILD_VS_BUY_PATH, { waitUntil: "domcontentloaded" });

    const explorer = page.locator("[data-parts-explorer]");
    const tabs = explorer.getByRole("tab");
    await expect(tabs).toHaveCount(PART_GROUPS.length);

    // Every part is in the HTML; only the selected group's cards are shown.
    await expect(explorer.locator("li[data-part]")).toHaveCount(PARTS.length);
    const visibleCards = explorer.locator("li[data-part]:visible");
    const inGroup = (id: string) => PARTS.filter((part) => part.group === id).length;

    await expect(explorer).toHaveAttribute("data-selected", DEFAULT_PART_GROUP);
    await expect(visibleCards).toHaveCount(inGroup(DEFAULT_PART_GROUP));

    for (const group of PART_GROUPS) {
      const tab = explorer.locator(`[data-part-tab="${group.id}"]`);
      await expect(tab).toContainText(group.label);
      await expect(tab).toContainText(partCountLabel(inGroup(group.id)));

      // The tab is server-rendered, so a click can land before React attaches
      // its handler. Click until the map has answered.
      await expect(async () => {
        await tab.click();
        await expect(explorer).toHaveAttribute("data-selected", group.id, { timeout: 1000 });
      }).toPass();

      await expect(tab).toHaveAttribute("aria-selected", "true");
      await expect(explorer.getByRole("tab", { selected: true })).toHaveCount(1);
      await expect(visibleCards).toHaveCount(inGroup(group.id));
      await expect(explorer.locator(`[data-part-group="${group.id}"]`)).toBeVisible();
    }

    // Arrow keys move along the tabs and wrap from the last to the first.
    await page.keyboard.press("ArrowRight");
    await expect(explorer).toHaveAttribute("data-selected", PART_GROUPS[0].id);
    await expect(explorer.locator(`[data-part-tab="${PART_GROUPS[0].id}"]`)).toBeFocused();
  });

  test("the calculator opens on its stated inputs and follows a slider", async ({ page }) => {
    await page.goto(BUILD_VS_BUY_PATH, { waitUntil: "domcontentloaded" });

    const calc = page.locator("[data-cost-calculator]");
    const build = calc.locator('[data-total-value="build"]');
    const buy = calc.locator('[data-total-value="buy"]');
    const start = computeCost(COST_INITIAL);

    await expect(build).toHaveText(formatUsd(start.buildYearOne));
    await expect(buy).toHaveText(formatUsd(start.buyYear));
    await expect(calc.locator('input[type="range"]')).toHaveCount(COST_FIELDS.length);

    const engineers = COST_FIELDS.find((field) => field.id === "engineers");
    const seats = COST_FIELDS.find((field) => field.id === "seats");
    if (!engineers || !seats) throw new Error("calculator fields changed: engineers and seats are expected");

    const oneMoreEngineer = computeCost({ ...COST_INITIAL, engineers: COST_INITIAL.engineers + engineers.step });
    const engineersSlider = calc.getByLabel(engineers.label);
    await expect(async () => {
      await engineersSlider.fill(String(COST_INITIAL.engineers + engineers.step));
      await expect(build).toHaveText(formatUsd(oneMoreEngineer.buildYearOne), { timeout: 1000 });
    }).toPass();
    await expect(buy).toHaveText(formatUsd(start.buyYear));
    await expect(calc.locator('[data-field-value="engineers"]')).toHaveText(
      String(COST_INITIAL.engineers + engineers.step),
    );

    const oneMoreSeat = computeCost({
      ...COST_INITIAL,
      engineers: COST_INITIAL.engineers + engineers.step,
      seats: COST_INITIAL.seats + seats.step,
    });
    await calc.getByLabel(seats.label).fill(String(COST_INITIAL.seats + seats.step));
    await expect(buy).toHaveText(formatUsd(oneMoreSeat.buyYear));
    await expect(calc.locator("[data-total-difference]")).toContainText(formatUsd(Math.abs(oneMoreSeat.difference)));
  });

  test("the run card ends on a finished run", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(BUILD_VS_BUY_PATH, { waitUntil: "domcontentloaded" });

    const run = page.locator("[data-run-card]");
    await expect(run).toHaveAttribute("data-state", "done");
    await expect(run.locator("[data-run-count]")).toHaveText(String(RUN_PAGES));

    // Every page is a tile with a result, and the tally under the grid adds up.
    const tiles = run.locator("[data-run-tile]");
    await expect(tiles).toHaveCount(RUN_PAGES);
    await expect(run.locator('[data-run-tile][data-done="true"]')).toHaveCount(RUN_PAGES);
    const issues = await run.locator('[data-run-tile][data-result="issue"]').count();
    expect(issues).toBeGreaterThan(0);
    expect(issues).toBeLessThan(RUN_PAGES / 2);
    await expect(run.locator("[data-run-issues]")).toHaveText(String(issues));
    await expect(run.locator("[data-run-clean]")).toHaveText(String(RUN_PAGES - issues));
  });

  test("Resources in the nav and the footer link to the page, and it has a Markdown copy", async ({
    page,
    request,
  }) => {
    await page.goto("/pricing", { waitUntil: "domcontentloaded" });
    await expect(page.locator(`header a[href="${BUILD_VS_BUY_PATH}"]`).first()).toBeAttached();
    await expect(page.locator(`footer a[href="${BUILD_VS_BUY_PATH}"]`).first()).toBeAttached();

    const markdown = await request.get(`${BUILD_VS_BUY_PATH}.md`, { maxRedirects: 0 });
    expect(markdown.status()).toBe(200);
    expect(markdown.headers()["content-type"]).toContain("text/markdown");
    const body = await markdown.text();
    expect(body).toMatch(/^# \S/m);
    expect(body).toContain("## Key facts");

    const sitemap = await (await request.get("/sitemap.xml")).text();
    expect(sitemap).toContain(`${BUILD_VS_BUY_PATH}</loc>`);
  });

  for (const viewport of PHONE_VIEWPORTS) {
    test(`fits a ${viewport.name} phone with no sideways scroll`, async ({ page }) => {
      const errors = watchPageErrors(page);

      await page.setViewportSize({ width: viewport.width, height: viewport.height });
      await page.goto(BUILD_VS_BUY_PATH, { waitUntil: "domcontentloaded" });
      await expect(page.locator("h1")).toBeVisible();

      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow).toBeLessThanOrEqual(1);

      // Every slider must be wide enough to drag with a thumb.
      const sliders = page.locator('[data-cost-calculator] input[type="range"]');
      for (let index = 0; index < (await sliders.count()); index += 1) {
        const box = await sliders.nth(index).boundingBox();
        expect(box?.width ?? 0, `slider ${index} width`).toBeGreaterThan(200);
      }

      expect(errors).toEqual([]);
    });
  }
});
