---
name: impeccable-design-audit
description: Evaluate Superflow marketing pages for visual design craft, typography, contrast, layout rhythm, cognitive load, and mobile resilience using a 40-point heuristic scorecard. Use before shipping any homepage or landing-page UI change.
---

# Impeccable Design Audit

Audit any Superflow marketing page against visual craft, usability, accessibility, and zen restraint before code is merged.

## Core Design Principles for Superflow

1. **Design-canvas identity, never generic SaaS clutter:** Superflow's visual world is a calm Figma-style canvas (dashed grids, selection frames, pinned comments, restrained `#0859d4` blue accent). Keep every addition zen and editorial; avoid "Times Square" badge piles, loud gradients, or competing callout boxes.
2. **Instant visual hierarchy:** Readers should parse section eyebrow, headline, subhead, and card lead-ins in one glance. Use left editorial stacks (`Option A`) and inline editorial lead-ins (`Option B`) where appropriate.
3. **Readable typography and WCAG AA contrast:**
   - Muted body text on `#ffffff` must meet WCAG AA (`>= 4.5:1`, e.g. `--v2-muted: #5c5c62`).
   - Display headings need comfortable line height (`>= 1.12` on desktop, `>= 1.18` on mobile; tight display `>= 1.08`).
4. **Comment and product clarity:** On canvas scenes, AI QA agent comments and human comments must be distinguishable in 0.1 seconds (distinct color + robot icon + comment pin vs. human photo + comment pin), and only one comment bubble should compete for focus at a time on scroll scenes.
5. **Respect scroll budget and reduced motion:** Pinned scroll sequences should stay compact (`<= 2.5` screens total) with a visible heading from the start and full `@media (prefers-reduced-motion: reduce)` fallbacks.
6. **Zero mobile regressions:** Zero horizontal overflow at `375px` and `390px`, balanced mobile grids (no awkward orphan rows), and a consistent light canvas across scroll sections without sudden whole-page dark-mode flips.

## 10-Heuristic Scorecard (0 to 4 each, Total / 40)

Score each heuristic honestly (0 = broken, 1 = poor, 2 = mixed, 3 = solid, 4 = exemplary). Target bar: **>= 30 / 40** automated floor, **>= 34 / 40** full design review.

| # | Heuristic | What to inspect |
|---|---|---|
| 1 | Aesthetic and Minimalist Design | Zen restraint, whitespace balance, zero visual noise or redundant badges |
| 2 | Match Between System and Real World | Accurate product visuals, real-browser examples, clear AI vs. human cues |
| 3 | Help and Proof Visuals | Clear sample artifacts, readable screenshots, honest framing |
| 4 | Visibility of System Status | Clear active states, smooth progress indicators, zero blank skeleton zones |
| 5 | User Control and Freedom | Clean escape/close controls, non-punishing scroll pacing, jumpable beats |
| 6 | Consistency and Standards | Unified header layout, card rhythm, CTA styling, and sequential numbering |
| 7 | Error Prevention and Accuracy | No overlapping dropdowns covering CTAs, accurate tiles/counts, HTTPS links |
| 8 | Recognition Rather Than Recall | Explicit labels, scannable flow line, low working-memory nav |
| 9 | Flexibility and Dual Paths | Clean paths for both self-serve and enterprise/agency buyers |
| 10 | Mobile and Contrast Resilience | Zero overflow at 375px/390px, WCAG AA contrast, consistent light-theme scroll |

## Automated Enforcement

Run `npm run score:site` locally (and `npm run test:quality` after `npm run build`) to verify contrast tokens, line-height tokens, scroll-pin budget, visible headings, reduced-motion rules, and consistent light-canvas theme checks.
