// Words for the v2 trust section.
//
// They started as a mirror of the shared home-2026 TrustSection's, which
// keeps them as unexported constants, and that shared file is not ours to
// change. The homepage has since moved on: the heading, its highlight and the
// fifth pillar (self-hosting) are this page's own. The four other pillars and
// the CTAs still match the shared copy: if that changes, decide here whether
// this page follows.

export const TRUST_HEADING = "What your security team will ask.";

export const TRUST_CTAS = {
  primary: { label: "Book Demo", href: "/book-demo" },
  secondary: { label: "View Trust Center", href: "/security" },
} as const;

/** The words in the heading the selection highlight sweeps across. */
export const TRUST_HIGHLIGHT = "security team";

export type TrustPillar = { id: string; title: string; description: string };

export const TRUST_PILLARS: readonly TrustPillar[] = [
  {
    id: "human-in-the-loop",
    title: "Human in the Loop",
    description:
      "AI does the first pass; a person or the client signs off on every asset. Confidence floors hide low-certainty findings, and any finding can be overridden.",
  },
  {
    id: "white-label",
    title: "White-label",
    description:
      "Your logo on the review toolbar your clients see and the admin panel your team runs. One upload, every project.",
  },
  {
    id: "compliance",
    title: "Compliance and evidence",
    description:
      "SOC 2 Type II, HIPAA with BAA, data residency options, WCAG 2.1 AA on client-facing surfaces, plus the audit trail of every comment, finding, and approval.",
  },
  {
    id: "access-identity",
    title: "Access and identity",
    description: "Roles for Admin, Member, and Guest, per-project access, unlimited guest seats, SSO and SCIM on Enterprise.",
  },
  {
    id: "self-hosting",
    title: "Self-hosting",
    description: "Run Superflow in your own cloud. Available on Enterprise.",
  },
];
