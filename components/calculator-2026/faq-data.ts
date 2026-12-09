// /calculator FAQ content. Server-safe module (no "use client") so the
// page can build FAQPage JSON-LD from the same array the client
// <FaqSection> renders, matching the /pricing pattern.

import type { FaqItem } from "@/components/home-2026/faq-data";
import {
  AI_CREDITS_INCLUDED,
  SITE_AGENTS_CAPABILITIES_SENTENCE,
  SITE_AGENTS_PRICE_LABEL,
  SITE_AGENTS_PRICE_USD,
} from "@/components/pricing-2026/site-agents-data";

export const CALCULATOR_FAQ_ITEMS: FaqItem[] = [
  {
    question: "How is the ROI calculated?",
    answer:
      "Assets reviewed per month times QA minutes per asset gives your monthly review hours. Superflow's agents take roughly 70% of that first pass, so those hours go back to your team. Hours back times your hourly billing rate, times twelve, is the yearly billings-recovered figure. Reviewer worth is the same hours expressed as full-time reviewers (160 hours per month).",
  },
  {
    question: "Where does the 70% come from?",
    answer:
      "It is the share of the manual first pass agents take over: checking links, spelling, brand consistency, and layout on every site change, desktop and mobile. Your team still makes every judgment call, which is the remaining share.",
  },
  {
    question: "What counts as an asset?",
    answer:
      "Anything your team checks before a client sees it: a web page, video, PDF, image, or Lottie file. If it goes through review, count it.",
  },
  {
    question: "What does Superflow cost against the recovered billings?",
    answer:
      `Per-seat plans start free, and guests and unchanged pages are free on every plan. AI page credits are ${SITE_AGENTS_PRICE_LABEL} (1 credit = 1 page), with ${AI_CREDITS_INCLUDED.starter} free on Starter, ${AI_CREDITS_INCLUDED.growth}/month on Growth, and ${AI_CREDITS_INCLUDED.scale}/month on Scale, covering ${SITE_AGENTS_CAPABILITIES_SENTENCE}. Scanning 500 changed pages costs $${Math.round(SITE_AGENTS_PRICE_USD * 500)} a month while the calculator shows five or six figures recovered per year.`,
  },
  {
    question: "Does my whole team need paid seats?",
    answer:
      "No. You pay per team seat only. Guest users, including your clients and external reviewers, are free and unlimited on every plan.",
  },
];
