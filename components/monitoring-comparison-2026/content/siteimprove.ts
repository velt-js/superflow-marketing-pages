// Superflow vs Siteimprove. Every Siteimprove fact below comes from the
// checked fact sheet for this vendor, read from Siteimprove's own pages on the
// date in CHECKED_ON. The Superflow side of each row lives in
// superflow-facts.ts.

import type { MonitoringComparisonPage } from "../types";

const CHECKED_ON = "21 Dec 2026";

export const SITEIMPROVE_PAGE: MonitoringComparisonPage = {
  slug: "siteimprove",
  competitor: {
    name: "Siteimprove",
    url: "https://www.siteimprove.com/",
    kind: "content governance platform",
  },
  checkedOn: CHECKED_ON,
  hero: {
    kicker: "Monitoring comparison",
    summary:
      "Siteimprove is a platform for content compliance and content performance: quality checks, accessibility, SEO and analytics in one place, sold by quote after a demo. Superflow runs AI checks on a site's live pages, finds page changes and sends client reports.",
    pickSuperflow: [
      "You want a change check with four compare modes, on desktop and mobile.",
      "You want a report for each check and a monthly client report, each with an agency view and a client view.",
      "You want AI checks on each page for mobile layout, consistency and blurry, stretched or broken images.",
      "You want to add a site by its URL, with nothing to install.",
    ],
    pickCompetitor: [
      "You need accessibility checks for PDFs, documents and mobile apps, plus manual testing by certified experts.",
      "You need search rankings and AI citations in one platform. AI search tracking is in the Search packages.",
      "You need checks before publishing, inside a CMS editor such as Optimizely, Adobe Experience Manager or Sitecore.",
      "You need built-in web analytics with heatmaps and custom goals, on the same data as the content checks.",
    ],
  },
  rows: {
    setup_how: {
      state: "yes",
      note: "An Account Owner adds the site URL under Settings > Sites. Siteimprove's crawler then scans it.",
      sources: [11],
    },
    setup_install: {
      state: "partial",
      note: "Crawler checks need no install, but Analytics needs a JavaScript on the site. CMS plugins are optional.",
      sources: [11],
    },

    uptime: {
      state: "partial",
      note: "The WebOps page lists uptime in its dashboard and trend view. No check interval, alert or plan is stated.",
      sources: [7],
    },
    ssl_expiry: { state: "unknown" },
    domain_expiry: { state: "unknown" },

    broken_links: {
      state: "yes",
      note: "Finds internal and external broken links (Quality Assurance module).",
      sources: [16],
    },
    spelling: {
      state: "yes",
      note: "Flags misspellings and potential misspellings (Quality Assurance). Grammar checks are not stated.",
      sources: [17],
    },
    accessibility: {
      state: "yes",
      note: "Automated WCAG checks, including WCAG 2.2 since April 2024. Manual expert testing is also sold.",
      sources: [18, 3],
    },
    seo: {
      state: "yes",
      note: "SEO score across Technical, Content, User Experience and Mobile checks. The home page also names ranking tracking.",
      sources: [15, 1],
    },
    ai_visibility: {
      state: "partial",
      note: "AI Visibility Score 0 to 100 for how AI assistants name and cite the brand. Only in the Search packages, metered by AEO credits.",
      sources: [22, 23],
    },
    performance: {
      state: "partial",
      note: "Performance module tests chosen pages up to four times a day against Lighthouse-based categories. Metered by credits set by package size.",
      sources: [21],
    },
    mobile_layout: {
      state: "partial",
      note: "SEO score has a Mobile category (responsiveness, touchscreen, speed). No layout-bug check is stated.",
      sources: [15],
    },
    images: {
      state: "partial",
      note: "Flags images over 1 MB, and AI checks if alt text matches the image. Blurry or stretched checks not stated.",
      sources: [14, 1],
    },
    consistency: {
      state: "yes",
      note: "Policy module enforces style and brand rules. AI Brand Consistency comes with the Advanced packages.",
      sources: [17, 20],
    },
    custom_rules: {
      state: "yes",
      note: "Customers build their own policies from rules, or start from a Policy Library template.",
      sources: [19],
    },
    security: {
      state: "partial",
      note: "QA score covers links to unsafe domains and personal IDs. No malware, header or blocklist scan is stated.",
      sources: [14],
    },
    privacy_compliance: {
      state: "partial",
      note: "QA flags personal IDs and email addresses on pages. Cookie or consent checks not stated on pages read.",
      sources: [14, 30],
    },

    change_detection: {
      state: "partial",
      note: "Check History lists pages and links added or removed between crawls. Content-change tracking not stated.",
      sources: [24],
    },
    visual_compare: { state: "unknown" },
    deploy_checks: {
      state: "partial",
      note: "Accessibility Code Checker runs in test frameworks and can gate CI/CD. Accessibility only.",
      sources: [25],
    },

    schedule: {
      state: "yes",
      note: "Help center: scheduled crawl per site, minimum interval 7 days; changes go through support. Its WebOps page says agents crawl continuously.",
      sources: [8, 7],
    },
    triggers: {
      state: "yes",
      note: "Manual re-check of a page, several pages, a group or the site, plus pre-publish checks in CMS plugins and CI tests.",
      sources: [9, 7],
    },

    whole_site: {
      state: "yes",
      note: "Crawls the site from a start URL, within the subscription's page limit. Performance pages are added singly.",
      sources: [10],
    },
    page_limits: {
      state: "partial",
      note: "A page limit applies to the subscription. The numbers are not published.",
      sources: [12],
    },
    behind_login: {
      state: "yes",
      note: "Basic auth and form logins, set up by support after a signed statement. No MFA by default, no CAPTCHA.",
      sources: [10],
    },

    score: {
      state: "yes",
      note: "DCI Score, top value 100, built from the QA, SEO and Accessibility scores (one third each).",
      sources: [13],
    },
    issue_detail: {
      state: "yes",
      note: "Page Report marks issues on a snapshot of the page, with an explanation and fix instructions.",
      sources: [16],
    },
    history: {
      state: "yes",
      note: "Progress graphs compare scores over time, with Check History per crawl. Retention period is not stated.",
      sources: [13, 24],
    },

    alert_channels: {
      state: "partial",
      note: "Email reports, plus Zapier triggers to other apps. No SMS, phone or native Slack alert is stated.",
      sources: [30],
    },
    alert_rules: { state: "unknown" },

    client_report: {
      state: "unknown",
      note: "No report made for an agency's client is stated. Dashboard reports can be emailed to external users.",
    },
    white_label: {
      state: "unknown",
      note: "Not stated. A dashboard can carry an image such as a company logo, and removing the vendor name is not stated.",
    },
    report_schedule: {
      state: "yes",
      note: "Dashboard reports can be emailed once or on a schedule. The frequency options are not listed.",
      sources: [26],
    },
    report_formats: {
      state: "yes",
      note: "Emailed dashboard reports, and exports as Excel file, PDF/HTML and CSV.",
      sources: [27],
    },
    status_page: { state: "unknown" },

    multi_site: {
      state: "yes",
      note: "Many sites in one account, a My Sites view, user groups for site access, unlimited users. No client role.",
      sources: [28],
    },
    ai_use: {
      state: "yes",
      note: "AI agents: accessibility code fixes, alt-text checks, PDF fixes, AI-answer tracking, analytics Q&A, drafting.",
      sources: [1],
    },
    integrations: {
      state: "yes",
      note: "CMS plugins, Jira, Azure DevOps, Zapier, Power BI, Tableau, HubSpot, API, MCP server, Figma plug-in.",
      sources: [5, 29],
    },
  },
  cadence: {
    slots: ["daily", "weekly", "deploy", "manual"],
    detail:
      "The help center describes a scheduled crawl for each site with a minimum interval of 7 days, and the WebOps page says agents crawl continuously, not on a fixed schedule. The Performance module tests chosen pages up to four times a day, metered by credits.",
    slotNotes: {
      daily: "Performance module, chosen pages. Metered by credits.",
      weekly:
        "Scheduled crawl, minimum interval 7 days. The WebOps page says agents crawl continuously.",
      deploy: "Accessibility only, as tests that can gate CI/CD.",
      manual: "A page, several pages, a group or the site.",
    },
    sources: [8, 7, 21, 25, 9],
  },
  alertChannels: ["Email", "Zapier"],
  pricing: {
    publicPricing: false,
    summary:
      "The pricing address redirects to the home page, and a quote comes after a demo. No price, currency or billing period is published.",
    plans: [
      {
        name: "Search Essential",
        price: "Quote",
        includes: [
          "Advanced AEO Insights with AEO credits.",
          "Other contents are not published.",
        ],
      },
      {
        name: "Search Pro",
        price: "Quote",
        includes: [
          "Advanced AEO Insights with AEO credits.",
          "Other contents are not published.",
        ],
      },
      {
        name: "Search Advanced",
        price: "Quote",
        includes: ["Advanced AEO Insights with AEO credits.", "Brand Consistency."],
      },
      {
        name: "Accessibility Advanced",
        price: "Quote",
        includes: ["Brand Consistency.", "Other contents are not published."],
      },
    ],
    meteredOn:
      "Not published: the help center names a page limit, Performance credits and AEO credits, and users are unlimited.",
    freeTier:
      "No free plan or trial is stated, though a free one-off website check and a free PDF checker are offered.",
    contract: "A demo is needed to get a quote, and contract length is not stated.",
    sources: [6, 31, 23, 20, 21, 12, 28, 1],
  },
  strengths: [
    {
      text: "SEO and AI search tracking in the same platform: rankings, AI citations, share of voice and competitors. AI search tracking is only in the Search packages, metered by AEO credits.",
      sources: [1, 23],
    },
    {
      text: "Page speed monitoring: chosen pages tested up to four times a day from set locations, devices and network conditions. Metered by credits set by package size.",
      sources: [21],
    },
    {
      text: "Accessibility beyond web pages: PDFs, documents and mobile apps, plus manual testing by certified experts.",
      sources: [3],
    },
    {
      text: "Checks before publishing, inside the CMS editor (Optimizely, Adobe Experience Manager, Sitecore and others).",
      sources: [5],
    },
    {
      text: "Built-in web analytics, including heatmaps and custom goals, on the same data as the content checks.",
      sources: [4],
    },
    {
      text: "Enterprise and public-sector compliance: SOC 2, ISO/IEC 27001 and FedRAMP are named on the platform page.",
      sources: [2],
    },
  ],
  faq: [
    {
      question: "Can Superflow replace Siteimprove?",
      answer:
        "Not fully. Siteimprove gives an SEO score, tests page speed on chosen pages and has built-in web analytics. Superflow has an SEO check but no web analytics, and page speed is not one of its standard checks. Superflow runs a change check with four compare modes and sends a monthly client report. Siteimprove's site does not state a visual compare or a report made for an agency's client.",
    },
    {
      question: "Does Siteimprove check accessibility?",
      answer:
        "Yes. Siteimprove runs automated WCAG checks, including WCAG 2.2 since April 2024, and also sells manual testing by certified experts. Its accessibility tools reach past web pages to PDFs, documents and mobile apps. Superflow's Accessibility Checker runs automated WCAG 2.2 AA checks, and full compliance still needs manual testing.",
    },
    {
      question: "How often does Siteimprove check a site?",
      answer:
        "Siteimprove's help center describes a scheduled crawl for each site with a minimum interval of 7 days, and its WebOps page says agents crawl continuously, not on a fixed schedule. A page, a group or the whole site can be re-checked by hand. The Performance module tests chosen pages up to four times a day, metered by credits. Superflow runs full checks daily or weekly, set for each site.",
    },
    {
      question: "How does Siteimprove charge?",
      answer:
        "Siteimprove shows no public price. Its pricing address redirects to the home page, and a quote comes after a demo. The help center names a page limit, Performance credits and AEO credits, and users are unlimited. No free plan or trial is stated, though a free one-off website check and a free PDF checker are offered. Superflow's plans are in the pricing section of this page.",
    },
    {
      question: "Does Siteimprove send client reports?",
      answer:
        "Siteimprove's site does not state a report made for an agency's client, or a way to remove its name from a report. Dashboard reports can be emailed once or on a schedule, including to external users, and a dashboard can carry an image such as a company logo. Superflow sends a report for each check and a monthly client report, each with an agency view and a client view.",
    },
    {
      question: "Can I use Superflow and Siteimprove together?",
      answer:
        "Yes. Siteimprove's crawler checks need no install, and Superflow is added by the site's URL with nothing to install, so both can look at the same site. Siteimprove covers the SEO score, page speed tests on chosen pages, policies and analytics. Superflow adds the change check, its checks for mobile layout and images, and reports with a client view.",
    },
  ],
  sources: [
    {
      n: 1,
      title: "Siteimprove home page",
      url: "https://www.siteimprove.com/",
      checkedOn: CHECKED_ON,
    },
    {
      n: 2,
      title: "Platform",
      url: "https://www.siteimprove.com/platform/",
      checkedOn: CHECKED_ON,
    },
    {
      n: 3,
      title: "Web Accessibility Software",
      url: "https://www.siteimprove.com/platform/accessibility/",
      checkedOn: CHECKED_ON,
    },
    {
      n: 4,
      title: "Analytics Platform",
      url: "https://www.siteimprove.com/platform/analytics/",
      checkedOn: CHECKED_ON,
    },
    {
      n: 5,
      title: "Integrations",
      url: "https://www.siteimprove.com/why-siteimprove/integrations/",
      checkedOn: CHECKED_ON,
    },
    {
      n: 6,
      title: "Request a Demo | Siteimprove",
      url: "https://www.siteimprove.com/demo-request/",
      checkedOn: CHECKED_ON,
    },
    {
      n: 7,
      title: "Siteimprove for WebOps | Compliance, Accessibility & Performance",
      url: "https://www.siteimprove.com/solutions/webops/",
      checkedOn: CHECKED_ON,
    },
    {
      n: 8,
      title: "Understanding Crawl Scheduling and Frequency",
      url: "https://help.siteimprove.com/support/solutions/articles/80001209038",
      checkedOn: CHECKED_ON,
    },
    {
      n: 9,
      title: "How to re-check a site, a page, multiple pages or a group",
      url: "https://help.siteimprove.com/support/solutions/articles/80000863907",
      checkedOn: CHECKED_ON,
    },
    {
      n: 10,
      title: "Can Siteimprove crawl an intranet and other non-public sites?",
      url: "https://help.siteimprove.com/support/solutions/articles/80000448387",
      checkedOn: CHECKED_ON,
    },
    {
      n: 11,
      title: "How do I add a site to my Siteimprove subscription?",
      url: "https://help.siteimprove.com/support/solutions/articles/80000448436",
      checkedOn: CHECKED_ON,
    },
    {
      n: 12,
      title: "What can I do if I'm over my Siteimprove page limit?",
      url: "https://help.siteimprove.com/support/solutions/articles/80000448151",
      checkedOn: CHECKED_ON,
    },
    {
      n: 13,
      title: "What is the Digital Certainty Index (DCI)?",
      url: "https://help.siteimprove.com/support/solutions/articles/80000448555",
      checkedOn: CHECKED_ON,
    },
    {
      n: 14,
      title: "What is the Quality Assurance (QA) Score?",
      url: "https://help.siteimprove.com/support/solutions/articles/80000448468",
      checkedOn: CHECKED_ON,
    },
    {
      n: 15,
      title: "What is the SEO Score?",
      url: "https://help.siteimprove.com/support/solutions/articles/80000448374",
      checkedOn: CHECKED_ON,
    },
    {
      n: 16,
      title: "Quality Assurance: Broken Links and Misspellings",
      url: "https://help.siteimprove.com/support/solutions/articles/80000448462",
      checkedOn: CHECKED_ON,
    },
    {
      n: 17,
      title: "Accessibility & Digital Governance Overview",
      url: "https://help.siteimprove.com/support/solutions/articles/80001025325",
      checkedOn: CHECKED_ON,
    },
    {
      n: 18,
      title: "Release note: Siteimprove now includes WCAG 2.2 testing",
      url: "https://help.siteimprove.com/support/solutions/articles/80001136439",
      checkedOn: CHECKED_ON,
    },
    {
      n: 19,
      title: "Create and Configure a Policy from Scratch",
      url: "https://help.siteimprove.com/support/solutions/articles/80001226550",
      checkedOn: CHECKED_ON,
    },
    {
      n: 20,
      title: "Brand Consistency",
      url: "https://help.siteimprove.com/support/solutions/articles/80001167232",
      checkedOn: CHECKED_ON,
    },
    {
      n: 21,
      title: "Performance: Start improving your website speed",
      url: "https://help.siteimprove.com/support/solutions/articles/80000448162",
      checkedOn: CHECKED_ON,
    },
    {
      n: 22,
      title: "Understanding your AI Visibility Score",
      url: "https://help.siteimprove.com/support/solutions/articles/80001228521",
      checkedOn: CHECKED_ON,
    },
    {
      n: 23,
      title: "Advanced AEO Insights Availability and Permissions",
      url: "https://help.siteimprove.com/support/solutions/articles/80001230252",
      checkedOn: CHECKED_ON,
    },
    {
      n: 24,
      title:
        "How do I know which pages have been added or removed with the latest crawl? (Check History)",
      url: "https://help.siteimprove.com/support/solutions/articles/80000448349",
      checkedOn: CHECKED_ON,
    },
    {
      n: 25,
      title: "Accessibility Code Checker",
      url: "https://help.siteimprove.com/support/solutions/articles/80001151769",
      checkedOn: CHECKED_ON,
    },
    {
      n: 26,
      title: "Configuring Siteimprove Dashboards and Dashboard reports",
      url: "https://help.siteimprove.com/support/solutions/articles/80000448486",
      checkedOn: CHECKED_ON,
    },
    {
      n: 27,
      title: "What Siteimprove reports would be of interest to my manager?",
      url: "https://help.siteimprove.com/support/solutions/articles/80000448375",
      checkedOn: CHECKED_ON,
    },
    {
      n: 28,
      title: "How to get started as an Account Owner/Administrator of Siteimprove",
      url: "https://help.siteimprove.com/support/solutions/articles/80000448420",
      checkedOn: CHECKED_ON,
    },
    {
      n: 29,
      title: "Siteimprove Integrations",
      url: "https://help.siteimprove.com/support/solutions/articles/80000863885",
      checkedOn: CHECKED_ON,
    },
    {
      n: 30,
      title: "List of Siteimprove triggers available using Zapier Integration",
      url: "https://help.siteimprove.com/support/solutions/articles/80000448205",
      checkedOn: CHECKED_ON,
    },
    {
      n: 31,
      title: "Pricing address (redirects to the home page)",
      url: "https://www.siteimprove.com/pricing/",
      checkedOn: CHECKED_ON,
    },
  ],
};
