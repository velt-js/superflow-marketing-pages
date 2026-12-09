#!/usr/bin/env node
/**
 * Superflow Marketing Site Quality Scorer (Local Pre-Commit + Build + CI Gate).
 *
 * Scores the marketing site deterministically across the 3 project evaluation
 * skills in .claude/skills/:
 *   1. Impeccable Design     (/40, pass bar >= 30)
 *   2. Marketingskills CRO   (/10, pass bar >= 7.5)
 *   3. Stop-Slop / Voice     (/50, pass bar >= 35)
 *
 * Fails with exit code 1 if any hard blocker fires or any pillar drops below
 * its threshold.
 *
 * Usage:
 *   node scripts/score-site-quality.mjs
 *   node scripts/score-site-quality.mjs --markdown
 *   node scripts/score-site-quality.mjs --json
 */

import { readdir, readFile, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const COPY_TARGETS = [
  "components/new-home-stack-4-dec/content.ts",
  "components/new-home-stack-4-dec-v2/content.ts",
  "components/new-home-stack-4-dec-v2/exampleUseCases.ts",
  "components/new-home-stack-4-dec-v2/sections/busywork/busywork.content.ts",
  "components/new-home-stack-4-dec-v2/sections/human-review/humanReview.content.ts",
  "components/new-home-stack-4-dec-v2/sections/after-launch/afterLaunch.content.ts",
  "components/new-home-stack-4-dec-v2/sections/testimonials/testimonials.content.ts",
  "components/new-home-stack-4-dec-v2/sections/trust/trust.content.ts",
  "components/new-home-stack-4-dec-v2/sections/integrations/integrations.content.ts",
  "components/new-home-stack-4-dec-v2/sections/footer/footer.links.ts",
  "content/solutions",
];

const DASHES = /[\u2014\u2013]/;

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
  "delve into",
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

const STACCATO_TRIAD = /\b[A-Z][a-z]+(?: [a-z]+){0,2}\.\s+[A-Z][a-z]+\.\s+[A-Z][a-z]+\./;

const THRESHOLDS = {
  design: 30,
  cro: 7.5,
  slop: 35,
};

async function readText(relPath) {
  return readFile(path.resolve(root, relPath), "utf8");
}

async function listFiles(target) {
  const absolute = path.resolve(root, target);
  try {
    const info = await stat(absolute);
    if (info.isFile()) return [absolute];
    const entries = await readdir(absolute, { withFileTypes: true });
    const nested = await Promise.all(entries.map((e) => listFiles(path.join(absolute, e.name))));
    return nested.flat();
  } catch {
    return [];
  }
}

/** Parse #rrggbb hex string into WCAG 2.1 relative luminance. */
function hexLuminance(hex) {
  const clean = hex.replace("#", "").trim();
  if (clean.length !== 6) return null;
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
  const match = css.match(new RegExp(`${varName}\\s*:\\s*([^;]+);`));
  return match ? match[1].trim() : null;
}

function extractConstNumber(source, constName) {
  const match = source.match(new RegExp(`export\\s+const\\s+${constName}\\s*=\\s*([0-9.]+)`));
  return match ? Number(match[1]) : null;
}

function extractConstString(source, constName) {
  const match = source.match(new RegExp(`export\\s+const\\s+${constName}\\s*=\\s*["'\`]([^"'\`]+)["'\`]`));
  return match ? match[1] : null;
}

/** Strip block/line comments from TS source so copy checks inspect real strings. */
function stripComments(source) {
  return source
    .replace(/\/\*[\s\S]*?\*\//g, (block) => block.replace(/[^\n]/g, " "))
    .replace(/(^|\s)\/\/.*$/gm, "$1");
}

async function scoreDesign() {
  let score = 40;
  const blockers = [];
  const findings = [];

  const [themeCss, introTs, layoutTs, busyworkSceneTs, busyworkCss, storyTs, darkPageTs, aiAgentTs, heroCss, integrationsCss, v2HeroTs] =
    await Promise.all([
      readText("components/new-home-stack-4-dec-v2/theme.module.css"),
      readText("components/new-home-stack-4-dec-v2/sections/busywork/intro.ts"),
      readText("components/new-home-stack-4-dec-v2/sections/busywork/layout.ts"),
      readText("components/new-home-stack-4-dec-v2/sections/busywork/BusyworkScene.tsx"),
      readText("components/new-home-stack-4-dec-v2/sections/busywork/Busywork.module.css"),
      readText("components/new-home-stack-4-dec-v2/sections/busywork/story.ts"),
      readText("components/new-home-stack-4-dec-v2/primitives/DarkPage.tsx"),
      readText("components/new-home-stack-4-dec-v2/sections/AiAgent.tsx"),
      readText("components/new-home-stack-4-dec-v2/hero/Hero.module.css"),
      readText("components/new-home-stack-4-dec-v2/sections/integrations/Integrations.module.css"),
      readText("components/new-home-stack-4-dec-v2/hero/V2Hero.tsx"),
    ]);

  // 1. WCAG AA contrast on muted text token
  const bgHex = extractCssVar(themeCss, "--v2-bg") ?? "#ffffff";
  const mutedHex = extractCssVar(themeCss, "--v2-muted");
  const mutedRatio = mutedHex ? contrastRatio(mutedHex, bgHex) : null;
  if (!mutedRatio || mutedRatio < 4.5) {
    score -= 4;
    blockers.push(`Design: --v2-muted (${mutedHex ?? "missing"}) fails WCAG AA 4.5:1 on ${bgHex} (got ${mutedRatio ? mutedRatio.toFixed(2) : "n/a"}:1)`);
  }

  // 2. Display & heading line-height floors
  const lhTight = Number(extractCssVar(themeCss, "--v2-lh-tight"));
  const lhHeading = Number(extractCssVar(themeCss, "--v2-lh-heading"));
  const lhSnug = Number(extractCssVar(themeCss, "--v2-lh-snug"));
  if (!Number.isFinite(lhTight) || lhTight < 1.05 || !Number.isFinite(lhHeading) || lhHeading < 1.12 || !Number.isFinite(lhSnug) || lhSnug < 1.15) {
    score -= 3;
    findings.push(`Design: Tight display line heights in theme.module.css (tight=${lhTight}, heading=${lhHeading}, snug=${lhSnug})`);
  }

  // 3. Busywork scroll-pin budget (prevent 3.8+ screen bloat)
  const introScreens = extractConstNumber(introTs, "INTRO_SCREENS");
  const pinScreens = extractConstNumber(layoutTs, "PIN_SCREENS");
  if (introScreens !== null && pinScreens !== null) {
    const total = Number((introScreens + pinScreens).toFixed(2));
    if (total > 2.8) {
      score -= 4;
      findings.push(`Design: Busywork pinned scroll is ${total} screens (budget <= 2.8 screens)`);
    }
  }

  // 4. Visible Busywork heading and mid-transition auto-settle (no blank wireframe stalls)
  if (/id="busywork-heading"[^>]*className=\{s\.srOnly\}/.test(busyworkSceneTs)) {
    score -= 3;
    findings.push("Design: #busywork-heading is hidden with srOnly, creating an unlabeled scroll zone");
  }
  if (!busyworkSceneTs.includes("settleIfMidIntro")) {
    score -= 2;
    findings.push("Design: BusyworkScene.tsx missing mid-transition auto-settle for paused scroll");
  }

  // 5. Distinct Agent vs. Human comments + visible pins + single-open state
  const hasDistinctPins =
    busyworkSceneTs.includes("agentPin") &&
    busyworkSceneTs.includes("humanPin") &&
    busyworkSceneTs.includes("agentBubble") &&
    busyworkSceneTs.includes("RobotIcon");
  if (!hasDistinctPins) {
    score -= 3;
    findings.push("Design: Busywork scene missing distinct Agent (robot + pin) vs. Human comment markers");
  }
  if (!storyTs.includes('"pinned"')) {
    score -= 2;
    findings.push("Design: Busywork story.ts missing 'pinned' stage to collapse previous comments");
  }

  // 6. Consistent light theme (or strict DarkPage mobile bleed protection if DarkPage is used)
  if (aiAgentTs.includes("<DarkPage")) {
    const hasDarkTarget = aiAgentTs.includes("data-v2-dark-target");
    const hasTightBand = /-(4[5-9])%\s+0px\s+-\1%/.test(darkPageTs);
    if (!hasDarkTarget || !hasTightBand) {
      score -= 4;
      blockers.push("Design: DarkPage mobile bleed protection missing (needs narrow -45%..-49% band and data-v2-dark-target on AiAgent)");
    }
  }

  // 7. Mobile integrations grid balance (12 tiles -> 4 columns, not 5)
  if (/repeat\(\s*5\s*,/.test(integrationsCss)) {
    score -= 2;
    findings.push("Design: Integrations.module.css uses a 5-column mobile grid that creates orphan rows for 12 tiles");
  }

  // 8. Reduced-motion fallbacks
  if (!heroCss.includes("prefers-reduced-motion") || !busyworkCss.includes("prefers-reduced-motion")) {
    score -= 3;
    findings.push("Design: Missing @media (prefers-reduced-motion: reduce) fallback in Hero or Busywork CSS");
  }

  // 9. Accessible Hero audience lens semantics
  if (!v2HeroTs.includes("aria-pressed")) {
    score -= 2;
    findings.push("Design: Hero audience switcher buttons missing aria-pressed semantics");
  }

  return {
    score: Math.max(0, Math.min(40, score)),
    max: 40,
    passBar: THRESHOLDS.design,
    blockers,
    findings,
  };
}

async function scoreCro() {
  let score = 10.0;
  const blockers = [];
  const findings = [];

  const [
    stackContent,
    v2Content,
    heroUrlForm,
    integrationsContent,
    testimonialsContent,
    humanReviewContent,
    afterLaunchContent,
    busyworkContent,
    footerLinks,
  ] = await Promise.all([
    readText("components/new-home-stack-4-dec/content.ts"),
    readText("components/new-home-stack-4-dec-v2/content.ts"),
    readText("components/home-2026/HeroUrlForm.tsx"),
    readText("components/new-home-stack-4-dec-v2/sections/integrations/integrations.content.ts"),
    readText("components/new-home-stack-4-dec-v2/sections/testimonials/testimonials.content.ts"),
    readText("components/new-home-stack-4-dec-v2/sections/human-review/humanReview.content.ts"),
    readText("components/new-home-stack-4-dec-v2/sections/after-launch/afterLaunch.content.ts"),
    readText("components/new-home-stack-4-dec-v2/sections/busywork/busywork.content.ts"),
    readText("components/new-home-stack-4-dec-v2/sections/footer/footer.links.ts"),
  ]);

  // 1. Hard blocker: plain http:// links to Superflow app/site
  const httpTargets = [
    ["components/new-home-stack-4-dec-v2/content.ts", v2Content],
    ["components/home-2026/HeroUrlForm.tsx", heroUrlForm],
    ["components/new-home-stack-4-dec/content.ts", stackContent],
  ];
  for (const [file, text] of httpTargets) {
    if (/http:\/\/(app\.)?usesuperflow\.(com|ai)/i.test(stripComments(text))) {
      score -= 2.0;
      blockers.push(`CRO: Plain http:// Superflow URL found in ${file} (must be https://)`);
    }
  }

  // 2. Hard blocker: unbuilt Trello or Jira tiles in homepage integrations grid
  const cleanIntegrations = stripComments(integrationsContent);
  if (/\bname:\s*["'](Trello|Jira)["']/.test(cleanIntegrations)) {
    score -= 2.0;
    blockers.push("CRO: Unbuilt Trello or Jira tile listed in homepage integrations.content.ts");
  }

  // 3. Hard blocker: duplicate 1. Review eyebrow
  const beforeEyebrow = extractConstString(stackContent, "BEFORE_EYEBROW");
  const humanEyebrow = extractConstString(humanReviewContent, "HUMAN_EYEBROW");
  if (beforeEyebrow && humanEyebrow && beforeEyebrow === humanEyebrow) {
    score -= 1.0;
    blockers.push(`CRO: Duplicate section eyebrow "${beforeEyebrow}" across BeforeHandoff and HumanReview`);
  }

  // 4. Dual-audience Hero self-selection & above-the-fold demo path
  const hasAllSegments =
    v2Content.includes('id: "all"') &&
    v2Content.includes('id: "agencies"') &&
    v2Content.includes('id: "web-teams"');
  if (!hasAllSegments || !v2Content.includes("/book-demo")) {
    score -= 1.5;
    blockers.push("CRO: Hero missing dual-audience self-selection (all / agencies / web-teams) or above-the-fold /book-demo CTA");
  }

  // 5. Dual-audience copy consistency (prevent agency-only regressions)
  const pageTitle = extractConstString(stackContent, "PAGE_TITLE") ?? "";
  if (!/agenc/i.test(pageTitle) || !/web team/i.test(pageTitle)) {
    score -= 0.7;
    findings.push(`CRO: PAGE_TITLE should address both agencies and web teams (got "${pageTitle}")`);
  }
  if (/Real agencies\./.test(stripComments(testimonialsContent))) {
    score -= 0.6;
    findings.push('CRO: Testimonials heading reverted to agency-only "Real agencies."');
  }
  if (/Clients review free\./.test(stripComments(stackContent))) {
    score -= 0.5;
    findings.push('CRO: Pricing subhead reverted to agency-only "Clients review free."');
  }
  if (/for agencies\./i.test(stripComments(footerLinks)) && !/web team/i.test(stripComments(footerLinks))) {
    score -= 0.5;
    findings.push("CRO: Footer tagline reverted to agency-only wording");
  }

  // 6. Enterprise scale cues surfaced (25+ sites, SSO, VPN, self-hosting, Enterprise)
  const scaleCorpus = `${stripComments(v2Content)}\n${stripComments(stackContent)}`;
  for (const cue of ["25+ sites", "SSO", "VPN", "Enterprise"]) {
    if (!scaleCorpus.includes(cue)) {
      score -= 0.4;
      findings.push(`CRO: Missing enterprise scale cue "${cue}" in Hero/Pricing/FAQ copy`);
    }
  }

  // 7. Audience-aware downstream tailoring (Monthly report + Busywork browser bar)
  if (!afterLaunchContent.includes("REPORT_TEXT_BY_AUDIENCE")) {
    score -= 0.4;
    findings.push("CRO: Monthly report card missing audience-aware REPORT_TEXT_BY_AUDIENCE");
  }
  if (!busyworkContent.includes("BUSYWORK_SITES_BY_AUDIENCE")) {
    score -= 0.4;
    findings.push("CRO: Busywork browser bar missing multi-site BUSYWORK_SITES_BY_AUDIENCE");
  }

  // 8. Non-trivial live-browser Busywork examples (flag commodity regressions)
  const cleanStack = stripComments(stackContent);
  if (/recieve|no alt text/i.test(cleanStack.slice(0, cleanStack.indexOf("BEFORE_EYEBROW")))) {
    score -= 0.8;
    findings.push("CRO: BUSYWORK_PINS contains commodity spellcheck/alt-text examples Claude alone can catch");
  }

  return {
    score: Math.max(0, Math.min(10, Number(score.toFixed(1)))),
    max: 10,
    passBar: THRESHOLDS.cro,
    blockers,
    findings,
  };
}

async function scoreStopSlop() {
  let score = 50;
  const blockers = [];
  const findings = [];

  const files = (await Promise.all(COPY_TARGETS.map(listFiles))).flat();

  for (const file of files) {
    const rel = path.relative(root, file);
    const raw = await readFile(file, "utf8");
    const lines = raw.split("\n");

    // 1. Hard copy-rule blockers: em/en dashes + banned Gen-1 slop phrases
    lines.forEach((line, idx) => {
      if (DASHES.test(line)) {
        score -= 5;
        blockers.push(`Stop-Slop: ${rel}:${idx + 1}: em dash or en dash found`);
      }
      const lower = line.toLowerCase();
      for (const phrase of BANNED_SLOP_PHRASES) {
        if (lower.includes(phrase)) {
          score -= 4;
          blockers.push(`Stop-Slop: ${rel}:${idx + 1}: banned phrase "${phrase}"`);
        }
      }
    });

    // 2. Prose voice checks on non-comment code/copy
    const clean = stripComments(raw);
    const cleanLower = clean.toLowerCase();

    for (const claim of COMPLIANCE_OVERCLAIMS) {
      if (cleanLower.includes(claim)) {
        score -= 6;
        blockers.push(`Stop-Slop: ${rel}: compliance overclaim "${claim}"`);
      }
    }

    for (const jargon of ML_JARGON_PHRASES) {
      if (cleanLower.includes(jargon)) {
        score -= 3;
        findings.push(`Stop-Slop: ${rel}: internal ML jargon "${jargon}"`);
      }
    }

    for (const passive of PASSIVE_COPY_PHRASES) {
      if (cleanLower.includes(passive)) {
        score -= 2;
        findings.push(`Stop-Slop: ${rel}: passive voice "${passive}"`);
      }
    }

    if (cleanLower.includes("your ai agent") && cleanLower.includes("agents recheck")) {
      score -= 3;
      findings.push(`Stop-Slop: ${rel}: "agent" actor collision ("your AI agent" vs. "Agents recheck")`);
    }

    const stringLiterals = Array.from(clean.matchAll(/"([^"\n]{8,})"/g)).map((m) => m[1]);
    for (const str of stringLiterals) {
      if (STACCATO_TRIAD.test(str) && !/Review\. Fix\. Recheck\./.test(str)) {
        score -= 2;
        findings.push(`Stop-Slop: ${rel}: clipped staccato triad "${str}"`);
      }
    }
  }

  // 3. Hero bullet brevity check (zen conciseness: <= 16 words per bullet)
  const v2Content = stripComments(await readText("components/new-home-stack-4-dec-v2/content.ts"));
  const heroBullets = Array.from(v2Content.matchAll(/"((?:Review|Monitor|Fix with MCP):[^"]+)"/g)).map((m) => m[1]);
  for (const bullet of heroBullets) {
    const words = bullet.trim().split(/\s+/).length;
    if (words > 16) {
      score -= 2;
      findings.push(`Stop-Slop: Verbose Hero bullet (${words} words, limit <= 16): "${bullet}"`);
    }
  }

  return {
    score: Math.max(0, Math.min(50, score)),
    max: 50,
    passBar: THRESHOLDS.slop,
    blockers,
    findings,
  };
}

function formatMarkdown(result) {
  const rows = [
    ["Impeccable Design", `${result.design.score} / ${result.design.max}`, `>= ${result.design.passBar}`, result.design.pass ? "PASS" : "FAIL"],
    ["Marketingskills CRO", `${result.cro.score.toFixed(1)} / ${result.cro.max}`, `>= ${result.cro.passBar}`, result.cro.pass ? "PASS" : "FAIL"],
    ["Stop-Slop / Copy Voice", `${result.slop.score} / ${result.slop.max}`, `>= ${result.slop.passBar}`, result.slop.pass ? "PASS" : "FAIL"],
  ];

  const lines = [
    "## Superflow Site Quality Scorecard",
    "",
    "| Framework | Score | Pass Bar | Status |",
    "|---|---:|---:|---|",
    ...rows.map((r) => `| **${r[0]}** | ${r[1]} | ${r[2]} | **${r[3]}** |`),
    "",
    `**Overall Gate:** ${result.passed ? "PASS" : "FAIL"} (${result.blockers.length} blocker(s), ${result.findings.length} warning(s))`,
  ];

  if (result.blockers.length > 0) {
    lines.push("", "### Blockers", ...result.blockers.map((b) => `- ${b}`));
  }
  if (result.findings.length > 0) {
    lines.push("", "### Findings", ...result.findings.map((f) => `- ${f}`));
  }
  return lines.join("\n");
}

function formatTerminal(result) {
  const pad = (str, len) => str.padEnd(len, " ");
  const lines = [
    "================================================================",
    "          SUPERFLOW MARKETING SITE QUALITY SCORECARD",
    "================================================================",
    `  ${pad("Impeccable Design", 24)} ${String(result.design.score).padStart(4)} / ${result.design.max}   [pass >= ${result.design.passBar}]  ${result.design.pass ? "PASS" : "FAIL"}`,
    `  ${pad("Marketingskills CRO", 24)} ${result.cro.score.toFixed(1).padStart(4)} / ${result.cro.max}   [pass >= ${result.cro.passBar}]  ${result.cro.pass ? "PASS" : "FAIL"}`,
    `  ${pad("Stop-Slop / Copy Voice", 24)} ${String(result.slop.score).padStart(4)} / ${result.slop.max}   [pass >= ${result.slop.passBar}]  ${result.slop.pass ? "PASS" : "FAIL"}`,
    "----------------------------------------------------------------",
    `  Overall Gate: ${result.passed ? "PASS" : "FAIL"} (${result.blockers.length} blocker(s), ${result.findings.length} warning(s))`,
    "================================================================",
  ];

  if (result.blockers.length > 0) {
    lines.push("", "Blockers:");
    for (const b of result.blockers) lines.push(`  [BLOCKER] ${b}`);
  }
  if (result.findings.length > 0) {
    lines.push("", "Findings:");
    for (const f of result.findings) lines.push(`  [WARN]    ${f}`);
  }
  return lines.join("\n");
}

async function main() {
  const args = new Set(process.argv.slice(2));
  const [design, cro, slop] = await Promise.all([scoreDesign(), scoreCro(), scoreStopSlop()]);

  const blockers = [...design.blockers, ...cro.blockers, ...slop.blockers];
  const findings = [...design.findings, ...cro.findings, ...slop.findings];

  const designPass = design.score >= design.passBar && design.blockers.length === 0;
  const croPass = cro.score >= cro.passBar && cro.blockers.length === 0;
  const slopPass = slop.score >= slop.passBar && slop.blockers.length === 0;
  const passed = designPass && croPass && slopPass && blockers.length === 0;

  const result = {
    passed,
    design: { ...design, pass: designPass },
    cro: { ...cro, pass: croPass },
    slop: { ...slop, pass: slopPass },
    blockers,
    findings,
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
