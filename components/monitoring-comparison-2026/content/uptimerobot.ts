// Superflow vs UptimeRobot. Every UptimeRobot fact below comes from the checked
// fact sheet for this vendor, read from UptimeRobot's own pages on the date in
// CHECKED_ON. The Superflow side of each row lives in superflow-facts.ts.

import type { MonitoringComparisonPage } from "../types";

const CHECKED_ON = "21 Dec 2026";

export const UPTIMEROBOT_PAGE: MonitoringComparisonPage = {
  slug: "uptimerobot",
  competitor: {
    name: "UptimeRobot",
    url: "https://uptimerobot.com/",
    kind: "uptime monitor",
  },
  checkedOn: CHECKED_ON,
  hero: {
    kicker: "Monitoring comparison",
    summary:
      "UptimeRobot is a dedicated uptime monitor. It checks sites, APIs, servers and cron jobs as often as every 15 seconds on its Scale plan. Superflow runs AI checks on each page, finds daily changes and sends client reports, and its own uptime check is basic.",
    pickSuperflow: [
      "You want page checks for links, spelling, accessibility, AI search readiness, mobile layout, images and consistency.",
      "You want a daily change check with four compare modes, on desktop and mobile.",
      "You want every page of a site checked, up to the plan's page limit.",
      "You want a report for each check and a monthly client report, each with an agency view and a client view.",
    ],
    pickCompetitor: [
      "You need uptime checks every 60 seconds on Solo, down to 15 seconds on Scale, from up to four regions.",
      "You need SSL certificate and domain expiry alerts. Paid plans.",
      "You need alerts by SMS or voice call (credits), or through PagerDuty from the Team plan.",
      "You need a public status page: 1 on the Free plan, on your own domain from Solo.",
    ],
  },
  rows: {
    setup_how: {
      state: "yes",
      note: "Add a URL, IP or port in the dashboard. Bulk upload for many sites. Cron jobs ping a URL it gives you.",
      sources: [5],
    },
    setup_install: {
      state: "yes",
      note: "Nothing is installed. Checks run from outside the customer's network.",
      sources: [1],
    },

    uptime: {
      state: "yes",
      note: "Every 5 min on Free, 60 s on Solo, 30 s on Team, 15 s on Scale. Up to four regions on paid plans.",
      sources: [1],
    },
    ssl_expiry: {
      state: "partial",
      note: "Paid plans only. Alerts 30, 14 and 7 days before expiry, on the day, and on certificate errors.",
      sources: [2],
    },
    domain_expiry: {
      state: "partial",
      note: "Paid plans only. Alerts 30, 14 and 7 days before the domain expires and on the expiry day.",
      sources: [9],
    },

    broken_links: {
      state: "no",
      note: "Not among its nine monitor types or its plan feature list.",
      sources: [4, 2],
    },
    spelling: {
      state: "no",
      note: "Not among its nine monitor types or its plan feature list.",
      sources: [4, 2],
    },
    accessibility: {
      state: "no",
      note: "Not among its nine monitor types or its plan feature list.",
      sources: [4, 2],
    },
    seo: {
      state: "no",
      note: "Not among its nine monitor types or its plan feature list.",
      sources: [4, 2],
    },
    ai_visibility: {
      state: "no",
      note: "Not among its nine monitor types or its plan feature list.",
      sources: [4, 2],
    },
    performance: {
      state: "partial",
      note: "Server response time per check, with a chart. Slow-response alerts on paid plans. No Lighthouse stated.",
      sources: [12],
    },
    mobile_layout: {
      state: "no",
      note: "Not among its nine monitor types or its plan feature list.",
      sources: [4, 2],
    },
    images: {
      state: "no",
      note: "Not among its nine monitor types or its plan feature list.",
      sources: [4, 2],
    },
    consistency: {
      state: "no",
      note: "Not among its nine monitor types or its plan feature list.",
      sources: [4, 2],
    },
    custom_rules: {
      state: "partial",
      note: "Keyword monitors: alert when a word appears in or goes missing from a page's raw HTML. Not rendered pages.",
      sources: [11],
    },
    security: {
      state: "no",
      note: "No security scanning listed. SSL certificate errors are covered by SSL monitoring on paid plans.",
      sources: [11, 2],
    },
    privacy_compliance: {
      state: "no",
      note: "No cookie, privacy or legal checks of your own pages. A free tool emails you when a policy or regulation page you pick changes.",
      sources: [15],
    },

    change_detection: {
      state: "partial",
      note: "A separate free tool watches a chosen area of a page, hourly per its FAQ, up to 50 pages, alerts by email. Keyword monitors on every plan, DNS change alerts on paid plans.",
      sources: [13, 11, 2],
    },
    visual_compare: {
      state: "partial",
      note: "A separate free tool emails a visual before/after diff, side by side. Not part of the monitoring dashboard.",
      sources: [15, 16],
    },
    deploy_checks: {
      state: "partial",
      note: "No built-in deploy trigger stated. A deploy job can create monitors through the CLI or API, on every plan.",
      sources: [17],
    },

    schedule: {
      state: "yes",
      note: "Continuous checks at a fixed interval per monitor: 5 min, 60 s, 30 s or 15 s by plan. Custom on Enterprise.",
      sources: [1, 2],
    },
    triggers: {
      state: "partial",
      note: "Checks run on a fixed interval. A deploy job can create monitors through the CLI or API. A manual check-now is not stated.",
      sources: [17],
    },

    whole_site: {
      state: "no",
      note: "No crawl. Each monitor watches one URL, host, port, keyword or cron job that the user adds.",
      sources: [3],
    },
    page_limits: {
      state: "yes",
      note: "Monitors per plan: 50 Free, 10 or 50 Solo, 100 Team, 200 or 500 Scale, more on Enterprise.",
      sources: [3],
    },
    behind_login: {
      state: "partial",
      note: "Paid plans: custom HTTP headers, and API monitors with authentication. No sign-in form flow stated.",
      sources: [2],
    },

    score: {
      state: "partial",
      note: "No site quality score. Each monitor shows an uptime percentage for 24 hours, 7 days and 30 days.",
      sources: [1],
    },
    issue_detail: {
      state: "partial",
      note: "Incidents with root cause details. Comments and post-mortems on Team and Scale only. No screenshots stated.",
      sources: [2],
    },
    history: {
      state: "yes",
      note: "Logs and response times kept 3 months on Free, 12 on Solo, 24 on Team and Scale.",
      sources: [3],
    },

    alert_channels: {
      state: "yes",
      note: "Email, SMS, voice call, app push, chat tools. Slack and Teams from Solo, webhooks and PagerDuty from Team.",
      sources: [2, 7],
    },
    alert_rules: {
      state: "partial",
      note: "Paid plans: alert delay and repeat, maintenance windows, slow-response thresholds. On-call rota not stated.",
      sources: [2],
    },

    client_report: {
      state: "partial",
      note: "Paid plans: an SLA uptime report per client, with the client's name on it. Covers uptime only.",
      sources: [14],
    },
    white_label: {
      state: "partial",
      note: "Status pages: own domain from Solo, UptimeRobot branding removed on Team and Scale. Reports: not stated.",
      sources: [6],
    },
    report_schedule: {
      state: "partial",
      note: "Paid plans: SLA report weekly, monthly or quarterly, to the team and up to 5 other addresses.",
      sources: [14],
    },
    report_formats: {
      state: "partial",
      note: "Paid plans: email, a public link, or PDF.",
      sources: [14],
    },
    status_page: {
      state: "yes",
      note: "1 on Free, 3 on Solo, 100 on Team, unlimited on Scale. Password from Solo, subscribers from Team.",
      sources: [6],
    },

    multi_site: {
      state: "yes",
      note: "Group monitors by client and tag them. Login seats on Team and Scale. Notify-only seats for clients.",
      sources: [5],
    },
    ai_use: {
      state: "yes",
      note: "An MCP server so AI agents (Claude, ChatGPT, Cursor) can add monitors and look into incidents.",
      sources: [8],
    },
    integrations: {
      state: "yes",
      note: "Slack, Teams, Discord, Telegram, Google Chat, PagerDuty, Zapier, webhooks, REST API, CLI, MCP.",
      sources: [1, 7],
    },
  },
  cadence: {
    slots: ["minutes", "change"],
    detail:
      "Each monitor is checked at a fixed interval: every 5 minutes on Free, 60 seconds on Solo, 30 seconds on Team and 15 seconds on Scale, with custom intervals on Enterprise. No deploy trigger or manual check is stated, though a deploy job can create monitors through the CLI or API.",
    slotNotes: {
      minutes: "Every 5 minutes on Free, down to 15 seconds on Scale.",
      change:
        "Alerts, not new checks: keyword monitors, DNS change alerts on paid plans, and a separate free change tool (hourly per its FAQ).",
    },
    sources: [1, 2, 17, 13, 11],
  },
  alertChannels: [
    "Email",
    "SMS",
    "Voice call",
    "Mobile app push",
    "Slack",
    "Microsoft Teams",
    "Discord",
    "Telegram",
    "PagerDuty",
    "Webhooks",
  ],
  pricing: {
    publicPricing: true,
    summary:
      "Free plan with 50 monitors. Solo from $12 a month billed annually ($13 billed monthly), Team $39 ($46), Scale from $79 ($98). Enterprise is by quote. These are the US dollar prices read on uptimerobot.com/pricing on 21 Dec 2026. Prices vary by region.",
    startingPrice:
      "Free plan with 50 monitors. Solo from $12 a month billed annually ($13 billed monthly).",
    plans: [
      {
        name: "Free",
        price: "Free",
        includes: [
          "50 monitors, checked every 5 minutes.",
          "HTTP, port, ping and keyword monitors. No SSL, domain expiry, DNS, API, UDP or heartbeat monitoring.",
          "1 basic status page and 3-month data retention.",
        ],
      },
      {
        name: "Solo",
        price: "From $12",
        period: "a month billed annually ($13 billed monthly)",
        includes: [
          "10 monitors at this price, checked every 60 seconds. A 50 monitor tier costs more.",
          "All monitor types plus SSL, domain expiry and DNS. Adds Slack, Mattermost, Telegram and MS Teams alerts.",
          "3 status pages on your own domain and 12-month data retention.",
        ],
      },
      {
        name: "Team",
        price: "$39",
        period: "a month billed annually ($46 billed monthly)",
        includes: [
          "100 monitors, checked every 30 seconds.",
          "3 login seats and 3 notify seats, with webhook, Zapier and PagerDuty alerts.",
          "100 white-label status pages and 24-month data retention.",
        ],
      },
      {
        name: "Scale",
        price: "From $79",
        period: "a month billed annually ($98 billed monthly)",
        includes: [
          "200 monitors at this price, checked every 15 seconds. A 500 monitor tier costs more.",
          "5 login seats and 5 notify seats.",
          "Unlimited status pages and 24-month data retention.",
        ],
      },
      {
        name: "Enterprise",
        price: "Quote",
        includes: [
          "Any number of monitors, with custom and faster check intervals.",
          "Dedicated CSM, SLA, SOC 2 report, DPA and MSA.",
          "Sold by demo, with custom invoicing.",
        ],
      },
    ],
    meteredOn:
      "Monitors and check interval. Extra login seats and SMS or voice credits cost more.",
    freeTier:
      "Free plan: 50 monitors, 5-minute checks, 1 status page. Commercial use allowed. No card needed.",
    contract:
      "Solo, Team and Scale are self-serve, with monthly or annual billing, cancel anytime. Enterprise is by demo and quote.",
    sources: [2, 3],
  },
  strengths: [
    {
      text: "Faster uptime checks: every 60 seconds on Solo down to 15 seconds on Scale, from up to four regions on paid plans. On every plan, a failure is re-checked from other data centers before an alert goes out.",
      sources: [1],
    },
    {
      text: "SSL certificate and domain expiry alerts on paid plans, sent 30, 14 and 7 days before expiry and on the day.",
      sources: [5, 2, 9],
    },
    {
      text: "Alerts by SMS and voice call (credits, some included on paid plans), Microsoft Teams from Solo and PagerDuty from Team.",
      sources: [7, 2],
    },
    {
      text: "Public status pages on every plan, on your own domain from Solo, with UptimeRobot branding removed on Team and Scale, and email subscribers from Team.",
      sources: [5, 6],
    },
    {
      text: "Monitors more than web pages: ping, port, cron jobs, DNS, APIs, UDP and third-party services. The Free plan covers HTTP, port, ping and keyword monitors, and the rest need a paid plan.",
      sources: [10, 2],
    },
    {
      text: "Uptime percentages, response-time charts and SLA reports with a badge, measured against a target. Reports are on paid plans.",
      sources: [14, 1, 12],
    },
  ],
  faq: [
    {
      question: "Can Superflow replace UptimeRobot?",
      answer:
        "Not for uptime. UptimeRobot checks as often as every 15 seconds on Scale, from up to four regions on paid plans, and alerts by SMS or voice call. Superflow's uptime check is on its Scale plan and up, and it is basic: the home page, every 5 minutes, with no uptime percentage or SMS alerts. Superflow checks each page for links, spelling, accessibility and more, which are not among UptimeRobot's nine monitor types.",
    },
    {
      question: "Does UptimeRobot check for broken links, spelling or accessibility?",
      answer:
        "These are not among its nine monitor types or its plan feature list. Each monitor watches one URL, host, port, keyword or cron job that you add, and there is no crawl. Superflow has a Link Checker, a Proofreader and an Accessibility Checker that runs automated WCAG 2.2 AA checks. Full compliance still needs manual testing.",
    },
    {
      question: "Does UptimeRobot find changes on a page?",
      answer:
        "In part. A separate free tool watches a chosen area of a page, hourly per its FAQ, on up to 50 pages, and alerts by email. It is not part of the monitoring dashboard. Keyword monitors on every plan alert when a word appears in or goes missing from a page's raw HTML. Superflow runs a daily change check with four compare modes, on desktop and mobile.",
    },
    {
      question: "Can UptimeRobot send reports to my clients?",
      answer:
        "Yes, for uptime. On paid plans it sends an SLA uptime report per client, with the client's name on it, weekly, monthly or quarterly, by email, public link or PDF. Superflow's reports cover its page checks: a report for each check and a monthly client report, each with an agency view and a client view.",
    },
    {
      question: "How does UptimeRobot charge?",
      answer:
        "By monitors and check interval. The Free plan has 50 monitors with 5-minute checks. Solo is from $12 a month billed annually ($13 billed monthly), Team is $39 ($46) and Scale is from $79 ($98). Enterprise is by quote. Extra login seats and SMS or voice credits cost more. These are the US dollar prices read on 21 Dec 2026, and prices vary by region.",
    },
    {
      question: "Can I use Superflow and UptimeRobot together?",
      answer:
        "Yes. Neither needs anything installed on the site. UptimeRobot watches whether the site answers, with checks as often as every 15 seconds on Scale, SSL and domain expiry alerts on paid plans, SMS and voice alerts, and a public status page. Superflow runs its page checks and daily change check on the live pages, then sends the client report.",
    },
  ],
  sources: [
    { n: 1, title: "UptimeRobot home page", url: "https://uptimerobot.com/", checkedOn: CHECKED_ON },
    {
      n: 2,
      title: "Plans & Pricing | UptimeRobot",
      url: "https://uptimerobot.com/pricing/",
      checkedOn: CHECKED_ON,
    },
    {
      n: 3,
      title: "UptimeRobot Pricing",
      url: "https://uptimerobot.com/pricing.md",
      checkedOn: CHECKED_ON,
    },
    {
      n: 4,
      title: "Monitor types",
      url: "https://uptimerobot.com/website-monitoring/",
      checkedOn: CHECKED_ON,
    },
    {
      n: 5,
      title: "Agency | UptimeRobot",
      url: "https://uptimerobot.com/agency/",
      checkedOn: CHECKED_ON,
    },
    {
      n: 6,
      title: "Free Status Page: Public & Private Status Pages | UptimeRobot",
      url: "https://uptimerobot.com/status-page/",
      checkedOn: CHECKED_ON,
    },
    {
      n: 7,
      title: "Integrations & Notifications | UptimeRobot",
      url: "https://uptimerobot.com/integrations/",
      checkedOn: CHECKED_ON,
    },
    {
      n: 8,
      title: "UptimeRobot MCP Server: Monitoring for AI Agents | UptimeRobot",
      url: "https://uptimerobot.com/mcp/",
      checkedOn: CHECKED_ON,
    },
    {
      n: 9,
      title: "Domain Expiration Monitoring | UptimeRobot",
      url: "https://uptimerobot.com/domain-expiration-monitoring/",
      checkedOn: CHECKED_ON,
    },
    {
      n: 10,
      title: "IT Alerting Software",
      url: "https://uptimerobot.com/it-alerting-software/",
      checkedOn: CHECKED_ON,
    },
    {
      n: 11,
      title: "Keyword Monitoring | UptimeRobot",
      url: "https://uptimerobot.com/keyword-monitoring/",
      checkedOn: CHECKED_ON,
    },
    {
      n: 12,
      title: "Response Time Monitoring: Automatic Thresholds | UptimeRobot",
      url: "https://uptimerobot.com/response-time-monitoring/",
      checkedOn: CHECKED_ON,
    },
    {
      n: 13,
      title: "Free Website Change Detection Tool: Get Update Alerts | UptimeRobot",
      url: "https://uptimerobot.com/free-tools/website-change-detection-tool/",
      checkedOn: CHECKED_ON,
    },
    {
      n: 14,
      title: "Uptime SLA Monitoring and Reporting | UptimeRobot",
      url: "https://uptimerobot.com/sla-monitoring/",
      checkedOn: CHECKED_ON,
    },
    {
      n: 15,
      title: "Free Compliance Monitoring Tool: Track Regulatory Website Updates | UptimeRobot",
      url: "https://uptimerobot.com/free-tools/compliance-monitoring/",
      checkedOn: CHECKED_ON,
    },
    {
      n: 16,
      title: "Roadmap | UptimeRobot",
      url: "https://uptimerobot.com/roadmap/",
      checkedOn: CHECKED_ON,
    },
    {
      n: 17,
      title: "UptimeRobot CLI: Manage Monitoring From Your Terminal | UptimeRobot",
      url: "https://uptimerobot.com/cli/",
      checkedOn: CHECKED_ON,
    },
  ],
};
