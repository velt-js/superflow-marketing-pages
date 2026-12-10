// Layer 2 browser quality telemetry gate for the Superflow homepage.
// Verifies real rendered DOM, geometry, landmarks, contrast, and interaction
// invariants complementing Layer 1 static checks (scripts/score-site-quality.mjs)
// and CDP performance budgets (tests/quality/site-performance.spec.ts).
//
// Run against a local production build (default) or any deployment:
//   npx playwright test tests/quality
//   TOOLS_BASE_URL=https://usesuperflow.ai npx playwright test tests/quality

import { test, expect, type Page } from "@playwright/test";

/** Unified 17-phrase banned slop list (synced with stop-slop-humanizer/SKILL.md). */
const BANNED_RENDERED = [
  "one per row",
  "per row",
  "one per line",
  "website monitoring",
  "seamless",
  "verification",
  "game-changer",
  "revolutionize",
  "supercharge",
  "unlock the power",
  "elevate your",
  "cutting-edge",
  "next-generation",
  "delve",
  "tapestry",
  "leverage our",
  "streamline your workflow",
];

const MOBILE_VIEWPORTS = [
  { name: "375px", width: 375, height: 812 },
  { name: "390px", width: 390, height: 844 },
] as const;

async function renderedBodyCopy(page: Page): Promise<string> {
  return page.evaluate(() => {
    const clone = document.body.cloneNode(true) as HTMLElement;
    clone.querySelectorAll("header, nav, footer, script, style, noscript").forEach((node) => node.remove());
    return (clone.innerText || clone.textContent || "").trim();
  });
}

test.describe("Superflow homepage quality gate", () => {
  test("passes desktop landmarks, Hero dropdown geometry, CRO, anchor integrity, and copy-voice checks", async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(err.message));

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await expect(page.locator("[data-armed]")).toBeAttached();

    // 1. Runtime health & horizontal overflow
    expect(errors).toEqual([]);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(1);

    // 2. Top-level HTML5 landmarks: single <main>, site <header> and <footer> outside <main>
    const landmarks = await page.evaluate(() => {
      const mains = Array.from(document.querySelectorAll("main"));
      const main = mains[0] ?? null;
      const siteHeader = document.querySelector("header[data-v2-nav]") ?? document.querySelector("header");
      const siteFooter = document.querySelector("footer");
      const bannerHeadersInsideMain = main
        ? Array.from(main.querySelectorAll("header")).filter((h) => !h.closest("section, article, aside, nav")).length
        : 0;
      const footersInsideMain = main ? main.querySelectorAll("footer").length : 0;
      return {
        mainCount: mains.length,
        hasSiteHeader: Boolean(siteHeader),
        hasSiteFooter: Boolean(siteFooter),
        headerInsideMain: Boolean(main && siteHeader && main.contains(siteHeader)),
        footerInsideMain: Boolean(main && siteFooter && main.contains(siteFooter)),
        bannerHeadersInsideMain,
        footersInsideMain,
      };
    });
    expect(landmarks.mainCount, "Expected exactly one <main> landmark").toBe(1);
    expect(landmarks.hasSiteHeader, "Expected top-level site <header>").toBe(true);
    expect(landmarks.hasSiteFooter, "Expected top-level site <footer>").toBe(true);
    expect(landmarks.headerInsideMain, "Site <header> must not be nested inside <main>").toBe(false);
    expect(landmarks.footerInsideMain, "Site <footer> must not be nested inside <main>").toBe(false);
    expect(landmarks.bannerHeadersInsideMain, "Top-level banner <header> must not sit inside <main>").toBe(0);
    expect(landmarks.footersInsideMain, "<footer> must not be nested inside <main>").toBe(0);

    // 3. CRO: dual-audience <title>, above-the-fold free scan + demo link, HTTPS app URLs
    const title = await page.title();
    expect(title.toLowerCase()).toContain("agenc");
    expect(title.toLowerCase()).toContain("web team");
    expect(title.length).toBeLessThanOrEqual(67);

    const heroSubmit = page.locator('section[aria-labelledby="v2-hero-heading"] button[type="submit"]').first();
    await expect(heroSubmit).toBeVisible();
    await expect(heroSubmit).toContainText("Scan a site free");
    await expect(page.locator("[data-hero-demo] a[href^='/book-demo']")).toBeVisible();

    const insecureLinks = await page.evaluate(() => {
      return Array.from(document.querySelectorAll("a[href], form[action]"))
        .map((el) => el.getAttribute("href") || el.getAttribute("action") || "")
        .filter((url) => /^http:\/\/(app\.)?usesuperflow\.(com|ai)/i.test(url));
    });
    expect(insecureLinks).toEqual([]);

    // 4. Hero "7 Agents" dropdown must cause ZERO layout shift and must NOT overlap the primary submit CTA
    const heroSection = page.locator('section[aria-labelledby="v2-hero-heading"]');
    const heroSelection = page.locator("[data-hero-selection]");
    const agentsToggle = page.locator("[data-hero-agents] button[aria-expanded]");
    const agentsPopover = page.locator("[data-hero-agents-popover]");
    const agentsList = page.locator("[data-hero-agents] ul");
    await expect(agentsToggle).toBeVisible();
    // Wait for fonts and hero entrance row animations to settle before recording baseline geometry.
    await page.evaluate(() => document.fonts.ready);
    await heroSubmit.evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)).catch(() => undefined));
    await agentsToggle.evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)).catch(() => undefined));

    const ctaBefore = await heroSubmit.boundingBox();
    const selectionBefore = await heroSelection.boundingBox();
    expect(ctaBefore, "Hero primary CTA baseline bounding box missing").not.toBeNull();
    expect(selectionBefore, "Hero selection baseline bounding box missing").not.toBeNull();

    await agentsToggle.click();
    await expect(agentsToggle).toHaveAttribute("aria-expanded", "true");
    await expect(agentsList).toBeVisible();

    await expect
      .poll(async () => (await agentsList.boundingBox())?.height ?? 0, { timeout: 2000 })
      .toBeGreaterThan(120);
    // Let the popover opacity/transform transition settle before measuring geometry.
    await page.waitForTimeout(250);

    const listBox = await agentsList.boundingBox();
    const popoverBox = await agentsPopover.boundingBox();
    const ctaAfter = await heroSubmit.boundingBox();
    const selectionAfter = await heroSelection.boundingBox();
    const heroBox = await heroSection.boundingBox();
    expect(listBox, "Expanded Hero agents list bounding box missing").not.toBeNull();
    expect(popoverBox, "Expanded Hero agents popover bounding box missing").not.toBeNull();
    expect(ctaAfter, "Hero primary CTA bounding box missing after click").not.toBeNull();
    expect(selectionAfter, "Hero selection bounding box missing after click").not.toBeNull();
    expect(heroBox, "Hero section bounding box missing").not.toBeNull();

    // Zero layout shift on CTA and selection frame
    expect(
      Math.abs(ctaAfter!.y - ctaBefore!.y),
      "Opening Hero 7 Agents shifted primary Scan CTA vertically",
    ).toBeLessThanOrEqual(0.5);
    expect(
      Math.abs(ctaAfter!.height - ctaBefore!.height),
      "Opening Hero 7 Agents changed primary Scan CTA height",
    ).toBeLessThanOrEqual(0.5);
    expect(
      Math.abs(selectionAfter!.y - selectionBefore!.y),
      "Opening Hero 7 Agents shifted HeroSelection vertically",
    ).toBeLessThanOrEqual(0.5);
    expect(
      Math.abs(selectionAfter!.height - selectionBefore!.height),
      "Opening Hero 7 Agents resized HeroSelection",
    ).toBeLessThanOrEqual(0.5);

    // Zero overlap with the primary Scan CTA (both popover card and inner list)
    const overlapX = Math.max(
      0,
      Math.min(listBox!.x + listBox!.width, ctaAfter!.x + ctaAfter!.width) - Math.max(listBox!.x, ctaAfter!.x),
    );
    const overlapY = Math.max(
      0,
      Math.min(listBox!.y + listBox!.height, ctaAfter!.y + ctaAfter!.height) - Math.max(listBox!.y, ctaAfter!.y),
    );
    expect(overlapX * overlapY, "Open Hero 7 Agents list overlaps the primary Scan CTA").toBe(0);

    const popoverOverlapX = Math.max(
      0,
      Math.min(popoverBox!.x + popoverBox!.width, ctaAfter!.x + ctaAfter!.width) -
        Math.max(popoverBox!.x, ctaAfter!.x),
    );
    const popoverOverlapY = Math.max(
      0,
      Math.min(popoverBox!.y + popoverBox!.height, ctaAfter!.y + ctaAfter!.height) -
        Math.max(popoverBox!.y, ctaAfter!.y),
    );
    expect(popoverOverlapX * popoverOverlapY, "Open Hero 7 Agents popover overlaps the primary Scan CTA").toBe(0);

    // Popover fits vertically inside hero without clipping
    expect(
      popoverBox!.y + popoverBox!.height,
      "Open Hero 7 Agents popover extends below hero clip boundary",
    ).toBeLessThanOrEqual(heroBox!.y + heroBox!.height);

    await agentsToggle.click();
    await expect(agentsToggle).toHaveAttribute("aria-expanded", "false");

    // 5. CRO: Hero audience switcher updates demo CTA, report card, and dynamic example site live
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

    // 6. Whole-page unbuilt connector check (rendered body + nav/integrations/footer DOM)
    const wholePageText = await page.evaluate(() => ({
      rendered: document.body.innerText || "",
      chromeAndGrid: Array.from(
        document.querySelectorAll('header, nav, footer, section[aria-labelledby="v2-integrations-heading"]'),
      )
        .map((el) => el.textContent || "")
        .join("\n"),
    }));
    expect(wholePageText.rendered, "Rendered page text must not list unbuilt Trello/Jira connectors").not.toMatch(
      /\b(Trello|Jira)\b/,
    );
    expect(
      wholePageText.chromeAndGrid,
      "Nav menus, integrations grid, and footer must not list unbuilt Trello/Jira connectors",
    ).not.toMatch(/\b(Trello|Jira)\b/);

    // 7. Zero broken internal #anchor links on /
    const brokenAnchors = await page.evaluate(() => {
      const links = Array.from(document.querySelectorAll<HTMLAnchorElement>('a[href^="/#"], a[href^="#"]'));
      const broken: string[] = [];
      for (const link of links) {
        const href = link.getAttribute("href") || "";
        const hashIdx = href.indexOf("#");
        const targetId = hashIdx >= 0 ? decodeURIComponent(href.slice(hashIdx + 1)) : "";
        if (!targetId || !document.getElementById(targetId)) {
          broken.push(`${(link.textContent || "").trim()} -> ${href}`);
        }
      }
      return broken;
    });
    expect(brokenAnchors, "Broken internal #anchor link(s) found on /").toEqual([]);

    // 8. Design: Busywork heading is visible (not sr-only) and flow rail has 3 stages
    const headingBox = await page.locator("#busywork-heading").boundingBox();
    expect(headingBox).not.toBeNull();
    expect(headingBox!.width).toBeGreaterThan(40);
    expect(headingBox!.height).toBeGreaterThan(10);
    await expect(page.locator("#busywork [data-step-item]")).toHaveCount(3);

    // 9. Stop-Slop: zero em/en dashes and zero banned phrases in rendered body text
    const body = await renderedBodyCopy(page);
    expect(body).not.toMatch(/[\u2014\u2013]/);
    const lower = body.toLowerCase();
    for (const phrase of BANNED_RENDERED) {
      expect(lower, `Banned phrase "${phrase}" appeared in rendered homepage body`).not.toContain(phrase);
    }
  });

  test("pins Modern 1 sticky horizontal stepper across chapters with zero SVG ticks", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await expect(page.locator("[data-armed]")).toBeAttached();

    const navHeader = page.locator("header[data-v2-nav]");
    const bookDemoCta = navHeader.getByRole("link", { name: "Book demo", exact: true });
    const scanFreeCta = navHeader.getByRole("link", { name: "Scan free", exact: true });
    await expect(bookDemoCta).toHaveAttribute("href", "/book-demo");
    await expect(scanFreeCta).toHaveAttribute("href", "https://app.usesuperflow.com");
    await expect(navHeader.getByRole("link", { name: "Get Started", exact: true })).toHaveCount(0);

    const stepper = page.locator('nav[aria-label="How Superflow works"]');
    await expect(stepper).toBeAttached();
    await expect(stepper.locator("button[data-step-id]")).toHaveCount(4);
    await expect(stepper.locator("a")).toHaveCount(0);
    await expect(stepper.locator("svg")).toHaveCount(0);

    const stepLabels = await stepper.locator("button[data-step-id]").evaluateAll((buttons) =>
      buttons.map((btn) =>
        Array.from(btn.querySelectorAll("span"))
          .filter((span) => span.childElementCount === 0 && Boolean(span.textContent?.trim()))
          .map((span) => span.textContent!.trim())
          .join(" "),
      ),
    );
    expect(stepLabels).toEqual([
      "1A. Review with agents",
      "1B. Review with team & clients",
      "2. Monitor",
      "3. Fix with MCP",
    ]);

    // Scroll to #after-launch and verify stepper pins beneath the 64px nav and activates step "2".
    await page.evaluate(() => {
      const target = document.getElementById("after-launch");
      if (!target) return;
      const top = window.scrollY + target.getBoundingClientRect().top - 130;
      window.scrollTo({ top: Math.round(top), behavior: "instant" });
    });

    const stepTwo = stepper.locator('button[data-step-id="2"]');
    await expect(stepTwo).toHaveAttribute("data-state", "current", { timeout: 3000 });
    await expect(bookDemoCta).toBeVisible();
    await expect(scanFreeCta).toBeVisible();

    await expect
      .poll(
        async () => {
          const box = await stepper.boundingBox();
          return box ? Math.round(box.y) : 9999;
        },
        { timeout: 2000 },
      )
      .toBeLessThanOrEqual(68);
  });

  test("renders Section 1A 2x2 bento triggers and Section 2 visual diff with zero layout shift on interaction", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await page.evaluate(() => document.fonts.ready);

    // 1. Section 1A: 2x2 Bento Grid with Trigger as the 4th card and zero bottom captions
    const beforeSection = page.locator("#before-handoff");
    const beforeTitles = await beforeSection.locator("article h3").allTextContents();
    expect(beforeTitles.map((t) => t.trim())).toEqual([
      "Built-in QA agents.",
      "Your own rules.",
      "You decide.",
      "Trigger from anywhere.",
    ]);
    await expect(beforeSection).not.toContainText("A first scan of");
    await expect(page.locator("#human-review")).not.toContainText("joins as a guest");

    await beforeSection.scrollIntoViewIfNeeded();
    const triggerCard = beforeSection.locator("article").nth(3);
    const triggerButtons = triggerCard.locator("button[aria-pressed]");
    await expect(triggerButtons).toHaveCount(6);

    const beforeHeightBaseline = (await beforeSection.boundingBox())!.height;
    const triggerCardBaseline = (await triggerCard.boundingBox())!.height;

    const triggerCount = await triggerButtons.count();
    for (let i = 0; i < triggerCount; i += 1) {
      await triggerButtons.nth(i).click();
      await expect(triggerButtons.nth(i)).toHaveAttribute("aria-pressed", "true");
      const sectionHeight = (await beforeSection.boundingBox())!.height;
      const cardHeight = (await triggerCard.boundingBox())!.height;
      expect(
        Math.abs(sectionHeight - beforeHeightBaseline),
        `Section 1A shifted height on trigger click #${i}`,
      ).toBeLessThanOrEqual(1);
      expect(
        Math.abs(cardHeight - triggerCardBaseline),
        `Trigger card shifted height on trigger click #${i}`,
      ).toBeLessThanOrEqual(1);
    }

    // 2. Section 2: Monitor Visual Change History & Diff below the 3 cards with zero layout shift
    const afterSection = page.locator("#after-launch");
    await expect(afterSection).toContainText("Visual change history.");
    await expect(afterSection).toContainText("lumieremedspa.com/book");
    await afterSection.scrollIntoViewIfNeeded();

    const afterHeightBaseline = (await afterSection.boundingBox())!.height;
    const v14Btn = afterSection.getByRole("button", { name: /v14/i });
    const v13Btn = afterSection.getByRole("button", { name: /v13/i });
    const v12Btn = afterSection.getByRole("button", { name: /v12/i });

    await v13Btn.click();
    await expect(afterSection).toContainText("0 regressions");
    expect(
      Math.abs((await afterSection.boundingBox())!.height - afterHeightBaseline),
      "Section 2 shifted height when selecting v13",
    ).toBeLessThanOrEqual(1);

    await v12Btn.click();
    await expect(afterSection).toContainText("HTTP 404");
    expect(
      Math.abs((await afterSection.boundingBox())!.height - afterHeightBaseline),
      "Section 2 shifted height when selecting v12",
    ).toBeLessThanOrEqual(1);

    await v14Btn.click();
    const highlightBtn = afterSection.getByRole("button", { name: "Highlight diff", exact: true });
    const splitBtn = afterSection.getByRole("button", { name: "Split", exact: true });
    await highlightBtn.click();
    await expect(afterSection.locator('[role="slider"]')).toHaveCount(0);
    expect(
      Math.abs((await afterSection.boundingBox())!.height - afterHeightBaseline),
      "Section 2 shifted height when switching to Highlight diff",
    ).toBeLessThanOrEqual(1);

    await splitBtn.click();
    await expect(afterSection.locator('[role="slider"]')).toBeVisible();
    expect(
      Math.abs((await afterSection.boundingBox())!.height - afterHeightBaseline),
      "Section 2 shifted height when switching back to Split",
    ).toBeLessThanOrEqual(1);

    // 3. Hero audience toggle dynamically updates top navbar Book demo CTA, Section 1A Trigger domain, and Section 2 Diff path
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    await page.getByRole("button", { name: "Web teams", exact: true }).click();
    await expect(page.locator("header[data-v2-nav]").getByRole("link", { name: "Book demo", exact: true })).toHaveAttribute(
      "href",
      "/book-demo?segment=web-teams",
    );
    await expect(triggerCard).toContainText("meridiancloud.com");
    await expect(afterSection).toContainText("meridiancloud.com/pricing");

    // 4. Integrations Hub-and-Spoke Flow Diagram keeps existing header copy and zero layout shift on tool selection
    const integrationsSection = page.locator('section[aria-labelledby="v2-integrations-heading"]');
    await expect(integrationsSection).toContainText("Works with your existing tools.");
    await expect(integrationsSection).toContainText("Two-way sync with your stack, plus webhooks and a REST API.");
    await integrationsSection.scrollIntoViewIfNeeded();

    const intButtons = integrationsSection.locator("button[aria-pressed]");
    await expect(intButtons).toHaveCount(21);
    const intHeightBaseline = (await integrationsSection.boundingBox())!.height;

    for (const label of ["Webflow", "Wix", "Next.js", "Slack", "Asana", "GitHub", "Vercel", "Claude (MCP)"]) {
      const btn = integrationsSection.getByRole("button", { name: label, exact: true });
      await btn.click();
      await expect(btn).toHaveAttribute("aria-pressed", "true");
      const currentHeight = (await integrationsSection.boundingBox())!.height;
      expect(
        Math.abs(currentHeight - intHeightBaseline),
        `Integrations section shifted height after selecting ${label}`,
      ).toBeLessThanOrEqual(1);
    }
  });

  test("meets computed WCAG 2.1 AA contrast across key typography and visible text", async ({ page }) => {
    // Emulate reduced motion so Reveal sections and the Busywork final summary pill
    // render in their settled resting state with production colors and zero fade races.
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await page.evaluate(() => document.fonts.ready);

    const audit = await page.evaluate(() => {
      type RGBA = [number, number, number, number];
      type RGB = [number, number, number];

      const canvas = document.createElement("canvas");
      canvas.width = 1;
      canvas.height = 1;
      const ctx = canvas.getContext("2d", { willReadFrequently: true });

      function parseCssColor(value: string): RGBA | null {
        const trimmed = value.trim();
        if (!trimmed || trimmed === "transparent") return [0, 0, 0, 0];

        const rgbMatch = trimmed.match(
          /^rgba?\(\s*([0-9.]+)\s*[,\s]\s*([0-9.]+)\s*[,\s]\s*([0-9.]+)(?:\s*[,/]\s*([0-9.]+%?))?\s*\)$/i,
        );
        if (rgbMatch) {
          const aRaw = rgbMatch[4];
          const a = aRaw ? (aRaw.endsWith("%") ? parseFloat(aRaw) / 100 : parseFloat(aRaw)) : 1;
          return [parseFloat(rgbMatch[1]), parseFloat(rgbMatch[2]), parseFloat(rgbMatch[3]), a];
        }

        const srgbMatch = trimmed.match(
          /^color\(srgb\s+([0-9.]+)\s+([0-9.]+)\s+([0-9.]+)(?:\s*\/\s*([0-9.]+%?))?\s*\)$/i,
        );
        if (srgbMatch) {
          const aRaw = srgbMatch[4];
          const a = aRaw ? (aRaw.endsWith("%") ? parseFloat(aRaw) / 100 : parseFloat(aRaw)) : 1;
          return [
            parseFloat(srgbMatch[1]) * 255,
            parseFloat(srgbMatch[2]) * 255,
            parseFloat(srgbMatch[3]) * 255,
            a,
          ];
        }

        if (ctx) {
          ctx.clearRect(0, 0, 1, 1);
          ctx.fillStyle = "rgba(0, 0, 0, 0)";
          ctx.fillStyle = trimmed;
          ctx.fillRect(0, 0, 1, 1);
          const data = ctx.getImageData(0, 0, 1, 1).data;
          return [data[0], data[1], data[2], data[3] / 255];
        }
        return null;
      }

      function overRgba(top: RGBA, bot: RGBA): RGBA {
        const ta = Math.max(0, Math.min(1, top[3]));
        const ba = Math.max(0, Math.min(1, bot[3]));
        const outA = ta + ba * (1 - ta);
        if (outA <= 0) return [0, 0, 0, 0];
        return [
          (top[0] * ta + bot[0] * ba * (1 - ta)) / outA,
          (top[1] * ta + bot[1] * ba * (1 - ta)) / outA,
          (top[2] * ta + bot[2] * ba * (1 - ta)) / outA,
          outA,
        ];
      }

      function relativeLuminance(rgb: RGB): number {
        const channels = rgb.map((c) => {
          const v = Math.max(0, Math.min(255, c)) / 255;
          return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
        });
        return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
      }

      function contrastRatio(a: RGB, b: RGB): number {
        const lA = relativeLuminance(a);
        const lB = relativeLuminance(b);
        return (Math.max(lA, lB) + 0.05) / (Math.min(lA, lB) + 0.05);
      }

      function formatRgb(rgb: RGB): string {
        return `rgb(${Math.round(rgb[0])}, ${Math.round(rgb[1])}, ${Math.round(rgb[2])})`;
      }

      function describeElement(el: Element): string {
        const tag = el.tagName.toLowerCase();
        const id = el.id ? `#${el.id}` : "";
        const aria = el.getAttribute("aria-label") ? `[aria-label="${el.getAttribute("aria-label")}"]` : "";
        const section = el.closest("section[id], footer, header, nav[aria-label]");
        const prefix = section
          ? section.id
            ? `#${section.id} `
            : `${section.tagName.toLowerCase()}${section.getAttribute("aria-label") ? `[aria-label="${section.getAttribute("aria-label")}"]` : ""} `
          : "";
        return `${prefix}${tag}${id}${aria}`;
      }

      function hasDirectText(el: Element): boolean {
        return Array.from(el.childNodes).some(
          (node) => node.nodeType === Node.TEXT_NODE && Boolean(node.textContent && node.textContent.trim().length > 0),
        );
      }

      function evaluateElement(el: Element) {
        if (el.closest('[aria-hidden="true"], script, style, noscript, svg, template, [data-decision="reject"]')) {
          return null;
        }
        const rect = el.getBoundingClientRect();
        if (rect.width <= 2 || rect.height <= 2) return null;

        const cs = window.getComputedStyle(el);
        if (cs.display === "none" || cs.visibility === "hidden") return null;
        if (cs.clip === "rect(0px, 0px, 0px, 0px)" || cs.clipPath === "inset(50%)") return null;

        const parsedFg = parseCssColor(cs.color);
        if (!parsedFg) return null;
        const elBg = parseCssColor(cs.backgroundColor) ?? ([0, 0, 0, 0] as RGBA);
        const elOpRaw = Number.parseFloat(cs.opacity);
        const elOp = Number.isFinite(elOpRaw) ? elOpRaw : 1;

        let chainOpacity = elOp;
        let bgPixel: RGBA = [elBg[0], elBg[1], elBg[2], elBg[3] * elOp];
        const fgOverElBg = overRgba(parsedFg, elBg);
        let fgPixel: RGBA = [fgOverElBg[0], fgOverElBg[1], fgOverElBg[2], fgOverElBg[3] * elOp];

        // Walk up the ancestor chain applying each ancestor's background and group opacity.
        let cur: Element | null = el.parentElement;
        while (cur) {
          const nodeStyle = window.getComputedStyle(cur);
          if (nodeStyle.display === "none" || nodeStyle.visibility === "hidden") return null;
          const opRaw = Number.parseFloat(nodeStyle.opacity);
          const op = Number.isFinite(opRaw) ? opRaw : 1;
          chainOpacity *= op;
          if (chainOpacity < 0.05) return null;

          const nodeBg = parseCssColor(nodeStyle.backgroundColor) ?? ([0, 0, 0, 0] as RGBA);
          bgPixel = overRgba(bgPixel, nodeBg);
          fgPixel = overRgba(fgPixel, nodeBg);
          bgPixel = [bgPixel[0], bgPixel[1], bgPixel[2], bgPixel[3] * op];
          fgPixel = [fgPixel[0], fgPixel[1], fgPixel[2], fgPixel[3] * op];
          cur = cur.parentElement;
        }

        if (chainOpacity < 0.05) return null;

        const whiteCanvas: RGBA = [255, 255, 255, 1];
        const finalBg = overRgba(bgPixel, whiteCanvas);
        const finalFg = overRgba(fgPixel, whiteCanvas);
        const bg: RGB = [finalBg[0], finalBg[1], finalBg[2]];
        const fg: RGB = [finalFg[0], finalFg[1], finalFg[2]];

        const fontSize = Number.parseFloat(cs.fontSize) || 16;
        const fontWeight = Number.parseInt(cs.fontWeight, 10) || 400;
        const isLarge = fontSize >= 24 || (fontSize >= 18.66 && fontWeight >= 700);
        const required = isLarge ? 3.0 : 4.5;
        const ratio = Number(contrastRatio(fg, bg).toFixed(2));
        const text = (el.textContent || "").trim().replace(/\s+/g, " ").slice(0, 60);

        return {
          selector: describeElement(el),
          text,
          ratio,
          required,
          pass: ratio >= required,
          fg: formatRgb(fg),
          bg: formatRgb(bg),
          fontSize,
          fontWeight,
        };
      }

      // 1. General walk across visible non-decorative text elements in main, nav, and footer.
      const seen = new Set<Element>();
      const containers = Array.from(document.querySelectorAll("main, nav, footer"));
      const failures: Array<NonNullable<ReturnType<typeof evaluateElement>>> = [];
      let checkedCount = 0;

      for (const rootEl of containers) {
        const nodes = [rootEl, ...Array.from(rootEl.querySelectorAll("*"))];
        for (const el of nodes) {
          if (seen.has(el)) continue;
          seen.add(el);
          if (!hasDirectText(el)) continue;
          const result = evaluateElement(el);
          if (!result) continue;
          checkedCount += 1;
          if (!result.pass) failures.push(result);
        }
      }

      // 2. Explicit spot-checks for key typography targets (fail-closed if any selector resolves 0).
      const keyGroups: Record<string, Element[]> = {
        testimonialRolesAndAskSmallPrint: [
          ...Array.from(document.querySelectorAll('section[aria-labelledby="v2-testimonials-heading"] figcaption span')),
          ...Array.from(document.querySelectorAll("#ask p")).filter((el) => /no credit card/i.test(el.textContent || "")),
        ].filter(hasDirectText),
        faqSecondaryIntro: Array.from(document.querySelectorAll('section[aria-labelledby="v2-faq-heading"] p')).filter(
          (el) => /have questions/i.test(el.textContent || ""),
        ),
        footerLinksAndLegal: [
          ...Array.from(document.querySelectorAll('footer nav[aria-label="Footer"] a')),
          ...Array.from(document.querySelectorAll("footer p")).filter((el) => /superflow/i.test(el.textContent || "")),
          ...Array.from(document.querySelectorAll("footer p a")),
        ].filter(hasDirectText),
        recheckSummaryPill: Array.from(document.querySelectorAll("#busywork [data-summary]")).filter(hasDirectText),
        stickyStepperSteps: Array.from(document.querySelectorAll('nav[aria-label="How Superflow works"] button span')).filter(
          hasDirectText,
        ),
      };

      const keyGroupResults: Record<
        string,
        { checked: number; minRatio: number | null; failures: Array<NonNullable<ReturnType<typeof evaluateElement>>> }
      > = {};

      for (const [groupName, elements] of Object.entries(keyGroups)) {
        const evaluated = elements
          .map(evaluateElement)
          .filter((item): item is NonNullable<ReturnType<typeof evaluateElement>> => Boolean(item));
        const minRatio = evaluated.length ? Math.min(...evaluated.map((item) => item.ratio)) : null;
        keyGroupResults[groupName] = {
          checked: evaluated.length,
          minRatio,
          failures: evaluated.filter((item) => !item.pass),
        };
      }

      return { checkedCount, failures, keyGroupResults };
    });

    expect(audit.checkedCount, "Contrast walker should audit visible text across main, nav, and footer").toBeGreaterThanOrEqual(
      40,
    );

    for (const [groupName, group] of Object.entries(audit.keyGroupResults)) {
      expect(group.checked, `Key contrast group "${groupName}" resolved 0 visible elements`).toBeGreaterThan(0);
      expect(
        group.failures,
        `WCAG AA contrast failure in key group "${groupName}": ${JSON.stringify(group.failures)}`,
      ).toEqual([]);
    }

    expect(
      audit.failures,
      `WCAG 2.1 AA contrast failures in main/nav/footer: ${JSON.stringify(audit.failures.slice(0, 10), null, 2)}`,
    ).toEqual([]);
  });

  for (const vp of MOBILE_VIEWPORTS) {
    test(`passes mobile ${vp.name} overflow and consistent light-theme checks`, async ({ page }) => {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto("/", { waitUntil: "domcontentloaded" });
      await expect(page.locator("[data-armed]")).toBeAttached();

      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow).toBeLessThanOrEqual(1);

      // Opening Hero "7 Agents" on narrow mobile keeps 0px horizontal overflow, zero shift, zero overlap, and zero clipping
      const cookieDecline = page.locator("button", { hasText: "Decline" });
      if (await cookieDecline.isVisible().catch(() => false)) {
        await cookieDecline.click();
        await page.waitForTimeout(150);
      }
      const heroSection = page.locator('section[aria-labelledby="v2-hero-heading"]');
      const heroSubmit = heroSection.locator('button[type="submit"]').first();
      const agentsToggle = page.locator("[data-hero-agents] button[aria-expanded]");
      const agentsPopover = page.locator("[data-hero-agents-popover]");
      await page.evaluate(() => document.fonts.ready);
      await heroSubmit.evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)).catch(() => undefined));
      await agentsToggle.evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)).catch(() => undefined));

      const readDocRect = () =>
        heroSubmit.evaluate((el) => {
          const r = el.getBoundingClientRect();
          return { docY: r.top + window.scrollY, height: r.height };
        });

      const ctaBefore = await readDocRect();
      await agentsToggle.click();
      await expect(agentsToggle).toHaveAttribute("aria-expanded", "true");
      await expect(agentsPopover).toBeVisible();
      await page.waitForTimeout(250);

      const overflowOpen = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflowOpen, `Mobile ${vp.name} overflowed horizontally with 7 Agents open`).toBeLessThanOrEqual(1);

      const ctaAfterDoc = await readDocRect();
      const ctaAfter = await heroSubmit.boundingBox();
      const popoverBox = await agentsPopover.boundingBox();
      const heroBox = await heroSection.boundingBox();
      expect(ctaAfter).not.toBeNull();
      expect(popoverBox).not.toBeNull();
      expect(heroBox).not.toBeNull();
      expect(Math.abs(ctaAfterDoc.docY - ctaBefore.docY)).toBeLessThanOrEqual(0.5);
      expect(Math.abs(ctaAfterDoc.height - ctaBefore.height)).toBeLessThanOrEqual(0.5);
      const mobOverlapX = Math.max(
        0,
        Math.min(popoverBox!.x + popoverBox!.width, ctaAfter!.x + ctaAfter!.width) -
          Math.max(popoverBox!.x, ctaAfter!.x),
      );
      const mobOverlapY = Math.max(
        0,
        Math.min(popoverBox!.y + popoverBox!.height, ctaAfter!.y + ctaAfter!.height) -
          Math.max(popoverBox!.y, ctaAfter!.y),
      );
      expect(mobOverlapX * mobOverlapY, `Mobile ${vp.name} 7 Agents popover overlapped primary CTA`).toBe(0);
      expect(
        popoverBox!.y + popoverBox!.height,
        `Mobile ${vp.name} 7 Agents popover clipped at bottom of hero`,
      ).toBeLessThanOrEqual(heroBox!.y + heroBox!.height);

      await agentsToggle.click();
      await expect(agentsToggle).toHaveAttribute("aria-expanded", "false");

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
  }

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
