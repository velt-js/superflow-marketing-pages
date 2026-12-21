// Superflow vs Little Warden. Every Little Warden fact below comes from the
// checked fact sheet for this vendor, read from Little Warden's own pages on
// the date in CHECKED_ON. The Superflow side of each row lives in
// superflow-facts.ts.

import type { MonitoringComparisonPage } from "../types";

const CHECKED_ON = "21 Dec 2026";

export const LITTLE_WARDEN_PAGE: MonitoringComparisonPage = {
  slug: "little-warden",
  competitor: {
    name: "Little Warden",
    url: "https://littlewarden.com/",
    kind: "technical SEO monitor",
  },
  checkedOn: CHECKED_ON,
  hero: {
    kicker: "Monitoring comparison",
    summary:
      "Little Warden watches the technical setup of the pages you choose: domain and SSL expiry, uptime, technical SEO tags, DNS and redirects. Superflow runs AI checks on each page for links, spelling, accessibility and mobile layout, finds daily changes and sends client reports.",
    pickSuperflow: [
      "You want page checks for links, spelling, accessibility, AI search readiness, mobile layout, images and consistency.",
      "You want a daily change check with four compare modes, on desktop and mobile.",
      "You want every page of a site checked, up to the plan's page limit.",
      "You want a report for each check and a monthly client report, each with an agency view and a client view.",
    ],
    pickCompetitor: [
      "You need domain and SSL expiry checks, with every renewal in one dated list. Superflow has neither check.",
      "You need uptime checked every 5 minutes from three regions, with a 30-day uptime percentage.",
      "You need technical SEO checks on chosen pages: canonicals, indexability, redirects, status codes, titles, hreflang.",
      "You need deploy checks from GitHub Actions, Vercel or any other CI, on every plan.",
    ],
  },
  rows: {
    setup_how: {
      state: "yes",
      note: "Add each site by its address, then add the pages to watch one at a time or as a pasted list.",
      sources: [4],
    },
    setup_install: {
      state: "yes",
      note: "Nothing is installed on the site: checks start when a site is added. Optional deploy checks need one request sent from your deploy pipeline.",
      sources: [2, 14],
    },

    uptime: {
      state: "yes",
      note: "Every 5 minutes from three regions, on every plan. A site is called down only when most regions fail twice in a row.",
      sources: [2],
    },
    ssl_expiry: {
      state: "yes",
      note: "Certificate expiry and sites with no certificate. Warning at 14 days, Danger at 7 days and 1 day.",
      sources: [6],
    },
    domain_expiry: {
      state: "yes",
      note: "Expiry dates for domains whose registry publishes one, in one renewals list. Warning at 30 days, Danger at 7 days and 1 day.",
      sources: [7],
    },

    broken_links: {
      state: "unknown",
      note: "It logs links added to or removed from watched pages. Whether it tests link targets is not stated.",
    },
    spelling: {
      state: "no",
      note: 'Not in its list of all checks. A custom text rule can flag a set phrase such as "lorem ipsum".',
      sources: [5, 9],
    },
    accessibility: {
      state: "no",
      note: "Not in its list of all checks.",
      sources: [5],
    },
    seo: {
      state: "yes",
      note: "On each watched page: canonical, robots tags, status code and redirects, title, description, hreflang and tracking tags. Per site: robots.txt and sitemaps.",
      sources: [4],
    },
    ai_visibility: {
      state: "no",
      note: "Not in its list of all checks.",
      sources: [5],
    },
    performance: {
      state: "yes",
      note: "Core Web Vitals daily on mobile and desktop, off on new pages until switched on. Response times are charted per region.",
      sources: [11, 8],
    },
    mobile_layout: {
      state: "no",
      note: "Not in its list of all checks. Core Web Vitals are measured on mobile as well as desktop.",
      sources: [5, 11],
    },
    images: {
      state: "no",
      note: "Not in its list of all checks.",
      sources: [5],
    },
    consistency: {
      state: "partial",
      note: "Not a named check in its list of all checks. Your own text or element rules can watch a phrase, a price or legal text.",
      sources: [9, 5, 10],
    },
    custom_rules: {
      state: "yes",
      note: "Text and pattern rules, element watching by CSS selector or XPath, and rules you can change on every check.",
      sources: [9, 10, 3],
    },
    security: {
      state: "yes",
      note: "Security headers graded A to F, checked hourly, and a daily Google Safe Browsing check. Not a full security audit.",
      sources: [2, 12, 13],
    },
    privacy_compliance: {
      state: "no",
      note: "Not in its list of all checks.",
      sources: [5],
    },

    change_detection: {
      state: "yes",
      note: "A Changes list shows every change on your sites, newest first, kept for 6 months. On the default rules small edits are logged without an alert.",
      sources: [15],
    },
    visual_compare: { state: "unknown" },
    deploy_checks: {
      state: "yes",
      note: "One request after a deploy re-checks the watched pages on that site. Works from GitHub Actions, Vercel or any other CI, on every plan.",
      sources: [14, 3],
    },

    schedule: {
      state: "yes",
      note: "From the docs: new pages are checked daily, and hourly needs the quick fetch, which skips JavaScript. Uptime is checked every 5 minutes.",
      sources: [16, 17, 8],
    },
    triggers: {
      state: "yes",
      note: "A deploy request starts a re-check of the watched pages, and the first check runs a few minutes after a site is added. A manual run is not mentioned.",
      sources: [18, 4],
    },

    whole_site: {
      state: "no",
      note: "It checks the pages you add. It reads the whole sitemap daily but does not crawl the site.",
      sources: [4, 14, 19],
    },
    page_limits: {
      state: "yes",
      note: "25, 150, 1,000 or 5,000 watched pages by plan, spread across any number of sites. The trial has 100 pages.",
      sources: [1],
    },
    behind_login: { state: "unknown" },

    score: {
      state: "unknown",
      note: "No overall site score is mentioned. Security headers get a grade from A to F.",
    },
    issue_detail: {
      state: "yes",
      note: "What changed, why it matters, how to fix it when known, the before and after, and every page affected. Each problem is a Danger or a Warning.",
      sources: [20, 4],
    },
    history: {
      state: "yes",
      note: "Every change is kept for 6 months. The Uptime tab shows a 30-day uptime percentage and each outage.",
      sources: [15, 8],
    },

    alert_channels: {
      state: "yes",
      note: "Email, Slack, Microsoft Teams, Google Chat and webhooks, plus an invite-only Zapier app. SMS and phone calls are not mentioned.",
      sources: [3, 21],
    },
    alert_rules: {
      state: "partial",
      note: "Danger and Warning levels, rules you can change per check, snooze, mark as expected and alerts routed by project. On-call, escalation and maintenance windows are not mentioned.",
      sources: [20, 4, 3],
    },

    client_report: {
      state: "partial",
      note: "A monthly report for one site or a whole project, on Agency and above (from the pricing page).",
      sources: [1, 22],
    },
    white_label: {
      state: "partial",
      note: 'Your brand name, logo and color on reports, which are on Agency and above (from the pricing page). Every page still ends "Monitored by Little Warden".',
      sources: [22, 1],
    },
    report_schedule: {
      state: "partial",
      note: "The docs describe making the client report by hand for a chosen month, with no schedule stated. Emailed round-ups of changes and open alerts go out hourly, daily, weekly or monthly.",
      sources: [22, 23],
    },
    report_formats: {
      state: "yes",
      note: "PDF download or print. With the Slack app, a link and the PDF are posted in a channel.",
      sources: [22],
    },
    status_page: { state: "unknown" },

    multi_site: {
      state: "yes",
      note: "Any number of sites, a project per client, team roles and a view-only role that suits clients. Freelancer has 1 team member; Small Team and above have unlimited.",
      sources: [24, 3, 25, 1],
    },
    ai_use: {
      state: "partial",
      note: "A read-only MCP server lets Claude or ChatGPT answer questions from your monitoring data, on every plan (from the pricing page). No checks run by AI are stated.",
      sources: [26, 1, 27],
    },
    integrations: {
      state: "yes",
      note: "Slack, Microsoft Teams, Google Chat, webhooks, Zapier (invite-only), GitHub Actions and Vercel. MCP server on every plan and API from Small Team (from the pricing page).",
      sources: [1, 3, 21],
    },
  },
  cadence: {
    slots: ["minutes", "hourly", "daily", "deploy", "change"],
    detail:
      "Uptime is checked every 5 minutes from three regions. From the docs: new pages are checked daily, and hourly needs the quick fetch, which skips JavaScript.",
    slotNotes: {
      minutes: "Uptime only, from three regions.",
      hourly: "Pages on the quick fetch, which skips JavaScript. Security headers too.",
      daily: "What new pages get.",
      deploy: "One request from your deploy pipeline, on every plan.",
      change: "An alert when a check finds a change. Small edits are logged without one by default.",
    },
    sources: [8, 16, 17, 2, 14, 15],
  },
  alertChannels: [
    "Email",
    "Slack",
    "Microsoft Teams",
    "Google Chat",
    "Webhook",
    "Zapier (invite-only app)",
  ],
  pricing: {
    publicPricing: true,
    summary:
      "Four public plans priced by pages watched: Freelancer (25), Small Team (150), Agency (1,000) and Large Agency (5,000). Every plan has every check, paying yearly gives two months free, and more than 5,000 pages is a custom plan by contact. The plan cards also offer prices in pounds and euros, and the page does not say prices depend on region. Prices exclude VAT.",
    startingPrice: "From $46.99 a month for Freelancer, billed monthly.",
    plans: [
      {
        name: "Freelancer",
        price: "$46.99",
        period: "per month, or $469.99 a year",
        includes: [
          "25 watched pages, spread across any of your sites, with every check.",
          "1 team member, deploy checks and the MCP server.",
        ],
      },
      {
        name: "Small Team",
        price: "$66.99",
        period: "per month, or $669.99 a year",
        includes: [
          "150 watched pages, spread across any of your sites, with every check.",
          "Unlimited team members, deploy checks, the API and the MCP server.",
        ],
      },
      {
        name: "Agency",
        price: "$113.99",
        period: "per month, or $1,139.99 a year",
        includes: [
          "1,000 watched pages, spread across any of your sites, with every check.",
          "Unlimited team members, deploy checks, the API and the MCP server.",
          "Monthly client reports.",
        ],
      },
      {
        name: "Large Agency",
        price: "$241.99",
        period: "per month, or $2,419.99 a year",
        includes: [
          "5,000 watched pages, spread across any of your sites, with every check.",
          "Unlimited team members, deploy checks, the API and the MCP server.",
          "Monthly client reports.",
        ],
      },
      {
        name: "Custom",
        price: "Talk to us",
        includes: [
          "More than 5,000 pages, with unlimited team members.",
          "API, MCP server and monthly client reports included.",
        ],
      },
    ],
    meteredOn:
      "Watched pages. Sites and checks are not counted, and each site's home page counts as one page.",
    freeTier:
      "30-day free trial with 100 pages and every check, no card needed. No free plan is listed.",
    contract:
      "The four listed plans are self-serve by card, monthly or yearly. More than 5,000 pages needs a talk with them.",
    sources: [1],
  },
  strengths: [
    {
      text: "Domain and SSL expiry checks on every plan, with every renewal across every site in one dated list you can add to a calendar. Superflow has no domain or SSL expiry check.",
      sources: [3, 7, 6, 2],
    },
    {
      text: "Uptime checked every 5 minutes from three regions on every plan, with response times per region and a 30-day uptime percentage. Superflow's uptime check is on its Scale plan and up, and it is basic, with no uptime percentage, response-time chart or multi-location checks.",
      sources: [8, 2],
    },
    {
      text: "Technical SEO checks on the pages you watch, hourly or daily: canonicals, indexability, redirects, status codes, titles, hreflang. Hourly needs the quick fetch, which skips JavaScript. Superflow has no SEO check.",
      sources: [4, 16],
    },
    {
      text: "Deploy checks from GitHub Actions, Vercel or any other CI with one request, on every plan including the trial.",
      sources: [14],
    },
    {
      text: "Site-wide checks beyond the pages, on every plan: DNS, email records (SPF, DKIM, DMARC, MX), security headers, robots.txt and sitemaps.",
      sources: [4, 2],
    },
    {
      text: "Alerts to Microsoft Teams and Google Chat as well as email, Slack and webhooks, with Slack buttons to snooze, forward or mark as expected.",
      sources: [3],
    },
  ],
  faq: [
    {
      question: "Can Superflow replace Little Warden?",
      answer:
        "Not for expiry dates, uptime or technical SEO, where Little Warden is ahead. Superflow has no domain or SSL expiry check and no SEO check, and its basic uptime check looks at the home page with no multi-location checks. Superflow checks spelling, accessibility, AI search readiness, mobile layout and images, and none of those is in Little Warden's list of checks.",
    },
    {
      question: "Does Little Warden check spelling or accessibility?",
      answer:
        "Neither is in Little Warden's list of all checks. A custom text rule can flag a set phrase such as lorem ipsum. Superflow has a Proofreader and an Accessibility Checker that runs automated WCAG 2.2 AA checks. Full compliance still needs manual testing.",
    },
    {
      question: "How does Little Warden's uptime check compare with Superflow's?",
      answer:
        "Little Warden checks uptime every 5 minutes from three regions on every plan, calls a site down only when most regions fail twice in a row, and shows response times per region and a 30-day uptime percentage. Superflow's uptime check is on its Scale plan and up, and it is basic: it looks at the home page every 5 minutes, with no uptime percentage, response-time chart or multi-location checks.",
    },
    {
      question: "Does Little Warden crawl the whole site?",
      answer:
        "No. It checks the pages you add and does not crawl the rest of the site, though it reads the whole sitemap daily. Plans cover 25, 150, 1,000 or 5,000 watched pages, spread across any number of sites. Superflow checks every page up to the plan's page limit and skips pages that did not change. The pricing section has the limits.",
    },
    {
      question: "How does Little Warden charge?",
      answer:
        "By watched pages. The four listed plans run from $46.99 a month for Freelancer (25 pages) to $241.99 a month for Large Agency (5,000 pages), and paying yearly gives two months free. The plan cards also offer pounds and euros, and prices exclude VAT. There is a 30-day free trial with 100 pages and no card needed. More than 5,000 pages needs a talk with them.",
    },
    {
      question: "Can I use Superflow and Little Warden together?",
      answer:
        "Yes. Neither needs anything installed on the site. Little Warden watches domain and SSL expiry, uptime from three regions and the technical SEO tags on the pages you add. Superflow is added by the site's URL, and runs its page checks and daily change check on the live pages.",
    },
  ],
  sources: [
    {
      n: 1,
      title: "Plans and pricing | Little Warden",
      url: "https://littlewarden.com/pricing",
      checkedOn: CHECKED_ON,
    },
    {
      n: 2,
      title: "Features: every check Little Warden runs",
      url: "https://littlewarden.com/features",
      checkedOn: CHECKED_ON,
    },
    {
      n: 3,
      title: "Little Warden home page",
      url: "https://littlewarden.com/",
      checkedOn: CHECKED_ON,
    },
    {
      n: 4,
      title: "Getting started with Little Warden | Little Warden",
      url: "https://littlewarden.com/guides/getting-started",
      checkedOn: CHECKED_ON,
    },
    {
      n: 5,
      title: "A list of all the Little Warden checks | Little Warden Docs",
      url: "https://docs.littlewarden.com/docs/checks/checkslist",
      checkedOn: CHECKED_ON,
    },
    {
      n: 6,
      title: "SSL certificate monitoring | Little Warden",
      url: "https://littlewarden.com/features/ssl-certificate-expiration-check",
      checkedOn: CHECKED_ON,
    },
    {
      n: 7,
      title: "Domain expiry monitoring | Little Warden",
      url: "https://littlewarden.com/features/domain-name-expiration-check",
      checkedOn: CHECKED_ON,
    },
    {
      n: 8,
      title: "Uptime | Little Warden Docs",
      url: "https://docs.littlewarden.com/docs/using/uptime",
      checkedOn: CHECKED_ON,
    },
    {
      n: 9,
      title: "Text and pattern checks | Little Warden",
      url: "https://littlewarden.com/features/text-or-regular-expression-check",
      checkedOn: CHECKED_ON,
    },
    {
      n: 10,
      title: "Element monitoring | Little Warden",
      url: "https://littlewarden.com/features/element-monitoring",
      checkedOn: CHECKED_ON,
    },
    {
      n: 11,
      title: "Core Web Vitals monitoring | Little Warden",
      url: "https://littlewarden.com/features/core-web-vitals-monitoring",
      checkedOn: CHECKED_ON,
    },
    {
      n: 12,
      title: "Security header monitoring | Little Warden",
      url: "https://littlewarden.com/features/security-header-monitoring",
      checkedOn: CHECKED_ON,
    },
    {
      n: 13,
      title: "Google Safe Browsing check | Little Warden",
      url: "https://littlewarden.com/features/malware-detection-check",
      checkedOn: CHECKED_ON,
    },
    {
      n: 14,
      title: "SEO deploy checks for every release | Little Warden",
      url: "https://littlewarden.com/features/deploy-checks",
      checkedOn: CHECKED_ON,
    },
    {
      n: 15,
      title: "Changes | Little Warden Docs",
      url: "https://docs.littlewarden.com/docs/alerts/changes",
      checkedOn: CHECKED_ON,
    },
    {
      n: 16,
      title: "How we visit | Little Warden Docs",
      url: "https://docs.littlewarden.com/docs/using/how-we-visit",
      checkedOn: CHECKED_ON,
    },
    {
      n: 17,
      title: "Add sites and pages | Little Warden Docs",
      url: "https://docs.littlewarden.com/docs/getting-started/add-urls-page",
      checkedOn: CHECKED_ON,
    },
    {
      n: 18,
      title: "Little Warden for developers: SEO checks in your pipeline",
      url: "https://littlewarden.com/for/developers",
      checkedOn: CHECKED_ON,
    },
    {
      n: 19,
      title: "What’s new in Little Warden 3.0 | Little Warden",
      url: "https://littlewarden.com/little-warden-3",
      checkedOn: CHECKED_ON,
    },
    {
      n: 20,
      title: "Working with alerts | Little Warden Docs",
      url: "https://docs.littlewarden.com/docs/alerts",
      checkedOn: CHECKED_ON,
    },
    {
      n: 21,
      title: "Teams, Google Chat, webhooks and Zapier | Little Warden Docs",
      url: "https://docs.littlewarden.com/docs/alerts/teams-google-chat-webhooks",
      checkedOn: CHECKED_ON,
    },
    {
      n: 22,
      title: "Client reports | Little Warden Docs",
      url: "https://docs.littlewarden.com/docs/using/client-reports",
      checkedOn: CHECKED_ON,
    },
    {
      n: 23,
      title: "Where alerts go | Little Warden Docs",
      url: "https://docs.littlewarden.com/docs/alerts/alert-channels",
      checkedOn: CHECKED_ON,
    },
    {
      n: 24,
      title: "Team and roles | Little Warden Docs",
      url: "https://docs.littlewarden.com/docs/using/team-roles",
      checkedOn: CHECKED_ON,
    },
    {
      n: 25,
      title: "Projects | Little Warden Docs",
      url: "https://docs.littlewarden.com/docs/using/projects",
      checkedOn: CHECKED_ON,
    },
    {
      n: 26,
      title: "MCP server",
      url: "https://littlewarden.com/features/mcp-server",
      checkedOn: CHECKED_ON,
    },
    {
      n: 27,
      title: "Claude and ChatGPT (MCP) | Little Warden Docs",
      url: "https://docs.littlewarden.com/docs/developers/mcp",
      checkedOn: CHECKED_ON,
    },
  ],
};
