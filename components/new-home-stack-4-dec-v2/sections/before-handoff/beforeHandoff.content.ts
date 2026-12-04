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

/** Read out after each agent once it has finished. */
export const BEFORE_AGENT_DONE = "Done";

/** The two pills on a finding, and what a screen reader hears once decided. */
export const BEFORE_ACCEPT = "Accept";
export const BEFORE_REJECT = "Reject";
export const BEFORE_DECIDED = { accept: "Accepted", reject: "Rejected" } as const;

const accepted = BEFORE_FINDINGS.filter((finding) => finding.decision === "accept").length;
const rejected = BEFORE_FINDINGS.length - accepted;

/** The small line under each card: what its picture shows. */
export const BEFORE_CAPTIONS = {
  agents: `A first scan of ${SAMPLE_SITE}.`,
  custom: `A rule for ${SAMPLE_CLIENT}, checked on every page.`,
  decide: `${accepted} accepted, ${rejected} rejected, and a note from ${BEFORE_TEAM_COMMENT.who}.`,
} as const;
