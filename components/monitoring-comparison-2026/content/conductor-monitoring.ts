// Superflow vs Conductor Monitoring. Every Conductor Monitoring fact below
// comes from the checked fact sheet for this vendor, read from Conductor's
// own pages on the date in CHECKED_ON. The Superflow side of each row lives
// in superflow-facts.ts.

import type { MonitoringComparisonPage } from "../types";

const CHECKED_ON = "21 Dec 2026";

export const CONDUCTOR_MONITORING_PAGE: MonitoringComparisonPage = {
  slug: "conductor-monitoring",
  competitor: {
    name: "Conductor Monitoring",
    url: "https://www.conductor.com/platform/monitoring/",
    kind: "SEO site monitor",
  },
  checkedOn: CHECKED_ON,
  hero: {
    kicker: "Monitoring comparison",
    summary:
      "Conductor Monitoring, formerly ContentKing, audits technical SEO and tracks page changes around the clock as part of the Conductor platform. Superflow runs AI checks on live pages, finds page changes and sends client reports.",
    pickSuperflow: [
      "You want page checks for links, spelling, accessibility, AI search readiness, mobile layout, images and consistency.",
      "You want a change check with four compare modes, on desktop and mobile.",
      "You want each issue shown as a box on the page screenshot, with before and after text and a fix to copy.",
      "You want a report for each check and a monthly client report, each with an agency view and a client view.",
    ],
    pickCompetitor: [
      "You need technical and on-page SEO audits with a Health score of up to 1,000 points.",
      "You need change tracking around the clock, with no crawl to start or schedule.",
      "You need to monitor large sites: plans list up to 100K and up to 500K pages, with a custom limit on Enterprise.",
      "You need change history for up to 60 months, depending on plan.",
    ],
  },
  rows: {
    setup_how: {
      state: "yes",
      note: "Enter the site's domain in the account and set its page capacity.",
      sources: [2],
    },
    setup_install: {
      state: "partial",
      note: "Nothing to install to start. A WordPress plugin adds audits on page edits, and log file analysis needs a CDN log feed such as a Cloudflare Worker.",
      sources: [3, 4],
    },

    uptime: {
      state: "partial",
      note: 'No uptime check is named and no check interval is given. Its "Pages changed type" alert can report pages that returned server errors.',
      sources: [5],
    },
    ssl_expiry: {
      state: "yes",
      note: "Alert trigger for an SSL certificate expiring soon. Also an issue check for an invalid HTTPS certificate.",
      sources: [6, 7],
    },
    domain_expiry: {
      state: "unknown",
      note: "Not in the documented issue list or the listed alert triggers.",
    },

    broken_links: {
      state: "yes",
      note: "Issue check for broken links, and an alert when links become broken.",
      sources: [7, 6],
    },
    spelling: {
      state: "unknown",
      note: "Not in the documented list of issues it audits.",
    },
    accessibility: {
      state: "unknown",
      note: "No accessibility or WCAG check is named in the documented issue list.",
    },
    seo: {
      state: "yes",
      note: "Technical and on-page SEO: titles, meta, headings, canonicals, hreflang, robots.txt, sitemaps, schema.",
      sources: [8, 7],
    },
    ai_visibility: {
      state: "yes",
      note: "Checks page-level AEO signals such as semantic HTML, schema and AI robot directives. AI crawler log analysis: included on Enterprise, listed as available on Essentials and Growth.",
      sources: [9, 4, 1],
    },
    performance: {
      state: "partial",
      note: 'Lighthouse Web Vitals metrics per page. Lighthouse Monitoring is listed as available on Growth and Enterprise; Essentials shows the "Not Included / Available" mark.',
      sources: [10, 1],
    },
    mobile_layout: {
      state: "partial",
      note: "Can crawl as a mobile device (360 x 640 viewport) and reports layout shift. No mobile layout check is named.",
      sources: [11, 7],
    },
    images: {
      state: "partial",
      note: "Flags images without alt text and images served over HTTP. Blurry, broken or oversized images are not listed.",
      sources: [7],
    },
    consistency: { state: "unknown" },
    custom_rules: {
      state: "partial",
      note: "Custom element extraction with alerts; the plan table lists it as included on Enterprise. Some issue thresholds can be changed.",
      sources: [12, 7, 1],
    },
    security: {
      state: "partial",
      note: "Checks HTTPS availability, certificate validity and images served over HTTP. No malware or blocklist check is listed.",
      sources: [7],
    },
    privacy_compliance: { state: "unknown" },

    change_detection: {
      state: "yes",
      note: "Tracks changed, added, removed and redirected pages continuously, with timestamps.",
      sources: [13],
    },
    visual_compare: {
      state: "unknown",
      note: "Snapshots named are HTTP headers, response body and rendered DOM. No screenshot compare is stated.",
    },
    deploy_checks: {
      state: "partial",
      note: "No deploy or CI hook is named. A CMS API call queues a just-published URL for an immediate crawl.",
      sources: [14],
    },

    schedule: {
      state: "yes",
      note: "Continuous 24/7 crawling with no crawl to schedule. No recheck interval per page is given.",
      sources: [15, 11],
    },
    triggers: {
      state: "yes",
      note: "Continuous crawl, a CMS API call that queues a URL, and the WordPress plugin on page edits. Monitoring can be paused.",
      sources: [3, 14, 16],
    },

    whole_site: {
      state: "yes",
      note: "Monitors the whole site up to the page capacity set for it. Pages beyond that capacity are not monitored.",
      sources: [17],
    },
    page_limits: {
      state: "yes",
      note: "Essentials up to 100K pages on 3 sites, Growth up to 500K on 5, Enterprise custom. The smallest page capacity for one site is 100 pages.",
      sources: [1, 17],
    },
    behind_login: {
      state: "partial",
      note: "HTTP Auth username and password, custom cookies and HTTP headers. Form sign-in is not stated.",
      sources: [11],
    },

    score: {
      state: "yes",
      note: "Health score with a maximum of 1,000 points, shown for a page, the platform and the whole site.",
      sources: [8, 7],
    },
    issue_detail: {
      state: "yes",
      note: 'Affected pages, Health score impact, an explanation and a "Learn why" link. No screenshot stated.',
      sources: [7],
    },
    history: {
      state: "yes",
      note: "Tracked changes are kept up to 60 months back, depending on plan.",
      sources: [5],
    },

    alert_channels: {
      state: "yes",
      note: "Email (default), Slack, Microsoft Teams and in-app. Other custom webhook endpoints are not supported.",
      sources: [5, 18],
    },
    alert_rules: {
      state: "partial",
      note: "Per-alert scope, trigger, sensitivity level and recipients. On-call and escalation are not stated.",
      sources: [6, 18],
    },

    client_report: {
      state: "partial",
      note: "No report made for an agency's client is named. Account users, who can include clients, get a weekly email report.",
      sources: [19, 20],
    },
    white_label: { state: "unknown" },
    report_schedule: {
      state: "yes",
      note: "Weekly email report every Monday morning. Other schedules are not stated.",
      sources: [19],
    },
    report_formats: {
      state: "yes",
      note: "Weekly email report, CSV and Excel exports, a Looker Studio connector and a Reporting API. PDF is not stated.",
      sources: [15, 5, 19, 21],
    },
    status_page: { state: "unknown" },

    multi_site: {
      state: "yes",
      note: "Many sites in one account, users can be limited to chosen sites, and Connected Accounts link an agency account to client accounts.",
      sources: [20],
    },
    ai_use: { state: "unknown" },
    integrations: {
      state: "yes",
      note: "Slack, Microsoft Teams, Google Analytics, Search Console, Adobe Analytics (listed as included on Growth and Enterprise), Looker Studio, WordPress, CDN logs and APIs.",
      sources: [12, 1],
    },
  },
  cadence: {
    slots: ["continuous", "change"],
    detail:
      "Conductor Monitoring crawls around the clock, with no crawl to start or schedule, and decides by its own signals when to crawl a page. It gives no figure for how often a page is rechecked.",
    slotNotes: {
      continuous: "No crawl to start or schedule. No recheck interval is stated.",
      change: "An alert opens when a tracked change affects enough pages for its sensitivity level.",
    },
    sources: [15, 11, 14, 6],
  },
  alertChannels: ["Email", "Slack", "Microsoft Teams", "In-app"],
  pricing: {
    publicPricing: false,
    summary:
      "No price or currency is shown on the pricing page. It lists three plans, Essentials, Growth and Enterprise, with page and site limits. The plans cover the whole Conductor platform, not Conductor Monitoring alone.",
    plans: [
      {
        name: "Essentials",
        price: "Not shown",
        includes: [
          "Up to 100K pages monitored on 3 tracked websites.",
          "Google Analytics and Google Search Console are included.",
          "Log File Analysis (incl. AI Crawler) is listed as available.",
        ],
      },
      {
        name: "Growth",
        price: "Not shown",
        includes: [
          "Up to 500K pages monitored on 5 tracked websites.",
          "Core Web Vitals Origin Summary, HTTP Header Snapshots, Adobe Analytics and Single Sign-On (SSO) are included.",
          "Log File Analysis (incl. AI Crawler), Javascript Rendering and Lighthouse Monitoring are listed as available.",
        ],
      },
      {
        name: "Enterprise",
        price: "Not shown",
        includes: [
          'Custom page and site limits, with "10+ Tracked Websites" on the plan card.',
          "Log File Analysis (incl. AI Crawler), Custom Element Extraction & Alerting, Real-time IndexNow, HTTP Body Snapshots and Enterprise Permissions (RBAC) are included.",
          "Javascript Rendering and Lighthouse Monitoring are listed as available.",
        ],
      },
    ],
    meteredOn:
      "Pages monitored across all sites (the Page Bundle), with a plan limit on tracked sites, not per seat.",
    freeTier: "Free trial for 3 weeks (21 days), no credit card needed. No free plan is stated.",
    contract:
      "Growth asks for a demo and Enterprise for a sales contact. Essentials offers a free trial, and how it is bought and any contract length are not stated.",
    sources: [1, 17, 12, 22, 15],
  },
  strengths: [
    {
      text: "Runs around the clock across the pages set for monitoring, with no crawl to start or schedule.",
      sources: [23, 15],
    },
    {
      text: "Audits technical and on-page SEO (titles, meta descriptions, canonicals, hreflang, robots.txt, XML sitemaps, schema) and scores it with a Health score of up to 1,000 points.",
      sources: [8, 7],
    },
    {
      text: "Plans list up to 100K and up to 500K monitored pages, with a custom limit on Enterprise.",
      sources: [1],
    },
    {
      text: "Tracks Lighthouse Web Vitals metrics for every page. The plan table lists Lighthouse Monitoring as available on Growth and Enterprise.",
      sources: [10, 1],
    },
    {
      text: "Keeps change history for up to 60 months, depending on plan.",
      sources: [5],
    },
    {
      text: "Alerts can be tuned by scope, trigger, sensitivity and recipient, sent to Microsoft Teams as well as email and Slack, and include an SSL certificate expiry trigger.",
      sources: [18, 6, 5],
    },
  ],
  faq: [
    {
      question: "Can Superflow replace Conductor Monitoring?",
      answer:
        "Not for deep SEO work. Conductor Monitoring audits technical and on-page SEO with a Health score and crawls around the clock. Superflow has an SEO check among its page checks, plus a Proofreader, an Accessibility Checker and a Consistency Checker, and sends a monthly client report. Conductor Monitoring's documented issue list does not name a spelling or accessibility check.",
    },
    {
      question: "Does Conductor Monitoring check SEO?",
      answer:
        "Yes. It audits technical and on-page SEO, including titles, meta descriptions, headings, canonicals, hreflang, robots.txt, XML sitemaps and schema, and gives a Health score of up to 1,000 points for a page and for the whole site. Superflow has an SEO check among its built-in page checks. Its AI Visibility check looks at answer-engine readiness.",
    },
    {
      question: "How often does Conductor Monitoring check a site?",
      answer:
        "It crawls around the clock, with no crawl to start or schedule, and its docs give no figure for how often a page is rechecked. A CMS API call can queue a just-published URL for an immediate crawl. Superflow's change detection is daily on Starter and continuous on Growth and up, with no interval stated. Its full checks run daily or weekly, set for each site.",
    },
    {
      question: "How does Conductor Monitoring charge?",
      answer:
        "No price is shown on its pricing page. It lists three plans, Essentials, Growth and Enterprise, which cover the whole Conductor platform, not Conductor Monitoring alone. Pricing is based on pages monitored across all sites, not seats. Growth asks for a demo and Enterprise for a sales contact. There is a free trial of 3 weeks. For Superflow's prices, see the pricing section on this page.",
    },
    {
      question: "Does Conductor Monitoring send client reports?",
      answer:
        "Its docs name no report made for an agency's client. Account users, who can include clients limited to chosen sites, get a weekly email report every Monday morning, and data exports to CSV and Excel or feeds a Looker Studio connector. Superflow sends a report for each check and a monthly client report, as a public link with an optional password, PDF or Markdown.",
    },
    {
      question: "Can I use Superflow and Conductor Monitoring together?",
      answer:
        "Yes. Conductor Monitoring covers technical SEO audits and change tracking around the clock. Superflow adds page checks for spelling, accessibility, mobile layout, images and consistency, four compare modes for each change, and client reports. Conductor Monitoring is added by the site's domain and Superflow by its URL, with nothing to install to start.",
    },
  ],
  sources: [
    {
      n: 1,
      title: "Plans for enterprises at every stage of growth",
      url: "https://www.conductor.com/pricing/",
      checkedOn: CHECKED_ON,
    },
    {
      n: 2,
      title: "Docs: Managing Websites in Conductor Monitoring",
      url: "https://www.conductor.com/docs/monitoring/managing-websites-in-conductor-monitoring/",
      checkedOn: CHECKED_ON,
    },
    {
      n: 3,
      title: "Docs: WordPress Plugin",
      url: "https://www.conductor.com/docs/monitoring/wordpress-plugin/",
      checkedOn: CHECKED_ON,
    },
    {
      n: 4,
      title: "Docs: Log File Analysis",
      url: "https://www.conductor.com/docs/monitoring/log-file-analysis/",
      checkedOn: CHECKED_ON,
    },
    {
      n: 5,
      title: "Docs: Alerts",
      url: "https://www.conductor.com/docs/monitoring/alerts/",
      checkedOn: CHECKED_ON,
    },
    {
      n: 6,
      title: "Docs: Configuring Alerts",
      url: "https://www.conductor.com/docs/monitoring/configuring-alerts/",
      checkedOn: CHECKED_ON,
    },
    {
      n: 7,
      title: "Docs: Issues",
      url: "https://www.conductor.com/docs/monitoring/issues/",
      checkedOn: CHECKED_ON,
    },
    {
      n: 8,
      title: "Docs: Health Score",
      url: "https://www.conductor.com/docs/monitoring/health-score/",
      checkedOn: CHECKED_ON,
    },
    {
      n: 9,
      title: "Technical AEO & SEO Monitoring in One Workflow",
      url: "https://www.conductor.com/platform/features/technical-aeo-seo/",
      checkedOn: CHECKED_ON,
    },
    {
      n: 10,
      title: "Docs: Core Web Vitals Lighthouse Monitoring",
      url: "https://www.conductor.com/docs/monitoring/core-web-vitals-lighthouse-monitoring/",
      checkedOn: CHECKED_ON,
    },
    {
      n: 11,
      title: "Docs: Monitoring Settings in Conductor Monitoring",
      url: "https://www.conductor.com/docs/monitoring/monitoring-settings-in-conductor-monitoring/",
      checkedOn: CHECKED_ON,
    },
    {
      n: 12,
      title: "Docs: Conductor Monitoring Setup Guide",
      url: "https://www.conductor.com/docs/monitoring/conductor-monitoring-setup-guide/",
      checkedOn: CHECKED_ON,
    },
    {
      n: 13,
      title: "Docs: Change Tracking on Pages",
      url: "https://www.conductor.com/docs/monitoring/change-tracking-on-pages/",
      checkedOn: CHECKED_ON,
    },
    {
      n: 14,
      title: "Docs: Trigger a page crawl",
      url: "https://www.conductor.com/docs/other-apis/monitoring/cms/endpoints/trigger-page-crawl/",
      checkedOn: CHECKED_ON,
    },
    {
      n: 15,
      title: "Docs: General Conductor Monitoring FAQs",
      url: "https://www.conductor.com/docs/monitoring/general-conductor-monitoring-faqs/",
      checkedOn: CHECKED_ON,
    },
    {
      n: 16,
      title: "Docs: Monitoring FAQs",
      url: "https://www.conductor.com/docs/monitoring/monitoring-faqs/",
      checkedOn: CHECKED_ON,
    },
    {
      n: 17,
      title: "Docs: Page Bundle and Page Capacity",
      url: "https://www.conductor.com/docs/monitoring/page-bundle-and-page-capacity/",
      checkedOn: CHECKED_ON,
    },
    {
      n: 18,
      title: "Real-Time Alerting for Every Team",
      url: "https://www.conductor.com/platform/features/real-time-alerting/",
      checkedOn: CHECKED_ON,
    },
    {
      n: 19,
      title: "Docs: Weekly Reports",
      url: "https://www.conductor.com/docs/monitoring/weekly-reports/",
      checkedOn: CHECKED_ON,
    },
    {
      n: 20,
      title: "Docs: Collaboration Between Agencies and Clients",
      url: "https://www.conductor.com/docs/monitoring/collaboration-between-agencies-and-clients/",
      checkedOn: CHECKED_ON,
    },
    {
      n: 21,
      title: "Docs: Connect Looker Studio and Conductor Monitoring",
      url: "https://www.conductor.com/docs/other-apis/connect-looker-studio-and-conductor-monitoring/",
      checkedOn: CHECKED_ON,
    },
    {
      n: 22,
      title: "Conductor Monitoring free trial",
      url: "https://www.conductor.com/free-trial/monitoring/start/",
      checkedOn: CHECKED_ON,
    },
    {
      n: 23,
      title: "Protect Your Site Around the Clock",
      url: "https://www.conductor.com/platform/features/24-7-monitoring/",
      checkedOn: CHECKED_ON,
    },
  ],
};
