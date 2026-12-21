// Superflow vs ManageWP. Every ManageWP fact below comes from the checked
// fact sheet for this vendor, read from ManageWP's own pages on the date in
// CHECKED_ON. The Superflow side of each row lives in superflow-facts.ts.

import type { MonitoringComparisonPage } from "../types";

const CHECKED_ON = "21 Dec 2026";

export const MANAGEWP_PAGE: MonitoringComparisonPage = {
  slug: "managewp",
  competitor: {
    name: "ManageWP",
    url: "https://managewp.com/",
    kind: "WordPress care dashboard",
  },
  checkedOn: CHECKED_ON,
  hero: {
    kicker: "Monitoring comparison",
    summary:
      "ManageWP is a dashboard for looking after many WordPress sites, with backups, bulk updates, security scans and an uptime add-on. Superflow runs AI checks on a site's live pages, finds daily changes and sends client reports, with nothing to install.",
    pickSuperflow: [
      "You want page checks for links, spelling, accessibility, AI search readiness, mobile layout, images and consistency.",
      "You want a daily change check with four compare modes, on desktop and mobile.",
      "You want to add a site by its URL, with nothing to install.",
      "You want a report for each check and a monthly client report, each with an agency view and a client view.",
    ],
    pickCompetitor: [
      "You need off-site backups with one-click restore: monthly for free, as often as hourly on the paid Backup add-on.",
      "You need to update WordPress core, plugins and themes in bulk, with rollback on the paid Backup add-on.",
      "You need uptime checks as often as every minute, with SMS alerts. Paid add-on, $1 a site a month.",
      "You need scans for malware, blacklist status and vulnerabilities, free to run by hand.",
    ],
  },
  rows: {
    setup_how: {
      state: "yes",
      note: "WordPress only. Connects through the ManageWP Worker plugin, by WordPress login or a connection key.",
      sources: [13],
    },
    setup_install: {
      state: "no",
      note: "WordPress only. The ManageWP Worker plugin must be on each site before anything works.",
      sources: [13],
    },

    uptime: {
      state: "partial",
      note: "Paid add-on, $1 a site a month. Checks every 5 minutes by default; 1, 10 or 15 minutes can be set.",
      sources: [14, 3, 1],
    },
    ssl_expiry: { state: "unknown" },
    domain_expiry: { state: "unknown" },

    broken_links: {
      state: "partial",
      note: "Paid add-on, $1 a site a month. Daily scan of all posts and pages, up to 10,000 links per site.",
      sources: [7, 1],
    },
    spelling: {
      state: "no",
      note: "Not among the 21 tools on its features page. No spelling or grammar tool is listed.",
      sources: [2, 15],
    },
    accessibility: {
      state: "no",
      note: "Not among the 21 tools on its features page. No accessibility tool is listed.",
      sources: [2, 15],
    },
    seo: {
      state: "partial",
      note: "Keyword rank and competitor tracking, paid add-on, 100 keywords a site. No on-page checks stated.",
      sources: [2, 6],
    },
    ai_visibility: {
      state: "no",
      note: "Not among the 21 tools on its features page. No AI search tool is listed.",
      sources: [2, 15],
    },
    performance: {
      state: "yes",
      note: "Free manual scans graded on Google PageSpeed and YSlow rules. Daily or weekly scans are $1 a site.",
      sources: [4, 1],
    },
    mobile_layout: { state: "unknown" },
    images: { state: "unknown" },
    consistency: {
      state: "no",
      note: "Not among the 21 tools on its features page. No brand or content consistency tool is listed.",
      sources: [2, 15],
    },
    custom_rules: {
      state: "partial",
      note: "The paid Uptime Monitor add-on can look for a keyword you choose on the home page. No other custom checks stated.",
      sources: [14],
    },
    security: {
      state: "yes",
      note: "Free manual scan for malware, blacklist status and vulnerabilities. Daily or weekly scans are $1 a site.",
      sources: [5, 1],
    },
    privacy_compliance: { state: "unknown" },

    change_detection: { state: "unknown" },
    visual_compare: {
      state: "partial",
      note: "Before and after screenshots of one chosen page, side by side, in a Safe Update. Needs the premium Backup add-on.",
      sources: [10],
    },
    deploy_checks: { state: "unknown" },

    schedule: {
      state: "partial",
      note: "Every scheduled check is a paid add-on: uptime every 1 to 15 minutes, link scan daily, security and performance scans daily or weekly. Free checks run by hand.",
      sources: [4, 14, 7, 5],
    },
    triggers: {
      state: "yes",
      note: "Manual security and performance scans at any time. No deploy, webhook or API trigger stated.",
      sources: [5],
    },

    whole_site: {
      state: "partial",
      note: "Link Monitor scans all posts and pages. Uptime keyword check reads the home page. Others not stated.",
      sources: [7, 14],
    },
    page_limits: {
      state: "yes",
      note: "No page limit stated. Link Monitor: 10,000 links a site. SEO Ranking: 100 keywords a site.",
      sources: [7, 6],
    },
    behind_login: {
      state: "partial",
      note: "A site behind HTTP basic authentication can be connected by entering its credentials. Checks of pages behind a WordPress login are not stated.",
      sources: [13],
    },

    score: {
      state: "partial",
      note: "Performance Check gives grades and scores; SEO Ranking a visibility score. No single site score stated.",
      sources: [4],
    },
    issue_detail: {
      state: "yes",
      note: "Broken links show response code, URL, anchor text and location. Performance scans give recommendations.",
      sources: [7],
    },
    history: {
      state: "yes",
      note: "Uptime %, response times and check history; performance and security scan history. Retention not stated.",
      sources: [3],
    },

    alert_channels: {
      state: "yes",
      note: "Uptime Monitor (paid add-on): email, SMS or Slack. Scheduled performance and security checks (paid add-ons): email or Slack.",
      sources: [3, 4, 5],
    },
    alert_rules: {
      state: "partial",
      note: "Outage confirmed before alerting; alert delay of 5 to 60 minutes; monitor can be paused. No on-call stated.",
      sources: [14, 3],
    },

    client_report: {
      state: "yes",
      note: "Free report carries a ManageWP watermark. The premium Client Report add-on is $1 a site a month.",
      sources: [8, 1],
    },
    white_label: {
      state: "partial",
      note: "Your logo is free. Watermark removal and your own sender email need the premium Client Report add-on, $1 a site a month. The White Label add-on renames or hides the Worker plugin.",
      sources: [8, 9, 1],
    },
    report_schedule: {
      state: "partial",
      note: "Weekly, bi-weekly or monthly, on the $1 premium report only.",
      sources: [8],
    },
    report_formats: {
      state: "yes",
      note: "PDF download and email. Link Monitor data exports to CSV.",
      sources: [8, 7],
    },
    status_page: { state: "unknown" },

    multi_site: {
      state: "yes",
      note: "One dashboard for all sites. Free collaborator logins with full or read-only access, set per site.",
      sources: [12],
    },
    ai_use: { state: "unknown" },
    integrations: {
      state: "yes",
      note: "Slack alerts, Google Analytics, WooCommerce stats in reports, Patchstack. No API or Zapier stated.",
      sources: [14, 8, 16],
    },
  },
  cadence: {
    slots: ["minutes", "daily", "weekly", "manual"],
    detail:
      "Uptime checks run every 5 minutes by default (1, 10 or 15 can be set), link scans run daily, and security and performance scans run daily or weekly. Every scheduled check is a paid add-on at $1 a site a month, and the free security and performance scans run by hand.",
    slotNotes: {
      minutes: "Uptime only. Paid add-on.",
      daily: "Link, security and performance scans. Paid add-ons.",
      weekly: "Security and performance scans. Paid add-ons.",
      manual: "Security and performance scans. Free.",
    },
    sources: [14, 7, 4, 5, 1],
  },
  alertChannels: ["Email", "SMS", "Slack"],
  pricing: {
    publicPricing: true,
    summary:
      "Core tools are free on unlimited websites. Premium add-ons are priced per website, per month: $1 each, or $2 for Backups and for Vulnerability Protection. A bundle covers one add-on on up to 100 websites for a flat monthly fee: $25, or $75 for Backups. All bundles combined are $150 a month. Prices carry a $ sign and the page does not name the currency. Tax may be added, depending on location.",
    startingPrice: "Free on unlimited websites. Paid add-ons from $1 per website a month.",
    plans: [
      {
        name: "Free",
        price: "$0",
        period: "forever, unlimited websites",
        includes: [
          "Monthly cloud backup, security and performance checks run by hand, and client reports with a ManageWP watermark.",
          "Updates for plugins and themes, and logins for teammates and clients.",
        ],
      },
      {
        name: "Backups (premium)",
        price: "$2",
        period: "per website, per month",
        includes: [
          "Backups weekly, daily or as often as every hour, plus on-demand backups.",
          "Cloning, migration and Safe Updates included.",
          "Bundle: $75 a month for up to 100 websites.",
        ],
      },
      {
        name: "Uptime Monitor",
        price: "$1",
        period: "per website, per month",
        includes: [
          "Checks every 1, 5, 10 or 15 minutes (5 by default).",
          "Alerts by email, SMS or Slack.",
          "Bundle: $25 a month for up to 100 websites.",
        ],
      },
      {
        name: "Link Monitor",
        price: "$1",
        period: "per website, per month",
        includes: [
          "Daily link checks, up to 10,000 links per site.",
          "CSV export.",
          "Bundle: $25 a month for up to 100 websites.",
        ],
      },
      {
        name: "Advanced Client Reports",
        price: "$1",
        period: "per website, per month",
        includes: [
          "ManageWP watermark removed, and reports sent from your own email address.",
          "Scheduled weekly, bi-weekly or monthly.",
          "Bundle: $25 a month for up to 100 websites.",
        ],
      },
    ],
    meteredOn:
      "Per website, per add-on, per month, or a flat monthly bundle per add-on for up to 100 websites.",
    freeTier:
      "Free on unlimited websites, forever: monthly backup, security and performance checks run by hand, client reports with a ManageWP watermark.",
    contract:
      "Self-serve and monthly, billed after use on the 1st of the next month, with no setup fee, termination penalties or long term contracts.",
    sources: [1],
  },
  strengths: [
    {
      text: "Scheduled off-site backups with one-click restore. Monthly for free, as often as every hour on the paid Backup add-on ($2 a site a month).",
      sources: [11, 1],
    },
    {
      text: "Updates WordPress core, plugins and themes in bulk. With the paid Backup add-on, Safe Updates makes a restore point first and rolls back if the chosen page returns a 4xx or 5xx error.",
      sources: [10],
    },
    {
      text: "Uptime checks as often as every minute (5 minutes by default), with SMS alerts, uptime percentage and response times. Paid add-on, $1 a site a month.",
      sources: [3, 14, 1],
    },
    {
      text: "Security scans for malware, blacklist status and vulnerabilities, free to run by hand, plus paid blocking of exploit attempts.",
      sources: [5, 16],
    },
    {
      text: "Page speed checks graded against Google PageSpeed and YSlow rules, free to run by hand.",
      sources: [4],
    },
    {
      text: "Keyword rank tracking with a competitor overview, up to 100 keywords per site. Paid add-on, $1 a site a month.",
      sources: [6, 1],
    },
  ],
  faq: [
    {
      question: "Can Superflow replace ManageWP?",
      answer:
        "No. ManageWP backs up WordPress sites, updates core, plugins and themes in bulk, and scans for malware and vulnerabilities, and Superflow does not offer backups, updates or security scans. Superflow checks pages for spelling, accessibility, AI search readiness and consistency, and no tool for those is among the 21 on ManageWP's features page.",
    },
    {
      question: "Does ManageWP check for broken links?",
      answer:
        "Yes, with the Link Monitor add-on at $1 a site a month. It scans all posts and pages each day, up to 10,000 links per site, and shows the response code, URL, anchor text and location of each broken link. Results export to CSV.",
    },
    {
      question: "Does ManageWP check spelling or accessibility?",
      answer:
        "Neither is among the 21 tools on ManageWP's features page, which lists no spelling, grammar or accessibility tool. Superflow has a Proofreader and an Accessibility Checker that runs automated WCAG 2.2 AA checks. Full compliance still needs manual testing.",
    },
    {
      question: "How does ManageWP's uptime check compare with Superflow's?",
      answer:
        "ManageWP's Uptime Monitor is a paid add-on at $1 a site a month. It checks every 5 minutes by default and as often as every minute, shows uptime percentage and response times, and alerts by email, SMS or Slack. Superflow's uptime check is on its Scale plan and up, and it is basic: it looks at the home page every 5 minutes, with no uptime percentage, response-time chart or SMS alerts.",
    },
    {
      question: "How does ManageWP charge?",
      answer:
        "Core tools are free on unlimited websites. Premium add-ons are priced per website, per month: $1 each, or $2 for Backups and for Vulnerability Protection. A bundle covers one add-on on up to 100 websites for a flat monthly fee: $25, or $75 for Backups. Billing is monthly, after use, with no long term contract. The page shows a $ sign and does not name the currency.",
    },
    {
      question: "Can I use Superflow and ManageWP together?",
      answer:
        "Yes. ManageWP works inside WordPress through its Worker plugin and handles backups, updates, security scans and the paid uptime add-on. Superflow is added by the site's URL with nothing to install, and runs its page checks and daily change check on the live pages.",
    },
  ],
  sources: [
    { n: 1, title: "Pricing", url: "https://managewp.com/pricing/", checkedOn: CHECKED_ON },
    { n: 2, title: "Features", url: "https://managewp.com/features/", checkedOn: CHECKED_ON },
    {
      n: 3,
      title: "Uptime Monitor",
      url: "https://managewp.com/features/uptime-monitor/",
      checkedOn: CHECKED_ON,
    },
    {
      n: 4,
      title: "Performance Check",
      url: "https://managewp.com/features/performance-scan/",
      checkedOn: CHECKED_ON,
    },
    {
      n: 5,
      title: "Security Check",
      url: "https://managewp.com/features/security-check/",
      checkedOn: CHECKED_ON,
    },
    {
      n: 6,
      title: "SEO Ranking",
      url: "https://managewp.com/features/seo-ranking/",
      checkedOn: CHECKED_ON,
    },
    {
      n: 7,
      title: "Link Monitor",
      url: "https://managewp.com/features/link-monitor/",
      checkedOn: CHECKED_ON,
    },
    {
      n: 8,
      title: "Client Report",
      url: "https://managewp.com/features/client-report/",
      checkedOn: CHECKED_ON,
    },
    {
      n: 9,
      title: "White Label",
      url: "https://managewp.com/features/white-label/",
      checkedOn: CHECKED_ON,
    },
    {
      n: 10,
      title: "Safe Updates",
      url: "https://managewp.com/features/safe-updates/",
      checkedOn: CHECKED_ON,
    },
    {
      n: 11,
      title: "Backup",
      url: "https://managewp.com/features/backup/",
      checkedOn: CHECKED_ON,
    },
    {
      n: 12,
      title: "Collaborate",
      url: "https://managewp.com/features/collaborate/",
      checkedOn: CHECKED_ON,
    },
    {
      n: 13,
      title: "User Guide: Getting Started",
      url: "https://managewp.com/guide/getting-started/",
      checkedOn: CHECKED_ON,
    },
    {
      n: 14,
      title: "User Guide: Uptime Monitor",
      url: "https://managewp.com/guide/uptime-monitor/",
      checkedOn: CHECKED_ON,
    },
    {
      n: 15,
      title: "Features sitemap",
      url: "https://managewp.com/features-sitemap.xml",
      checkedOn: CHECKED_ON,
    },
    {
      n: 16,
      title: "Vulnerability Protection",
      url: "https://managewp.com/features/vulnerability-updates/",
      checkedOn: CHECKED_ON,
    },
  ],
};
