---
name: marketingskills-cro
description: Evaluate Superflow marketing pages using Corey Haines' marketingskills CRO, copywriting, and copy-editing framework across 7 conversion dimensions and dual-buyer clarity (agencies and enterprise web teams). Use whenever changing page structure, headlines, CTAs, proof, or positioning.
---

# Marketingskills CRO and Page Structure Audit

Evaluate every marketing page change for conversion clarity, trust accuracy, and buyer alignment before it ships.

## Target Buyers (Dual-Audience Positioning)

Superflow serves two core segments and must never create "audience whiplash" down the page:
1. **Agencies (small 5 to 15 sites, and large 30 to 200+ client sites):** care about QA agents catching bugs first, one-link client review with no login, white-label monthly reports, and multi-site scale (`25+ sites`).
2. **In-house and enterprise web teams:** care about compliance/accessibility/privacy checks across releases, team and stakeholder review, post-launch monitoring with Slack/GitHub alerts, Claude/Cursor MCP fixes, and security (`SOC 2 Type II`, `HIPAA`, `VPN staging`, `SSO/SCIM`, `self-hosting`).

Default copy must stay unified across SEO `<title>`, Hero, section headings, Pricing, Testimonials, FAQ, and Footer. Use quiet self-selection (`All teams`, `Agencies`, `Web teams`) where tailored wording helps.

## 7-Dimension CRO Scorecard (0 to 10 each, Average / 10)

Target bar: **>= 7.5 / 10** automated floor, **>= 8.0 / 10** full review.

| # | Dimension | What passes | What fails |
|---|---|---|---|
| 1 | Value Proposition (5-Second Test) | Clear what Superflow does (`Review`, `Monitor`, `Fix with MCP`), who it serves, and multi-site scope | Singular "your site" underselling scale, vague claims, missing core pillars |
| 2 | Headline Effectiveness | `<title>` and `<h1>` match positioning; headings state concrete outcomes or workflows | Mismatched `<title>` vs. H1, hidden headings during scroll pins, duplicate eyebrows |
| 3 | CTA Hierarchy and Placement | Consistent primary CTA (`Scan a site free`) + above-the-fold sales path (`Book a demo`) + `https://` links | Competing CTA labels/casing, plain `http://` URLs, demo path buried thousands of pixels down |
| 4 | Visual Hierarchy and Scannability | Calm editorial header stacks, crisp inline lead-ins, progressive scroll cue | Long unlabeled scroll stalls, cramped heading line heights |
| 5 | Trust Signals and Social Proof | Verified live integrations only, real metrics (`15,000+` reviews), attributed quotes | Listing unbuilt connectors (Trello/Jira) as verified, duplicated customer stats |
| 6 | Objection Handling (Scale and Enterprise) | Surfaces `25+ sites`, `SSO`, `VPN staging`, `self-hosting`, custom page limits, and human sign-off gate | Leaving enterprise buyers wondering about 100-page caps, login walls, or AI false positives |
| 7 | Friction Points | Fast self-selection, crisp interactive proof, real-browser examples Claude alone cannot catch | Commodity examples (spellcheck/alt-text), blocked CTAs, excessive page drag |

## Buyer Story Clarity Check

Always report separate `/10` clarity scores for:
- Small agency (5 to 15 sites)
- Large agency (30+ sites)
- Large in-house web team

## Automated Enforcement

Run `npm run score:site` (static CRO and trust checks) and `npm run test:quality` (rendered browser verification). Any plain `http://` app link, unbuilt integration tile, duplicate section eyebrow, or agency-only copy regression fails the gate.
