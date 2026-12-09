# Project skills

Emil Kowalski's design-engineering skills, copied from
https://github.com/emilkowalski/skills at commit f2a50de0df80919bea4a498af1c7d2b38bce5ebf (MIT, see
LICENSE-emil-skills). Claude Code loads every folder here as a skill.

The ones that fit this site, a web marketing site:

- `animate`: build an animation, from "should it animate" to curve and duration.
- `choreograph`: order and overlap when several things move together.
- `review-animations`: review motion code against a strict bar.
- `animation-performance`: keep motion on transform and opacity, inside the frame budget.
- `remove-animations`: find motion that does not earn its place and cut it.
- `improve-animations`, `find-animation-opportunities`, `fix-layout-shift`,
  `break-ui`, `emil-design-eng`: wider audits and polish.

`animate-expo`, `write-swift`, `mobile-native`, `gestures`, `ask-sonner`,
`pick-ui-library`, `prototype`, `apple-design` and `learn-taste` are for other
kinds of work and were copied only to keep the set whole.

To update Emil's skills, copy the `skills/` folder of that repository over this one.

## Site quality evaluation skills (required before check-in)

These four project skills govern design craft, CRO structure, and copy voice across the marketing site, backed by automated scoring in `scripts/score-site-quality.mjs`, `.githooks/pre-commit`, and `.github/workflows/site-quality-gate.yml`:

- `superflow-site-scorecard`: orchestrator skill that runs all three evaluation frameworks plus `npm run score:site` and reports the Before/After scorecard.
- `impeccable-design-audit`: 40-point design craft, WCAG AA contrast, typography, cognitive load, and mobile resilience rubric (pass bar >= 30 / 40).
- `marketingskills-cro`: Corey Haines' 7-dimension CRO, CTA hierarchy, trust accuracy, and dual-buyer clarity rubric for agencies and enterprise web teams (pass bar >= 7.5 / 10).
- `stop-slop-humanizer`: 50-point prose voice rubric enforcing zero em/en dashes, zero AI buzzwords, active voice, clear actor naming, and terse zen brevity (pass bar >= 35 / 50).
