// Unified example use cases for the v2 homepage, switching dynamically with
// the Hero's audience lens (All teams / Agencies vs. Web teams).
//
// Default (All teams / Agencies): Lumiere Med Spa (lumieremedspa.com), a
// multi-location healthcare/med-spa brand with 24 client sites.
// Web teams: Meridian Cloud (meridiancloud.com), an enterprise marketing fleet
// spanning 42 regional sites.
//
// Every finding highlights live-browser QA that a coding agent alone cannot
// verify from static code (consent gating, 390px mobile overlaps, rendered
// contrast, and post-deploy rechecks).
//
// House rules: short plain words, active voice, one idea per sentence, no dashes.

import type { Finding } from "@/components/new-home-stack-4-dec/content";
import type { HeroAudienceId } from "./content";
import type { FindingId, PinId } from "./sections/busywork/layout";

export type BusyworkPinId = PinId;
export type BusyworkFindingId = FindingId;

export type DeployRow = { path: string; time: string };

export type ExampleUseCase = {
  domain: string;
  busyworkUrl: string;
  busyworkQueue: string;
  clientName: string;
  orgName: string;
  orgMark: string;
  guestPerson: string;
  guestInitials: string;
  busyworkPins: Readonly<Record<BusyworkPinId, { who: string; text: string }>>;
  busyworkFixLines: Readonly<Record<BusyworkFindingId, string>>;
  busyworkTeamLine: string;
  beforeCustomCheck: string;
  beforeFindings: readonly Finding[];
  beforeTeamComment: { who: string; text: string };
  beforeCaptions: { agents: string; custom: string; decide: string };
  humanTagPin: { who: string; text: string };
  humanMobileComment: string;
  humanGuestComment: string;
  humanCaptions: { tag: string; mobile: string; guest: string };
  deployRows: readonly DeployRow[];
  reportText: string;
  aiChat: {
    ask: string;
    answer: string;
    recheck: string;
    sendAsk: string;
    sendAnswer: string;
  };
};

const MED_SPA_BASE: Omit<ExampleUseCase, "busyworkQueue" | "reportText"> = {
  domain: "lumieremedspa.com",
  busyworkUrl: "lumieremedspa.com/checkout",
  clientName: "Lumiere Med Spa",
  orgName: "Northwind Studio",
  orgMark: "N",
  guestPerson: "Dana Wells",
  guestInitials: "DW",
  busyworkPins: {
    privacy: { who: "Data Privacy", text: "Meta Pixel fires before cookie consent" },
    copy: { who: "Copywriter", text: "Lead with membership pricing above fold" },
    mobile: { who: "Mobile Inspector", text: "Chat widget covers Checkout at 390px" },
    design: { who: "Designer", text: "Swap hero for the Q4 campaign shoot" },
    wcag: { who: "Accessibility", text: "CTA contrast 2.6:1 over photo (WCAG AA)" },
  },
  busyworkFixLines: {
    privacy: "Gated Meta Pixel behind consent banner",
    mobile: "Moved chat widget clear of Checkout CTA",
    wcag: "Raised CTA contrast to 5.2:1 (WCAG AA)",
  },
  busyworkTeamLine: "Left pricing copy and campaign photo to your team",
  beforeCustomCheck: "Every treatment page shows medical disclaimer and booking CTA.",
  beforeFindings: [
    { agent: "Data Privacy", text: "Meta Pixel fires before consent", decision: "accept" },
    { agent: "Mobile Inspector", text: "Chat covers Book now below 390px", decision: "accept" },
    { agent: "Consistency Checker", text: "“Lumiere” and “Lumière” in footer", decision: "reject" },
    { agent: "Your check", text: "No disclaimer on /laser-resurfacing", decision: "accept" },
  ],
  beforeTeamComment: { who: "Sam", text: "Swap the hero photo for the Q4 shoot." },
  beforeCaptions: {
    agents: "A first scan of lumieremedspa.com finds 13 issues.",
    custom: "A rule for Lumiere Med Spa, checked on every page.",
    decide: "3 accepted, 1 rejected, and a note from Sam.",
  },
  humanTagPin: { who: "Copywriter", text: "Lead with membership pricing above fold" },
  humanMobileComment: "Can the button say Book a consult?",
  humanGuestComment: "Love the new treatment photos.",
  humanCaptions: {
    tag: "Your copywriter flags a heading on lumieremedspa.com.",
    mobile: "Dana Wells comments on a button from a phone.",
    guest: "Dana Wells from Lumiere Med Spa joins as a guest.",
  },
  deployRows: [
    { path: "/checkout", time: "2:14 pm" },
    { path: "/treatments", time: "11:30 am" },
    { path: "/locations", time: "9:05 am" },
  ],
  aiChat: {
    ask: "Fix the open Superflow issues on lumieremedspa.com",
    answer: "Meta Pixel fired before consent on /checkout. I gated it behind OneTrust in ConsentScript.tsx.",
    recheck: "Superflow checked /checkout live: fixed",
    sendAsk: "Add the issues from my own check to Superflow",
    sendAnswer: "Added 4 comments on lumieremedspa.com.",
  },
};

const ENTERPRISE_FLEET: ExampleUseCase = {
  domain: "meridiancloud.com",
  busyworkUrl: "meridiancloud.com/pricing",
  busyworkQueue: "1 of 42 regional sites",
  clientName: "Meridian Cloud",
  orgName: "Web Platform",
  orgMark: "W",
  guestPerson: "Priya Nair",
  guestInitials: "PN",
  busyworkPins: {
    privacy: { who: "Data Privacy", text: "Marketing tag fires in EU before opt-in" },
    copy: { who: "Copywriter", text: "Lead with Enterprise SSO tier on /pricing" },
    mobile: { who: "Mobile Inspector", text: "Cookie bar hides Request Demo at 390px" },
    design: { who: "Designer", text: "Replace legacy product UI in hero" },
    wcag: { who: "Accessibility", text: "Pricing toggle fails WCAG AA contrast" },
  },
  busyworkFixLines: {
    privacy: "Deferred marketing tag behind EU OneTrust",
    mobile: "Cleared cookie bar off Request Demo CTA",
    wcag: "Raised pricing toggle contrast to 5.4:1",
  },
  busyworkTeamLine: "Left Enterprise copy and hero UI to your team",
  beforeCustomCheck: "Every EU page loads OneTrust before analytics tags.",
  beforeFindings: [
    { agent: "Data Privacy", text: "Marketing tag fires before EU opt-in", decision: "accept" },
    { agent: "Mobile Inspector", text: "Cookie bar covers Demo below 390px", decision: "accept" },
    { agent: "Consistency Checker", text: "“SSO” and “Single Sign-On” in footer", decision: "reject" },
    { agent: "Your check", text: "OneTrust loads late on /de/pricing", decision: "accept" },
  ],
  beforeTeamComment: { who: "Sam", text: "Replace the legacy UI in the hero." },
  beforeCaptions: {
    agents: "A first scan of meridiancloud.com finds 13 issues.",
    custom: "A rule for Meridian Cloud, checked on every region.",
    decide: "3 accepted, 1 rejected, and a note from Sam.",
  },
  humanTagPin: { who: "Copywriter", text: "Lead with Enterprise SSO tier on /pricing" },
  humanMobileComment: "Can this button say Request a demo?",
  humanGuestComment: "Legal copy on /de/pricing looks good.",
  humanCaptions: {
    tag: "Your copywriter flags a heading on meridiancloud.com.",
    mobile: "Priya Nair comments on a button from a phone.",
    guest: "Priya Nair from Legal joins with no seat needed.",
  },
  deployRows: [
    { path: "/de/pricing", time: "2:14 pm" },
    { path: "/enterprise", time: "11:30 am" },
    { path: "/security", time: "9:05 am" },
  ],
  reportText: "With your logo, ready for leadership.",
  aiChat: {
    ask: "Fix the open Superflow issues on meridiancloud.com",
    answer: "OneTrust loaded after analytics on /de/pricing. I deferred TagManager in Head.tsx.",
    recheck: "Superflow checked /de/pricing live: fixed",
    sendAsk: "Add the issues from my own check to Superflow",
    sendAnswer: "Added 4 comments on meridiancloud.com.",
  },
};

export const EXAMPLE_USE_CASES: Readonly<Record<HeroAudienceId, ExampleUseCase>> = {
  all: {
    ...MED_SPA_BASE,
    busyworkQueue: "1 of 24 sites",
    reportText: "With your logo, ready for clients or leadership.",
  },
  agencies: {
    ...MED_SPA_BASE,
    busyworkQueue: "1 of 24 client sites",
    reportText: "With your logo, ready for clients.",
  },
  "web-teams": ENTERPRISE_FLEET,
};

export function exampleUseCaseFor(audienceId: HeroAudienceId): ExampleUseCase {
  return EXAMPLE_USE_CASES[audienceId] ?? EXAMPLE_USE_CASES.all;
}
