#!/usr/bin/env node
/**
 * Superflow Marketing Site Layer 1 Deterministic CI Invariants Gate.
 *
 * Verifies fail-closed binary PASS/FAIL invariants across three categories:
 *   1. Design & A11y
 *   2. CRO & Trust Accuracy
 *   3. Copy Hygiene
 *
 * Layer 1 checks deterministic invariants only and intentionally does NOT emit
 * qualitative /40, /10, or /50 rubric scores. Full bottom-up rubric reviews
 * live in .claude/skills/superflow-site-scorecard.
 *
 * Fails with exit code 1 if any invariant fails or any required source file,
 * CSS token, or constant cannot be parsed.
 *
 * Usage:
 *   node scripts/score-site-quality.mjs
 *   node scripts/score-site-quality.mjs --markdown
 *   node scripts/score-site-quality.mjs --json
 */

import { execFile } from "node:child_process";
import { readdir, readFile, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { MCP_TOOLS_DATA_FILE, checkMcpTools } from "./check-mcp-tools.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const LAYER1_NOTICE =
  "Layer 1 verifies deterministic invariants only. Qualitative /40 Design, /10 CRO, and /50 Stop-Slop rubric scores require bottom-up review via `.claude/skills/superflow-site-scorecard`.";

const COPY_EXTENSIONS = new Set([".ts", ".tsx", ".js", ".mjs", ".json", ".md", ".mdx", ".txt"]);

/**
 * Copy targets scanned for dashes, banned slop, compliance overclaims,
 * ML jargon, passive filler, actor collisions, and staccato triads.
 *
 * Shared pre-v2 files (SiteNav.tsx, app/_seo/schema.ts) strip comments before
 * scanning so pre-existing JSDoc comments outside marketing copy do not cause
 * false positives while every rendered string is strictly enforced.
 */
const COPY_TARGETS = [
  { path: "components/new-home-stack-4-dec/content.ts", stripBeforeDashScan: false },
  { path: "components/new-home-stack-4-dec-v2/content.ts", stripBeforeDashScan: false },
  { path: "components/new-home-stack-4-dec-v2/exampleUseCases.ts", stripBeforeDashScan: false },
  { path: "components/new-home-stack-4-dec-v2/sections/busywork/busywork.content.ts", stripBeforeDashScan: false },
  { path: "components/new-home-stack-4-dec-v2/sections/before-handoff/beforeHandoff.content.ts", stripBeforeDashScan: false },
  { path: "components/new-home-stack-4-dec-v2/sections/human-review/humanReview.content.ts", stripBeforeDashScan: false },
  { path: "components/new-home-stack-4-dec-v2/sections/after-launch/afterLaunch.content.ts", stripBeforeDashScan: false },
  { path: "components/new-home-stack-4-dec-v2/sections/ai-agent/ai-agent.content.ts", stripBeforeDashScan: false },
  { path: "components/new-home-stack-4-dec-v2/sections/testimonials/testimonials.content.ts", stripBeforeDashScan: false },
  { path: "components/new-home-stack-4-dec-v2/sections/trust/trust.content.ts", stripBeforeDashScan: false },
  { path: "components/new-home-stack-4-dec-v2/sections/integrations/integrations.content.ts", stripBeforeDashScan: false },
  { path: "components/new-home-stack-4-dec-v2/sections/faq/faq.content.ts", stripBeforeDashScan: false },
  { path: "components/new-home-stack-4-dec-v2/sections/footer/footer.links.ts", stripBeforeDashScan: false },
  { path: "components/new-home-stack-4-dec-v2/sections/story-track/StoryTrack.tsx", stripBeforeDashScan: false },
  { path: "components/home-2026/SiteNav.tsx", stripBeforeDashScan: true },
  { path: "app/_seo/schema.ts", stripBeforeDashScan: true },
  { path: "lib/markdown/pages/static-pages.ts", stripBeforeDashScan: false },
  { path: "components/build-vs-buy-2026", stripBeforeDashScan: false },
  { path: "components/monitoring-comparison-2026", stripBeforeDashScan: false },
  { path: "lib/markdown/pages/monitoring-comparison.ts", stripBeforeDashScan: false },
  { path: "content/solutions", stripBeforeDashScan: false },
];

const DASHES = /[\u2014\u2013]/;

/** Unified 17-phrase banned slop list (synced with stop-slop-humanizer/SKILL.md). */
const BANNED_SLOP_PHRASES = [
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

const COMPLIANCE_OVERCLAIMS = [
  "makes a site compliant",
  "makes your site compliant",
  "guarantees compliance",
  "guarantee compliance",
  "100% compliant",
];

const ML_JARGON_PHRASES = [
  "confidence floor",
  "low-certainty finding",
];

const PASSIVE_COPY_PHRASES = [
  "are captured automatically",
  "is captured automatically",
  "is generated automatically",
  "can be overridden",
];

const CORPORATE_ACTIONED = /\bactioned\b/i;

const STACCATO_TRIAD = /\b[A-Z][a-z]+(?: [a-z]+){0,2}\.\s+[A-Z][a-z]+\.\s+[A-Z][a-z]+\./;

const PLAIN_HTTP_SUPERFLOW = /http:\/\/(app\.)?usesuperflow\.(com|ai)/i;
const COMMODITY_EXAMPLE = /recieve|no alt text/i;

function isCopyFile(filePath) {
  return COPY_EXTENSIONS.has(path.extname(filePath).toLowerCase());
}

async function readTextSafe(relPath) {
  try {
    const text = await readFile(path.resolve(root, relPath), "utf8");
    return { ok: true, text, relPath };
  } catch (error) {
    return { ok: false, text: "", relPath, error: error instanceof Error ? error.message : String(error) };
  }
}

async function listCopyFiles(targetPath) {
  const absolute = path.resolve(root, targetPath);
  const info = await stat(absolute);
  if (info.isFile()) {
    return isCopyFile(absolute) ? [absolute] : [];
  }
  const entries = await readdir(absolute, { withFileTypes: true });
  const nested = await Promise.all(entries.map((e) => listCopyFiles(path.join(absolute, e.name))));
  return nested.flat();
}

/** Parse #rgb or #rrggbb hex string into WCAG 2.1 relative luminance. */
function hexLuminance(hex) {
  if (typeof hex !== "string") return null;
  const trimmed = hex.trim();
  const short = trimmed.match(/^#([0-9a-f]{3})$/i);
  const full = trimmed.match(/^#([0-9a-f]{6})$/i);
  const clean = short
    ? short[1]
        .split("")
        .map((c) => c + c)
        .join("")
    : full
      ? full[1]
      : null;
  if (!clean) return null;
  const rgb = [0, 2, 4].map((offset) => {
    const channel = parseInt(clean.slice(offset, offset + 2), 16) / 255;
    return channel <= 0.03928 ? channel / 12.92 : Math.pow((channel + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
}

function contrastRatio(hexA, hexB) {
  const lA = hexLuminance(hexA);
  const lB = hexLuminance(hexB);
  if (lA === null || lB === null) return null;
  const hi = Math.max(lA, lB);
  const lo = Math.min(lA, lB);
  return (hi + 0.05) / (lo + 0.05);
}

function extractCssVar(css, varName) {
  const escaped = varName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = css.match(new RegExp(`${escaped}\\s*:\\s*([^;]+);`));
  if (!match) return null;
  return match[1].replace(/\/\*[\s\S]*?\*\//g, "").trim();
}

function extractConstNumber(source, constName) {
  const match = source.match(
    new RegExp(`export\\s+const\\s+${constName}(?:\\s*:\\s*[^=]+)?\\s*=\\s*([0-9]+(?:\\.[0-9]+)?)`),
  );
  if (!match) return null;
  const parsed = Number(match[1]);
  return Number.isFinite(parsed) ? parsed : null;
}

function extractConstString(source, constName) {
  const literal = source.match(
    new RegExp(`export\\s+const\\s+${constName}(?:\\s*:\\s*[^=]+)?\\s*=\\s*(["'\`])((?:\\\\.|(?!\\1)[^\\\\])*)\\1`),
  );
  if (literal) return literal[2];

  const ref = source.match(
    new RegExp(
      `export\\s+const\\s+${constName}(?:\\s*:\\s*[^=]+)?\\s*=\\s*([A-Za-z_$][A-Za-z0-9_$]*)\\.([A-Za-z_$][A-Za-z0-9_$]*)`,
    ),
  );
  if (!ref) return null;
  const [, objName, propName] = ref;
  const objBlock = source.match(
    new RegExp(`(?:export\\s+)?const\\s+${objName}(?:\\s*:\\s*[^=]+)?\\s*=\\s*\\{([\\s\\S]*?)\\}`),
  );
  if (!objBlock) return null;
  const propMatch = objBlock[1].match(
    new RegExp(`(?:["']${propName}["']|\\b${propName})\\s*:\\s*(["'\`])((?:\\\\.|(?!\\1)[^\\\\])*)\\1`),
  );
  return propMatch ? propMatch[2] : null;
}

/** Strip block and line comments from TS/TSX source while preserving line numbers. */
function stripComments(source) {
  return source
    .replace(/\/\*[\s\S]*?\*\//g, (block) => block.replace(/[^\n]/g, " "))
    .replace(/(^|\s)\/\/.*$/gm, "$1");
}

function createCategory(id, name) {
  const checks = [];
  return {
    id,
    name,
    check(checkId, label, pass, detail) {
      checks.push({ id: checkId, category: name, label, pass: Boolean(pass), detail });
    },
    finish() {
      const passed = checks.filter((c) => c.pass).length;
      const total = checks.length;
      return {
        id,
        name,
        passed,
        total,
        pass: total > 0 && passed === total,
        checks,
      };
    },
  };
}

async function checkDesignAndA11y() {
  const cat = createCategory("design", "Design & A11y");

  const [
    themeCss,
    introTs,
    layoutTs,
    busyworkSceneTs,
    busyworkCss,
    storyTs,
    aiAgentTs,
    heroCss,
    storyTrackCss,
    integrationsCss,
    v2RootTs,
    v2HeroTs,
  ] = await Promise.all([
    readTextSafe("components/new-home-stack-4-dec-v2/theme.module.css"),
    readTextSafe("components/new-home-stack-4-dec-v2/sections/busywork/intro.ts"),
    readTextSafe("components/new-home-stack-4-dec-v2/sections/busywork/layout.ts"),
    readTextSafe("components/new-home-stack-4-dec-v2/sections/busywork/BusyworkScene.tsx"),
    readTextSafe("components/new-home-stack-4-dec-v2/sections/busywork/Busywork.module.css"),
    readTextSafe("components/new-home-stack-4-dec-v2/sections/busywork/story.ts"),
    readTextSafe("components/new-home-stack-4-dec-v2/sections/AiAgent.tsx"),
    readTextSafe("components/new-home-stack-4-dec-v2/hero/Hero.module.css"),
    readTextSafe("components/new-home-stack-4-dec-v2/sections/story-track/StoryTrack.module.css"),
    readTextSafe("components/new-home-stack-4-dec-v2/sections/integrations/Integrations.module.css"),
    readTextSafe("components/new-home-stack-4-dec-v2/V2Root.tsx"),
    readTextSafe("components/new-home-stack-4-dec-v2/hero/V2Hero.tsx"),
  ]);

  // 1. WCAG AA contrast on --v2-muted vs --v2-bg (fail-closed)
  if (!themeCss.ok) {
    cat.check("wcag-aa-v2-muted", "WCAG AA contrast: --v2-muted vs --v2-bg", false, `Missing ${themeCss.relPath}`);
    cat.check("wcag-aa-v2-meta", "WCAG AA contrast: --v2-meta vs --v2-bg", false, `Missing ${themeCss.relPath}`);
    cat.check("display-line-heights", "Display line-height floors", false, `Missing ${themeCss.relPath}`);
  } else {
    const bgHex = extractCssVar(themeCss.text, "--v2-bg");
    const mutedHex = extractCssVar(themeCss.text, "--v2-muted");
    const mutedRatio = bgHex && mutedHex ? contrastRatio(mutedHex, bgHex) : null;
    cat.check(
      "wcag-aa-v2-muted",
      "WCAG AA contrast: --v2-muted vs --v2-bg",
      mutedRatio !== null && mutedRatio >= 4.5,
      mutedRatio !== null
        ? `--v2-muted (${mutedHex}) on --v2-bg (${bgHex}) = ${mutedRatio.toFixed(2)}:1 (require >= 4.50:1)`
        : `Could not parse hex tokens --v2-muted (${mutedHex ?? "missing"}) or --v2-bg (${bgHex ?? "missing"})`,
    );

    // 2. WCAG AA contrast on --v2-meta vs --v2-bg (fail-closed)
    const metaHex = extractCssVar(themeCss.text, "--v2-meta");
    const metaRatio = bgHex && metaHex ? contrastRatio(metaHex, bgHex) : null;
    cat.check(
      "wcag-aa-v2-meta",
      "WCAG AA contrast: --v2-meta vs --v2-bg",
      metaRatio !== null && metaRatio >= 4.5,
      metaRatio !== null
        ? `--v2-meta (${metaHex}) on --v2-bg (${bgHex}) = ${metaRatio.toFixed(2)}:1 (require >= 4.50:1)`
        : `Could not parse hex tokens --v2-meta (${metaHex ?? "missing"}) or --v2-bg (${bgHex ?? "missing"})`,
    );

    // 4. Display & heading line-height floors (fail-closed)
    const lhTightRaw = extractCssVar(themeCss.text, "--v2-lh-tight");
    const lhHeadingRaw = extractCssVar(themeCss.text, "--v2-lh-heading");
    const lhSnugRaw = extractCssVar(themeCss.text, "--v2-lh-snug");
    const lhTight = lhTightRaw !== null ? Number(lhTightRaw) : NaN;
    const lhHeading = lhHeadingRaw !== null ? Number(lhHeadingRaw) : NaN;
    const lhSnug = lhSnugRaw !== null ? Number(lhSnugRaw) : NaN;
    const lhOk =
      Number.isFinite(lhTight) &&
      lhTight >= 1.05 &&
      Number.isFinite(lhHeading) &&
      lhHeading >= 1.12 &&
      Number.isFinite(lhSnug) &&
      lhSnug >= 1.15;
    cat.check(
      "display-line-heights",
      "Display line-height floors",
      lhOk,
      `tight=${lhTightRaw ?? "missing"} (>=1.05), heading=${lhHeadingRaw ?? "missing"} (>=1.12), snug=${lhSnugRaw ?? "missing"} (>=1.15)`,
    );
  }

  // 3. WCAG AA contrast on --bw-ok vs #ffffff (fail-closed)
  if (!busyworkCss.ok) {
    cat.check("wcag-aa-bw-ok", "WCAG AA contrast: --bw-ok vs #ffffff", false, `Missing ${busyworkCss.relPath}`);
  } else {
    const bwOkHex = extractCssVar(busyworkCss.text, "--bw-ok");
    const bwOkRatio = bwOkHex ? contrastRatio(bwOkHex, "#ffffff") : null;
    cat.check(
      "wcag-aa-bw-ok",
      "WCAG AA contrast: --bw-ok vs #ffffff",
      bwOkRatio !== null && bwOkRatio >= 4.5,
      bwOkRatio !== null
        ? `--bw-ok (${bwOkHex}) vs #ffffff = ${bwOkRatio.toFixed(2)}:1 (require >= 4.50:1)`
        : `Could not parse hex token --bw-ok (${bwOkHex ?? "missing"}) in Busywork.module.css`,
    );
  }

  // 5. Busywork scroll-pin budget (<= 2.8 screens, fail-closed if constants missing)
  if (!introTs.ok || !layoutTs.ok) {
    cat.check(
      "busywork-scroll-pin-budget",
      "Busywork scroll-pin budget (<= 2.8 screens)",
      false,
      `Missing ${!introTs.ok ? introTs.relPath : layoutTs.relPath}`,
    );
  } else {
    const introScreens = extractConstNumber(stripComments(introTs.text), "INTRO_SCREENS");
    const pinScreens = extractConstNumber(stripComments(layoutTs.text), "PIN_SCREENS");
    if (introScreens === null || pinScreens === null) {
      cat.check(
        "busywork-scroll-pin-budget",
        "Busywork scroll-pin budget (<= 2.8 screens)",
        false,
        `Could not parse INTRO_SCREENS (${introScreens ?? "missing"}) or PIN_SCREENS (${pinScreens ?? "missing"})`,
      );
    } else {
      const total = Number((introScreens + pinScreens).toFixed(2));
      cat.check(
        "busywork-scroll-pin-budget",
        "Busywork scroll-pin budget (<= 2.8 screens)",
        total <= 2.8,
        `INTRO_SCREENS (${introScreens}) + PIN_SCREENS (${pinScreens}) = ${total} screens (budget <= 2.8)`,
      );
    }
  }

  // 6 & 7. Visible #busywork-heading + settleIfMidIntro + distinct markers + "pinned" stage
  if (!busyworkSceneTs.ok || !storyTs.ok) {
    const missing = !busyworkSceneTs.ok ? busyworkSceneTs.relPath : storyTs.relPath;
    cat.check("busywork-visible-heading", "Visible #busywork-heading (not srOnly)", false, `Missing ${missing}`);
    cat.check("busywork-auto-settle", "Busywork mid-intro auto-settle", false, `Missing ${missing}`);
    cat.check("busywork-markers-pinned", "Distinct agent/human markers + pinned stage", false, `Missing ${missing}`);
  } else {
    const cleanScene = stripComments(busyworkSceneTs.text);
    const cleanStory = stripComments(storyTs.text);

    const headingTag = cleanScene.match(/<[^>]*\bid=["']busywork-heading["'][^>]*>/);
    const headingVisible = Boolean(headingTag) && !/\bsrOnly\b/.test(headingTag[0]);
    cat.check(
      "busywork-visible-heading",
      "Visible #busywork-heading (not srOnly)",
      headingVisible,
      !headingTag
        ? '#busywork-heading element not found in BusyworkScene.tsx'
        : headingVisible
          ? "#busywork-heading rendered visibly without srOnly"
          : "#busywork-heading uses srOnly, hiding the scroll stage title",
    );

    const hasAutoSettle = /\bsettleIfMidIntro\b/.test(cleanScene);
    cat.check(
      "busywork-auto-settle",
      "Busywork mid-intro auto-settle",
      hasAutoSettle,
      hasAutoSettle
        ? "settleIfMidIntro present in BusyworkScene.tsx"
        : "BusyworkScene.tsx missing settleIfMidIntro auto-settle handler",
    );

    const missingMarkers = ["agentPin", "humanPin", "agentBubble", "humanBubble", "RobotIcon"].filter(
      (token) => !cleanScene.includes(token),
    );
    const hasPinnedStage = /["']pinned["']/.test(cleanStory);
    cat.check(
      "busywork-markers-pinned",
      "Distinct agent/human markers + pinned stage",
      missingMarkers.length === 0 && hasPinnedStage,
      missingMarkers.length === 0 && hasPinnedStage
        ? 'Distinct agent/human comment markers and "pinned" stage present'
        : `Missing: ${[...missingMarkers, ...(hasPinnedStage ? [] : ['"pinned" stage in story.ts'])].join(", ")}`,
    );
  }

  // 8. Consistent light canvas on AiAgent.tsx (must NOT reintroduce <DarkPage)
  if (!aiAgentTs.ok) {
    cat.check("ai-agent-light-canvas", "Consistent light canvas on AiAgent.tsx", false, `Missing ${aiAgentTs.relPath}`);
  } else {
    const cleanAi = stripComments(aiAgentTs.text);
    const hasDarkPage = /<DarkPage\b|\bDarkPage\b/.test(cleanAi);
    cat.check(
      "ai-agent-light-canvas",
      "Consistent light canvas on AiAgent.tsx",
      !hasDarkPage,
      hasDarkPage
        ? "AiAgent.tsx references DarkPage; keep consistent light canvas"
        : "AiAgent.tsx keeps light canvas with no DarkPage wrapper",
    );
  }

  // 9. Mobile integrations grid balance (no 5-column orphan rows for 12 tiles)
  if (!integrationsCss.ok) {
    cat.check("integrations-mobile-grid", "Balanced mobile integrations grid", false, `Missing ${integrationsCss.relPath}`);
  } else {
    const hasFiveCol = /repeat\(\s*5\s*,/.test(integrationsCss.text);
    cat.check(
      "integrations-mobile-grid",
      "Balanced mobile integrations grid",
      !hasFiveCol,
      hasFiveCol
        ? "Integrations.module.css uses a 5-column grid (creates orphan rows for 12 tiles)"
        : "Integrations.module.css avoids 5-column orphan mobile rows",
    );
  }

  // 10. Reduced-motion fallbacks in Hero, Busywork, and StoryTrack CSS
  const motionFiles = [heroCss, busyworkCss, storyTrackCss];
  const missingMotion = motionFiles
    .filter((f) => !f.ok || !/prefers-reduced-motion/.test(f.text))
    .map((f) => (f.ok ? path.basename(f.relPath) : `missing:${f.relPath}`));
  cat.check(
    "reduced-motion-fallbacks",
    "Reduced-motion fallbacks (Hero, Busywork, StoryTrack)",
    missingMotion.length === 0,
    missingMotion.length === 0
      ? "prefers-reduced-motion fallbacks present in Hero, Busywork, and StoryTrack CSS"
      : `Missing prefers-reduced-motion fallback in: ${missingMotion.join(", ")}`,
  );

  // 11. V2Root.tsx must NOT wrap the whole page (including header/footer) in <main>
  if (!v2RootTs.ok) {
    cat.check("v2root-no-global-main", "V2Root.tsx does not wrap page in <main>", false, `Missing ${v2RootTs.relPath}`);
  } else {
    const cleanRoot = stripComments(v2RootTs.text);
    const hasDataRoot = cleanRoot.includes("data-v2-root");
    const wrapsInMain = /<main\b/i.test(cleanRoot);
    cat.check(
      "v2root-no-global-main",
      "V2Root.tsx does not wrap page in <main>",
      hasDataRoot && !wrapsInMain,
      !hasDataRoot
        ? "V2Root.tsx missing expected data-v2-root attribute"
        : wrapsInMain
          ? "V2Root.tsx renders <main>, trapping header and footer inside the main landmark"
          : "V2Root.tsx uses a non-landmark theme wrapper (header/footer stay outside <main>)",
    );
  }

  // 12. Hero audience switcher aria-pressed semantics
  if (!v2HeroTs.ok) {
    cat.check("hero-aria-pressed", "Hero audience switcher aria-pressed semantics", false, `Missing ${v2HeroTs.relPath}`);
  } else {
    const hasAriaPressed = /\baria-pressed\b/.test(stripComments(v2HeroTs.text));
    cat.check(
      "hero-aria-pressed",
      "Hero audience switcher aria-pressed semantics",
      hasAriaPressed,
      hasAriaPressed
        ? "V2Hero.tsx exposes aria-pressed on audience switcher buttons"
        : "V2Hero.tsx missing aria-pressed semantics on audience switcher",
    );
  }

  return cat.finish();
}

async function checkCroAndTrust() {
  const cat = createCategory("cro", "CRO & Trust Accuracy");

  const [
    stackContent,
    v2Content,
    heroFormTs,
    siteNavTs,
    integrationsContent,
    testimonialsContent,
    humanReviewContent,
    afterLaunchContent,
    exampleUseCasesTs,
    busyworkSceneTs,
    footerLinks,
    schemaTs,
  ] = await Promise.all([
    readTextSafe("components/new-home-stack-4-dec/content.ts"),
    readTextSafe("components/new-home-stack-4-dec-v2/content.ts"),
    readTextSafe("components/new-home-stack-4-dec-v2/hero/HeroForm.tsx"),
    readTextSafe("components/home-2026/SiteNav.tsx"),
    readTextSafe("components/new-home-stack-4-dec-v2/sections/integrations/integrations.content.ts"),
    readTextSafe("components/new-home-stack-4-dec-v2/sections/testimonials/testimonials.content.ts"),
    readTextSafe("components/new-home-stack-4-dec-v2/sections/human-review/humanReview.content.ts"),
    readTextSafe("components/new-home-stack-4-dec-v2/sections/after-launch/afterLaunch.content.ts"),
    readTextSafe("components/new-home-stack-4-dec-v2/exampleUseCases.ts"),
    readTextSafe("components/new-home-stack-4-dec-v2/sections/busywork/BusyworkScene.tsx"),
    readTextSafe("components/new-home-stack-4-dec-v2/sections/footer/footer.links.ts"),
    readTextSafe("app/_seo/schema.ts"),
  ]);

  // 1. Zero plain http:// Superflow URLs across actual homepage CTA/nav/footer modules
  const httpTargets = [v2Content, heroFormTs, stackContent, siteNavTs, footerLinks];
  const httpIssues = [];
  for (const target of httpTargets) {
    if (!target.ok) {
      httpIssues.push(`missing ${target.relPath}`);
    } else if (PLAIN_HTTP_SUPERFLOW.test(stripComments(target.text))) {
      httpIssues.push(`plain http:// URL in ${target.relPath}`);
    }
  }
  const startAppUrl = v2Content.ok ? extractConstString(stripComments(v2Content.text), "START_APP_URL") : null;
  if (!startAppUrl || !startAppUrl.startsWith("https://")) {
    httpIssues.push(`START_APP_URL invalid or non-HTTPS (${startAppUrl ?? "missing"})`);
  }
  cat.check(
    "https-superflow-urls",
    "HTTPS Superflow URLs across hero, nav, and footer",
    httpIssues.length === 0,
    httpIssues.length === 0
      ? `All 5 modules HTTPS-only (START_APP_URL=${startAppUrl})`
      : httpIssues.join("; "),
  );

  // 2. Zero unbuilt Trello or Jira connectors across SiteNav, integrations, and footer
  const connectorTargets = [siteNavTs, integrationsContent, footerLinks];
  const connectorIssues = [];
  for (const target of connectorTargets) {
    if (!target.ok) {
      connectorIssues.push(`missing ${target.relPath}`);
    } else {
      const clean = stripComments(target.text);
      const hits = clean.match(/\b(trello|jira)\b/gi);
      if (hits && hits.length > 0) {
        const unique = Array.from(new Set(hits.map((h) => h.toLowerCase())));
        connectorIssues.push(`${target.relPath} lists ${unique.join("/")}`);
      }
    }
  }
  cat.check(
    "zero-unbuilt-connectors",
    "Zero unbuilt Trello/Jira connectors (nav, integrations, footer)",
    connectorIssues.length === 0,
    connectorIssues.length === 0
      ? "SiteNav.tsx, integrations.content.ts, and footer.links.ts contain live connectors only"
      : connectorIssues.join("; "),
  );

  // 3. Zero broken /#features anchor in footer.links.ts
  if (!footerLinks.ok) {
    cat.check("zero-broken-features-anchor", "Zero broken /#features anchor in footer", false, `Missing ${footerLinks.relPath}`);
  } else {
    const hasBrokenAnchor = /["']\/?#features["']/.test(stripComments(footerLinks.text));
    cat.check(
      "zero-broken-features-anchor",
      "Zero broken /#features anchor in footer",
      !hasBrokenAnchor,
      hasBrokenAnchor
        ? "footer.links.ts links to non-existent /#features anchor"
        : "footer.links.ts has no broken /#features anchor",
    );
  }

  // 4. Dual-audience Hero self-selection (all / agencies / web-teams) + above-the-fold /book-demo
  if (!v2Content.ok) {
    cat.check("hero-dual-audience", "Dual-audience Hero self-selection + /book-demo", false, `Missing ${v2Content.relPath}`);
  } else {
    const cleanV2 = stripComments(v2Content.text);
    const missing = [
      ['id: "all"', /id:\s*["']all["']/.test(cleanV2)],
      ['id: "agencies"', /id:\s*["']agencies["']/.test(cleanV2)],
      ['id: "web-teams"', /id:\s*["']web-teams["']/.test(cleanV2)],
      ["/book-demo", cleanV2.includes("/book-demo")],
    ]
      .filter(([, present]) => !present)
      .map(([name]) => name);
    cat.check(
      "hero-dual-audience",
      "Dual-audience Hero self-selection + /book-demo",
      missing.length === 0,
      missing.length === 0
        ? "Hero exposes all, agencies, and web-teams lenses plus /book-demo CTA"
        : `Hero missing: ${missing.join(", ")}`,
    );
  }

  // 5. Dual-audience PAGE_TITLE (<= 55 chars so PAGE_TITLE | Superflow <= 67 chars)
  if (!stackContent.ok) {
    cat.check("dual-audience-page-title", "Dual-audience PAGE_TITLE (<= 55 chars)", false, `Missing ${stackContent.relPath}`);
  } else {
    const pageTitle = extractConstString(stripComments(stackContent.text), "PAGE_TITLE");
    if (!pageTitle) {
      cat.check("dual-audience-page-title", "Dual-audience PAGE_TITLE (<= 55 chars)", false, "Could not parse PAGE_TITLE");
    } else {
      const lenOk = pageTitle.length <= 55;
      const dualOk = /agenc/i.test(pageTitle) && /web team/i.test(pageTitle);
      cat.check(
        "dual-audience-page-title",
        "Dual-audience PAGE_TITLE (<= 55 chars)",
        lenOk && dualOk,
        `PAGE_TITLE (${pageTitle.length} chars, +brand=${pageTitle.length + 12}): "${pageTitle}"`,
      );
    }
  }

  // 6. Dual-audience app/_seo/schema.ts (names both agencies and web teams)
  if (!schemaTs.ok) {
    cat.check("dual-audience-schema", "Dual-audience app/_seo/schema.ts", false, `Missing ${schemaTs.relPath}`);
  } else {
    const cleanSchema = stripComments(schemaTs.text);
    const siteTitle = extractConstString(cleanSchema, "SITE_TITLE");
    const orgDescription = extractConstString(cleanSchema, "ORG_DESCRIPTION");
    const hasStaleAgencyOnly = /web and marketing agencies/i.test(cleanSchema);
    const titleDual = Boolean(siteTitle) && /agenc/i.test(siteTitle) && /web team/i.test(siteTitle);
    const ok = titleDual && Boolean(orgDescription) && !hasStaleAgencyOnly;
    cat.check(
      "dual-audience-schema",
      "Dual-audience app/_seo/schema.ts",
      ok,
      !siteTitle || !orgDescription
        ? `Could not parse SITE_TITLE (${siteTitle ?? "missing"}) or ORG_DESCRIPTION (${orgDescription ? "ok" : "missing"})`
        : hasStaleAgencyOnly
          ? 'app/_seo/schema.ts still contains stale agency-only "web and marketing agencies" wording'
          : `SITE_TITLE="${siteTitle}"`,
    );
  }

  // 7. No agency-only regressions in testimonials, pricing, or footer
  const regressionIssues = [];
  if (!testimonialsContent.ok) {
    regressionIssues.push(`missing ${testimonialsContent.relPath}`);
  } else if (/Real agencies\./.test(stripComments(testimonialsContent.text))) {
    regressionIssues.push('testimonials.content.ts reverted to "Real agencies."');
  }
  if (!stackContent.ok) {
    regressionIssues.push(`missing ${stackContent.relPath}`);
  } else if (/Clients review free\./.test(stripComments(stackContent.text))) {
    regressionIssues.push('stack/content.ts reverted to "Clients review free."');
  }
  if (!footerLinks.ok) {
    regressionIssues.push(`missing ${footerLinks.relPath}`);
  } else {
    const tagline = extractConstString(stripComments(footerLinks.text), "FOOTER_TAGLINE");
    if (!tagline) {
      regressionIssues.push("Could not parse FOOTER_TAGLINE in footer.links.ts");
    } else if (!/agenc/i.test(tagline) || !/web team/i.test(tagline)) {
      regressionIssues.push(`FOOTER_TAGLINE should address both agencies and web teams (got "${tagline}")`);
    }
  }
  cat.check(
    "no-agency-only-regressions",
    "No agency-only regressions (testimonials, pricing, footer)",
    regressionIssues.length === 0,
    regressionIssues.length === 0
      ? "Testimonials, pricing, and footer tagline maintain dual-audience wording"
      : regressionIssues.join("; "),
  );

  // 8. Enterprise scale cues surfaced (25+ sites, SSO, VPN, Enterprise)
  if (!v2Content.ok || !stackContent.ok) {
    cat.check("enterprise-scale-cues", "Enterprise scale cues surfaced", false, "Missing v2 or stack content.ts");
  } else {
    const scaleCorpus = `${stripComments(v2Content.text)}\n${stripComments(stackContent.text)}`;
    const missingCues = ["25+ sites", "SSO", "VPN", "Enterprise"].filter((cue) => !scaleCorpus.includes(cue));
    cat.check(
      "enterprise-scale-cues",
      "Enterprise scale cues surfaced",
      missingCues.length === 0,
      missingCues.length === 0
        ? "All cues present: 25+ sites, SSO, VPN, Enterprise"
        : `Missing enterprise cues: ${missingCues.join(", ")}`,
    );
  }

  // 9. Distinct section eyebrows (BEFORE_EYEBROW !== HUMAN_EYEBROW, fail-closed)
  if (!stackContent.ok || !humanReviewContent.ok) {
    cat.check("distinct-section-eyebrows", "Distinct BEFORE_EYEBROW vs HUMAN_EYEBROW", false, "Missing content files");
  } else {
    const beforeEyebrow = extractConstString(stripComments(stackContent.text), "BEFORE_EYEBROW");
    const humanEyebrow = extractConstString(stripComments(humanReviewContent.text), "HUMAN_EYEBROW");
    const ok = Boolean(beforeEyebrow) && Boolean(humanEyebrow) && beforeEyebrow !== humanEyebrow;
    cat.check(
      "distinct-section-eyebrows",
      "Distinct BEFORE_EYEBROW vs HUMAN_EYEBROW",
      ok,
      !beforeEyebrow || !humanEyebrow
        ? `Could not parse BEFORE_EYEBROW (${beforeEyebrow ?? "missing"}) or HUMAN_EYEBROW (${humanEyebrow ?? "missing"})`
        : `"${beforeEyebrow}" vs "${humanEyebrow}"`,
    );
  }

  // 10. Audience-aware REPORT_TEXT_BY_AUDIENCE and exampleUseCaseFor in BusyworkScene
  const audienceIssues = [];
  if (!afterLaunchContent.ok) {
    audienceIssues.push(`missing ${afterLaunchContent.relPath}`);
  } else {
    const cleanAfter = stripComments(afterLaunchContent.text);
    if (!/\bexport\s+const\s+REPORT_TEXT_BY_AUDIENCE\b/.test(cleanAfter)) {
      audienceIssues.push("afterLaunch.content.ts missing REPORT_TEXT_BY_AUDIENCE");
    } else if (!/\ball\s*:/.test(cleanAfter) || !/\bagencies\s*:/.test(cleanAfter) || !/["']web-teams["']\s*:/.test(cleanAfter)) {
      audienceIssues.push("REPORT_TEXT_BY_AUDIENCE missing all/agencies/web-teams keys");
    }
  }
  if (!busyworkSceneTs.ok) {
    audienceIssues.push(`missing ${busyworkSceneTs.relPath}`);
  } else if (!/\bexampleUseCaseFor\s*\(/.test(stripComments(busyworkSceneTs.text))) {
    audienceIssues.push("BusyworkScene.tsx not wired to exampleUseCaseFor()");
  }
  if (!exampleUseCasesTs.ok) {
    audienceIssues.push(`missing ${exampleUseCasesTs.relPath}`);
  } else {
    const cleanExamples = stripComments(exampleUseCasesTs.text);
    if (!/\bexport\s+function\s+exampleUseCaseFor\b/.test(cleanExamples)) {
      audienceIssues.push("exampleUseCases.ts missing export function exampleUseCaseFor");
    }
  }
  cat.check(
    "audience-aware-downstream",
    "Audience-aware REPORT_TEXT_BY_AUDIENCE + exampleUseCaseFor",
    audienceIssues.length === 0,
    audienceIssues.length === 0
      ? "afterLaunch.content.ts and BusyworkScene.tsx wire audience-aware tailoring"
      : audienceIssues.join("; "),
  );

  // 11. Non-trivial live-browser examples across FULL exampleUseCases.ts and stack/content.ts
  const exampleIssues = [];
  for (const target of [exampleUseCasesTs, stackContent]) {
    if (!target.ok) {
      exampleIssues.push(`missing ${target.relPath}`);
    } else {
      const clean = stripComments(target.text);
      const lines = clean.split("\n");
      lines.forEach((line, idx) => {
        if (COMMODITY_EXAMPLE.test(line)) {
          exampleIssues.push(`${target.relPath}:${idx + 1}: commodity example "${line.trim().slice(0, 72)}"`);
        }
      });
    }
  }
  cat.check(
    "live-browser-examples",
    "Non-trivial live-browser examples (full scan, no slice dodge)",
    exampleIssues.length === 0,
    exampleIssues.length === 0
      ? "Full scan of exampleUseCases.ts and stack/content.ts free of commodity spellcheck/alt-text examples"
      : exampleIssues.join("; "),
  );

  // The /mcp page, /mcp.md and the other MCP surfaces only promise what the MCP
  // server does: registered tools only, no removed tools, counts derived from
  // the data file, no sandbox endpoint. Rules live in scripts/check-mcp-tools.mjs.
  const mcpClaims = await checkMcpTools();
  cat.check(
    "mcp-claims-match-server",
    "MCP page claims match the MCP server (tool names, counts, endpoints)",
    mcpClaims.issues.length === 0,
    mcpClaims.issues.length === 0
      ? `${mcpClaims.surfaceFiles} MCP surface files name only the ${mcpClaims.tools} registered tools in ${MCP_TOOLS_DATA_FILE} (${mcpClaims.read} read, ${mcpClaims.write} write), with no literal tool count`
      : mcpClaims.issues.join("; "),
  );

  // The check above is only as good as its rules, so its self-test runs here
  // too: this is how the pre-commit hook, prebuild and CI run it.
  const selfTest = await runMcpClaimsSelfTest();
  cat.check(
    "mcp-claims-check-self-test",
    "MCP claims check self-test (scripts/check-mcp-tools.test.mjs)",
    selfTest.pass,
    selfTest.detail,
  );

  return cat.finish();
}

/** Run scripts/check-mcp-tools.test.mjs with node --test and summarise it. */
async function runMcpClaimsSelfTest() {
  const testFile = "scripts/check-mcp-tools.test.mjs";
  let output;
  let pass;
  try {
    const { stdout, stderr } = await promisify(execFile)(process.execPath, ["--test", testFile], {
      cwd: root,
      maxBuffer: 16 * 1024 * 1024,
    });
    output = `${stdout}${stderr}`;
    pass = true;
  } catch (error) {
    output = `${error.stdout ?? ""}${error.stderr ?? ""}` || error.message;
    pass = false;
  }
  const count = (label) => output.match(new RegExp(`^# ${label} (\\d+)$`, "m"))?.[1] ?? "?";
  const failed = output
    .split("\n")
    .filter((line) => /^\s*not ok \d+ - /.test(line) && !/ - scripts\/check-mcp-tools\.mjs$/.test(line))
    .map((line) => line.replace(/^\s*not ok \d+ - /, ""));
  if (pass) return { pass, detail: `${testFile}: ${count("pass")} of ${count("tests")} cases pass` };
  return {
    pass,
    detail:
      failed.length > 0
        ? `${testFile}: ${count("fail")} of ${count("tests")} cases fail: ${failed.join("; ")}`
        : `${testFile} did not run: ${output.trim().split("\n").slice(-3).join(" ")}`,
  };
}

async function checkCopyHygiene() {
  const cat = createCategory("copy", "Copy Hygiene");

  const resolvedEntries = [];
  const missingTargets = [];
  for (const target of COPY_TARGETS) {
    try {
      const files = await listCopyFiles(target.path);
      if (files.length === 0) {
        missingTargets.push(`${target.path} (0 matching text/code files)`);
      } else {
        for (const file of files) {
          resolvedEntries.push({ file, stripBeforeDashScan: target.stripBeforeDashScan });
        }
      }
    } catch {
      missingTargets.push(`${target.path} (not found)`);
    }
  }

  cat.check(
    "copy-targets-resolved",
    "All copy hygiene targets exist and resolve cleanly",
    missingTargets.length === 0 && resolvedEntries.length > 0,
    missingTargets.length === 0
      ? `Resolved ${resolvedEntries.length} text/code file(s) across ${COPY_TARGETS.length} target(s)`
      : `Missing/empty targets: ${missingTargets.join(", ")}`,
  );

  const dashHits = [];
  const slopHits = [];
  const complianceHits = [];
  const jargonHits = [];
  const passiveHits = [];
  const actorHits = [];
  const triadHits = [];

  for (const { file, stripBeforeDashScan } of resolvedEntries) {
    const rel = path.relative(root, file);
    const raw = await readFile(file, "utf8");
    const isJson = file.endsWith(".json");
    const clean = isJson ? raw : stripComments(raw);
    const dashSource = stripBeforeDashScan ? clean : raw;

    dashSource.split("\n").forEach((line, idx) => {
      if (DASHES.test(line)) {
        dashHits.push(`${rel}:${idx + 1}`);
      }
    });

    clean.split("\n").forEach((line, idx) => {
      const lower = line.toLowerCase();
      for (const phrase of BANNED_SLOP_PHRASES) {
        if (lower.includes(phrase)) {
          slopHits.push(`${rel}:${idx + 1} ("${phrase}")`);
        }
      }
      for (const claim of COMPLIANCE_OVERCLAIMS) {
        if (lower.includes(claim)) {
          complianceHits.push(`${rel}:${idx + 1} ("${claim}")`);
        }
      }
      for (const jargon of ML_JARGON_PHRASES) {
        if (lower.includes(jargon)) {
          jargonHits.push(`${rel}:${idx + 1} ("${jargon}")`);
        }
      }
      for (const passive of PASSIVE_COPY_PHRASES) {
        if (lower.includes(passive)) {
          passiveHits.push(`${rel}:${idx + 1} ("${passive}")`);
        }
      }
      if (CORPORATE_ACTIONED.test(line)) {
        passiveHits.push(`${rel}:${idx + 1} ("actioned")`);
      }
    });

    const cleanLower = clean.toLowerCase();
    if (cleanLower.includes("your ai agent") && cleanLower.includes("agents recheck")) {
      actorHits.push(`${rel} ("your AI agent" vs "Agents recheck")`);
    }

    const stringLiterals = Array.from(clean.matchAll(/"([^"\n]{8,})"/g)).map((m) => m[1]);
    for (const str of stringLiterals) {
      if (STACCATO_TRIAD.test(str) && !/Review\. Fix\. Recheck\./.test(str)) {
        triadHits.push(`${rel}: "${str}"`);
      }
    }
  }

  cat.check(
    "zero-dashes",
    "Zero em dashes or en dashes across COPY_TARGETS",
    dashHits.length === 0,
    dashHits.length === 0 ? `0 dashes across ${resolvedEntries.length} file(s)` : `Found at: ${dashHits.join(", ")}`,
  );

  cat.check(
    "zero-banned-slop",
    `Zero banned slop phrases (${BANNED_SLOP_PHRASES.length}-phrase list)`,
    slopHits.length === 0,
    slopHits.length === 0
      ? `0 banned phrases across ${resolvedEntries.length} file(s)`
      : `Found at: ${slopHits.join(", ")}`,
  );

  cat.check(
    "zero-compliance-overclaims",
    "Zero compliance overclaims",
    complianceHits.length === 0,
    complianceHits.length === 0 ? "0 compliance overclaims" : `Found at: ${complianceHits.join(", ")}`,
  );

  cat.check(
    "zero-ml-jargon",
    "Zero internal ML jargon",
    jargonHits.length === 0,
    jargonHits.length === 0 ? "0 ML jargon terms" : `Found at: ${jargonHits.join(", ")}`,
  );

  cat.check(
    "active-voice-hygiene",
    'Zero corporate "actioned" or passive automation filler',
    passiveHits.length === 0,
    passiveHits.length === 0 ? '0 "actioned" or passive automation phrases' : `Found at: ${passiveHits.join(", ")}`,
  );

  cat.check(
    "clear-actor-naming",
    'Zero "agent" actor collision',
    actorHits.length === 0,
    actorHits.length === 0 ? "0 actor collisions" : `Found at: ${actorHits.join(", ")}`,
  );

  cat.check(
    "no-staccato-triads",
    "Zero synthetic staccato triads",
    triadHits.length === 0,
    triadHits.length === 0 ? "0 staccato triads" : `Found at: ${triadHits.join(", ")}`,
  );

  // Hero bullet brevity (<= 16 words each, fail-closed: assert heroBullets.length >= 9)
  const v2Content = await readTextSafe("components/new-home-stack-4-dec-v2/content.ts");
  if (!v2Content.ok) {
    cat.check("hero-bullet-brevity", "Hero bullet brevity (<= 16 words, >= 9 bullets)", false, `Missing ${v2Content.relPath}`);
  } else {
    const cleanV2 = stripComments(v2Content.text);
    const heroBullets = Array.from(cleanV2.matchAll(/"((?:Review|Monitor|Fix with MCP):[^"]+)"/g)).map((m) => m[1]);
    const tooLong = heroBullets
      .map((bullet) => ({ bullet, words: bullet.trim().split(/\s+/).length }))
      .filter((item) => item.words > 16);
    const enoughBullets = heroBullets.length >= 9;
    cat.check(
      "hero-bullet-brevity",
      "Hero bullet brevity (<= 16 words, >= 9 bullets)",
      enoughBullets && tooLong.length === 0,
      !enoughBullets
        ? `Expected >= 9 hero bullets in v2/content.ts, parsed only ${heroBullets.length} (fail-closed)`
        : tooLong.length === 0
          ? `All ${heroBullets.length} hero bullets <= 16 words`
          : `Verbose bullets: ${tooLong.map((b) => `${b.words}w "${b.bullet}"`).join("; ")}`,
    );
  }

  return cat.finish();
}

function formatMarkdown(result) {
  const rows = [result.categories.design, result.categories.cro, result.categories.copy].map((cat) => [
    cat.name,
    `${cat.passed} / ${cat.total}`,
    cat.pass ? "PASS" : "FAIL",
  ]);

  const lines = [
    "## Layer 1 Deterministic CI Invariants",
    "",
    "| Category | Checks Passed | Status |",
    "|---|---:|---|",
    ...rows.map((r) => `| **${r[0]}** | ${r[1]} | **${r[2]}** |`),
    "",
    `**Layer 1 Binary Invariants:** \`${result.summary.passed} / ${result.summary.total} checks PASS\` (**${result.passed ? "PASS" : "FAIL"}**)`,
    "",
    `> ${result.notice}`,
  ];

  if (result.failures.length > 0) {
    lines.push("", "### Failed Invariants");
    for (const fail of result.failures) {
      lines.push(`- **[${fail.category}] ${fail.label}:** ${fail.detail}`);
    }
  }

  return lines.join("\n");
}

function formatTerminal(result) {
  const pad = (str, len) => str.padEnd(len, " ");
  const cats = [result.categories.design, result.categories.cro, result.categories.copy];
  const lines = [
    "======================================================================",
    "         SUPERFLOW LAYER 1 DETERMINISTIC CI INVARIANTS",
    "======================================================================",
    ...cats.map(
      (cat) =>
        `  ${pad(cat.name, 26)} ${String(cat.passed).padStart(2)} / ${String(cat.total).padEnd(2)} checks PASS   ${cat.pass ? "PASS" : "FAIL"}`,
    ),
    "----------------------------------------------------------------------",
    `  Layer 1 Binary Invariants: ${result.summary.passed} / ${result.summary.total} checks PASS   [${result.passed ? "PASS" : "FAIL"}]`,
    "======================================================================",
    `  Note: ${result.notice.replace(/`/g, "")}`,
  ];

  if (result.failures.length > 0) {
    lines.push("", "Failed Invariants:");
    for (const fail of result.failures) {
      lines.push(`  [FAIL] [${fail.category}] ${fail.label}: ${fail.detail}`);
    }
  }

  return lines.join("\n");
}

async function main() {
  const args = new Set(process.argv.slice(2));
  const [design, cro, copy] = await Promise.all([checkDesignAndA11y(), checkCroAndTrust(), checkCopyHygiene()]);

  const allChecks = [...design.checks, ...cro.checks, ...copy.checks];
  const failures = allChecks.filter((c) => !c.pass);
  const total = allChecks.length;
  const passedCount = total - failures.length;
  const passed = total > 0 && failures.length === 0;

  const result = {
    layer: 1,
    passed,
    summary: {
      passed: passedCount,
      total,
      failed: failures.length,
    },
    notice: LAYER1_NOTICE,
    categories: {
      design,
      cro,
      copy,
    },
    failures,
  };

  if (args.has("--json")) {
    console.log(JSON.stringify(result, null, 2));
  } else if (args.has("--markdown")) {
    console.log(formatMarkdown(result));
  } else {
    console.log(formatTerminal(result));
  }

  if (!passed) {
    process.exit(1);
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
