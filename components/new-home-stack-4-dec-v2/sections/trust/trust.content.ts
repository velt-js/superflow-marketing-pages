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
  primary: { label: "Book a demo", href: "/book-demo" },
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
      "Superflow filters out noisy flags. Your team approves or dismisses every finding before anyone changes your site.",
  },
  {
    id: "white-label",
    title: "White-label",
    description:
      "Add your logo to monthly reports from Growth. White-label the review toolbar and client portal on Scale and Enterprise.",
  },
  {
    id: "compliance",
    title: "Compliance and evidence",
    description:
      "Every plan encrypts data in transit and at rest, with WCAG 2.1 AA review surfaces. Enterprise adds SOC 2 Type II, HIPAA with BAA, data residency, and audit logs.",
  },
  {
    id: "access-identity",
    title: "Access and identity",
    description:
      "Every plan includes unlimited free guest seats. Scale adds per-project access control, and Enterprise adds SAML SSO and SCIM.",
  },
  {
    id: "self-hosting",
    title: "Self-hosting",
    description: "Run Superflow in your own cloud. Available on Enterprise.",
  },
];
