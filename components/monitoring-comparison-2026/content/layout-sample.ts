// Layout sample for the monitoring comparison page. "Sample Monitor" is a
// made-up product. Every competitor cell, price and source below is a
// placeholder, and the page says so in a banner. No fact here is about a
// real product.

import type { MonitoringComparisonPage } from "../types";

const PLACEHOLDER = "Sample fact goes here.";
const CHECKED_ON = "Sample date";

export const LAYOUT_SAMPLE: MonitoringComparisonPage = {
  slug: "layout-sample",
  sample: true,
  competitor: {
    name: "Sample Monitor",
    url: "https://example.com",
    kind: "sample tool",
  },
  checkedOn: CHECKED_ON,
  hero: {
    kicker: "Monitoring comparison",
    summary:
      "Sample summary goes here. It says in one sentence how the two products differ.",
    pickSuperflow: [
      "Sample reason to pick Superflow goes here.",
      "A second sample reason goes here.",
      "A third sample reason goes here.",
    ],
    pickCompetitor: [
      "Sample reason to pick Sample Monitor goes here.",
      "A second sample reason goes here.",
    ],
  },
  rows: {
    setup_how: { state: "yes", note: PLACEHOLDER, sources: [1] },
    setup_install: { state: "partial", note: PLACEHOLDER, sources: [1] },

    uptime: { state: "yes", note: PLACEHOLDER, sources: [1, 2] },
    ssl_expiry: { state: "yes", note: PLACEHOLDER, sources: [1] },
    domain_expiry: { state: "partial", note: PLACEHOLDER, sources: [2] },

    broken_links: { state: "yes", note: PLACEHOLDER, sources: [1] },
    spelling: { state: "no", note: PLACEHOLDER, sources: [1] },
    accessibility: { state: "unknown" },
    seo: { state: "partial", note: PLACEHOLDER, sources: [3] },
    ai_visibility: { state: "unknown" },
    performance: { state: "yes", note: PLACEHOLDER, sources: [1] },
    mobile_layout: { state: "no", note: PLACEHOLDER, sources: [1] },
    images: { state: "unknown" },
    // consistency is left out on purpose: a missing row reads as "not stated".
    custom_rules: { state: "partial", note: PLACEHOLDER, sources: [3] },
    security: { state: "yes", note: PLACEHOLDER, sources: [1] },
    privacy_compliance: { state: "unknown", note: PLACEHOLDER },

    change_detection: { state: "partial", note: PLACEHOLDER, sources: [1] },
    visual_compare: { state: "no", note: PLACEHOLDER, sources: [1] },
    deploy_checks: { state: "yes", note: PLACEHOLDER, sources: [3] },

    schedule: { state: "yes", note: PLACEHOLDER, sources: [2] },
    triggers: { state: "partial", note: PLACEHOLDER, sources: [3] },

    whole_site: { state: "no", note: PLACEHOLDER, sources: [1] },
    page_limits: { state: "yes", note: PLACEHOLDER, sources: [2] },
    behind_login: { state: "unknown" },

    score: { state: "no", note: PLACEHOLDER, sources: [1] },
    issue_detail: { state: "yes", note: PLACEHOLDER, sources: [1] },
    history: { state: "partial", note: PLACEHOLDER, sources: [2] },

    alert_channels: { state: "yes", note: PLACEHOLDER, sources: [1] },
    alert_rules: { state: "yes", note: PLACEHOLDER, sources: [1] },

    client_report: { state: "partial", note: PLACEHOLDER, sources: [1] },
    white_label: { state: "unknown" },
    report_schedule: { state: "yes", note: PLACEHOLDER, sources: [1] },
    report_formats: { state: "yes", note: PLACEHOLDER, sources: [1] },
    status_page: { state: "yes", note: PLACEHOLDER, sources: [1] },

    multi_site: { state: "yes", note: PLACEHOLDER, sources: [1] },
    ai_use: { state: "unknown" },
    integrations: { state: "yes", note: PLACEHOLDER, sources: [3] },
  },
  cadence: {
    slots: ["minutes", "hourly", "daily", "manual"],
    detail: "Sample cadence detail goes here.",
    slotNotes: {
      minutes: PLACEHOLDER,
      manual: PLACEHOLDER,
    },
    sources: [2],
  },
  alertChannels: ["Sample channel A", "Sample channel B", "Sample channel C", "Sample channel D"],
  pricing: {
    publicPricing: true,
    summary: "Sample pricing summary goes here.",
    startingPrice: "Sample price goes here.",
    plans: [
      {
        name: "Sample plan A",
        price: "€00",
        period: "sample period",
        includes: ["Sample limit goes here.", "Sample limit goes here too."],
      },
      {
        name: "Sample plan B",
        price: "£00",
        period: "sample period",
        includes: ["Sample limit goes here."],
      },
      {
        name: "Sample plan C",
        price: "Sample price",
        includes: [],
      },
    ],
    meteredOn: PLACEHOLDER,
    freeTier: PLACEHOLDER,
    contract: PLACEHOLDER,
    sources: [2],
  },
  strengths: [
    { text: "Sample strength of Sample Monitor goes here.", sources: [1] },
    { text: "A second sample strength goes here.", sources: [2] },
    { text: "A third sample strength goes here.", sources: [1, 3] },
  ],
  faq: [
    {
      question: "Sample question goes here?",
      answer: "Sample answer goes here. It stays within two sentences.",
    },
    {
      question: "A second sample question goes here?",
      answer: "Sample answer goes here.",
    },
    {
      question: "A third sample question goes here?",
      answer: "Sample answer goes here.",
    },
  ],
  sources: [
    {
      n: 1,
      title: "Sample source: features page",
      url: "https://example.com/features",
      checkedOn: CHECKED_ON,
    },
    {
      n: 2,
      title: "Sample source: pricing page",
      url: "https://example.com/pricing",
      checkedOn: CHECKED_ON,
    },
    {
      n: 3,
      title: "Sample source: docs page",
      url: "https://example.com/docs",
      checkedOn: CHECKED_ON,
    },
  ],
};

/** The same sample with no public price list, to show that pricing state. */
export const LAYOUT_SAMPLE_NO_PRICING: MonitoringComparisonPage = {
  ...LAYOUT_SAMPLE,
  slug: "layout-sample-no-pricing",
  pricing: {
    publicPricing: false,
    summary: "Sample Monitor sells through a demo.",
    contract: PLACEHOLDER,
    sources: [2],
  },
};
