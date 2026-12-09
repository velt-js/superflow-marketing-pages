// Automated browser performance gate (CPU, memory, scroll smoothness, and load
// budgets) using Chromium DevTools Protocol (CDP).
//
// Guards against regressions in:
//   1. Idle CPU burn (off-screen or main-thread CSS animations triggering 60fps
//      RecalcStyle passes at rest or in the footer).
//   2. Scroll CPU & style invalidation (CSS custom properties cascading across
//      large DOM subtrees on scroll).
//   3. Memory & GPU canvas bloat (hidden full-viewport canvases, JS heap leaks).
//   4. Initial payload & DOM bloat (preloaded unused fonts, duplicate nav DOM,
//      synchronous analytics chunks on initial hydration).
//
// Run locally:
//   npm run test:perf
//   TOOLS_BASE_URL=http://127.0.0.1:3215 npm run test:perf

import fs from "node:fs";
import { test, expect } from "@playwright/test";

type CdpMetric = { name: string; value: number };

function toMetricMap(metrics: CdpMetric[]): Record<string, number> {
  const out: Record<string, number> = {};
  for (const metric of metrics) out[metric.name] = metric.value;
  return out;
}

function toMs(seconds: number | undefined): number {
  return Math.round((seconds || 0) * 1000);
}

function toMB(bytes: number | undefined): number {
  return Number(((bytes || 0) / (1024 * 1024)).toFixed(2));
}

function toKB(bytes: number | undefined): number {
  return Math.round((bytes || 0) / 1024);
}

const BUDGETS = {
  maxDomNodes: 2800,
  maxLocalJsKB: 1550,
  maxLocalFontKB: 200,
  maxCls: 0.05,
  maxTbtMs: 650,
  maxHeapMB: 35,
  maxHeapLeakMB: 12,
  maxCanvasPixelsAtRest: 100_000,
  maxIdleStyleRecalcs: 25,
  maxIdleTaskMs: 280,
  maxScrollStyleRecalcMs: 1800,
  maxScrollLayoutMs: 450,
  maxScrollScriptMs: 900,
};

test.describe("Superflow homepage performance budgets", () => {
  test("meets load, idle CPU, scroll CPU, and memory budgets on desktop", async ({
    page,
    context,
    baseURL,
  }) => {
    const origin = baseURL ? new URL(baseURL).origin : "http://127.0.0.1:3210";

    // Isolate first-party performance by aborting third-party origins so CI
    // budgets measure our own bundle, DOM, CSS, and scroll handlers cleanly.
    await page.route("**/*", (route) => {
      const url = route.request().url();
      if (url.startsWith(origin) || url.startsWith("data:") || url.startsWith("blob:")) {
        return route.continue();
      }
      return route.abort();
    });

    let localJsBytes = 0;
    let localFontBytes = 0;
    let localTotalBytes = 0;
    page.on("response", async (response) => {
      if (!response.url().startsWith(origin)) return;
      const resourceType = response.request().resourceType();
      try {
        const body = await response.body();
        localTotalBytes += body.length;
        if (resourceType === "script") localJsBytes += body.length;
        else if (resourceType === "font") localFontBytes += body.length;
      } catch {
        // Ignore empty or redirected bodies.
      }
    });

    await page.addInitScript(() => {
      const win = window as unknown as {
        __sfPerf: {
          longTasks: Array<{ dur: number }>;
          cls: number;
          lcp: number;
          fcp: number;
        };
      };
      win.__sfPerf = { longTasks: [], cls: 0, lcp: 0, fcp: 0 };

      try {
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            win.__sfPerf.longTasks.push({ dur: Math.round(entry.duration) });
          }
        }).observe({ type: "longtask", buffered: true });
      } catch {}

      try {
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries() as Array<
            PerformanceEntry & { hadRecentInput?: boolean; value?: number }
          >) {
            if (!entry.hadRecentInput && typeof entry.value === "number") {
              win.__sfPerf.cls += entry.value;
            }
          }
        }).observe({ type: "layout-shift", buffered: true });
      } catch {}

      try {
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            win.__sfPerf.lcp = Math.round(entry.startTime);
          }
        }).observe({ type: "largest-contentful-paint", buffered: true });
      } catch {}

      try {
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            if (entry.name === "first-contentful-paint") {
              win.__sfPerf.fcp = Math.round(entry.startTime);
            }
          }
        }).observe({ type: "paint", buffered: true });
      } catch {}
    });

    const cdp = await context.newCDPSession(page);
    await cdp.send("Performance.enable");

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await expect(page.locator("[data-armed]")).toBeAttached();
    await page.waitForTimeout(800);

    const loadMetrics = toMetricMap((await cdp.send("Performance.getMetrics")).metrics);
    const loadStats = await page.evaluate(() => {
      const win = window as unknown as {
        __sfPerf: {
          longTasks: Array<{ dur: number }>;
          cls: number;
          lcp: number;
          fcp: number;
        };
      };
      const canvases = Array.from(document.querySelectorAll("canvas")).map((canvas) => ({
        w: canvas.width,
        h: canvas.height,
        pixels: canvas.width * canvas.height,
      }));
      return {
        fcpMs: win.__sfPerf.fcp,
        lcpMs: win.__sfPerf.lcp,
        cls: Number(win.__sfPerf.cls.toFixed(4)),
        tbtMs: win.__sfPerf.longTasks.reduce((sum, task) => sum + Math.max(0, task.dur - 50), 0),
        domNodes: document.querySelectorAll("*").length,
        canvases,
      };
    });

    // 1. Idle CPU at top of page (1.5s)
    const idleTopStart = toMetricMap((await cdp.send("Performance.getMetrics")).metrics);
    await page.waitForTimeout(1500);
    const idleTopEnd = toMetricMap((await cdp.send("Performance.getMetrics")).metrics);

    // 2. Full-page scroll sweep (70 incremental steps across full scrollHeight)
    const scrollStart = toMetricMap((await cdp.send("Performance.getMetrics")).metrics);
    const totalScrollHeight = await page.evaluate(
      () => document.documentElement.scrollHeight - window.innerHeight,
    );
    const STEPS = 70;
    let peakHeapBytes = scrollStart.JSHeapUsedSize || 0;
    for (let step = 1; step <= STEPS; step += 1) {
      const targetY = Math.round((totalScrollHeight * step) / STEPS);
      await page.evaluate((y) => window.scrollTo(0, y), targetY);
      await page.waitForTimeout(24);
      if (step % 10 === 0) {
        const snapshot = toMetricMap((await cdp.send("Performance.getMetrics")).metrics);
        if ((snapshot.JSHeapUsedSize || 0) > peakHeapBytes) {
          peakHeapBytes = snapshot.JSHeapUsedSize || 0;
        }
      }
    }
    await page.waitForTimeout(300);
    const scrollEnd = toMetricMap((await cdp.send("Performance.getMetrics")).metrics);

    // 3. Idle CPU at bottom of page / footer (1.5s)
    const idleBottomStart = toMetricMap((await cdp.send("Performance.getMetrics")).metrics);
    await page.waitForTimeout(1500);
    const idleBottomEnd = toMetricMap((await cdp.send("Performance.getMetrics")).metrics);

    const clsAfterScroll = await page.evaluate(() => {
      const win = window as unknown as { __sfPerf: { cls: number } };
      return Number(win.__sfPerf.cls.toFixed(4));
    });

    const summary = {
      domNodes: loadStats.domNodes,
      localTotalKB: toKB(localTotalBytes),
      localJsKB: toKB(localJsBytes),
      localFontKB: toKB(localFontBytes),
      fcpMs: loadStats.fcpMs,
      lcpMs: loadStats.lcpMs,
      tbtMs: loadStats.tbtMs,
      cls: clsAfterScroll,
      heapLoadMB: toMB(loadMetrics.JSHeapUsedSize),
      heapPeakMB: toMB(peakHeapBytes),
      heapEndMB: toMB(scrollEnd.JSHeapUsedSize),
      heapDeltaMB: Number((toMB(scrollEnd.JSHeapUsedSize) - toMB(scrollStart.JSHeapUsedSize)).toFixed(2)),
      maxCanvasPixelsAtRest: loadStats.canvases.reduce((max, c) => Math.max(max, c.pixels), 0),
      idleTopTaskMs: toMs(idleTopEnd.TaskDuration - idleTopStart.TaskDuration),
      idleTopStyleRecalcs: (idleTopEnd.RecalcStyleCount || 0) - (idleTopStart.RecalcStyleCount || 0),
      idleBottomTaskMs: toMs(idleBottomEnd.TaskDuration - idleBottomStart.TaskDuration),
      idleBottomStyleRecalcs:
        (idleBottomEnd.RecalcStyleCount || 0) - (idleBottomStart.RecalcStyleCount || 0),
      scrollTaskMs: toMs(scrollEnd.TaskDuration - scrollStart.TaskDuration),
      scrollStyleRecalcMs: toMs(scrollEnd.RecalcStyleDuration - scrollStart.RecalcStyleDuration),
      scrollStyleRecalcCount: (scrollEnd.RecalcStyleCount || 0) - (scrollStart.RecalcStyleCount || 0),
      scrollLayoutMs: toMs(scrollEnd.LayoutDuration - scrollStart.LayoutDuration),
      scrollScriptMs: toMs(scrollEnd.ScriptDuration - scrollStart.ScriptDuration),
    };

    const markdown = [
      "## Homepage Performance Gate (CDP)",
      "",
      "| Metric | Measured | Budget | Status |",
      "| --- | ---: | ---: | :---: |",
      `| DOM nodes | ${summary.domNodes} | <= ${BUDGETS.maxDomNodes} | ${summary.domNodes <= BUDGETS.maxDomNodes ? "PASS" : "FAIL"} |`,
      `| First-party JS (uncompressed) | ${summary.localJsKB} KB | <= ${BUDGETS.maxLocalJsKB} KB | ${summary.localJsKB <= BUDGETS.maxLocalJsKB ? "PASS" : "FAIL"} |`,
      `| First-party fonts | ${summary.localFontKB} KB | <= ${BUDGETS.maxLocalFontKB} KB | ${summary.localFontKB <= BUDGETS.maxLocalFontKB ? "PASS" : "FAIL"} |`,
      `| FCP / LCP | ${summary.fcpMs} ms / ${summary.lcpMs} ms | info | INFO |`,
      `| Total Blocking Time (TBT) | ${summary.tbtMs} ms | <= ${BUDGETS.maxTbtMs} ms | ${summary.tbtMs <= BUDGETS.maxTbtMs ? "PASS" : "FAIL"} |`,
      `| Cumulative Layout Shift (CLS) | ${summary.cls} | <= ${BUDGETS.maxCls} | ${summary.cls <= BUDGETS.maxCls ? "PASS" : "FAIL"} |`,
      `| Idle Top (1.5s) CPU / Style recalcs | ${summary.idleTopTaskMs} ms / ${summary.idleTopStyleRecalcs} | <= ${BUDGETS.maxIdleTaskMs} ms / <= ${BUDGETS.maxIdleStyleRecalcs} | ${summary.idleTopTaskMs <= BUDGETS.maxIdleTaskMs && summary.idleTopStyleRecalcs <= BUDGETS.maxIdleStyleRecalcs ? "PASS" : "FAIL"} |`,
      `| Idle Footer (1.5s) CPU / Style recalcs | ${summary.idleBottomTaskMs} ms / ${summary.idleBottomStyleRecalcs} | <= ${BUDGETS.maxIdleTaskMs} ms / <= ${BUDGETS.maxIdleStyleRecalcs} | ${summary.idleBottomTaskMs <= BUDGETS.maxIdleTaskMs && summary.idleBottomStyleRecalcs <= BUDGETS.maxIdleStyleRecalcs ? "PASS" : "FAIL"} |`,
      `| Full Scroll (70 steps) Style recalc | ${summary.scrollStyleRecalcMs} ms (${summary.scrollStyleRecalcCount}x) | <= ${BUDGETS.maxScrollStyleRecalcMs} ms | ${summary.scrollStyleRecalcMs <= BUDGETS.maxScrollStyleRecalcMs ? "PASS" : "FAIL"} |`,
      `| Full Scroll Layout / Script | ${summary.scrollLayoutMs} ms / ${summary.scrollScriptMs} ms | <= ${BUDGETS.maxScrollLayoutMs} ms / <= ${BUDGETS.maxScrollScriptMs} ms | ${summary.scrollLayoutMs <= BUDGETS.maxScrollLayoutMs && summary.scrollScriptMs <= BUDGETS.maxScrollScriptMs ? "PASS" : "FAIL"} |`,
      `| JS Heap Peak / Leak Delta | ${summary.heapPeakMB} MB / ${summary.heapDeltaMB} MB | <= ${BUDGETS.maxHeapMB} MB / <= ${BUDGETS.maxHeapLeakMB} MB | ${summary.heapPeakMB <= BUDGETS.maxHeapMB && summary.heapDeltaMB <= BUDGETS.maxHeapLeakMB ? "PASS" : "FAIL"} |`,
      `| Hidden Canvas Pixels at Rest | ${summary.maxCanvasPixelsAtRest} px | <= ${BUDGETS.maxCanvasPixelsAtRest} px | ${summary.maxCanvasPixelsAtRest <= BUDGETS.maxCanvasPixelsAtRest ? "PASS" : "FAIL"} |`,
      "",
    ].join("\n");

    console.log(`\n${markdown}`);
    if (process.env.GITHUB_STEP_SUMMARY) {
      fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${markdown}\n`);
    }

    expect(summary.domNodes, "DOM node count exceeded budget").toBeLessThanOrEqual(BUDGETS.maxDomNodes);
    expect(summary.localJsKB, "First-party JS transfer exceeded budget").toBeLessThanOrEqual(BUDGETS.maxLocalJsKB);
    expect(summary.localFontKB, "First-party font preload exceeded budget").toBeLessThanOrEqual(BUDGETS.maxLocalFontKB);
    expect(summary.cls, "CLS exceeded budget").toBeLessThanOrEqual(BUDGETS.maxCls);
    expect(summary.tbtMs, "TBT exceeded budget").toBeLessThanOrEqual(BUDGETS.maxTbtMs);
    expect(summary.maxCanvasPixelsAtRest, "Off-screen canvas allocated GPU bitmap at rest").toBeLessThanOrEqual(
      BUDGETS.maxCanvasPixelsAtRest,
    );
    expect(summary.idleTopStyleRecalcs, "Idle top style recalc burn detected").toBeLessThanOrEqual(
      BUDGETS.maxIdleStyleRecalcs,
    );
    expect(summary.idleTopTaskMs, "Idle top CPU burn detected").toBeLessThanOrEqual(BUDGETS.maxIdleTaskMs);
    expect(summary.idleBottomStyleRecalcs, "Idle footer style recalc burn detected").toBeLessThanOrEqual(
      BUDGETS.maxIdleStyleRecalcs,
    );
    expect(summary.idleBottomTaskMs, "Idle footer CPU burn detected").toBeLessThanOrEqual(BUDGETS.maxIdleTaskMs);
    expect(summary.scrollStyleRecalcMs, "Scroll RecalcStyle time exceeded budget").toBeLessThanOrEqual(
      BUDGETS.maxScrollStyleRecalcMs,
    );
    expect(summary.scrollLayoutMs, "Scroll layout time exceeded budget").toBeLessThanOrEqual(BUDGETS.maxScrollLayoutMs);
    expect(summary.scrollScriptMs, "Scroll script time exceeded budget").toBeLessThanOrEqual(BUDGETS.maxScrollScriptMs);
    expect(summary.heapPeakMB, "JS heap peak exceeded budget").toBeLessThanOrEqual(BUDGETS.maxHeapMB);
    expect(summary.heapDeltaMB, "JS heap leak delta exceeded budget").toBeLessThanOrEqual(BUDGETS.maxHeapLeakMB);
  });
});
