// Superflow vs Acquia Web Governance. Every Acquia fact below comes from the
// checked fact sheet for this vendor, read from Acquia's own pages on the
// date in CHECKED_ON. The Superflow side of each row lives in
// superflow-facts.ts.

import type { MonitoringComparisonPage } from "../types";

const CHECKED_ON = "21 Dec 2026";

export const ACQUIA_WEB_GOVERNANCE_PAGE: MonitoringComparisonPage = {
  slug: "acquia-web-governance",
  competitor: {
    name: "Acquia Web Governance",
    url: "https://www.acquia.com/products/acquia-web-governance",
    kind: "web governance platform",
  },
  checkedOn: CHECKED_ON,
  hero: {
    kicker: "Monitoring comparison",
    summary:
      "Acquia Web Governance is a governance platform that scans sites for accessibility, content quality, technical SEO, content policies and data privacy, sold by quote after a demo. Superflow runs AI checks on a site's live pages, finds page changes and sends client reports.",
    pickSuperflow: [
      "You want a change check with four compare modes, on desktop and mobile.",
      "You want checks for AI search readiness and for blurry, stretched, broken or empty images.",
      "You want a report for each check and a monthly client report, each with an agency view and a client view.",
      "You want to add a site by its URL, with nothing to install.",
    ],
    pickCompetitor: [
      "You need WCAG 2.0, 2.1 and 2.2 checks at A, AA and AAA, plus PDF accessibility scans capped by plan.",
      "You need GDPR and CCPA privacy checks and a cookie consent manager. Add-ons on Standard and Professional.",
      "You need uptime checks every 1 or 5 minutes, with slow-response notices. Add-on on Standard.",
      "You need your own brand, legal and style rules checked on every page. Not available on Standard.",
    ],
  },
  rows: {
    setup_how: {
      state: "yes",
      note: "The crawler, Monsidobot, finds pages by following links and reading the XML sitemap.",
      sources: [2],
    },
    setup_install: {
      state: "partial",
      note: "A script is needed for Statistics, Heatmaps, PageAssist, Consent Manager and PageCorrect. Acquia's docs disagree on whether the main scan needs it.",
      sources: [2, 3, 4, 5, 6],
    },

    uptime: {
      state: "partial",
      note: "Checks every 1 or 5 minutes. Add-on on Standard, included in Professional and Enterprise.",
      sources: [7, 8],
    },
    ssl_expiry: { state: "unknown" },
    domain_expiry: { state: "unknown" },

    broken_links: {
      state: "yes",
      note: "Finds broken links across all domains. Content Quality is listed on all three plans.",
      sources: [9, 8],
    },
    spelling: {
      state: "yes",
      note: "Spelling check with a custom dictionary, plus a readability score. Grammar checks are not stated.",
      sources: [9],
    },
    accessibility: {
      state: "yes",
      note: "WCAG 2.0, 2.1 and 2.2 at A, AA and AAA, plus the ADA. PDF accessibility scans are capped at 200, 500 or 1,000 by plan.",
      sources: [10, 8],
    },
    seo: {
      state: "yes",
      note: "Technical SEO checks across the domain, listed by priority, with an SEO score. On all three plans.",
      sources: [11, 8],
    },
    ai_visibility: { state: "unknown" },
    performance: {
      state: "partial",
      note: "Performance scans with Core Web Vitals. Not available on Standard, an add-on on Professional, 10 pages on Enterprise.",
      sources: [11, 8],
    },
    mobile_layout: {
      state: "partial",
      note: "Two WCAG mobile checks: pinch-to-zoom is not turned off and no scrolling in two directions. The product guide lists Mobile scans, which simulate a mobile device, as a paid add-on.",
      sources: [10, 12],
    },
    images: {
      state: "partial",
      note: "Finds broken images. The browser extension flags missing alt text. Blurry or stretched image checks are not stated.",
      sources: [9, 13],
    },
    consistency: {
      state: "partial",
      note: "Content Policies check pages against brand, legal and style rules. Not available on Standard.",
      sources: [9, 8],
    },
    custom_rules: {
      state: "partial",
      note: "Custom policies and rules, which can be written in plain language with an AI assistant. Content Policies are not available on Standard.",
      sources: [9, 12, 8],
    },
    security: { state: "unknown" },
    privacy_compliance: {
      state: "partial",
      note: "Data Privacy scan and Cookie Consent Manager. Add-ons on Standard and Professional, included in Enterprise.",
      sources: [14, 8],
    },

    change_detection: {
      state: "unknown",
      note: "Scan History charts issue counts and scores over time. Detecting changes to a page is not stated.",
    },
    visual_compare: { state: "unknown" },
    deploy_checks: {
      state: "unknown",
      note: "A Quick Scan inside Drupal can check a page before it goes live. Checks started by a deploy are not stated.",
    },

    schedule: {
      state: "yes",
      note: "Features page: weekly, biweekly, monthly, bimonthly or quarterly. Pricing table: Weekly Scanning on every plan. A product page FAQ says daily, weekly or custom intervals.",
      sources: [6, 8, 1],
    },
    triggers: {
      state: "yes",
      note: "An admin can run an on-demand full scan (typically 100 a month, set by contract). Also a single-page scan, a page scan in the browser extension and a Quick Scan inside Drupal.",
      sources: [15, 2, 13],
    },

    whole_site: {
      state: "yes",
      note: "Crawls all pages of a site by following links and reading the XML sitemap. Page volume is licensed by contract.",
      sources: [16, 2, 12],
    },
    page_limits: {
      state: "partial",
      note: "Page volume is set by contract and not published. PDF scans are 200, 500 or 1,000 by plan, and Starter is limited to 500 scanned pages a month.",
      sources: [8, 12],
    },
    behind_login: {
      state: "partial",
      note: "Form, Basic Auth or Office 365 login for the crawler if the contract permits it. The product guide says to scan public-facing pages only. Sites only on a private network cannot be scanned.",
      sources: [2, 16, 12],
    },

    score: {
      state: "partial",
      note: "Scores per module: an accessibility score, an SEO score, a readability score and a compliance percentage. A single site score is not stated.",
      sources: [17, 11, 9],
    },
    issue_detail: {
      state: "yes",
      note: "SEO issues show priority, the pages affected and fix guidance. The browser extension suggests AI fixes by role; screenshots are not stated.",
      sources: [11, 13],
    },
    history: {
      state: "yes",
      note: "Scan History charts issue counts and compliance scores over time. How long history is kept is not stated.",
      sources: [18],
    },

    alert_channels: {
      state: "yes",
      note: "Email is the channel its pages name: downtime and slow-response notices, and reports after each scan. Other channels are not stated.",
      sources: [7, 19],
    },
    alert_rules: {
      state: "partial",
      note: "Notices for downtime and slow response, and exemptions for planned downtime. On-call and escalation are not stated.",
      sources: [5, 20, 7],
    },

    client_report: {
      state: "partial",
      note: "The agency page says scheduled reports can show clients the work done. Reports can go to people who do not use Web Governance. A report layout made for clients is not described.",
      sources: [21, 6],
    },
    white_label: { state: "unknown" },
    report_schedule: {
      state: "yes",
      note: "Assigned reports are emailed to each user after each scan. The features page also names weekly reports.",
      sources: [19, 6, 22],
    },
    report_formats: {
      state: "yes",
      note: "Reports by email, exports sent to the account email and a Print view in Scan History. File types are not stated.",
      sources: [23, 18],
    },
    status_page: { state: "unknown" },

    multi_site: {
      state: "yes",
      note: "Many domains in one account, with domain groups and user permissions. The agency page describes one view of all client domains.",
      sources: [21, 6],
    },
    ai_use: {
      state: "yes",
      note: "AI fix suggestions by role (Remediation Companion), an AI Policy Assistant, an MCP server. Remediation Companion is on all plans in the pricing table, a paid add-on in the product guide.",
      sources: [1, 9, 13, 8, 12],
    },
    integrations: {
      state: "yes",
      note: "Jira, Drupal, WordPress and other CMSs, a browser extension for Chrome, Edge and Firefox, an API and an MCP server.",
      sources: [13],
    },
  },
  cadence: {
    slots: ["minutes", "weekly", "manual"],
    detail:
      "Scheduled scans: the features page lists weekly, biweekly, monthly, bimonthly or quarterly, and a product page FAQ says daily, weekly or custom intervals. Uptime checks run every 1 or 5 minutes.",
    slotNotes: {
      minutes: "Uptime only. Add-on on Standard.",
      weekly: "Weekly Scanning is listed on every plan.",
      manual:
        "On-demand full scan by an admin, typically 100 a month, set by contract.",
    },
    sources: [6, 1, 8, 7, 15],
  },
  alertChannels: ["Email"],
  pricing: {
    publicPricing: false,
    summary:
      "Standard, Professional and Enterprise are listed with features only, and each plan button leads to a demo request. Acquia says pricing depends on the number of pages and the complexity of the site. No price or currency is shown on any page read.",
    plans: [
      {
        name: "Standard",
        price: "Quote",
        period: "annual subscription",
        includes: [
          "Weekly Scanning, On-Demand Scans, Accessibility, Content Quality, Technical SEO and 200 PDF Accessibility Scans.",
          "Uptime Monitoring, Data Privacy, Cookie Consent Manager and Heatmaps are add-ons.",
          "Content Policies and Performance Scans are not available.",
        ],
      },
      {
        name: "Professional",
        price: "Quote",
        period: "annual subscription",
        includes: [
          "Uptime Monitoring and Content Policies are included.",
          "500 PDF Accessibility Scans and 250 Heatmaps pages.",
          "Data Privacy, Cookie Consent Manager and Performance Scans are add-ons.",
        ],
      },
      {
        name: "Enterprise",
        price: "Quote",
        period: "annual subscription",
        includes: [
          "Uptime Monitoring, Content Policies, Data Privacy and Cookie Consent Manager are included.",
          "1,000 PDF Accessibility Scans, 500 Heatmaps pages and 10 Performance Scans pages.",
        ],
      },
      {
        name: "Web Governance Starter",
        price: "Free for Acquia Cloud Platform clients",
        includes: [
          "The agency page says clients on Acquia Cloud Platform may already be entitled to it, and it is not in the pricing table.",
          "Limited to 500 scanned pages a month, with monthly scans.",
          "Accessibility module, Reports, Scan History and Fast Track.",
        ],
      },
    ],
    meteredOn:
      "Pages scanned, per the product guide, with each crawl of the same page or document counted again. Users are unlimited.",
    freeTier:
      "No free plan or trial is stated. A free one-off Quick Check Report covers the first 10 pages of a domain, and clients on Acquia Cloud Platform may be entitled to a free Starter license.",
    contract: "Annual subscription. Every plan goes through a demo request.",
    sources: [8, 12, 24, 21],
  },
  strengths: [
    {
      text: "Accessibility checks against WCAG 2.0, 2.1 and 2.2 at levels A, AA and AAA, plus PDF accessibility scans capped at 200, 500 or 1,000 by plan.",
      sources: [10, 8],
    },
    {
      text: "Data privacy checks against GDPR, CCPA and the Australian Privacy Act 1988, and a Cookie Consent Manager. Both are add-ons on Standard and Professional and included in Enterprise.",
      sources: [14, 8],
    },
    {
      text: "Uptime checks every 1 or 5 minutes, with email notices for downtime and slow response. An add-on on Standard, included in Professional and Enterprise.",
      sources: [7, 8],
    },
    {
      text: "Technical SEO checks across the whole domain, with an SEO score tracked over time. On all three plans.",
      sources: [11, 8],
    },
    {
      text: "Page speed checks with Core Web Vitals. Not available on Standard, an add-on on Professional, 10 pages on Enterprise.",
      sources: [11, 8],
    },
    {
      text: "Jira tickets created from accessibility issues, and links from an issue to the page in Drupal, WordPress or another CMS. The Jira connector is on all three plans.",
      sources: [13, 8],
    },
  ],
  faq: [
    {
      question: "Can Superflow replace Acquia Web Governance?",
      answer:
        "No. Acquia Web Governance checks WCAG at A, AA and AAA, scans PDFs and runs technical SEO checks, with data privacy scans, content policies and uptime checks by plan or add-on. Superflow's accessibility check is automated at WCAG 2.2 AA, its uptime check is basic, and privacy is not among its checks. Superflow runs a change check and AI search readiness checks.",
    },
    {
      question:
        "Does Acquia Web Governance detect page changes or compare screenshots?",
      answer:
        "Acquia's site does not say. Scan History charts issue counts and compliance scores over time, and page change detection and screenshot compare are not stated on the pages read. Superflow's change detection is daily on Starter and continuous on Growth and up. Each version captures screenshots, content, scripts, styles and metadata on desktop and mobile, and there are four compare modes.",
    },
    {
      question: "How often does Acquia Web Governance scan a site?",
      answer:
        "Acquia's pages give two answers. The features page lists weekly, biweekly, monthly, bimonthly or quarterly scans, and the pricing table lists Weekly Scanning on every plan. A product page FAQ says daily, weekly or custom intervals. An admin can also run an on-demand full scan, typically 100 a month, set by contract.",
    },
    {
      question: "How does Acquia Web Governance charge?",
      answer:
        "By quote. The pricing page lists Standard, Professional and Enterprise with features and no prices, and each plan button leads to a demo request. Acquia says pricing depends on the number of pages and the complexity of the site. Subscriptions are annual, with unlimited users. No free plan or trial is stated, though a free Quick Check Report covers the first 10 pages of a domain.",
    },
    {
      question: "Is Acquia Web Governance the same product as Monsido?",
      answer:
        "Yes. The product was founded in 2014 as Monsido. The rebranding to Acquia Optimize was announced at Engage NYC 2024, and the product was renamed Acquia Web Governance on October 1, 2025. Its crawler is named Monsidobot.",
    },
    {
      question: "Can I use Superflow and Acquia Web Governance together?",
      answer:
        "Yes. Acquia Web Governance covers WCAG checks at A, AA and AAA, PDF accessibility scans, technical SEO and, by plan or add-on, data privacy, content policies and uptime. Superflow is added by a site's URL and runs its AI page checks and a change check, with a report for each check and a monthly client report.",
    },
  ],
  sources: [
    {
      n: 1,
      title: "Acquia Web Governance | Acquia",
      url: "https://www.acquia.com/products/acquia-web-governance",
      checkedOn: CHECKED_ON,
    },
    {
      n: 2,
      title: "Scanning with Web Governance",
      url: "https://docs.acquia.com/web-governance/scanning-web-governance",
      checkedOn: CHECKED_ON,
    },
    {
      n: 3,
      title: "The Web Governance script",
      url: "https://docs.acquia.com/web-governance/web-governance-script",
      checkedOn: CHECKED_ON,
    },
    {
      n: 4,
      title: "Accessibility",
      url: "https://docs.acquia.com/web-governance/accessibility",
      checkedOn: CHECKED_ON,
    },
    {
      n: 5,
      title: "Acquia Web Governance product overview",
      url: "https://docs.acquia.com/web-governance/acquia-web-governance-product-overview",
      checkedOn: CHECKED_ON,
    },
    {
      n: 6,
      title: "Acquia Web Governance Features | Acquia",
      url: "https://www.acquia.com/products/acquia-web-governance/features",
      checkedOn: CHECKED_ON,
    },
    {
      n: 7,
      title: "Uptime Monitoring checkpoints",
      url: "https://docs.acquia.com/web-governance/uptime-monitoring-checkpoints",
      checkedOn: CHECKED_ON,
    },
    {
      n: 8,
      title: "Acquia Web Governance Pricing | Acquia",
      url: "https://www.acquia.com/products/acquia-web-governance/pricing",
      checkedOn: CHECKED_ON,
    },
    {
      n: 9,
      title: "Website Content Quality and Content Policies | Acquia",
      url: "https://www.acquia.com/products/acquia-web-governance/features/content-quality",
      checkedOn: CHECKED_ON,
    },
    {
      n: 10,
      title: "Web Accessibility Software | Acquia",
      url: "https://www.acquia.com/products/acquia-web-governance/features/web-accessibility",
      checkedOn: CHECKED_ON,
    },
    {
      n: 11,
      title: "Website Uptime, Performance, and Technical SEO | Acquia",
      url: "https://www.acquia.com/products/acquia-web-governance/performance",
      checkedOn: CHECKED_ON,
    },
    {
      n: 12,
      title: "Web Governance product guide",
      url: "https://docs.acquia.com/web-governance/web-governance-product-guide",
      checkedOn: CHECKED_ON,
    },
    {
      n: 13,
      title: "Web Governance Integrations and AI | Acquia",
      url: "https://www.acquia.com/products/acquia-web-governance/integrations",
      checkedOn: CHECKED_ON,
    },
    {
      n: 14,
      title: "Website Data Privacy and Cookie Consent Manager | Acquia",
      url: "https://www.acquia.com/products/acquia-web-governance/data-privacy",
      checkedOn: CHECKED_ON,
    },
    {
      n: 15,
      title: "How to do an on-demand scan",
      url: "https://docs.acquia.com/web-governance/how-do-demand-scan",
      checkedOn: CHECKED_ON,
    },
    {
      n: 16,
      title: "Configure the scan for password-protected and internal pages",
      url: "https://docs.acquia.com/web-governance/configure-scan-password-protected-and-internal-pages",
      checkedOn: CHECKED_ON,
    },
    {
      n: 17,
      title: "Overview",
      url: "https://docs.acquia.com/web-governance/overview",
      checkedOn: CHECKED_ON,
    },
    {
      n: 18,
      title: "Scan History (previously History Center)",
      url: "https://docs.acquia.com/web-governance/scan-history-previously-history-center",
      checkedOn: CHECKED_ON,
    },
    {
      n: 19,
      title: "Report administration",
      url: "https://docs.acquia.com/web-governance/report-administration",
      checkedOn: CHECKED_ON,
    },
    {
      n: 20,
      title: "Uptime Monitoring (previously Heartbeat)",
      url: "https://docs.acquia.com/web-governance/uptime-monitoring-previously-heartbeat",
      checkedOn: CHECKED_ON,
    },
    {
      n: 21,
      title:
        "ADA compliance for agencies: Innovative web governance insights | Acquia",
      url: "https://www.acquia.com/acquia-web-governance-agency-reseller-model",
      checkedOn: CHECKED_ON,
    },
    {
      n: 22,
      title: "How to use Web Governance Reports",
      url: "https://docs.acquia.com/web-governance/how-use-web-governance-reports",
      checkedOn: CHECKED_ON,
    },
    {
      n: 23,
      title: "How to do an export",
      url: "https://docs.acquia.com/web-governance/how-do-export",
      checkedOn: CHECKED_ON,
    },
    {
      n: 24,
      title: "Free Website Health Check from Acquia Web Governance | Acquia",
      url: "https://www.acquia.com/products/acquia-web-governance/tools/website-health-check",
      checkedOn: CHECKED_ON,
    },
  ],
};
