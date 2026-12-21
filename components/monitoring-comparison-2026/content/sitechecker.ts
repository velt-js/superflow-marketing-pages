// Superflow vs Sitechecker. Every Sitechecker fact below comes from the
// checked fact sheet for this vendor, read from Sitechecker's own pages on the
// date in CHECKED_ON. The Superflow side of each row lives in
// superflow-facts.ts.

import type { MonitoringComparisonPage } from "../types";

const CHECKED_ON = "21 Dec 2026";

export const SITECHECKER_PAGE: MonitoringComparisonPage = {
  slug: "sitechecker",
  competitor: {
    name: "Sitechecker",
    url: "https://sitechecker.pro/",
    kind: "SEO platform",
  },
  checkedOn: CHECKED_ON,
  hero: {
    kicker: "Monitoring comparison",
    summary:
      "Sitechecker is an SEO platform with a technical audit, rank tracking and site monitoring, and it is ahead of Superflow on SEO, page speed and expiry alerts. Superflow runs AI checks on live pages, a daily change check with four compare modes, and client reports.",
    pickSuperflow: [
      "You want page checks for spelling, accessibility, AI search readiness, mobile layout, images and consistency.",
      "You want a daily change check with four compare modes, on desktop and mobile.",
      "You want each issue shown as a box on the page screenshot, with a fix to copy.",
      "You want a report for each check and a monthly client report, each with an agency view and a client view.",
    ],
    pickCompetitor: [
      "You need a technical SEO audit of more than 300 issues, with how-to-fix guides, on every plan.",
      "You need keyword rank tracking with Search Console and GA4 data: 500 keywords on Basic, 1,500 on Standard.",
      "You need page speed checks through Google PageSpeed Insights, on every plan.",
      "You need alerts for an invalid SSL certificate and 90, 30 and 7 days before a domain expires.",
    ],
  },
  rows: {
    setup_how: {
      state: "yes",
      note: "Enter the site's domain to create a project. Connecting a Google account for Search Console and GA4 data is optional.",
      sources: [5, 12],
    },
    setup_install: {
      state: "yes",
      note: "Nothing is installed on the site to start: you enter the domain. The optional ownership check can use a Google account, an HTML tag or an HTML file.",
      sources: [5, 12],
    },

    uptime: {
      state: "yes",
      note: "The home page only, every 5 minutes, on every plan. Alerts when the site goes down and when it is back up.",
      sources: [1, 6],
    },
    ssl_expiry: {
      state: "yes",
      note: "Alert when the SSL certificate becomes invalid, on every plan. The SSL page also says alerts come before expiry, with no lead time given.",
      sources: [1, 7],
    },
    domain_expiry: {
      state: "yes",
      note: "Notices 90, 30 and 7 days before the domain expires, on every plan.",
      sources: [1],
    },

    broken_links: {
      state: "yes",
      note: "Checks status codes of internal and external links. Flags 4xx pages and broken jump links.",
      sources: [4, 1],
    },
    spelling: {
      state: "partial",
      note: "Flags Lorem Ipsum placeholder text on live pages, on every plan. No spelling or grammar check is stated on the pages read.",
      sources: [1],
    },
    accessibility: { state: "unknown" },
    seo: {
      state: "yes",
      note: "Site Audit checks more than 300 technical issues, including indexing, status codes, links, redirects and content.",
      sources: [3, 1],
    },
    ai_visibility: {
      state: "yes",
      note: "Daily tracking of brand mentions and citations in ChatGPT, Gemini, Google AI Mode and AI Overviews: 50 prompts on Basic, 150 on Standard. Page readiness checks are not stated.",
      sources: [8, 1],
    },
    performance: {
      state: "yes",
      note: "Runs Google PageSpeed Insights on pages, which includes Core Web Vitals metrics.",
      sources: [4],
    },
    mobile_layout: {
      state: "partial",
      note: "The audit covers mobile usability and can crawl as a mobile user agent. No layout or screenshot check is stated.",
      sources: [3],
    },
    images: {
      state: "partial",
      note: "Audit finds broken images and images with no alt text. Blurry or stretched images are not stated.",
      sources: [11, 1],
    },
    consistency: { state: "unknown" },
    custom_rules: { state: "unknown" },
    security: {
      state: "yes",
      note: "Checks Google Safe Browsing for malware, plus HSTS and Content Security Policy headers, on every plan.",
      sources: [1],
    },
    privacy_compliance: { state: "unknown" },

    change_detection: {
      state: "yes",
      note: "Compares crawls: new and deleted pages, meta tags, status codes, robots.txt and tracking code. HTML content changes: 100 pages on Basic, 200 on Standard and Custom.",
      sources: [1],
    },
    visual_compare: { state: "unknown" },
    deploy_checks: {
      state: "partial",
      note: "A webhook can start a site audit after a deploy. Standard and Custom plans only, not Basic.",
      sources: [1],
    },

    schedule: {
      state: "yes",
      note: "Automatic rescans run weekly on Basic and every 12 hours on Standard and Custom. The alerts page lists every 12 hours, daily, every three days, weekly or monthly as choices.",
      sources: [1, 9],
    },
    triggers: {
      state: "yes",
      note: "Scheduled rescans, recrawls by hand with no cap, and a deploy webhook on Standard and Custom.",
      sources: [1],
    },

    whole_site: {
      state: "yes",
      note: "Crawls the whole site by following links from the home page. Include and exclude rules narrow it.",
      sources: [4, 3],
    },
    page_limits: {
      state: "yes",
      note: "Crawl pages across the whole account: 10,000 on Basic, 50,000 on Standard, unlimited on Custom. 10 websites on Basic, 20 on Standard.",
      sources: [1],
    },
    behind_login: {
      state: "no",
      note: "Its help center says it cannot crawl sites that require manual input such as a login form. That article was last updated in May 2023. HTTP auth is not mentioned on the pages read.",
      sources: [13],
    },

    score: {
      state: "yes",
      note: "Website Score from 0 to 100, updated with every crawl.",
      sources: [3],
    },
    issue_detail: {
      state: "yes",
      note: "Affected pages, the issue's place in the source code and a fix guide with video. Critical issues are ranked above warnings and notices.",
      sources: [3],
    },
    history: {
      state: "yes",
      note: "Charts how the number of issues changes over time. How long crawl history is kept is not stated.",
      sources: [3],
    },

    alert_channels: {
      state: "yes",
      note: "Email and Slack, both listed on every plan.",
      sources: [9, 1],
    },
    alert_rules: {
      state: "partial",
      note: "Each user picks which events alert and on which channel. No on-call, escalation or maintenance windows stated.",
      sources: [9],
    },

    client_report: {
      state: "yes",
      note: "Automated reports to the client's email on rankings, technical health, content changes and search metrics.",
      sources: [10],
    },
    white_label: {
      state: "partial",
      note: "Logo on PDF reports, app and emails, plus custom domain: Standard and Custom plans only, not Basic.",
      sources: [1],
    },
    report_schedule: {
      state: "yes",
      note: "Daily, weekly or monthly automated reports to a client's email or a Slack channel.",
      sources: [10],
    },
    report_formats: {
      state: "yes",
      note: "PDF, CSV and Google Sheets exports. Reports by email or Slack, and Looker Studio connectors (called Data Studio on the pricing page).",
      sources: [1, 10],
    },
    status_page: { state: "unknown" },

    multi_site: {
      state: "yes",
      note: "10 websites on Basic, 20 on Standard, with unlimited users who can view or edit, and sharing by link. Bulk project creation and editing is listed on Standard, not Basic.",
      sources: [10, 1],
    },
    ai_use: {
      state: "partial",
      note: "An MCP server lets Claude or ChatGPT query its data. AI running its own checks is not stated on the pages read.",
      sources: [2],
    },
    integrations: {
      state: "yes",
      note: "Search Console, GA4, Google Business Profile, Slack, Looker Studio (Data Studio), Chrome extension, API, MCP and n8n. The deploy webhook is on Standard and Custom only.",
      sources: [1, 2],
    },
  },
  cadence: {
    slots: ["minutes", "daily", "weekly", "deploy", "manual"],
    detail:
      "The uptime check looks at the home page every 5 minutes on every plan. Automatic rescans run weekly on Basic and every 12 hours on Standard and Custom, and any site can be recrawled by hand with no cap.",
    slotNotes: {
      minutes: "Uptime only, on the home page.",
      daily: "Rescans every 12 hours. Standard and Custom plans, not Basic.",
      weekly: "The rescan rate on Basic.",
      deploy: "By webhook. Standard and Custom plans, not Basic.",
      manual: "Recrawls by hand, with no cap.",
    },
    sources: [1],
  },
  alertChannels: ["Email", "Slack"],
  pricing: {
    publicPricing: true,
    summary:
      "Two public plans in US dollars: Basic at $99 a month and Standard at $149 a month on monthly billing, or $83 and $125 a month on annual billing. A Custom plan is priced through sales. Every plan includes unlimited users.",
    startingPrice: "From $99 a month for Basic, billed monthly ($83 a month on annual billing).",
    plans: [
      {
        name: "Basic",
        price: "$99",
        period: "a month on monthly billing. $83 a month on annual billing.",
        includes: [
          "10 websites, 10,000 crawl pages across the account and unlimited users.",
          "Weekly rescans, content changes on 100 pages, 500 keywords and 50 AI prompts.",
          "White label and the audit webhook are not included.",
        ],
      },
      {
        name: "Standard",
        price: "$149",
        period: "a month on monthly billing. $125 a month on annual billing.",
        includes: [
          "20 websites, 50,000 crawl pages across the account and unlimited users.",
          "Rescans every 12 hours, content changes on 200 pages, 1,500 keywords and 150 AI prompts.",
          "Adds full white label, the audit webhook and bulk project editing.",
        ],
      },
      {
        name: "Custom",
        price: "Custom",
        period: "Talk to sales",
        includes: [
          "Custom numbers of websites, keywords, AI prompts and Google Business Profile locations.",
          "Unlimited crawl pages and rescans every 12 hours.",
        ],
      },
    ],
    meteredOn:
      "Websites, crawl pages, tracked keywords, AI prompts and Google Business Profile locations per account. Users are not metered.",
    freeTier:
      "A 14-day free trial with no credit card, with trial limits not stated. No ongoing free plan is on the pricing page, and a 48 hour money back guarantee follows the first payment.",
    contract:
      "Basic and Standard are self-serve with monthly or annual billing and can be canceled at any time. Custom goes through sales.",
    sources: [1, 2, 8],
  },
  strengths: [
    {
      text: "A technical SEO audit of more than 300 issues with how-to-fix guides, covering crawling and indexing, redirects and hreflang, on every plan. Superflow has no SEO check.",
      sources: [1],
    },
    {
      text: "Keyword rank tracking plus Search Console and GA4 data in one dashboard with the audit. 500 keywords on Basic, 1,500 on Standard.",
      sources: [1],
    },
    {
      text: "Page speed checks on every page through Google PageSpeed Insights, on every plan. Page speed is not one of Superflow's standard checks.",
      sources: [1],
    },
    {
      text: "Alerts when the SSL certificate becomes invalid and before the domain expires (90, 30 and 7 days ahead), on every plan. Superflow has no SSL or domain expiry check.",
      sources: [1],
    },
    {
      text: "Security checks on every plan: Google Safe Browsing for malware, plus HSTS and Content Security Policy header checks.",
      sources: [1],
    },
    {
      text: "Automatic rescans as often as every 12 hours on Standard and Custom (weekly on Basic), with no cap on recrawls.",
      sources: [1],
    },
  ],
  faq: [
    {
      question: "Can Superflow replace Sitechecker?",
      answer:
        "No. Sitechecker runs a technical SEO audit of more than 300 issues, tracks keyword rankings and checks page speed. Superflow has no SEO check, and page speed is not one of its standard checks. Superflow has a Proofreader, an Accessibility Checker and a daily change check with four compare modes. Sitechecker's site does not state a spelling check, an accessibility check or a screenshot compare.",
    },
    {
      question: "Does Sitechecker check spelling or accessibility?",
      answer:
        "Sitechecker flags Lorem Ipsum placeholder text on live pages, on every plan. No spelling or grammar check is stated on the pages read, and no accessibility check or standard is named. Its audit does find images with no alt text. Superflow has a Proofreader and an Accessibility Checker that runs automated WCAG 2.2 AA checks. Full compliance still needs manual testing.",
    },
    {
      question: "Is Sitechecker's AI visibility tracking the same as Superflow's AI Visibility check?",
      answer:
        "No, they do different jobs. Sitechecker tracks brand mentions and citations in ChatGPT, Gemini, Google AI Mode and AI Overviews each day, with 50 prompts on Basic and 150 on Standard. Superflow's AI Visibility check looks at answer-engine readiness. Sitechecker's site does not state a page readiness check.",
    },
    {
      question: "How often does Sitechecker rescan a site?",
      answer:
        "It depends on the plan. Automatic rescans run weekly on Basic and every 12 hours on Standard and Custom, and any site can be recrawled by hand with no cap. A webhook can start an audit after a deploy on Standard and Custom. The uptime check looks at the home page every 5 minutes on every plan. Superflow runs full checks daily or weekly, set for each site.",
    },
    {
      question: "How does Sitechecker charge?",
      answer:
        "Sitechecker has two public plans in US dollars. Basic is $99 a month and Standard is $149 a month on monthly billing, or $83 and $125 a month on annual billing. A Custom plan is priced through sales. Plans are metered on websites, crawl pages, keywords, AI prompts and Google Business Profile locations. Users are not metered. There is a 14-day free trial with no credit card.",
    },
    {
      question: "Can I use Superflow and Sitechecker together?",
      answer:
        "Yes. Sitechecker covers the technical SEO audit, rank tracking, page speed, and SSL and domain expiry alerts. Superflow adds its page checks for spelling, accessibility, mobile layout, images and consistency, plus the daily change check with four compare modes. Both start from the site's address, with nothing to install on the site.",
    },
  ],
  sources: [
    {
      n: 1,
      title: "Plans & Pricing",
      url: "https://sitechecker.pro/account/plans/",
      checkedOn: CHECKED_ON,
    },
    {
      n: 2,
      title: "SEO & AEO Platform for Agencies",
      url: "https://sitechecker.pro/",
      checkedOn: CHECKED_ON,
    },
    {
      n: 3,
      title: "Website Audit Tool Powered by GSC and GA4 Data",
      url: "https://sitechecker.pro/seo-site-audit/",
      checkedOn: CHECKED_ON,
    },
    {
      n: 4,
      title: "Website Crawler: Online Spider to Test URLs for Errors",
      url: "https://sitechecker.pro/website-crawler/",
      checkedOn: CHECKED_ON,
    },
    {
      n: 5,
      title: "Web Page Change Monitoring Tool",
      url: "https://sitechecker.pro/web-page-change-monitoring/",
      checkedOn: CHECKED_ON,
    },
    {
      n: 6,
      title: "Website Availability Monitoring Tool: Alerts for Downtime",
      url: "https://sitechecker.pro/website-availability-monitoring/",
      checkedOn: CHECKED_ON,
    },
    {
      n: 7,
      title: "SSL Certificate Monitoring | Get Alerts Before SSL Expiry",
      url: "https://sitechecker.pro/ssl-certificate-monitoring/",
      checkedOn: CHECKED_ON,
    },
    {
      n: 8,
      title: "AI Visibility Tracker: Brand Mentions in ChatGPT & AI Overviews",
      url: "https://sitechecker.pro/ai-visibility-tracker/",
      checkedOn: CHECKED_ON,
    },
    {
      n: 9,
      title: "SEO Alerts Tool: Monitor Website Changes, Get Email Notifications",
      url: "https://sitechecker.pro/seo-alerts/",
      checkedOn: CHECKED_ON,
    },
    {
      n: 10,
      title: "SEO Platform for Agencies Powered by GSC & GA4 Insights",
      url: "https://sitechecker.pro/solutions/agencies/",
      checkedOn: CHECKED_ON,
    },
    {
      n: 11,
      title: "Best Ways to Fix the Broken Images Error | Sitechecker",
      url: "https://sitechecker.pro/site-audit-issues/page-broken-images/",
      checkedOn: CHECKED_ON,
    },
    {
      n: 12,
      title: "How to create a project - Sitechecker Help Center",
      url: "https://help.sitechecker.pro/article/132-how-to-create-project",
      checkedOn: CHECKED_ON,
    },
    {
      n: 13,
      title: "Site Audit FAQ - Sitechecker Help Center",
      url: "https://help.sitechecker.pro/article/98-site-audit-faq",
      checkedOn: CHECKED_ON,
    },
  ],
};
