// Labels the v2 Busywork picture needs that v1's copy does not have. The
// comments come from BUSYWORK_PINS and the chat's tool name and ask from
// AI_CHAT, both in components/new-home-stack-4-dec/content.ts.

import type { HeroAudienceId } from "../../content";

/**
 * The three stages of the continuous flow line above the picture.
 * `short` is what a phone shows; the full words stay for screen readers.
 */
export const BUSYWORK_STEPS = [
  { full: "Agents and people review", short: "Review" },
  { full: "Claude or Cursor fixes", short: "Fix" },
  { full: "Superflow rechecks", short: "Recheck" },
] as const;

/** Quiet loop indicator on the right of the flow header; illuminates once Recheck passes. */
export const BUSYWORK_LOOP_LABEL = "Repeats after every deploy";

/** Browser bar domain and multi-site queue cue, tailored to the selected hero tab. */
export const BUSYWORK_SITES_BY_AUDIENCE: Record<HeroAudienceId, { domain: string; queue: string }> = {
  all: { domain: "lumieremedspa.com/checkout", queue: "1 of 24 sites" },
  agencies: { domain: "brightsmile.com/book", queue: "1 of 24 client sites" },
  "web-teams": { domain: "meridiancloud.com/checkout", queue: "1 of 18 sites" },
};

/** What the AI agent reports, one line per fix, in the panel. Keyed by finding. */
export const BUSYWORK_FIX_LINES = {
  privacy: "Gated Meta Pixel behind consent banner",
  mobile: "Moved chat widget clear of Checkout CTA",
  wcag: "Raised CTA contrast to 5.2:1 (WCAG AA)",
} as const;

/** The panel's last line: what it leaves to people. */
export const BUSYWORK_TEAM_LINE = "Left pricing copy and campaign photo to your team";

/** The small pass tag added to media/CTA cards once WCAG contrast passes. */
export const BUSYWORK_WCAG_TAG = "AA 5.2:1";

/** Short label pill shown on AI agent comments to separate them from human comments. */
export const BUSYWORK_AGENT_BADGE = "AI";

/** The chip a fixed comment shrinks to: Fixed, then Passed once rechecked. */
export const BUSYWORK_CHIPS = { fixed: "Fixed", passed: "Passed" } as const;

/** The button your team presses in the panel, before and after the press. */
export function busyworkApprove(count: number): string {
  return `Approve ${count} fixes`;
}
export const BUSYWORK_APPROVED = "Approved";

/** The end beat, on the frame once the recheck has run. */
export function busyworkSummary(count: number): string {
  return `Recheck: all ${count} fixes passed`;
}

/** The tag on the scan line that turns the hero into the page under review. */
export const BUSYWORK_SCAN_LABEL = "Scanning";
