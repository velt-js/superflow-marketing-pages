// Labels the v2 Before handoff pictures need that v1's copy does not have.
// Every other word in the section comes from components/new-home-stack-4-dec/content.ts.

/** Label over the field the team types its rule into. */
export const BEFORE_CHECK_LABEL = "New check";

/**
 * What each first-scan agent finds on the sample site, and how long it runs
 * (ms). The same sample numbers as v1's hero scan (AGENT_RESULTS in
 * components/new-home-stack-4-dec/HeroArtifact.tsx, which it does not
 * export): 13 issues in all, and AI Visibility passes. Keep the two in step.
 */
export const BEFORE_AGENT_RESULTS: Readonly<Record<string, { found: number; runs: number }>> = {
  "Link Checker": { found: 1, runs: 1300 },
  "Image Inspector": { found: 3, runs: 1700 },
  "Mobile Inspector": { found: 2, runs: 900 },
  Accessibility: { found: 4, runs: 2100 },
  "AI Visibility": { found: 0, runs: 1500 },
  Proofreader: { found: 1, runs: 1100 },
  "Consistency Checker": { found: 2, runs: 1600 },
};

/** Read out after each agent once it has finished. */
export const BEFORE_AGENT_PASS = "No issues";
export function beforeAgentFound(count: number): string {
  return count === 1 ? "1 issue" : `${count} issues`;
}

/** The two pills on a finding, and what a screen reader hears once decided. */
export const BEFORE_ACCEPT = "Accept";
export const BEFORE_REJECT = "Reject";
export const BEFORE_DECIDED = { accept: "Accepted", reject: "Rejected" } as const;

/** Interactive trigger sources shown in the 4th bento card. */
export type BeforeTriggerId = "manual" | "github" | "vercel" | "webhook" | "mcp" | "cms";

export type BeforeTrigger = {
  id: BeforeTriggerId;
  label: string;
  event: (domain: string) => string;
};

export const DEFAULT_BEFORE_TRIGGER_ID: BeforeTriggerId = "github";

export const BEFORE_TRIGGERS: readonly BeforeTrigger[] = [
  {
    id: "manual",
    label: "Manual URL",
    event: (domain) => `Paste ${domain} -> instant browser scan`,
  },
  {
    id: "github",
    label: "GitHub PR",
    event: () => "PR #412 opened -> 7 QA agents queued on preview URL",
  },
  {
    id: "vercel",
    label: "Vercel deploy",
    event: (domain) => `deployment.ready -> scanning ${domain}`,
  },
  {
    id: "webhook",
    label: "Webhooks",
    event: () => "POST /v1/reviews/trigger -> 202 Queued",
  },
  {
    id: "mcp",
    label: "MCP",
    event: () => "superflow.run_review({ url }) -> live results",
  },
  {
    id: "cms",
    label: "Webflow / CMS",
    event: (domain) => `site.published -> 7 QA agents scanning ${domain}`,
  },
] as const;

export const BEFORE_TRIGGER_COPY = {
  groupLabel: "Review trigger sources",
  flowChip: "auto-queues 7 QA agents",
  queueTitle: "Scan queued",
  queueTime: "just now",
  liveStatus: "Browser live",
} as const;
