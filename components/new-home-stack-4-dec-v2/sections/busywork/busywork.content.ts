// Labels the v2 Busywork picture needs that v1's copy does not have. Every
// other word in the section comes from components/new-home-stack-4-dec/content.ts.

import type { SamplePin } from "@/components/new-home-stack-4-dec/content";

/** The three steps of the story, in the progress bar above the picture. */
export const BUSYWORK_STEPS = ["Agents flag", "Team decides", "Client approves"] as const;

/**
 * One more agent finding, for the team to turn down: the Proofreader flags
 * the clinic's own name as a typo. It shows why a person keeps the judgment.
 */
export const BUSYWORK_FALSE_FLAG: SamplePin = { by: "agent", who: "Proofreader", text: "“Brightsmile”" };

/** The badge a comment gets once someone on the team, or the client, decides. */
export const BUSYWORK_VERDICTS = { accept: "Accepted", reject: "Rejected", approve: "Approved" } as const;

/** The client's cursor tag and the role beside their name on the last comment. */
export const BUSYWORK_CLIENT = "Client";

/** The client's last comment, the end of the story. */
export const BUSYWORK_CLIENT_SAYS = "Looks great. Ship it.";
