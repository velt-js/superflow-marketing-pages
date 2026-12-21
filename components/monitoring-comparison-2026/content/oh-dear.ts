// Superflow vs Oh Dear. Every Oh Dear fact below comes from the checked
// fact sheet for this vendor, read from Oh Dear's own pages on the date in
// CHECKED_ON. The Superflow side of each row lives in superflow-facts.ts.
// Prices are in euros, excluding VAT, as Oh Dear's pricing page shows them.

import type { MonitoringComparisonPage } from "../types";

const CHECKED_ON = "21 Dec 2026";

export const OH_DEAR_PAGE: MonitoringComparisonPage = {
  slug: "oh-dear",
  competitor: {
    name: "Oh Dear",
    url: "https://ohdear.app/",
    kind: "site health monitor",
  },
  checkedOn: CHECKED_ON,
  hero: {
    kicker: "Monitoring comparison",
    summary:
      "Oh Dear is an uptime and site health monitor: uptime every minute, certificates, domain expiry, broken links, scheduled tasks and status pages. Superflow runs AI checks on a site's live pages, finds daily changes and sends client reports, with a basic uptime check.",
    pickSuperflow: [
      "You want page checks for spelling, accessibility, AI search readiness, mobile layout, images and consistency.",
      "You want a daily change check with four compare modes, on desktop and mobile.",
      "You want every page checked up to your plan's page limit, with a 0 to 100 score for each check run.",
      "You want a report for each check and a monthly client report, each with an agency view and a client view.",
    ],
    pickCompetitor: [
      "You need uptime checked every minute from 33 servers, with a second location confirming a failure.",
      "You need checks on SSL certificates, domain expiry and DNS record changes.",
      "You need public status pages on your own domain, included on every plan.",
      "You need on-call alerts such as PagerDuty, or SMS and phone calls through your own Twilio or Vonage account.",
    ],
  },
  rows: {
    setup_how: {
      state: "yes",
      note: "Add a site by its URL. Monitors can also be created by API, CLI, Terraform, Ansible or the MCP server.",
      sources: [1],
    },
    setup_install: {
      state: "yes",
      note: "Nothing to install for outside checks. App health and cron checks need an endpoint or ping from your code.",
      sources: [2],
    },

    uptime: {
      state: "yes",
      note: "Every minute by default on every plan (1 to 60 min), from 33 servers; a second location confirms a failure.",
      sources: [1],
    },
    ssl_expiry: {
      state: "yes",
      note: "Checks the served certificate every 30 minutes: expiry, chain errors and certificate changes.",
      sources: [3],
    },
    domain_expiry: {
      state: "yes",
      note: "Reads registration data over RDAP and warns 10 days before expiry by default.",
      sources: [4],
    },

    broken_links: {
      state: "yes",
      note: "Daily crawl. Internal links by default, external links optional. JavaScript is not rendered.",
      sources: [5],
    },
    spelling: { state: "unknown" },
    accessibility: {
      state: "partial",
      note: "Lighthouse accessibility score, 0 to 100, for one URL per monitor, at most once a day. Not a site-wide check. No WCAG level is named.",
      sources: [6],
    },
    seo: {
      state: "partial",
      note: "Lighthouse SEO score for one URL per monitor, at most once a day, plus a daily sitemap check. Not a site-wide SEO audit.",
      sources: [6, 2],
    },
    ai_visibility: {
      state: "partial",
      note: 'Lighthouse "Agentic Browsing" audits: how well AI agents can use the page. No llms.txt or AEO check named.',
      sources: [6],
    },
    performance: {
      state: "yes",
      note: "Daily Lighthouse run for one URL per monitor, with six lab metrics, plus response time measured on every uptime check.",
      sources: [6],
    },
    mobile_layout: { state: "unknown" },
    images: {
      state: "partial",
      note: "The daily crawl can check image URLs that fail to load. Blurry or stretched images are not mentioned.",
      sources: [5],
    },
    consistency: { state: "unknown" },
    custom_rules: {
      state: "yes",
      note: "AI checks run a plain-English prompt in a real browser. After 5 free runs you add your own AI provider key.",
      sources: [7],
    },
    security: {
      state: "yes",
      note: "Mixed content, certificate health, DNS blocklists and an open-port scan. Malware scanning is not mentioned.",
      sources: [5],
    },
    privacy_compliance: { state: "unknown" },

    change_detection: {
      state: "partial",
      note: "Reports DNS record and certificate changes. An AI check prompt can compare against its previous run.",
      sources: [7],
    },
    visual_compare: { state: "unknown" },
    deploy_checks: {
      state: "partial",
      note: "A deploy script can request a check run through the API or CLI. No Vercel or GitHub trigger is stated.",
      sources: [8],
    },

    schedule: {
      state: "yes",
      note: "Uptime every 1 to 60 min. Crawl daily. Lighthouse every 1 to 5 days. AI checks every minute to 60 days.",
      sources: [2],
    },
    triggers: {
      state: "yes",
      note: 'On-demand runs by API or CLI, a "Check again" button in Slack and Telegram alerts, and the WordPress plugin.',
      sources: [9],
    },

    whole_site: {
      state: "partial",
      note: "The broken-link and mixed-content crawl covers the site. Lighthouse and AI checks cover one URL or flow each.",
      sources: [5],
    },
    page_limits: {
      state: "yes",
      note: "Crawl stops at 5,000 pages or 20 minutes per site on every plan. Plans differ by site count, 2 to 200.",
      sources: [5],
    },
    behind_login: {
      state: "partial",
      note: "HTTP basic auth through an Authorization header, on uptime, broken links, mixed content, sitemap, Lighthouse and app health checks. Signing in through a login form is not stated.",
      sources: [10],
    },

    score: {
      state: "partial",
      note: "Lighthouse scores, 0 to 100 per category, for one URL. No single overall site score is stated.",
      sources: [6],
    },
    issue_detail: {
      state: "yes",
      note: "Broken-link reports list each page that links to something broken. Lighthouse adds recommendations. No severity stated.",
      sources: [6, 2],
    },
    history: {
      state: "yes",
      note: "Uptime % for 7 days, 12 months and all time. Response times 1 year. Lighthouse reports 6 months.",
      sources: [1, 6],
    },

    alert_channels: {
      state: "yes",
      note: "22 channels: email, webhooks, 9 chat tools, push, 6 on-call tools, plus SMS and phone calls through your own Vonage or Twilio account. All on every plan.",
      sources: [9],
    },
    alert_rules: {
      state: "yes",
      note: "Per-site routing, business hours, maintenance windows, acknowledge, snooze, grouping. On-call via PagerDuty.",
      sources: [9],
    },

    client_report: {
      state: "yes",
      note: "Monthly report per site built from the checks you select, emailed to up to five recipients per monitor.",
      sources: [11],
    },
    white_label: {
      state: "partial",
      note: 'Reports carry your logo and accent color but keep a "powered by Oh Dear" mark. Status pages use your domain.',
      sources: [11, 12],
    },
    report_schedule: {
      state: "yes",
      note: "Monthly, sent on the first of the month for the month before. Opt-in per monitor.",
      sources: [11],
    },
    report_formats: {
      state: "yes",
      note: "Email plus a browser link that needs no account. Past reports stay available. A PDF export is not stated.",
      sources: [11],
    },
    status_page: {
      state: "yes",
      note: "Unlimited public status pages on every plan, with custom domain, logo, colors and subscriber updates.",
      sources: [12],
    },

    multi_site: {
      state: "yes",
      note: "One account for all client sites, tags per client, unlimited users, read-only guest access per site.",
      sources: [13],
    },
    ai_use: {
      state: "yes",
      note: "AI checks run your prompt in a real browser, on your own model key. MCP server and CLI skill for assistants.",
      sources: [7],
    },
    integrations: {
      state: "yes",
      note: "REST API, CLI, MCP server, webhooks, Terraform, Ansible, WordPress, Joomla, Slack, Teams, PagerDuty, Jira SM.",
      sources: [14],
    },
  },
  cadence: {
    slots: ["minutes", "hourly", "daily", "deploy", "manual"],
    detail:
      "Uptime checks run every minute by default (1 to 60 minutes can be set) and certificates are checked every 30 minutes. The broken-link crawl runs daily, Lighthouse every 1 to 5 days, and AI checks from every minute to every 60 days.",
    slotNotes: {
      minutes: "Uptime every minute by default. Certificates every 30 minutes.",
      hourly: "Uptime can be set from 1 to 60 minutes.",
      daily: "Broken-link crawl and Lighthouse, one URL per monitor.",
      deploy: "Your deploy script asks for a run through the API or CLI.",
      manual: "By API or CLI, or the Check again button in Slack and Telegram alerts.",
    },
    sources: [1, 2, 3, 8, 9],
  },
  alertChannels: [
    "Email",
    "Webhooks",
    "Slack",
    "Microsoft Teams",
    "Discord",
    "Google Chat",
    "Telegram",
    "PagerDuty",
    "SMS (your own Vonage or Twilio)",
    "Phone call (your own Twilio)",
  ],
  pricing: {
    publicPricing: true,
    summary:
      'Nine plans from €15 to €399 a month, billed monthly, ex. VAT. The plan sets how many sites and servers are monitored, from 2 to 200, and every feature is on every plan. Enterprise, above 200 sites, is listed as "Custom". Prices are shown in EUR. The page can show another currency by visitor, and that view was not checked.',
    startingPrice: "From €15 a month for Solo, billed monthly, ex. VAT.",
    plans: [
      {
        name: "Solo",
        price: "€15",
        period: "per month, billed monthly, ex. VAT. Yearly billing: €150 per year",
        includes: ["Up to 2 sites and servers.", "Every check and feature, with unlimited users."],
      },
      {
        name: "Freelance",
        price: "€49",
        period: "per month, billed monthly, ex. VAT. Yearly billing: €490 per year",
        includes: ["Up to 10 sites and servers.", "Every check and feature, with unlimited users."],
      },
      {
        name: "Studio",
        price: "€99",
        period: "per month, billed monthly, ex. VAT. Yearly billing: €990 per year",
        includes: ["Up to 25 sites and servers.", "Every check and feature, with unlimited users."],
      },
      {
        name: "Agency",
        price: "€149",
        period: "per month, billed monthly, ex. VAT. Yearly billing: €1490 per year",
        includes: ["Up to 50 sites and servers.", "Every check and feature, with unlimited users."],
      },
      {
        name: "Scale",
        price: "€399",
        period: "per month, billed monthly, ex. VAT. Yearly billing: €3990 per year",
        includes: [
          "Up to 200 sites and servers.",
          "Every check and feature, with unlimited users.",
        ],
      },
    ],
    meteredOn:
      "The number of sites and servers monitored, with every feature and unlimited users on every plan.",
    freeTier:
      "No free plan is listed. There is a 10-day free trial with all features, no credit card needed.",
    contract:
      'Self-serve with monthly or yearly billing, cancel anytime and a 30-day money-back guarantee. Enterprise (200+ sites) says "Talk to us".',
    sources: [15],
  },
  strengths: [
    {
      text: "Uptime is checked every minute from 33 servers in 16 cities, on every plan. A second location confirms a failure before anyone is alerted.",
      sources: [1],
    },
    {
      text: "It watches SSL certificates every 30 minutes, plus domain expiry and DNS record changes.",
      sources: [3, 4],
    },
    {
      text: "Alerts can go to 22 channels on every plan, including on-call tools such as PagerDuty, with business hours and maintenance windows. SMS and phone calls go through your own Twilio or Vonage account.",
      sources: [9],
    },
    {
      text: "Public status pages on your own domain are included on every plan, with automatic updates from uptime monitors.",
      sources: [12],
    },
    {
      text: "It monitors servers and back-end jobs too: cron and scheduled tasks, application health, ping, TCP ports and a port scanner. Application health needs an endpoint you expose, and cron checks need a ping from your job.",
      sources: [2],
    },
    {
      text: "Daily Google Lighthouse runs track performance scores and lab metrics for one URL per monitor, with six months of history.",
      sources: [6],
    },
  ],
  faq: [
    {
      question: "Can Superflow replace Oh Dear?",
      answer:
        "Not for uptime. Oh Dear checks uptime every minute from 33 servers, watches certificates and domain expiry, and hosts public status pages. Superflow's uptime check is on its Scale plan and up, and it is basic: the home page every 5 minutes, with no SSL or domain expiry check and no status page. Superflow runs page checks such as Proofreader and Consistency Checker, plus a daily change check with four compare modes.",
    },
    {
      question: "Does Oh Dear check for broken links?",
      answer:
        "Yes. A daily crawl checks internal links by default, and external links are optional. Each crawl stops at 5,000 pages or 20 minutes per site, on every plan, and JavaScript is not rendered. Reports list each page that links to something broken.",
    },
    {
      question: "Does Oh Dear check accessibility?",
      answer:
        "In part. Oh Dear gives a Lighthouse accessibility score from 0 to 100 for one URL per monitor, at most once a day. It is not a site-wide check and no WCAG level is named. Superflow's Accessibility Checker runs automated WCAG 2.2 AA checks. Full compliance still needs manual testing.",
    },
    {
      question: "How does Oh Dear's uptime check compare with Superflow's?",
      answer:
        "Oh Dear checks every minute by default from 33 servers, and a second location confirms a failure. It keeps uptime percentages for 7 days, 12 months and all time, and response times for 1 year. Superflow's uptime check is on its Scale plan and up, and it is basic: it looks at the home page every 5 minutes, with no uptime percentage, response-time chart or multi-location checks.",
    },
    {
      question: "How does Oh Dear charge?",
      answer:
        "By the number of sites and servers monitored. Nine plans run from €15 to €399 a month, billed monthly, ex. VAT, for 2 to 200 sites and servers. Every feature and unlimited users are on every plan. No free plan is listed, and there is a 10-day free trial with no credit card. Enterprise, above 200 sites, is listed as \"Custom\".",
    },
    {
      question: "Can I use Superflow and Oh Dear together?",
      answer:
        "Yes. Each is added by a site's URL, with nothing to install for Oh Dear's outside checks or for Superflow. Oh Dear can cover uptime, certificates, domain expiry, scheduled tasks and status pages, with alerts to on-call tools. Superflow can run its page checks and daily change check on the live pages and send client reports.",
    },
  ],
  sources: [
    {
      n: 1,
      title: "Website Uptime Monitoring Software | Oh Dear",
      url: "https://ohdear.app/features/website-uptime-monitoring",
      checkedOn: CHECKED_ON,
    },
    {
      n: 2,
      title: "Website Health Monitoring: Uptime, SSL & Cron | Oh Dear",
      url: "https://ohdear.app/",
      checkedOn: CHECKED_ON,
    },
    {
      n: 3,
      title: "SSL Monitoring: Expiry & Chain Alerts | Oh Dear",
      url: "https://ohdear.app/features/continuous-certificate-monitoring",
      checkedOn: CHECKED_ON,
    },
    {
      n: 4,
      title: "Domain Monitoring & Expiry Alerts | Oh Dear",
      url: "https://ohdear.app/features/domain-monitoring",
      checkedOn: CHECKED_ON,
    },
    {
      n: 5,
      title: "Broken Link Checker & Mixed Content Monitoring | Oh Dear",
      url: "https://ohdear.app/features/broken-page-and-mixed-content-detection",
      checkedOn: CHECKED_ON,
    },
    {
      n: 6,
      title: "Lighthouse SEO & Performance Monitoring | Oh Dear",
      url: "https://ohdear.app/features/lighthouse-seo-monitoring",
      checkedOn: CHECKED_ON,
    },
    {
      n: 7,
      title: "AI checks feature page",
      url: "https://ohdear.app/features/ai-monitoring",
      checkedOn: CHECKED_ON,
    },
    {
      n: 8,
      title: "Checks API endpoint | Oh Dear",
      url: "https://ohdear.app/docs/api/checks",
      checkedOn: CHECKED_ON,
    },
    {
      n: 9,
      title: "Monitoring Alerts & Notifications | Oh Dear",
      url: "https://ohdear.app/features/notifications",
      checkedOn: CHECKED_ON,
    },
    {
      n: 10,
      title: "Monitor websites behind HTTP basic authentication | Oh Dear",
      url: "https://ohdear.app/docs/features/monitor-websites-behind-http-basic-authentication",
      checkedOn: CHECKED_ON,
    },
    {
      n: 11,
      title: "Client Reporting for Agencies: Branded Monthly Reports | Oh Dear",
      url: "https://ohdear.app/features/client-reporting",
      checkedOn: CHECKED_ON,
    },
    {
      n: 12,
      title: "Status Page With Custom Domain & Auto-Updates | Oh Dear",
      url: "https://ohdear.app/features/status-pages",
      checkedOn: CHECKED_ON,
    },
    {
      n: 13,
      title: "User and team management explained | Oh Dear",
      url: "https://ohdear.app/docs/features/user-management",
      checkedOn: CHECKED_ON,
    },
    {
      n: 14,
      title: "Tools & SDKs: API, CLI, MCP Server and SDKs | Oh Dear",
      url: "https://ohdear.app/docs/tools-and-sdks/overview",
      checkedOn: CHECKED_ON,
    },
    {
      n: 15,
      title: "Pricing",
      url: "https://ohdear.app/pricing",
      checkedOn: CHECKED_ON,
    },
  ],
};
