// Superflow vs Visualping. Every Visualping fact below comes from the checked
// fact sheet for this vendor, read from Visualping's own pages on the date in
// CHECKED_ON. The Superflow side of each row lives in superflow-facts.ts.

import type { MonitoringComparisonPage } from "../types";

const CHECKED_ON = "21 Dec 2026";

export const VISUALPING_PAGE: MonitoringComparisonPage = {
  slug: "visualping",
  competitor: {
    name: "Visualping",
    url: "https://visualping.io/",
    kind: "page change monitor",
  },
  checkedOn: CHECKED_ON,
  hero: {
    kicker: "Monitoring comparison",
    summary:
      "Visualping is a page change monitor. It watches the pages you choose on any site, as often as every 2 minutes on some plans, and alerts you when they change. Superflow runs AI checks on a client site's pages, finds page changes and sends client reports.",
    pickSuperflow: [
      "You want page checks for links, spelling, accessibility, AI search readiness, mobile layout, images and consistency.",
      "You want a report for each check and a monthly client report, each with an agency view and a client view.",
      "You want every page checked up to your plan's page limit, with a 0 to 100 score for each check run.",
      "You want checks that start from a GitHub or Vercel deploy, from a detected change, or by hand.",
    ],
    pickCompetitor: [
      "You need fast change alerts: checks run as often as every 2 minutes on Personal 10K and Business 20K and up.",
      "You need alerts by SMS (Personal 5K and up), Telegram, or Teams, Google Chat and Discord (Business).",
      "You need to watch pages on sites you do not run, such as competitor pages, robots.txt files and XML sitemaps.",
      "You need pages behind a login watched on every plan, including Free.",
    ],
  },
  rows: {
    setup_how: {
      state: "yes",
      note: "Paste a page URL, or a list of URLs in bulk. Optional Chrome extension.",
      sources: [2],
    },
    setup_install: {
      state: "yes",
      note: "Nothing on the watched site: checks run in Visualping's cloud. Chrome extension is optional.",
      sources: [1],
    },

    uptime: {
      state: "partial",
      note: "Error alerts, switched on per monitor, when a watched page keeps failing its checks (HTTP 4xx/5xx, DNS, timeout). No uptime percentage or response times stated.",
      sources: [3],
    },
    ssl_expiry: {
      state: "unknown",
      note: "No certificate expiry check stated. A failed page check can be labelled SSL Error.",
      sources: [3],
    },
    domain_expiry: {
      state: "unknown",
      note: "Its Domain Monitoring product watches a site's pages, not registration or expiry. No expiry check stated.",
      sources: [12],
    },

    broken_links: { state: "unknown" },
    spelling: { state: "unknown" },
    accessibility: { state: "unknown" },
    seo: {
      state: "partial",
      note: "Alerts on changes to pages, robots.txt and sitemaps. Not a rank tracker: no keyword positions, traffic or backlinks.",
      sources: [2],
    },
    ai_visibility: { state: "unknown" },
    performance: { state: "unknown" },
    mobile_layout: { state: "unknown" },
    images: { state: "unknown" },
    consistency: {
      state: "unknown",
      note: "No consistency check stated. Compliance and brand protection are sold as change alerts on pages you pick.",
      sources: [5],
    },
    custom_rules: {
      state: "yes",
      note: "Each page takes a plain-language alert condition (the Alert me when box) that flags matching changes as important. On every plan.",
      sources: [2],
    },
    security: {
      state: "partial",
      note: "Defacement alerts from visual and code change detection plus keywords. No malware or header scan stated.",
      sources: [4],
    },
    privacy_compliance: { state: "unknown" },

    change_detection: {
      state: "yes",
      note: "Core product: checks each page on a schedule and compares it with the previous version.",
      sources: [1],
    },
    visual_compare: {
      state: "yes",
      note: "Before and after screenshots with a slider; added text in green, deleted in red.",
      sources: [5, 8],
    },
    deploy_checks: { state: "unknown" },

    schedule: {
      state: "yes",
      note: "Set for each page, from every 2 minutes to monthly, daily by default. Fastest check: hourly on Free, every 15, 5 or 2 minutes on paid plans, by plan. 1 minute on request.",
      sources: [2],
    },
    triggers: {
      state: "unknown",
      note: "Only scheduled checks described (with day and hour windows). Manual or deploy-started checks not stated.",
      sources: [13],
    },

    whole_site: {
      state: "partial",
      note: "Watches the pages you add. Site scan reads up to 250 pages once on paid plans (25 on Free) to pick from. Auto-rescan is Solutions only.",
      sources: [6],
    },
    page_limits: {
      state: "yes",
      note: "Pages: 5 on Free, 10, 20 or 40 on Personal, 200 to 500 on Business. Monthly checks: 150 up to 50,000.",
      sources: [7],
    },
    behind_login: {
      state: "yes",
      note: "On every plan, including Free: Actions type the login before each check. 2FA and SSO through the Chrome extension.",
      sources: [7],
    },

    score: {
      state: "unknown",
      note: "No site score stated. Each change gets an important-or-not flag.",
      sources: [6],
    },
    issue_detail: {
      state: "yes",
      note: "For each change: an AI summary, added and removed text, and current and previous screenshots with highlights.",
      sources: [8],
    },
    history: {
      state: "yes",
      note: "Three months by default, one year on Business, five or seven years on request.",
      sources: [7],
    },

    alert_channels: {
      state: "yes",
      note: "Email, webhook, Zapier, n8n and Telegram on all plans. SMS from Personal 5K. Slack, Microsoft Teams, Google Chat, Discord and Google Sheets on Business.",
      sources: [7],
    },
    alert_rules: {
      state: "partial",
      note: "Important-only filter, change thresholds (legacy mode), check-time windows. No on-call or escalation stated.",
      sources: [6],
    },

    client_report: {
      state: "partial",
      note: "Business only, for the team: a report link needs a login with workspace access. One change can be shared by link with no account. Reports can be downloaded. Not a client-specific report.",
      sources: [9],
    },
    white_label: { state: "unknown" },
    report_schedule: {
      state: "partial",
      note: "Business plans only: daily, weekly or monthly; up to 10 scheduled reports per workspace.",
      sources: [10],
    },
    report_formats: {
      state: "partial",
      note: "Business plans only: PDF, Excel, CSV or HTML download; report link for workspace members; scheduled email.",
      sources: [10, 9],
    },
    status_page: {
      state: "unknown",
      note: "No status page stated. The Visualping Button lets a site's visitors subscribe to page-change alerts.",
      sources: [14],
    },

    multi_site: {
      state: "partial",
      note: "Business plans: workspaces per team, project or client, each with its own plan and cost; three user roles.",
      sources: [7],
    },
    ai_use: {
      state: "yes",
      note: "Change summaries, important-change flag from your prompt, page discovery, an assistant, report summaries.",
      sources: [6],
    },
    integrations: {
      state: "yes",
      note: "Slack, Teams, Google Chat, Discord and Google Sheets on Business. Zapier, n8n, webhooks, API, MCP and Telegram on every plan. Also Claude and ChatGPT.",
      sources: [11, 7],
    },
  },
  cadence: {
    slots: ["minutes", "hourly", "daily", "change"],
    detail:
      "Each page has its own schedule, from every 2 minutes to monthly, daily by default. The fastest check is hourly on Free, every 15 minutes on Personal 1K, every 5 on Personal 5K, and every 2 on Personal 10K and on Business 20K and larger plans.",
    slotNotes: {
      minutes: "Every 15, 5 or 2 minutes on paid plans, by plan.",
      hourly: "The fastest check on the Free plan.",
      change:
        "An alert goes out when a check finds a change that matches your criteria.",
    },
    sources: [2, 1],
  },
  alertChannels: [
    "Email",
    "SMS",
    "Slack",
    "Microsoft Teams",
    "Google Chat",
    "Discord",
    "Telegram",
    "Webhook",
    "Zapier",
    "n8n",
  ],
  pricing: {
    publicPricing: true,
    summary:
      "Free plan at $0/mo. Personal plans from $14/mo to $70/mo and Business plans from $140/mo to $350/mo, billed monthly. Annual billing costs less per month. Solutions is a custom quote. Plans differ by monthly checks, pages, fastest check and users. Prices are in US dollars.",
    startingPrice:
      "Free plan at $0/mo. Paid plans from $14/mo for Personal 1K, billed monthly.",
    plans: [
      {
        name: "Free",
        price: "$0/mo",
        period: "no credit card needed",
        includes: [
          "150 checks a month on 5 pages, hourly at most, 1 user.",
          "Email, webhook, Zapier, n8n and Telegram alerts, plus the REST API and MCP server.",
          "AI change summaries, login Actions and 3 months of history.",
        ],
      },
      {
        name: "Personal 1K",
        price: "$14/mo",
        period: "billed monthly, or $120/yr ($10/mo) billed annually",
        includes: [
          "1,000 checks a month on 10 pages, 1 user.",
          "Fastest check: every 15 minutes.",
        ],
      },
      {
        name: "Personal 5K",
        price: "$35/mo",
        period: "billed monthly, or $300/yr ($25/mo) billed annually",
        includes: [
          "5,000 checks a month on 20 pages, 1 user.",
          "Fastest check: every 5 minutes.",
          "Adds SMS alerts to US and Canada numbers and an extra email address in CC.",
        ],
      },
      {
        name: "Personal 10K",
        price: "$70/mo",
        period: "billed monthly, or $600/yr ($50/mo) billed annually",
        includes: [
          "10,000 checks a month on 40 pages, 1 user.",
          "Fastest check: every 2 minutes.",
          "SMS alerts and an extra email address in CC.",
        ],
      },
      {
        name: "Business 20K",
        price: "$140/mo",
        period: "billed monthly, or $1,200/yr ($100/mo) billed annually",
        includes: [
          "20,000 checks a month on 200 pages, 5 users.",
          "Fastest check: every 2 minutes.",
          "Adds Slack, Microsoft Teams, Google Chat, Discord and Google Sheets, reports, user roles and history up to 1 year.",
        ],
      },
    ],
    meteredOn:
      "Monthly checks and pages per workspace, with seats capped per plan and an extra user at $60 a year.",
    freeTier:
      "Free plan with 5 pages and 150 checks a month, hourly at most and no card, plus a 14-day Business trial with no card.",
    contract:
      "Self-serve, monthly or annual, cancel anytime, with a sales call only for Solutions (custom quote).",
    sources: [7],
  },
  strengths: [
    {
      text: "Checks a page as often as every 2 minutes on Personal 10K and on Business 20K and larger plans. Superflow's change detection is daily on Starter and continuous on Growth and up, with no interval stated.",
      sources: [2],
    },
    {
      text: "More alert channels than Superflow: SMS, Microsoft Teams, Google Chat, Discord, Telegram, Google Sheets, Zapier and n8n, besides email, Slack and webhooks. SMS starts on Personal 5K. Slack, Microsoft Teams, Google Chat, Discord and Google Sheets are Business features.",
      sources: [7],
    },
    {
      text: "Keeps change history for three months by default, one year on Business, and five or seven years on request.",
      sources: [7],
    },
    {
      text: "Watches pages behind a login on every plan, including Free.",
      sources: [7],
    },
    {
      text: "Watches single pages and files on any site, including competitor pages, robots.txt and XML sitemaps.",
      sources: [2],
    },
    {
      text: "Scheduled reports for the team, daily, weekly or monthly, with Excel and CSV export. Business plans only.",
      sources: [10],
    },
  ],
  faq: [
    {
      question: "Can Superflow replace Visualping?",
      answer:
        "Not where you need a named check interval. Visualping checks a page as often as every 2 minutes on Personal 10K and on Business 20K and larger plans. Superflow's change detection is daily on Starter and continuous on Growth and up, with no interval stated. Superflow runs page checks for links, spelling, accessibility, mobile layout and images. Visualping's site does not say whether it runs checks like these.",
    },
    {
      question:
        "Does Visualping check for broken links, spelling or accessibility?",
      answer:
        "Visualping's site does not say. It describes a change monitor that checks each page on a schedule, compares it with the previous version and alerts you when a change matches your criteria. Superflow has a Link Checker, a Proofreader and an Accessibility Checker that runs automated WCAG 2.2 AA checks. Full compliance still needs manual testing.",
    },
    {
      question: "How fast does Visualping alert on a change?",
      answer:
        "The fastest check is every hour on Free, every 15 minutes on Personal 1K, every 5 minutes on Personal 5K, and every 2 minutes on Personal 10K and on Business 20K and larger plans. Alerts go by email, webhook, Zapier, n8n and Telegram on all plans, by SMS from Personal 5K, and by Slack, Microsoft Teams, Google Chat and Discord on Business. Superflow's change check is daily on Starter and continuous on Growth and up.",
    },
    {
      question: "How does Visualping charge?",
      answer:
        "By monthly checks and pages for each workspace. The Free plan is $0/mo for 5 pages and 150 checks a month. Personal plans run from $14/mo to $70/mo and Business plans from $140/mo to $350/mo, billed monthly. Annual billing costs less per month. An extra user is $60 a year, and Solutions is a custom quote. Prices are in US dollars.",
    },
    {
      question: "Can Visualping send reports to my clients?",
      answer:
        "Reports are a Business plan feature, built for the team. A shared report link requires the person to log in and have access to the workspace. Reports can be downloaded as PDF, Excel, CSV or HTML to send on, and a single change can be shared by link with no account. Superflow sends a report for each check and a monthly client report, each with an agency view and a client view.",
    },
    {
      question: "Can I use Superflow and Visualping together?",
      answer:
        "Yes. Use Visualping for pages you want checked on a named interval, or for pages on other sites such as competitor pages. Use Superflow for page checks across each client site, change detection and client reports.",
    },
  ],
  sources: [
    {
      n: 1,
      title: "What is Visualping?",
      url: "https://help.visualping.io/en/articles/4438913",
      checkedOn: CHECKED_ON,
    },
    {
      n: 2,
      title: "SEO Change Monitoring and Automated SEO Alerts | Visualping",
      url: "https://visualping.io/seo-change-monitoring",
      checkedOn: CHECKED_ON,
    },
    {
      n: 3,
      title: "How to get an alert if website errors",
      url: "https://help.visualping.io/en/articles/4442113",
      checkedOn: CHECKED_ON,
    },
    {
      n: 4,
      title:
        "Website Regression & Defacement Monitoring - Used by 85% of Fortune 500",
      url: "https://visualping.io/website-defacement-monitoring",
      checkedOn: CHECKED_ON,
    },
    {
      n: 5,
      title: "Visualping: #1 Website change detection, monitoring and alerts",
      url: "https://visualping.io/",
      checkedOn: CHECKED_ON,
    },
    {
      n: 6,
      title: "Visualping AI: Find, Watch and Act on Website Changes",
      url: "https://visualping.io/ai",
      checkedOn: CHECKED_ON,
    },
    {
      n: 7,
      title: "Pricing - Visualping",
      url: "https://visualping.io/pricing",
      checkedOn: CHECKED_ON,
    },
    {
      n: 8,
      title: "Navigating Alerts",
      url: "https://help.visualping.io/en/articles/10154433",
      checkedOn: CHECKED_ON,
    },
    {
      n: 9,
      title: "How to share a change diff?",
      url: "https://help.visualping.io/en/articles/4444161",
      checkedOn: CHECKED_ON,
    },
    {
      n: 10,
      title: "Creating Visualping Reports",
      url: "https://help.visualping.io/en/articles/4441089",
      checkedOn: CHECKED_ON,
    },
    {
      n: 11,
      title: "Visualping Integrations",
      url: "https://visualping.io/integrations",
      checkedOn: CHECKED_ON,
    },
    {
      n: 12,
      title: "Domain Monitoring for Whole Websites | Visualping",
      url: "https://visualping.io/domain-monitoring",
      checkedOn: CHECKED_ON,
    },
    {
      n: 13,
      title: "Advanced Scheduling",
      url: "https://help.visualping.io/en/articles/4441217",
      checkedOn: CHECKED_ON,
    },
    {
      n: 14,
      title: "Visualping Button",
      url: "https://visualping.io/button",
      checkedOn: CHECKED_ON,
    },
  ],
};
