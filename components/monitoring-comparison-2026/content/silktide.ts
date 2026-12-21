// Superflow vs Silktide. Every Silktide fact below comes from the checked
// fact sheet for this vendor, read from Silktide's own pages on the date in
// CHECKED_ON. The Superflow side of each row lives in superflow-facts.ts.

import type { MonitoringComparisonPage } from "../types";

const CHECKED_ON = "21 Dec 2026";

export const SILKTIDE_PAGE: MonitoringComparisonPage = {
  slug: "silktide",
  competitor: {
    name: "Silktide",
    url: "https://silktide.com/",
    kind: "governance platform",
  },
  checkedOn: CHECKED_ON,
  hero: {
    kicker: "Monitoring comparison",
    summary:
      "Silktide is a governance platform for central web teams that tests sites for accessibility, content quality, SEO and speed, sold by tailored quote. Superflow runs AI checks on a site's live pages, finds daily changes and sends client reports.",
    pickSuperflow: [
      "You want a daily change check with four compare modes, on desktop and mobile.",
      "You want a report for each check and a monthly client report, each with an agency view and a client view.",
      "You want one Monitoring list across client sites, a portfolio report and lead audits of a prospect's site.",
      "You want full checks every day, set for each site, and a check that starts when a change is found.",
    ],
    pickCompetitor: [
      "You need all 86 WCAG 2.2 success criteria tracked at Levels A, AA and AAA, with guided reviews.",
      "You need the PDFs on a site found, tested against WCAG and PDF/UA, and fixed with AI at $1.50 a page.",
      "You need page speed, Core Web Vitals and tests of multi-step journeys such as sign-in or checkout.",
      "You need on-page and technical SEO checks, such as titles, canonicals, sitemaps and structured data.",
    ],
  },
  rows: {
    setup_how: {
      state: "yes",
      note: "Add the site's homepage URL. Silktide's crawler finds the pages from there.",
      sources: [12],
    },
    setup_install: {
      state: "partial",
      note: "Nothing to install for site testing. The Analytics area needs the Silktide Script on the site, and a CMS integration is optional.",
      sources: [1, 12, 13],
    },

    uptime: {
      state: "yes",
      note: "Checks up to ten starred key pages per website every five minutes. Part of Governance (Protect).",
      sources: [4, 1],
    },
    ssl_expiry: { state: "unknown" },
    domain_expiry: { state: "unknown" },

    broken_links: {
      state: "yes",
      note: "Tests links on web pages and inside PDFs.",
      sources: [5],
    },
    spelling: {
      state: "yes",
      note: "Reports likely spelling and grammar problems on pages and documents, and measures readability. Coverage varies by language.",
      sources: [5],
    },
    accessibility: {
      state: "yes",
      note: "WCAG 2.2 at Levels A, AA and AAA, plus ARIA. PDFs against PDF/UA-1. Some criteria need a person.",
      sources: [3],
    },
    seo: {
      state: "yes",
      note: "On-page SEO checks are in Governance. Rank tracking, search gaps and backlinks are in Presence, which is priced separately.",
      sources: [6, 7],
    },
    ai_visibility: {
      state: "yes",
      note: "AI readiness checks cover crawler access, structured data and llms.txt, and on-demand AEO reports cover single pages. Brand tracking in AI answers is in Presence, priced separately.",
      sources: [8, 2, 7],
    },
    performance: {
      state: "yes",
      note: "Lab speed tests on desktop and mobile run on up to ten starred key pages per website. Real-visitor Core Web Vitals need Analytics connected.",
      sources: [4],
    },
    mobile_layout: {
      state: "yes",
      note: "Mobile checks cover text size, controls, zoom behavior and rendering.",
      sources: [4],
    },
    images: {
      state: "partial",
      note: "Checks image file size and format, and missing assets. Blurry or stretched images are not named.",
      sources: [14, 5],
    },
    consistency: {
      state: "yes",
      note: "You add your own policies for content and brand consistency, such as retired product names.",
      sources: [2, 5],
    },
    custom_rules: {
      state: "yes",
      note: "Custom checks written in plain English, with AI help, previewed against a live URL before saving.",
      sources: [2],
    },
    security: { state: "unknown" },
    privacy_compliance: {
      state: "yes",
      note: "Privacy checks sit in Compliance, with requirements suggested by jurisdiction and organization type. Help articles list cookie monitoring and GDPR checks.",
      sources: [9, 15, 16],
    },

    change_detection: {
      state: "partial",
      note: "A help article from April 2025 says it can notify you when new cookies or technologies are added to a site. Tracking of page content or visual changes is not stated.",
      sources: [15],
    },
    visual_compare: { state: "unknown" },
    deploy_checks: {
      state: "partial",
      note: "No CI or hosting deploy hook is named. A CMS publish, or a call to the CMS API, retests changed URLs.",
      sources: [17],
    },

    schedule: {
      state: "yes",
      note: "Whole site every 5 days by default. The shortest custom schedule that can be set is every 5 days. Both figures are from help articles dated April 2025.",
      sources: [13, 12],
    },
    triggers: {
      state: "yes",
      note: "Manual retest of the whole site or one page, a CMS publish, a retest after a fix, and tests started through the developer API.",
      sources: [18, 19, 5, 17, 31],
    },

    whole_site: {
      state: "yes",
      note: "Crawls from the homepage up to the site's max-pages setting. Shorter URLs are tested first.",
      sources: [20, 12],
    },
    page_limits: {
      state: "partial",
      note: "Up to ten key pages per website for uptime and speed tests. Tested pages count against an account allowance whose numbers are not published.",
      sources: [12, 4, 1],
    },
    behind_login: {
      state: "partial",
      note: "HTTP authentication is self-serve. Login forms need a custom setup that may cost extra. CAPTCHA and MFA steps cannot be passed.",
      sources: [21],
    },

    score: {
      state: "yes",
      note: "Percentage scores from 0% to 100% for each check and each area, such as Content or Accessibility.",
      sources: [22],
    },
    issue_detail: {
      state: "yes",
      note: "The Inspector highlights the issue on the page, with an explanation, fix guidance and the HTML source.",
      sources: [23],
    },
    history: {
      state: "yes",
      note: "Scores tracked over time, saved snapshots and a three-month uptime incident calendar. Retention not stated.",
      sources: [24, 4, 5],
    },

    alert_channels: {
      state: "yes",
      note: "Email or SMS when a key page goes down. Slack, Microsoft Teams or email for notifications.",
      sources: [4, 5],
    },
    alert_rules: {
      state: "partial",
      note: "Uptime monitors set a timeout, HTML content rules and who is alerted, with at most one alert every 30 minutes while a site flaps. On-call and escalation are not stated.",
      sources: [25, 26],
    },

    client_report: {
      state: "partial",
      note: "No client report is named. Scheduled dashboard snapshots can be emailed to people without an account.",
      sources: [27],
    },
    white_label: { state: "unknown" },
    report_schedule: {
      state: "yes",
      note: "Scheduled snapshots run daily, weekly, monthly or yearly, with an optional email.",
      sources: [27],
    },
    report_formats: {
      state: "yes",
      note: "CSV exports, PDF through the browser's print, emailed snapshots, and a statistics API.",
      sources: [28, 27, 29],
    },
    status_page: { state: "unknown" },

    multi_site: {
      state: "yes",
      note: "Many websites in one account, grouped, with permissions per website report and unlimited users. Client access for agencies is not stated.",
      sources: [2, 1, 30, 12],
    },
    ai_use: {
      state: "yes",
      note: "AI strategy reports that propose tasks, Ask AI on a finding, AI help writing custom checks, and AI PDF fixing charged per page. AI is optional.",
      sources: [2, 3, 10],
    },
    integrations: {
      state: "yes",
      note: "Jira, Linear, Slack, Microsoft Teams, CMS integrations, a REST API and an MCP server for AI clients such as Claude, ChatGPT and Cursor. Asana is named for Presence, priced separately.",
      sources: [7, 19, 29, 2, 5, 32],
    },
  },
  cadence: {
    slots: ["minutes", "weekly", "change", "manual"],
    detail:
      "Up to ten starred key pages per website are checked for availability every five minutes. The whole site is retested every 5 days by default, and the shortest custom schedule that can be set is every 5 days, according to help articles dated April 2025.",
    slotNotes: {
      minutes: "Uptime only, on up to ten key pages per website.",
      weekly:
        "Whole site every 5 days by default, per help articles dated April 2025.",
      change:
        "A CMS publish retests the changed pages. Needs a CMS integration.",
      manual: "Retest the whole site or one page by hand.",
    },
    sources: [4, 13, 12, 18, 17],
  },
  alertChannels: ["Email", "SMS", "Slack", "Microsoft Teams"],
  pricing: {
    publicPricing: false,
    summary:
      "Silktide's pricing page lists three packages (Grow, Protect, Complete) and says each customer gets a tailored quote. The one public figure is PDF remediation at $1.50 a page, with bulk discounts. That figure is shown with a dollar sign, the page does not say which country's dollar, and no regional prices are shown.",
    plans: [
      {
        name: "Grow",
        price: "Quote",
        includes: [
          "AI and search visibility across multiple languages and regions.",
          "Brand reputation and factual accuracy monitoring.",
          "Visitor journeys and conversion analysis.",
        ],
      },
      {
        name: "Protect",
        price: "Quote",
        includes: [
          "Accessibility testing across websites and PDFs.",
          "Content quality and broken-link monitoring, with compliance checks and organizational policies.",
          "Key-page performance and uptime monitoring.",
        ],
      },
      {
        name: "Complete",
        price: "Quote",
        includes: [
          "Presence, governance, and analytics together.",
          "SOC 2 Type II assurance, SAML single sign-on and role-based access.",
          "Personalized onboarding and team training.",
        ],
      },
      {
        name: "PDF remediation (Documents, paid by the page)",
        price: "$1.50",
        period: "a page, with bulk discounts",
        includes: [
          "The Documents library is included with governance, and you pay for remediation by the page.",
          "Editing the results yourself is free and uses none of your pages.",
        ],
      },
    ],
    meteredOn:
      "Not published. Quotes follow scope: areas, coverage and usage allowances. Users are unlimited in Governance. PDF remediation is charged per page.",
    freeTier:
      "No free plan or trial is stated. A free scan of one homepage is offered and asks for contact details.",
    contract:
      "Every package goes through sales: each pricing page button leads to a demo request. The proposal sets contract length and payment terms.",
    sources: [1, 10, 2, 11],
  },
  strengths: [
    {
      text: "Tracks all 86 WCAG 2.2 success criteria at Levels A, AA and AAA, with guided reviews for the ones that need a person. It also drafts an accessibility statement, and its specialists offer manual audits, which may be scoped separately in the proposal.",
      sources: [3],
    },
    {
      text: "Finds the PDFs on a site, tests each one against WCAG and PDF/UA, and can fix them with AI at $1.50 a page, with bulk discounts.",
      sources: [10],
    },
    {
      text: "Measures page speed and Core Web Vitals, checks up to ten key pages per website every five minutes with email or SMS alerts, and tests multi-step journeys such as sign-in or checkout.",
      sources: [4],
    },
    {
      text: "Runs on-page and technical SEO checks, such as titles, meta descriptions, canonicals, headings, sitemaps and structured data, as part of Governance. Rank tracking and backlinks are in Presence, which is priced separately.",
      sources: [6, 7],
    },
    {
      text: "Suggests the requirements likely to apply from your jurisdictions and organization type, with checks mapped to laws such as ADA Title II and III, Section 508 and the European Accessibility Act.",
      sources: [9],
    },
    {
      text: "Sends accepted tasks to Jira or Linear with links back to the findings that raised them.",
      sources: [2],
    },
  ],
  faq: [
    {
      question: "Can Superflow replace Silktide?",
      answer:
        "Not for accessibility depth, page speed or SEO. Silktide tracks all 86 WCAG 2.2 success criteria, tests PDFs, measures Core Web Vitals and runs on-page SEO checks. Superflow has no SEO or page speed check among its standard checks. Superflow has a daily change check with four compare modes and client reports with an agency view and a client view. Silktide's site does not state page change tracking.",
    },
    {
      question: "How do the accessibility checks compare?",
      answer:
        "Silktide goes deeper. It tests against WCAG 2.2 at Levels A, AA and AAA, tracks all 86 success criteria with guided reviews for the ones that need a person, and tests PDFs against PDF/UA-1. Its specialists offer manual audits, which may be scoped separately. Superflow's Accessibility Checker runs automated WCAG 2.2 AA checks. Full compliance still needs manual testing.",
    },
    {
      question: "Does Silktide track page changes or compare versions?",
      answer:
        "Silktide's site does not say. A help article from April 2025 says Silktide can notify you when new cookies or technologies are added to a site. Tracking of page content or visual changes is not stated on the pages read. Superflow runs a daily change check, and each version captures screenshots, content, scripts, styles and metadata on desktop and mobile.",
    },
    {
      question: "How often does Silktide test a site?",
      answer:
        "Help articles dated April 2025 say Silktide tests every page every 5 days by default, and that the shortest custom schedule that can be set is every 5 days. Up to ten key pages per website are checked for availability every five minutes. You can also retest the whole site or one page by hand, and with a CMS integration a published page is retested.",
    },
    {
      question: "How does Silktide charge?",
      answer:
        "By tailored quote. Its pricing page lists three packages, Grow, Protect and Complete, and each pricing page button leads to a demo request. The proposal sets coverage, usage allowances, contract length and payment terms. The one public figure is PDF remediation at $1.50 a page, with bulk discounts. A free plan or trial is not stated.",
    },
    {
      question: "Can I use Superflow and Silktide together?",
      answer:
        "Yes. Silktide covers accessibility depth, PDFs, page speed, SEO and compliance requirements for a central web team. Superflow is added by a site's URL with nothing to install, runs a daily change check, and sends a report for each check and a monthly client report.",
    },
  ],
  sources: [
    {
      n: 1,
      title: "Pricing",
      url: "https://silktide.com/pricing/",
      checkedOn: CHECKED_ON,
    },
    {
      n: 2,
      title: "Governance",
      url: "https://silktide.com/governance/",
      checkedOn: CHECKED_ON,
    },
    {
      n: 3,
      title: "Web accessibility testing platform",
      url: "https://silktide.com/accessibility/",
      checkedOn: CHECKED_ON,
    },
    {
      n: 4,
      title: "User experience and performance monitoring",
      url: "https://silktide.com/user-experience/",
      checkedOn: CHECKED_ON,
    },
    {
      n: 5,
      title: "Content quality: spelling, links and readability",
      url: "https://silktide.com/content/",
      checkedOn: CHECKED_ON,
    },
    {
      n: 6,
      title: "SEO briefs and technical SEO checks",
      url: "https://silktide.com/seo/",
      checkedOn: CHECKED_ON,
    },
    {
      n: 7,
      title: "Presence: AI search visibility",
      url: "https://silktide.com/presence/",
      checkedOn: CHECKED_ON,
    },
    {
      n: 8,
      title: "AI visibility and answer engine optimization (AEO)",
      url: "https://silktide.com/ai-visibility/",
      checkedOn: CHECKED_ON,
    },
    {
      n: 9,
      title: "Website compliance monitoring",
      url: "https://silktide.com/compliance/",
      checkedOn: CHECKED_ON,
    },
    {
      n: 10,
      title: "PDF remediation: make inaccessible PDFs accessible",
      url: "https://silktide.com/documents/",
      checkedOn: CHECKED_ON,
    },
    {
      n: 11,
      title: "Free website accessibility grader",
      url: "https://silktide.com/website-grader/",
      checkedOn: CHECKED_ON,
    },
    {
      n: 12,
      title: "Help Center: Adding a website",
      url: "https://help.silktide.com/en/articles/8011982-adding-a-website",
      checkedOn: CHECKED_ON,
    },
    {
      n: 13,
      title: "Help Center: How to set an automatic retest schedule",
      url: "https://help.silktide.com/en/articles/8012023-how-to-set-an-automatic-retest-schedule",
      checkedOn: CHECKED_ON,
    },
    {
      n: 14,
      title: "Help Center: Image checks",
      url: "https://help.silktide.com/en/articles/8013542-image-checks",
      checkedOn: CHECKED_ON,
    },
    {
      n: 15,
      title: "Help Center: What does the Privacy (GDPR) module test for?",
      url: "https://help.silktide.com/en/articles/8013594-what-does-the-privacy-gdpr-module-test-for",
      checkedOn: CHECKED_ON,
    },
    {
      n: 16,
      title: "Help Center: Understanding your website report",
      url: "https://help.silktide.com/en/articles/8011876-understanding-your-website-report",
      checkedOn: CHECKED_ON,
    },
    {
      n: 17,
      title: "Help Center: Creating a custom CMS integration",
      url: "https://help.silktide.com/en/articles/8020845-creating-a-custom-cms-integration",
      checkedOn: CHECKED_ON,
    },
    {
      n: 18,
      title: "Help Center: How to retest your whole website",
      url: "https://help.silktide.com/en/articles/8012013-how-to-retest-your-whole-website",
      checkedOn: CHECKED_ON,
    },
    {
      n: 19,
      title: "Help Center: Understanding CMS integrations",
      url: "https://help.silktide.com/en/articles/8020842-understanding-cms-integrations",
      checkedOn: CHECKED_ON,
    },
    {
      n: 20,
      title:
        "Help Center: How does Silktide automatically choose which web pages to test?",
      url: "https://help.silktide.com/en/articles/8012717-how-does-silktide-automatically-choose-which-web-pages-to-test",
      checkedOn: CHECKED_ON,
    },
    {
      n: 21,
      title: "Help Center: How to test password-protected websites",
      url: "https://help.silktide.com/en/articles/8012032-how-to-test-password-protected-websites",
      checkedOn: CHECKED_ON,
    },
    {
      n: 22,
      title: "Help Center: How Silktide calculates scores",
      url: "https://help.silktide.com/en/articles/8881909-how-silktide-calculates-scores",
      checkedOn: CHECKED_ON,
    },
    {
      n: 23,
      title: "Help Center: Using the Inspector",
      url: "https://help.silktide.com/en/articles/8011882-using-the-inspector",
      checkedOn: CHECKED_ON,
    },
    {
      n: 24,
      title: "Help Center: Creating dashboards and snapshots",
      url: "https://help.silktide.com/en/articles/8027534-creating-dashboards-and-snapshots",
      checkedOn: CHECKED_ON,
    },
    {
      n: 25,
      title: "Help Center: When are uptime alerts triggered?",
      url: "https://help.silktide.com/en/articles/8012076-when-are-uptime-alerts-triggered",
      checkedOn: CHECKED_ON,
    },
    {
      n: 26,
      title: "Help Center: How to configure uptime monitors",
      url: "https://help.silktide.com/en/articles/8012065-how-to-configure-uptime-monitors",
      checkedOn: CHECKED_ON,
    },
    {
      n: 27,
      title: "Help Center: Creating scheduled snapshots",
      url: "https://help.silktide.com/en/articles/8027539-creating-scheduled-snapshots",
      checkedOn: CHECKED_ON,
    },
    {
      n: 28,
      title: "Help Center: How do I download my data from Silktide?",
      url: "https://help.silktide.com/en/articles/8012694-how-do-i-download-my-data-from-silktide",
      checkedOn: CHECKED_ON,
    },
    {
      n: 29,
      title: "Help Center: How to use the Website Statistics API",
      url: "https://help.silktide.com/en/articles/8012038-how-to-use-the-website-statistics-api",
      checkedOn: CHECKED_ON,
    },
    {
      n: 30,
      title: "Help Center: Who should use Silktide?",
      url: "https://help.silktide.com/en/articles/8011958-who-should-use-silktide",
      checkedOn: CHECKED_ON,
    },
    {
      n: 31,
      title: "Silktide Developers",
      url: "https://developers.silktide.com/",
      checkedOn: CHECKED_ON,
    },
    {
      n: 32,
      title: "Developers: Connect Claude, ChatGPT or Cursor",
      url: "https://developers.silktide.com/guides/connect-an-ai-client",
      checkedOn: CHECKED_ON,
    },
  ],
};
