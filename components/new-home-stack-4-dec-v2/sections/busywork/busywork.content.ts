// Labels the v2 Busywork picture needs that v1's copy does not have. The
// comments come from BUSYWORK_PINS and the chat's tool name and ask from
// AI_CHAT, both in components/new-home-stack-4-dec/content.ts.

/**
 * The three steps of the story, in the progress bar above the picture.
 * `short` is what a phone shows; the full words stay for screen readers.
 */
export const BUSYWORK_STEPS = [
  { full: "Agents and people review", short: "Review" },
  { full: "Claude or Cursor fixes", short: "Fix" },
  { full: "Superflow rechecks", short: "Recheck" },
] as const;

/** What the AI agent reports, one line per fix, in the panel. Keyed by finding. */
export const BUSYWORK_FIX_LINES = {
  link: "Pointed Book a visit to /book",
  typo: "Changed “recieve” to “receive”",
  alt: "Added alt text to 3 images",
} as const;

/** The panel's last line: what it leaves to people. */
export const BUSYWORK_TEAM_LINE = "Left tone and design to your team";

/** The typo, fixed, as the Proofreader's comment shows it once the fix lands. */
export const BUSYWORK_TYPO_FIXED = "“receive”";

/** The small tag each image gets once it has alt text. */
export const BUSYWORK_ALT_TAG = "alt";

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
