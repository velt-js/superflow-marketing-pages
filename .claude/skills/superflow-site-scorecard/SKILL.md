---
name: superflow-site-scorecard
description: Run the honest 3-layer Superflow marketing site quality evaluation (Layer 1 deterministic CI invariants, Layer 2 Playwright browser and CDP telemetry, and Layer 3 bottom-up qualitative rubric review across Impeccable Design, Marketingskills CRO, Stop-Slop Humanizer, and Buyer Story). Use before checking in or opening a PR for any marketing page change.
---

# Superflow Site Scorecard (3-Layer Pre-Ship Evaluation)

Use this skill whenever evaluating, editing, or reviewing any Superflow marketing page (`app/page.tsx`, `components/new-home-stack-4-dec*`, `components/solutions-2026/*`, `content/solutions/*`, or landing page templates).

The quality system is deliberately split into three distinct layers so automated pass/fail checks are never confused with qualitative human/agent rubric scores.

## Layer 1: Deterministic CI Invariants (Binary PASS/FAIL)

Run these commands locally before every commit or PR:

```bash
npm run check:copy
npm run score:site
npm run lint
```

- `scripts/check-copy-rules.mjs` scans text and code files (`.ts`, `.tsx`, `.js`, `.mjs`, `.json`, `.md`, `.mdx`, `.txt`) for em/en dashes and banned phrases, skipping binary assets and CSS.
- `scripts/score-site-quality.mjs` runs fail-closed binary invariants grouped by **Design & A11y**, **CRO & Trust Accuracy**, and **Copy Hygiene**, reporting `X / Y checks PASS` and exiting `1` on any missing file, unparseable token/constant, or failed invariant.
- **Layer 1 never emits fake `40/40`, `10.0/10`, or `50/50` scores.** Passing Layer 1 means only that deterministic invariants hold; qualitative scores must come from Layer 3.

## Layer 2: Browser Quality and CDP Performance Telemetry

Verify real rendered DOM, geometry, landmarks, contrast, and runtime budgets against a production build:

```bash
npm run build
npm run test:quality
```

This runs both Playwright suites in `tests/quality/`:
- `tests/quality/site-quality.spec.ts`: top-level HTML5 landmarks (`main`, `header`, `footer`), Hero "7 Agents" dropdown non-overlap geometry against the primary submit CTA, whole-page unbuilt connector accuracy (`Trello`/`Jira`), zero broken internal `#anchor` links, computed WCAG 2.1 AA contrast across `main`/`nav`/`footer` and key typography, sticky `Modern 1` horizontal stepper (`nav[aria-label="How Superflow works"]`), `375px` and `390px` mobile overflow + light-canvas stability, Hero audience switcher, and Hero-to-Busywork auto-settle.
- `tests/quality/site-performance.spec.ts`: Chromium DevTools Protocol (CDP) budgets for DOM nodes, initial JS/fonts, TBT, CLS, idle/scroll CPU, JS heap peak/leak delta, and off-screen canvas pixels.

## Layer 3: Qualitative Bottom-Up Rubric Review

Apply all three sibling skills plus the Buyer Story check **bottom-up starting from `0`** (never start from 100% and subtract):

1. **`impeccable-design-audit`** (`/40` across 10 heuristics, 0 to 4 each; pass bar `>= 30 / 40`, target `>= 34 / 40`)
2. **`marketingskills-cro`** (`/10` across 7 CRO dimensions; pass bar `>= 7.5 / 10`, target `>= 8.0 / 10`)
3. **`stop-slop-humanizer`** (`/50` across Directness, Density, Trust, Authenticity, Rhythm; pass bar `>= 35 / 50`, target `>= 40 / 50`)
4. **Buyer Story Clarity** (`Small Agency / Large Agency / Web Team`, each `/10`; pass bar `>= 7.5` average)

### Mandatory Evidence and Adversarial Weaknesses Rules

- **Start from 0:** Award every point bottom-up only with concrete observed evidence (specific file path, rendered line, selector, measured contrast ratio, or browser/screenshot verification). Unverified dimensions score `0`.
- **Adversarial weaknesses check:** Before finalizing any Layer 3 score, list at least 3 concrete remaining weaknesses, blind spots, or tradeoffs on the live page. If none can be named, the review is not finished.

### Scorecard Report Template

Include Layer 1, Layer 2, and Layer 3 results together in your review or PR summary:

| Layer / Framework | Pass Bar | Result | Status |
|---|---|---|---|
| Layer 1: Deterministic CI Invariants | All checks PASS | X / Y checks PASS | PASS / FAIL |
| Layer 2: Browser Quality + CDP Perf | All specs PASS | X / Y tests PASS | PASS / FAIL |
| Layer 3: Impeccable Design (bottom-up) | >= 30 / 40 | X / 40 | PASS / FAIL |
| Layer 3: Marketingskills CRO (bottom-up) | >= 7.5 / 10 | X.X / 10 | PASS / FAIL |
| Layer 3: Stop-Slop / Copy Voice (bottom-up) | >= 35 / 50 | X / 50 | PASS / FAIL |
| Layer 3: Buyer Story (Small / Large Agency / Web Team) | >= 7.5 avg | X.X / X.X / X.X | PASS / FAIL |

## Enforcement Points

1. **Local pre-commit hook (`.githooks/pre-commit`):** Runs Layer 1 (`check:copy`, `score:site`) and ESLint on staged files before every commit. Wired automatically via `npm install` (`package.json` `"prepare"`).
2. **Build gate (`package.json` `"prebuild"`):** Runs Layer 1 (`check:copy` and `score:site`) before `next build`.
3. **CI/CD workflow (`.github/workflows/site-quality-gate.yml`):** Runs Layer 1 invariants + ESLint, posts the Layer 1 Markdown invariant report to the GitHub Actions job summary, builds Next.js, and runs Layer 2 Playwright quality and CDP performance suites (`tests/quality`).
