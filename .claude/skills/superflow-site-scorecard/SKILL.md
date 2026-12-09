---
name: superflow-site-scorecard
description: Run the complete 3-skill Superflow marketing site evaluation (Impeccable Design + Corey Haines marketingskills CRO + Stop-Slop Humanizer) plus automated local and CI scoring gates. Use before checking in or opening a PR for any marketing page change.
---

# Superflow Site Scorecard (Required Pre-Ship Evaluation)

Use this skill whenever evaluating, editing, or reviewing any Superflow marketing page (`app/page.tsx`, `components/new-home-stack-4-dec*`, `components/solutions-2026/*`, `content/solutions/*`, or landing page templates).

## Step 1: Run Automated Local Gates

Always execute these commands before committing or opening a PR:

```bash
npm run check:copy
npm run score:site
npm run lint
```

For layout, scroll, contrast, or interactive changes, also verify against a real production build:

```bash
npm run build
npm run test:quality
```

## Step 2: Run the 3-Skill Qualitative Review

Apply all three sibling skills in order:
1. **`impeccable-design-audit`** (score `/40` across 10 heuristics; pass bar `>= 30 / 40`, target `>= 34 / 40`)
2. **`marketingskills-cro`** (score `/10` across 7 CRO dimensions + buyer clarity for small agencies, large agencies, and large web teams; pass bar `>= 7.5 / 10`, target `>= 8.0 / 10`)
3. **`stop-slop-humanizer`** (score `/50` across Directness, Density, Trust, Authenticity, Rhythm; pass bar `>= 35 / 50`, target `>= 40 / 50`)

## Step 3: Report Before vs. After Scorecard

Include a concise scorecard table in your review or PR description:

| Framework | Threshold | Score | Status |
|---|---|---|---|
| Impeccable Design | >= 30 / 40 | X / 40 | PASS / FAIL |
| Marketingskills CRO | >= 7.5 / 10 | X.X / 10 | PASS / FAIL |
| Stop-Slop / Copy Voice | >= 35 / 50 | X / 50 | PASS / FAIL |
| Buyer Story (Small Agency / Large Agency / Web Team) | >= 7.5 avg | X.X / X.X / X.X | PASS / FAIL |

## Enforcement Points

1. **Local pre-commit hook (`.githooks/pre-commit`):** Runs `check:copy`, `score:site`, and ESLint on staged files before every commit. Wired automatically via `npm install` (`package.json` `"prepare"`).
2. **Build gate (`package.json` `"prebuild"`):** Runs `check:copy` and `score:site` before `next build`.
3. **CI/CD workflow (`.github/workflows/site-quality-gate.yml`):** Runs on every PR and push to `main`, posts the Markdown scorecard to the GitHub Actions job summary, runs ESLint, builds Next.js, and runs Playwright browser quality checks (`tests/quality`).
