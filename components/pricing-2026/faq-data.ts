// /pricing FAQ content: short plain-text answers in literal product
// language (no internal plan codenames), with seat prices and AI page
// credit allowances read from pricing-data.ts and site-agents-data.ts.
// Kept in a server-safe module (no "use client") so the page can build the
// FAQPage JSON-LD from the same array the client <FaqSection> renders: one
// source of truth for both.

import type { FaqItem } from "@/components/home-2026/faq-data";
import { TIERS } from "@/components/pricing/pricing-data";
import { AI_CREDITS_INCLUDED, SITE_AGENTS_PRICE_LABEL } from "./site-agents-data";

/** "Growth is $24 ($29 monthly) and Scale is $32 ($39 monthly)". */
const YEARLY_PRICES = TIERS.filter((tier) => !tier.customPrice && tier.monthlyPrice !== "0")
  .map((tier) => `${tier.name} is $${tier.annualPrice} ($${tier.monthlyPrice} monthly)`)
  .join(" and ");

export const PRICING_FAQ_ITEMS: FaqItem[] = [
  {
    question: "What is 1 AI page credit?",
    answer: `One page checked by all 7 QA agents across desktop and mobile, with visual change history and diffs. Starter includes ${AI_CREDITS_INCLUDED.starter} free credits, Growth includes ${AI_CREDITS_INCLUDED.growth} credits per month, and Scale includes ${AI_CREDITS_INCLUDED.scale} credits per month. Extra pages scanned are ${SITE_AGENTS_PRICE_LABEL}.`,
  },
  {
    question: "Do unchanged pages use credits?",
    answer:
      "No. Monitoring only uses a credit when a page changes or when you trigger a scan. Human reviews, comments, and guest approvals never use credits.",
  },
  {
    question: "What counts as a paid seat?",
    answer:
      "Only internal team members you invite to manage projects count as paid Team seats. Clients and external reviewers join as Guests and approve for free on every plan.",
  },
  {
    question: "How many pages per site can be monitored?",
    answer:
      "Each plan monitors up to 100 pages per site on Starter, 250 on Growth, 500 on Scale, and custom limits on Enterprise. There are no limits on comments, projects on paid plans, or guest reviewers.",
  },
  {
    question: "What counts as a site?",
    answer:
      "One domain with its www, staging, and preview addresses. PDFs, videos, and images are not sites.",
  },
  {
    question: "Is yearly billing cheaper?",
    answer: `Yes, two months free. Per seat per month, ${YEARLY_PRICES}.`,
  },
  {
    question: "Are there volume discounts for large teams or sites?",
    answer:
      "Yes. Teams with more than 25 seats or more than 1,000 scanned pages per month can book a demo for custom Enterprise seat pricing, custom volume credit pools, SSO, VPN staging, and HIPAA BAA.",
  },
  {
    question: "How secure is Superflow?",
    answer:
      "SOC 2 Type II, audited every year, with data encrypted in transit and at rest. Enterprise adds SAML SSO, SCIM, HIPAA with BAA, audit logs, and self-hosting.",
  },
];

