// Labels the v2 Busywork picture needs that v1's copy does not have. Every
// other word in the section comes from components/new-home-stack-4-dec/content.ts.

import type { PinBy } from "@/components/new-home-stack-4-dec/content";

/** The legend under the picture, and the word read out before each pin. */
export const BUSYWORK_LEGEND: Readonly<Record<PinBy, string>> = { agent: "Agents", team: "Your team" };
