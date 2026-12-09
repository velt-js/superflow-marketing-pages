---
name: stop-slop-humanizer
description: Edit and score Superflow marketing copy on the 50-point Stop-Slop and Humanizer rubric (Directness, Density, Trust, Authenticity, Rhythm). Enforces zero em/en dashes, zero AI buzzwords, active voice, clear actor naming, and terse zen brevity.
---

# Stop-Slop and Humanizer Copy Pass

Run this pass at the end of every copy edit so Superflow reads like a sharp human team, never Gen-1 AI hype or Gen-2 telegraphic fragments.

## Non-Negotiable House Rules

1. **Zero em dashes or en dashes:** Never use `\u2014` or `\u2013` in marketing copy, UI labels, comments, or PR copy. Use periods, commas, colons, or parentheses instead.
2. **Zero Gen-1 AI buzzwords:** Never use `seamless`, `verification`, `one per row`, `per row`, `one per line`, `website monitoring`, `game-changer`, `revolutionize`, `supercharge`, `unlock the power`, `elevate your`, `cutting-edge`, `next-generation`, `delve`, `tapestry`, `leverage our`, or `streamline your workflow`.
3. **Never promise legal compliance:** Superflow flags common gaps so teams can act; never write that Superflow "makes a site compliant" or "guarantees compliance".
4. **Never collide the word "agent":** Name actors plainly. Say **QA agents** (or **Superflow**) for Superflow's checks, and **Claude or Cursor** for the user's coding assistant. Never write "your AI agent fixes it. Agents recheck."
5. **Active voice and plain English:**
   - Replace passive voice (`"Screenshots are captured automatically."` -> `"Superflow grabs the screenshot."`).
   - Cut ML spec jargon (`"Confidence floors hide low-certainty findings"` -> `"Superflow filters out noisy flags."`).
   - Keep human gatekeeping clear (`"before it's actioned."`).
6. **Avoid synthetic staccato triads:** Do not stack clipped 1-to-3-word fragments like `"Open the link. Tap. Type."`. Write short, natural sentences (`"Tap the page to leave a comment."`).
7. **Keep bullets terse and zen:** Hero bullets and feature card lead-ins should stay crisp (ideally 6 to 14 words) with one clear idea per sentence.
8. **No commodity demo copy:** Never showcase trivial checks (`"recieve"` typo, basic missing alt text) that make readers think Claude in an IDE could replace Superflow. Showcase real rendered browser checks (cookie/pixel firing order, mobile widget overlap, computed WCAG contrast over photography).

## 50-Point Stop-Slop Rubric (Pass Bar: >= 35 / 50)

Score each dimension out of 10:
1. **Directness (`/10`):** Gets straight to the claim with zero throat-clearing or hedging.
2. **Density (`/10`):** Every word earns its place; no filler, no repeated metrics.
3. **Trust (`/10`):** Verifiable claims only, honest caveats, accurate integration counts.
4. **Authenticity (`/10`):** Sounds like engineers and designers shipping real sites, zero buzzwords or ML jargon.
5. **Rhythm (`/10`):** Natural sentence cadence; avoids both bloated clauses and robotic clipped triads.

## Automated Enforcement

Run `npm run check:copy` and `npm run score:site`. Both run automatically in `.githooks/pre-commit`, `npm run build` (`prebuild`), and GitHub Actions CI.
