// Labels the v2 Before handoff pictures need that v1's copy does not have.
// Every other word in the section comes from components/new-home-stack-4-dec/content.ts.
// The captions read their numbers and names from that copy, so they cannot drift.

import {
  BEFORE_FINDINGS,
  BEFORE_TEAM_COMMENT,
  SAMPLE_CLIENT,
  SAMPLE_SITE,
} from "@/components/new-home-stack-4-dec/content";

/** Label over the field the agency types its rule into. */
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

const totalFound = Object.values(BEFORE_AGENT_RESULTS).reduce((sum, result) => sum + result.found, 0);

/** Read out after each agent once it has finished. */
export const BEFORE_AGENT_PASS = "No issues";
export function beforeAgentFound(count: number): string {
  return count === 1 ? "1 issue" : `${count} issues`;
}

/** The two pills on a finding, and what a screen reader hears once decided. */
export const BEFORE_ACCEPT = "Accept";
export const BEFORE_REJECT = "Reject";
export const BEFORE_DECIDED = { accept: "Accepted", reject: "Rejected" } as const;

const accepted = BEFORE_FINDINGS.filter((finding) => finding.decision === "accept").length;
const rejected = BEFORE_FINDINGS.length - accepted;

/** The small line under each card: what its picture shows. */
export const BEFORE_CAPTIONS = {
  agents: `A first scan of ${SAMPLE_SITE} finds ${totalFound} issues.`,
  custom: `A rule for ${SAMPLE_CLIENT}, checked on every page.`,
  decide: `${accepted} accepted, ${rejected} rejected, and a note from ${BEFORE_TEAM_COMMENT.who}.`,
} as const;
