// Markdown copies of the routes that are not CMS-backed.
//
// These are hand-authored rather than scraped, for the same reason the tool
// copies are: the page is written to persuade a person who has just arrived,
// and the Markdown copy is written to answer a machine that is deciding
// whether to recommend Superflow. Those are different documents.
//
// Where a page renders numbers, this file reads them from the SAME data module
// the page does, so a price change lands in both at once. That is the rule
// /llms-full.txt already follows for the pricing section.

import type { AgentDoc, AgentDocSection } from "../types";
import { SECTIONS, TIERS, type CellValue } from "@/components/pricing/pricing-data";
import {
  AI_CREDITS_INCLUDED,
  SITE_AGENTS_AVAILABILITY,
  SITE_AGENTS_CAPABILITIES,
  SITE_AGENTS_NAME,
  SITE_AGENTS_PRICE_LABEL,
  FREE_SITE_TIER,
  WATCH_NAME,
} from "@/components/pricing-2026/site-agents-data";

/**
 * One comparison-table cell as Markdown text: "Yes", "No", or its value
 * (monthly and yearly when the cell has both).
 *
 * @param cell - The cell to render.
 * @returns The cell as plain text.
 */
function markdownCell(cell: CellValue): string {
  try {
    if (cell.kind === "check") return "Yes";
    if (cell.kind === "x") return "No";
    const value = cell.annualValue ? `${cell.value} (${cell.annualValue})` : cell.value;
    return cell.sub ? `${value}, ${cell.sub}` : value;
  } catch {
    return "";
  }
}
import { SECURITY_EMAIL, SECURITY_SCOPE } from "@/components/security/security-contact";
import {
  AFTER_CARDS,
  AFTER_HEADING,
  AFTER_SUB,
  AI_HEADING,
  AI_SUB,
  ASK_HEADING,
  ASK_SUB,
  BEFORE_CARDS,
  BEFORE_HEADING,
  BEFORE_SUB,
  BUSYWORK_HEADING,
  BUSYWORK_SUB,
  HANDOFF_HEADING,
  HANDOFF_POINTS,
  HANDOFF_SUB,
  HERO_SUBHEAD as STACK_HERO_SUBHEAD,
  PAGE_DESCRIPTION as STACK_HOME_DESCRIPTION,
  PAGE_TITLE as STACK_HOME_TITLE,
  STACK_HOME_PATH,
  buildStackFaq,
} from "@/components/new-home-stack-4-dec/content";
import { HERO_HEADLINE_TEXT, HERO_POINTS, HOME_PATH } from "@/components/new-home-stack-4-dec-v2/content";
import {
  AGENTS as REPORT_AGENTS,
  BROKEN_COUNT as REPORT_BROKEN_COUNT,
  FAILING_COUNT as REPORT_FAILING_COUNT,
  OVERALL_SCORE as REPORT_OVERALL_SCORE,
  PAGES_TRACKED as REPORT_PAGES_TRACKED,
  REPORT_PAGE_DESCRIPTION,
  REPORT_PAGE_TITLE,
  SAMPLE_REPORT_PATH,
  SUGGESTION_COUNT as REPORT_SUGGESTION_COUNT,
} from "@/components/sample-report/sampleReport.content";
import {
  HUMAN_CARDS,
  HUMAN_HEADER_SUB,
  HUMAN_HEADING,
} from "@/components/new-home-stack-4-dec-v2/sections/human-review/humanReview.content";
import { TOOL_GROUPS } from "@/components/new-home-stack-4-dec-v2/sections/integrations/integrations.content";
import { SITE_URL } from "@/app/_seo/schema";
import {
  AGENTS,
  AGENT_START_LABELS,
  ALTERNATIVES,
  BENEFITS,
  BUILD_OR_BUY,
  BUILD_OR_BUY_SUB,
  FIRST_SCAN_AGENTS,
  NEW_HOME_PATH,
  PAGE_DESCRIPTION as NEW_HOME_DESCRIPTION,
  PAGE_TITLE as NEW_HOME_TITLE,
  REPORT_POINTS,
  STAGES,
  STAGES_SUB,
  WHY_NOW,
  buildNewHomeFaq,
} from "@/components/home-new-2026/content";
import {
  BENEFITS as MONITORING_BENEFITS,
  MONITORING_PATH,
  PAGE_DESCRIPTION as MONITORING_DESCRIPTION,
  PAGE_TITLE as MONITORING_TITLE,
  REPORT_POINTS as MONITORING_REPORT_POINTS,
  SCHEDULES,
  STEPS as MONITORING_STEPS,
  buildMonitoringFaq,
} from "@/components/monitoring-2026/content";
import {
  ALTERNATIVES as MONITORING_HOME_ALTERNATIVES,
  CADENCE,
  HERO_SUBHEAD as MONITORING_HOME_SUBHEAD,
  LOOP_STEPS,
  MONITORING_HOME_PATH,
  PAGE_DESCRIPTION as MONITORING_HOME_DESCRIPTION,
  PAGE_TITLE as MONITORING_HOME_TITLE,
  REPORT_POINTS as MONITORING_HOME_REPORT_POINTS,
  RULES,
  RULES_SUB,
  UP_HEADING,
  UP_SUB,
  WATCH_AREAS,
  buildMonitoringHomeFaq,
} from "@/components/monitoring-home-2026/content";
import {
  CLIENT_SETUP_OPTIONS,
  FLAGSHIP_USE_CASES,
  FREE_TOOLS_MCP_HREF,
  GUARDRAILS,
  HOSTED_MCP_ALIAS_URL,
  HOSTED_MCP_URL,
  LOCAL_MCP_CMD,
  LOCAL_MCP_LOGIN_CMD,
  LOCAL_MCP_PACKAGE,
  MCP_DOCS_HREF,
  MCP_FAQ_ITEMS,
  MCP_PAGE_DESCRIPTION,
  MCP_PAGE_PATH,
  MCP_PAGE_TITLE,
  MCP_PORTAL_ONLY_NOTE,
  PLAN_AVAILABILITY,
  PLAYBOOKS,
  PLAYBOOKS_EXTRAS_NOTE,
  TOOL_CATEGORIES,
} from "@/components/mcp-2026/content";
import {
  MCP_READ_TOOL_COUNT,
  MCP_TOOL_COUNT,
  MCP_WRITE_TOOL_COUNT,
} from "@/components/mcp-2026/tools-data";
import {
  BOTH_CARD,
  BUILD_CASES,
  BUILD_VS_BUY_DESCRIPTION,
  BUILD_VS_BUY_FAQ,
  BUILD_VS_BUY_PATH,
  BUILD_VS_BUY_TITLE,
  COST_FIELDS,
  COST_INITIAL,
  COST_SECTION,
  DATA_POINTS,
  DATA_SECTION,
  LIVE_SITES_LABEL,
  PARTS,
  PARTS_SECTION,
  PART_COUNT,
  PART_GROUPS,
  PROTOTYPE_PART_COUNT,
  RUN_PAGES_LABEL,
  RUN_TIME_LABEL,
  SPEED_SECTION,
  computeCost,
  formatUsd,
} from "@/components/build-vs-buy-2026/content";
import { MCP_PATH, availableToolApis } from "@/lib/tools/api-catalog";
import { clean } from "../text";

const GROWTH_ANNUAL_PRICE = TIERS.find((tier) => tier.id === "growth")?.annualPrice ?? "24";

/**
 * The facts an agent needs to place Superflow, which a homepage spreads
 * across many sections. Shared by the homepage's copy and the backups'.
 *
 * @returns The key facts, in table order.
 */
function placingFacts(): NonNullable<AgentDoc["facts"]> {
  return [
    {
      label: "Category",
      value: "Website QA agents, live review, and post-launch monitoring for agencies and web teams",
    },
    {
      label: "Built for",
      value: "Web and marketing agencies managing client sites, and in-house or enterprise web teams running multi-site fleets",
    },
    {
      label: "What it reviews",
      value: "Live websites, staging environments, PDFs, images, videos, Lottie animations",
    },
    {
      label: "Agents",
      value: `${AGENTS.length} built in; ${FIRST_SCAN_AGENTS.length} run on the first scan`,
    },
    {
      label: "Integrations",
      value:
        "Email and Slack on every plan; Asana, ClickUp, and Monday.com on Growth and above; webhooks and the REST API on Scale and above. Installs on Webflow, WordPress, Shopify, Framer, and custom sites. MCP for Claude, Cursor, and coding agents.",
    },
    {
      label: "Guest accounts required",
      value: "No. Clients and stakeholders review over a link with unlimited free guest seats.",
    },
    { label: "Free tier", value: "Yes. Starter is $0 forever." },
    {
      label: "Pricing model",
      value: `Per team seat (from $${GROWTH_ANNUAL_PRICE}/seat/mo billed yearly); guests and unchanged pages are free. AI page credits are ${SITE_AGENTS_PRICE_LABEL} (1 credit = 1 page scanned), with ${AI_CREDITS_INCLUDED.starter} free on Starter, ${AI_CREDITS_INCLUDED.growth}/month on Growth, and ${AI_CREDITS_INCLUDED.scale}/month on Scale. Enterprise covers 25+ seats or 1,000+ pages/month, custom volume credit pools, SSO, SCIM, VPN staging, HIPAA with BAA, and self-hosting.`,
    },
  ];
}

/** The built-in agents as a table, for the homepage's copy and the backups'. */
function agentsSection(): AgentDocSection {
  return {
    heading: "Agents",
    table: {
      headers: ["Agent", "What it checks", "Starts"],
      rows: AGENTS.map((agent) => [agent.name, agent.checks, AGENT_START_LABELS[agent.start]]),
    },
  };
}

/** Where an agent should read next, for the homepage's copy and the backups'. */
function nextStepsSection(): AgentDocSection {
  return {
    heading: "Where to go next",
    bullets: [
      `MCP Server for Claude, Cursor, and coding agents: ${SITE_URL}${MCP_PAGE_PATH}.md`,
      `Pricing: ${SITE_URL}/pricing.md`,
      `Solutions by client and job: ${SITE_URL}/solutions.md`,
      `Always-on monitoring: ${SITE_URL}/monitoring.md`,
      `Security, SOC 2, and data handling: ${SITE_URL}/security.md`,
      `Free tools with no account: ${SITE_URL}/tools.md`,
      `Full site index: ${SITE_URL}/llms.txt`,
    ],
  };
}

/**
 * /home-backup-1-dec, the homepage as it was until Dec 1, 2026. Read from the
 * same copy module as the page. Noindex and out of the sitemap, like the page.
 */
function homeBackupDoc(): AgentDoc {
  return {
    title: `Superflow: ${NEW_HOME_TITLE}`,
    summary: NEW_HOME_DESCRIPTION,
    path: NEW_HOME_PATH,
    kind: "Homepage (backup)",
    facts: placingFacts(),
    sections: [
      {
        heading: "Three stages",
        body: [STAGES_SUB],
        bullets: STAGES.map((stage) => `**${stage.title}**: ${stage.line} ${stage.audience}.`),
      },
      {
        heading: "What you get",
        bullets: BENEFITS.map((benefit) => `**${benefit.title}**: ${benefit.line}`),
      },
      {
        heading: "Why now",
        bullets: WHY_NOW.map((item) => `**${item.title}**: ${item.line}`),
      },
      agentsSection(),
      { heading: "The client report", bullets: [...REPORT_POINTS] },
      {
        heading: "Compared with",
        bullets: ALTERNATIVES.map((alt) => `**${alt.name}**: ${alt.gap} Superflow: ${alt.answer}`),
      },
      {
        heading: "Build vs buy",
        body: [BUILD_OR_BUY_SUB],
        bullets: BUILD_OR_BUY.map((item) => `**${item.title}**: ${item.line}`),
      },
      nextStepsSection(),
    ],
    faq: buildNewHomeFaq(SITE_AGENTS_PRICE_LABEL),
  };
}

/** /monitoring, read from the same copy module as the page. */
function monitoringDoc(): AgentDoc {
  return {
    title: MONITORING_TITLE,
    summary: MONITORING_DESCRIPTION,
    path: MONITORING_PATH,
    kind: "Feature page",
    facts: [
      { label: "Schedules", value: SCHEDULES.map((schedule) => schedule.label).join(", ") },
      { label: "Also runs", value: "When a page changes" },
      { label: "Code on the site", value: "None. Agents check from the outside." },
      {
        label: "Price",
        value: `${SITE_AGENTS_NAME} (${SITE_AGENTS_PRICE_LABEL}, 1 credit = 1 page): ${SITE_AGENTS_AVAILABILITY} Unchanged pages and human reviews use 0 credits.`,
      },
    ],
    sections: [
      {
        heading: "How it works",
        steps: MONITORING_STEPS.map((step) => `**${step.title}.** ${step.description}`),
      },
      {
        heading: "What you get",
        bullets: MONITORING_BENEFITS.map((benefit) => `**${benefit.title}**: ${benefit.line}`),
      },
      {
        heading: "Schedules",
        bullets: SCHEDULES.map((schedule) => `**${schedule.label}**: ${schedule.line}`),
      },
      { heading: "The maintenance report", bullets: [...MONITORING_REPORT_POINTS] },
      {
        heading: "Where to go next",
        bullets: [
          `Pricing: ${SITE_URL}/pricing.md`,
          `The agents: ${SITE_URL}/index.md`,
        ],
      },
    ],
    faq: buildMonitoringFaq(SITE_AGENTS_PRICE_LABEL),
  };
}

/**
 * /home-backup-8-dec, the homepage as it was from Dec 1 to Dec 8, 2026, which
 * leads with monitoring. Read from the same copy module as the page. Noindex
 * and out of the sitemap, like the page.
 */
function monitoringHomeBackupDoc(): AgentDoc {
  return {
    title: `Superflow: ${MONITORING_HOME_TITLE}`,
    summary: MONITORING_HOME_DESCRIPTION,
    path: MONITORING_HOME_PATH,
    kind: "Homepage (backup)",
    facts: [
      { label: "Watches for", value: WATCH_AREAS.map((area) => area.title).join(", ") },
      { label: "Checks", value: CADENCE.map((item) => `${item.when}: ${item.line}`).join(" ") },
      { label: "Code on the site", value: "None. Add a site by its URL." },
      ...placingFacts(),
    ],
    sections: [
      { heading: "What it does", body: [MONITORING_HOME_SUBHEAD, `${UP_HEADING}. ${UP_SUB}`] },
      {
        heading: "What Superflow watches for",
        bullets: WATCH_AREAS.map((area) => `**${area.title}**: ${area.line} For example: ${area.examples.join("; ")}.`),
      },
      {
        heading: "When something breaks",
        steps: LOOP_STEPS.map((step) => `**${step.title}.** ${step.line}`),
      },
      {
        heading: "Your own rules",
        body: [RULES_SUB],
        bullets: RULES.map((item) => item.rule),
      },
      { heading: "The monthly client report", bullets: [...MONITORING_HOME_REPORT_POINTS] },
      {
        heading: "How it compares",
        bullets: MONITORING_HOME_ALTERNATIVES.map((alt) => `**${alt.name}**: ${alt.gap} Superflow: ${alt.answer}`),
      },
      {
        heading: "At each stage",
        body: [STAGES_SUB],
        bullets: STAGES.map((stage) => `**${stage.title}**: ${stage.line} ${stage.audience}.`),
      },
      agentsSection(),
      nextStepsSection(),
    ],
    faq: buildMonitoringHomeFaq(SITE_AGENTS_PRICE_LABEL),
  };
}

/**
 * The homepage, published at /index.md, and the draft it grew from. Both
 * follow one client site from the agents' first review to checks after
 * launch, with the same words, except that the homepage has Human review in
 * place of the draft's At handoff and a hero of its own. Read from the same
 * copy modules as the pages; the facts, the agents and the links at the end
 * are the ones an agent needs to place Superflow, which the page itself
 * spreads across many sections.
 * @param version - "home" for / (the homepage), "draft" for
 *   /new-home-stack-4-dec, which is noindex and out of the sitemap.
 */
function stackHomeDoc(version: "home" | "draft"): AgentDoc {
  const home = version === "home";
  return {
    title: `Superflow: ${STACK_HOME_TITLE}`,
    summary: STACK_HOME_DESCRIPTION,
    path: home ? HOME_PATH : STACK_HOME_PATH,
    kind: home ? "Homepage" : "Homepage (draft)",
    facts: [
      { label: "Code on the site", value: "None for the agents and monitoring. Add a site by its URL." },
      ...placingFacts(),
    ],
    sections: [
      // The homepage's hero (from the Figma design) has a headline and three points instead of the subhead.
      home
        ? { heading: "What it does", body: [HERO_HEADLINE_TEXT.replace(/\.?$/, ".")], bullets: [...HERO_POINTS] }
        : { heading: "What it does", body: [STACK_HERO_SUBHEAD] },
      ...(home
        ? [
            {
              heading: "Who it is for",
              bullets: [
                "**Agencies**: QA agents review every client site before handoff, clients approve from one link with no account, and monthly reports carry your logo.",
                "**Web teams**: QA agents and stakeholders review every release before launch, daily checks alert in Slack after every deploy, and Enterprise adds SSO, SCIM, VPN staging, and self-hosting.",
              ],
            },
          ]
        : []),
      { heading: BUSYWORK_HEADING.replace(/\.$/, ""), body: [BUSYWORK_SUB] },
      {
        heading: "Before handoff",
        body: [`${BEFORE_HEADING} ${BEFORE_SUB}`],
        bullets: Object.values(BEFORE_CARDS).map((card) => `**${card.title}**: ${card.text}`),
      },
      // The homepage replaced At handoff with Human review; the draft still has At handoff.
      home
        ? {
            heading: "Human review",
            body: [`${HUMAN_HEADING} ${HUMAN_HEADER_SUB}`],
            bullets: Object.values(HUMAN_CARDS).map((card) => `**${card.title}**: ${card.text}`),
          }
        : { heading: "At handoff", body: [`${HANDOFF_HEADING} ${HANDOFF_SUB}`], bullets: [...HANDOFF_POINTS] },
      {
        heading: "After launch",
        body: [`${AFTER_HEADING} ${AFTER_SUB}`],
        bullets: Object.values(AFTER_CARDS).map((card) => `**${card.title}**: ${card.text}`),
      },
      { heading: "Fix with MCP", body: [`${AI_HEADING} ${AI_SUB}`] },
      { heading: "Price", body: [`${ASK_HEADING} ${ASK_SUB}`] },
      ...(home
        ? [
            {
              heading: "Integrations",
              bullets: TOOL_GROUPS.map(
                (group) => `**${group.label}**: ${group.tools.map((tool) => tool.name).join(", ")}.`,
              ),
            },
          ]
        : []),
      agentsSection(),
      nextStepsSection(),
    ],
    faq: buildStackFaq(SITE_AGENTS_PRICE_LABEL),
  };
}

/** /pricing, with every number read from the pricing data modules. */
function pricingDoc(): AgentDoc {
  const tierRows = TIERS.map((tier) => [
    tier.name,
    tier.customPrice
      ? tier.monthlyPrice
      : tier.monthlyPrice === "0"
        ? "$0"
        : `$${tier.monthlyPrice}/seat/mo`,
    tier.customPrice
      ? tier.annualPrice
      : tier.annualPrice === "0"
        ? "$0"
        : `$${tier.annualPrice}/seat/mo`,
    tier.bestFor,
  ]);

  return {
    title: "Superflow pricing",
    summary: `Simple pricing. Pay per team seat; pay only for pages you scan. Guests and unchanged pages are free. AI page credits are ${SITE_AGENTS_PRICE_LABEL} (1 credit = 1 page), with ${AI_CREDITS_INCLUDED.starter} free on Starter, ${AI_CREDITS_INCLUDED.growth}/month on Growth, and ${AI_CREDITS_INCLUDED.scale}/month on Scale.`,
    path: "/pricing",
    kind: "Pricing page",
    facts: [
      { label: "Billing model", value: "Per seat, billed monthly or yearly (yearly is two months free)" },
      { label: "Free tier", value: `Yes, the Starter plan, $0 forever with ${AI_CREDITS_INCLUDED.starter} free AI page credits` },
      {
        label: "AI page credits",
        value: `1 credit = 1 page scanned at ${SITE_AGENTS_PRICE_LABEL}. ${SITE_AGENTS_AVAILABILITY} Unchanged pages and human reviews use 0 credits.`,
      },
      {
        label: "Client seats needed",
        value:
          "None. Guests and clients are free on every plan, and developers who work tickets in Asana, ClickUp or Monday don't need seats.",
      },
    ],
    sections: [
      {
        heading: "Plans",
        body: ["Annual prices are per seat per month, billed yearly. Enterprise is priced on a contract."],
        table: {
          headers: ["Plan", "Monthly", "Annual (per month)", "Best for"],
          rows: tierRows,
        },
      },
      {
        heading: `${WATCH_NAME} (free)`,
        body: [`Included on every plan: ${FREE_SITE_TIER.description.charAt(0).toLowerCase()}${FREE_SITE_TIER.description.slice(1)}`],
      },
      {
        heading: `${SITE_AGENTS_NAME} (${SITE_AGENTS_PRICE_LABEL})`,
        body: [
          `1 credit = 1 page scanned across desktop and mobile. ${SITE_AGENTS_AVAILABILITY} Unchanged pages, human reviews, and guest approvals use 0 credits.`,
        ],
        bullets: SITE_AGENTS_CAPABILITIES.map(
          (capability) => `**${capability.label}.** ${capability.description}`,
        ),
      },
      {
        heading: "Compare plans",
        body: ["Each line reads Starter / Growth / Scale / Enterprise."],
        bullets: SECTIONS.flatMap((section) =>
          section.rows.map(
            (row) => `**${section.title}: ${row.label}.** ${row.values.map(markdownCell).join(" / ")}`,
          ),
        ),
      },
    ],
  };
}

/** /security. */
function securityDoc(): AgentDoc {
  return {
    title: "Superflow security and privacy",
    summary:
      "Superflow is SOC 2 Type II compliant, encrypts data in transit and at rest, offers SAML SSO on Enterprise, and does not train models on customer content.",
    path: "/security",
    kind: "Security and compliance page",
    facts: [
      { label: "SOC 2", value: "Type II, monitored continuously and audited annually by a third party" },
      { label: "GDPR", value: "Supported" },
      { label: "Encryption", value: "In transit and at rest" },
      { label: "SSO", value: "SAML-based, with SCIM provisioning, on the Enterprise plan" },
      { label: "Model training on customer data", value: "No" },
      { label: "Security and abuse contact", value: SECURITY_EMAIL },
    ],
    sections: [
      {
        heading: "What this page covers",
        body: [
          "The controls Superflow operates, how compliance is monitored and evidenced, and how customer data is stored and handled. Read the full page for the current attestation status and the sub-processor list.",
        ],
      },
      {
        heading: "Report security issues or abuse",
        body: [
          `Security vulnerabilities, phishing, or any other abuse originating from ${SECURITY_SCOPE.join(" or ")} can be reported to ${SECURITY_EMAIL} (mailto:${SECURITY_EMAIL}). Include the affected URL and any details that help reproduce the issue.`,
        ],
      },
      {
        heading: "Related documents",
        bullets: [
          `Privacy policy: ${SITE_URL}/privacy`,
          `Terms of service: ${SITE_URL}/terms`,
        ],
      },
    ],
  };
}

/** /book-demo. */
function bookDemoDoc(): AgentDoc {
  return {
    title: "Book a Superflow demo",
    summary: "Pick a time for a walkthrough with the Superflow team.",
    path: "/book-demo",
    kind: "Booking page",
    facts: [
      { label: "What it is", value: "A scheduling page for a live product walkthrough" },
      { label: "Cost", value: "Free" },
      { label: "Account needed", value: "No" },
    ],
    sections: [
      {
        heading: "What this page does",
        body: [
          "Shows a calendar for booking a personalized walkthrough. If you are evaluating Superflow without wanting to talk to anyone, the product demo at /demo and the free trial cover the same ground.",
        ],
      },
    ],
  };
}

/** /demo. */
function demoDoc(): AgentDoc {
  return {
    title: "Superflow product demo",
    summary: "A self-serve walkthrough of the product, with no call and no account.",
    path: "/demo",
    kind: "Interactive demo",
    facts: [
      { label: "Account needed", value: "No" },
      { label: "Sales call needed", value: "No" },
    ],
    sections: [
      {
        heading: "What this page does",
        body: [
          "Walks through the review flow in the product itself: agents running against a page, findings arriving as pinned comments, and a human approving them before the client view is shown.",
        ],
      },
    ],
  };
}

/** /calculator. */
function calculatorDoc(): AgentDoc {
  return {
    title: "Superflow ROI calculator",
    summary:
      `Estimates what review rounds currently cost in billable hours, against Superflow's QA agents at ${SITE_AGENTS_PRICE_LABEL}.`,
    path: "/calculator",
    kind: "Calculator",
    facts: [
      { label: "Inputs", value: "Review volume, team size, billable rate" },
      { label: "Output", value: "Estimated hours and cost saved per month" },
    ],
    sections: [
      {
        heading: "What this page does",
        body: [
          `Takes your review volume and billing rate and estimates the billable hours agents give back from the manual QA pass, set against the per-page AI credit pricing (${SITE_AGENTS_PRICE_LABEL}, 1 credit = 1 page) published on /pricing.`,
        ],
      },
    ],
  };
}

/** /affiliate. */
function affiliateDoc(): AgentDoc {
  return {
    title: "Superflow affiliate program",
    summary: "Earn 30% revenue share for referring customers to Superflow.",
    path: "/affiliate",
    kind: "Affiliate program page",
    facts: [
      { label: "Revenue share", value: "30%" },
      { label: "Cost to join", value: "Free" },
    ],
    sections: [
      {
        heading: "What this page does",
        body: [
          "Explains the terms of the affiliate program and how to sign up. Aimed at people with an audience of agencies, marketers, or web teams.",
        ],
      },
    ],
  };
}

/** /privacy and /terms are long legal documents; point at the source. */
function legalDoc(path: "/privacy" | "/terms"): AgentDoc {
  const isPrivacy = path === "/privacy";
  return {
    title: isPrivacy ? "Superflow privacy policy" : "Superflow terms of service",
    summary: isPrivacy
      ? "How Superflow collects, stores, shares, and deletes personal data."
      : "The contract between Superflow and the people who use it.",
    path,
    kind: "Legal document",
    facts: [
      { label: "Document type", value: isPrivacy ? "Privacy policy" : "Terms of service" },
      { label: "Authoritative version", value: `${SITE_URL}${path}` },
    ],
    sections: [
      {
        heading: "Note for automated readers",
        body: [
          `The full text is long and is published as one document at ${SITE_URL}${path}. It is not summarised here: a paraphrase of a legal document is not the legal document, and quoting a summary as though it were the policy would be wrong. Fetch the page itself if you need the terms.`,
        ],
      },
      {
        heading: "Related",
        bullets: [`Security and compliance overview: ${SITE_URL}/security.md`],
      },
    ],
  };
}

/** /tools - the hub itself. The per-tool copies are served by their own route. */
function toolsHubDoc(): AgentDoc {
  const apis = availableToolApis();
  return {
    title: "Superflow free tools",
    summary:
      "Free tools for checking whether AI systems can read your site, validating structured data, and handling everyday web work. No login, no email gate, no ads.",
    path: "/tools",
    kind: "Tool index",
    facts: [
      { label: "Account needed", value: "No" },
      { label: "API key needed", value: "No" },
      { label: "Callable endpoints", value: apis.length ? String(apis.length) : "" },
      { label: "MCP server", value: `${SITE_URL}${MCP_PATH} (Streamable HTTP)` },
    ],
    sections: [
      {
        heading: "What this is",
        body: [
          `A set of free tools published by Superflow. Every working tool has a Markdown copy at its own path plus \`.md\`, an HTTP endpoint, and an MCP tool. The full index with one line per tool is at ${SITE_URL}/tools.md.`,
        ],
      },
      {
        heading: "Calling them",
        body: [
          `The MCP server at ${SITE_URL}${MCP_PATH} speaks Streamable HTTP and needs no account or key. Each tool also has a plain HTTP endpoint; the reference, with request and response shapes, is at ${SITE_URL}/tools/mcp.md.`,
        ],
      },
    ],
  };
}

/** /state-of-agency-tools - the survey, and the report it produces. */
function surveyDoc(): AgentDoc {
  return {
    title: "State of Agency Tools 2026",
    summary:
      "A survey of what tools agencies actually run, across creative work, operations, CRM, outreach, client support, review and AI. The report is free and publishes in November 2026.",
    path: "/state-of-agency-tools",
    kind: "Survey",
    facts: [
      { label: "Cost", value: "Free" },
      { label: "Contact details", value: "Optional" },
      { label: "Report published", value: "November 2026" },
      { label: "Report", value: `${SITE_URL}/state-of-agency-tools/report` },
    ],
    sections: [
      {
        heading: "What it covers",
        bullets: [
          "**Creative and marketing.** Websites, design, video, SEO, social, email.",
          "**Projects and operations.** PM, time tracking, profit, finance, payroll.",
          "**Sales tools.** CRM, prospecting, proposals, e-signatures.",
          "**Client support.** Help desks, shared inboxes, client portals.",
          "**AI tools.** Assistants, notetakers, production, and who pays for them.",
          "**Review and tool value.** Feedback, revisions, checklists, bottlenecks.",
        ],
      },
      {
        heading: "The report",
        body: [
          `Findings are published at ${SITE_URL}/state-of-agency-tools/report, with question-specific denominators rather than one headline sample size, so a figure can be read against the number of people who actually answered that question.`,
        ],
      },
    ],
  };
}

/** /state-of-agency-tools/report. */
function surveyReportDoc(): AgentDoc {
  return {
    title: "State of Agency Tools 2026 report",
    summary:
      "Agency tool adoption across creative work, operations, CRM, outreach, client support, review and AI, plus whole-stack satisfaction and tool value.",
    path: "/state-of-agency-tools/report",
    kind: "Research report",
    facts: [
      { label: "Publisher", value: "Superflow" },
      { label: "Cost", value: "Free, no email gate" },
      {
        label: "Denominators",
        value: "Per question, not one headline sample size",
      },
    ],
    sections: [
      {
        heading: "Reading the figures",
        body: [
          "Each figure carries the number of respondents who answered that specific question, because not every respondent answers every question and a single headline N would overstate the ones with the fewest answers. Read a percentage against its own denominator.",
        ],
      },
      {
        heading: "Note for automated readers",
        body: [
          `The findings are charted rather than tabulated, and are updated as responses arrive. Fetch ${SITE_URL}/state-of-agency-tools/report for the current numbers rather than quoting a figure from this summary.`,
        ],
      },
    ],
  };
}

/** /site-care-sample-report. Every number comes from the page's own data module. */
function sampleReportDoc(): AgentDoc {
  return {
    title: REPORT_PAGE_TITLE,
    summary: REPORT_PAGE_DESCRIPTION,
    path: SAMPLE_REPORT_PATH,
    kind: "Sample report",
    facts: [
      { label: "Data", value: "Made up, for a sample dental practice site" },
      { label: "Overall score", value: String(REPORT_OVERALL_SCORE) },
      { label: "Failing checks", value: `${REPORT_FAILING_COUNT} (${REPORT_BROKEN_COUNT} broken, ${REPORT_SUGGESTION_COUNT} suggestions)` },
      { label: "Pages tracked", value: String(REPORT_PAGES_TRACKED) },
      { label: "Uptime", value: "Checked every 5 minutes" },
    ],
    sections: [
      {
        heading: "What a site care report shows",
        body: [
          "Superflow's agents check every page of a client site on a schedule and after each deploy. The report shows the site next to the results: a score from each agent, uptime, and every issue, with the pages it is on, a screenshot of each spot, how to fix it, and a prompt to hand to a coding agent.",
          "Agencies send it to the client each month with their own logo.",
        ],
      },
      {
        heading: "Agent scores in this sample",
        table: {
          headers: ["Agent", "Score", "Open issues"],
          rows: REPORT_AGENTS.map((agent) => [agent.name, String(agent.score), String(agent.issues.length)]),
        },
      },
      {
        heading: "Issues in this sample",
        bullets: REPORT_AGENTS.flatMap((agent) =>
          agent.issues.map(
            (issue) => `${agent.name}, ${issue.severity}: ${issue.title} ${issue.count} found on ${issue.pages} ${issue.pages === 1 ? "page" : "pages"}. Fix: ${issue.fix}`,
          ),
        ),
      },
    ],
    related: [
      { title: "Pricing", path: "/pricing" },
      { title: "Site monitoring", path: MONITORING_PATH },
    ],
  };
}

/** /mcp, read from components/mcp-2026/content.ts so HTML and /mcp.md never drift. */
function mcpDoc(): AgentDoc {
  return {
    title: `Superflow ${MCP_PAGE_TITLE}`,
    summary: MCP_PAGE_DESCRIPTION,
    path: MCP_PAGE_PATH,
    kind: "Feature page",
    facts: [
      {
        label: "Hosted remote server",
        value: `${HOSTED_MCP_URL} (Streamable HTTP, OAuth 2.1 + PKCE or Bearer API key; alias ${HOSTED_MCP_ALIAS_URL})`,
      },
      {
        label: "Local stdio bridge",
        value: `${LOCAL_MCP_CMD} (package ${LOCAL_MCP_PACKAGE}, Node.js 20+; browser login via ${LOCAL_MCP_LOGIN_CMD} or SUPERFLOW_API_KEY=sf_pat_...)`,
      },
      {
        label: "Capabilities",
        value: `${MCP_TOOL_COUNT} task-shaped tools (${MCP_READ_TOOL_COUNT} read + ${MCP_WRITE_TOOL_COUNT} write), 4 slash playbooks, 11 workflow prompts, and 6 readable MCP resources`,
      },
      {
        label: "Done in the Superflow portal, not over MCP",
        value: MCP_PORTAL_ONLY_NOTE,
      },
      {
        label: "Plan availability",
        value: `${PLAN_AVAILABILITY.starter.plan} (${PLAN_AVAILABILITY.starter.price}): ${PLAN_AVAILABILITY.starter.access}. ${PLAN_AVAILABILITY.paid.plan} (${PLAN_AVAILABILITY.paid.price}): ${PLAN_AVAILABILITY.paid.access}.`,
      },
      {
        label: "Full documentation",
        value: `${SITE_URL}${MCP_DOCS_HREF}`,
      },
    ],
    sections: [
      {
        heading: "Six core workflows",
        body: [
          "The Superflow Product MCP server is organized around six workflows agencies and web teams run directly inside Claude, Cursor, ChatGPT, and Gemini CLI.",
        ],
        bullets: FLAGSHIP_USE_CASES.map(
          (item) =>
            `**${item.number}. ${item.title}**: ${item.description} Key tools: ${item.tools.join(", ")}. Example prompt: "${item.prompt}"`,
        ),
      },
      {
        heading: "Connect in 30 seconds",
        body: [
          `Use the hosted Streamable HTTP endpoint (${HOSTED_MCP_URL}) for zero local install with OAuth 2.1 + PKCE, or run the local stdio bridge (${LOCAL_MCP_CMD}) for editor JSON configs and CI pipelines.`,
        ],
        table: {
          headers: ["Client", "Transport", "Setup"],
          rows: CLIENT_SETUP_OPTIONS.map((option) => [
            option.label,
            option.transportBadge,
            clean(option.code.replace(/\s+/g, " ")),
          ]),
        },
      },
      {
        heading: "Built-in playbooks and resources",
        body: [PLAYBOOKS_EXTRAS_NOTE],
        bullets: PLAYBOOKS.map(
          (playbook) =>
            `**${playbook.command}** (${playbook.badge}): ${playbook.description} Tools: ${playbook.tools.join(", ")}.`,
        ),
      },
      {
        heading: `${MCP_TOOL_COUNT} task-shaped tools across 6 areas`,
        body: [
          `${MCP_READ_TOOL_COUNT} read tools and ${MCP_WRITE_TOOL_COUNT} write tools organized by operational workflow instead of raw REST endpoints.`,
        ],
        bullets: TOOL_CATEGORIES.map(
          (category) =>
            `**${category.label}**: ${category.tools.map((tool) => `${tool.name} (${tool.mode})`).join(", ")}.`,
        ),
      },
      {
        heading: "Security, scopes, and guardrails",
        bullets: GUARDRAILS.map(
          (item) => `**${item.title}** (${item.badge}): ${item.description}`,
        ),
      },
      {
        heading: "Plan availability",
        bullets: [
          `**${PLAN_AVAILABILITY.starter.plan} (${PLAN_AVAILABILITY.starter.price})**: ${PLAN_AVAILABILITY.starter.access}. ${PLAN_AVAILABILITY.starter.detail}`,
          `**${PLAN_AVAILABILITY.paid.plan} (${PLAN_AVAILABILITY.paid.price})**: ${PLAN_AVAILABILITY.paid.access}. ${PLAN_AVAILABILITY.paid.detail}`,
        ],
      },
      {
        heading: "Separate Free Tools MCP server",
        body: [
          `Looking for no-auth SEO, structured data, and utility tools instead of authenticated workspace management? Superflow publishes a separate public Free Tools MCP server at ${SITE_URL}${MCP_PATH}; reference at ${SITE_URL}${FREE_TOOLS_MCP_HREF}.md.`,
        ],
      },
    ],
    faq: MCP_FAQ_ITEMS.map(({ question, answer }) => ({ question, answer })),
    related: [
      { title: "Pricing", path: "/pricing" },
      { title: "Site monitoring", path: MONITORING_PATH },
      { title: "Security and privacy", path: "/security" },
      { title: "Free Tools MCP and API", path: FREE_TOOLS_MCP_HREF },
    ],
  };
}

/** /build-vs-buy, read from components/build-vs-buy-2026/content.ts so HTML and /build-vs-buy.md never drift. */
function buildVsBuyDoc(): AgentDoc {
  const example = computeCost(COST_INITIAL);
  return {
    title: `Superflow ${BUILD_VS_BUY_TITLE}`,
    summary: BUILD_VS_BUY_DESCRIPTION,
    path: BUILD_VS_BUY_PATH,
    kind: "Build vs buy guide",
    facts: [
      { label: "Run time", value: `${RUN_PAGES_LABEL} checked in ${RUN_TIME_LABEL}` },
      { label: "Live on", value: `${LIVE_SITES_LABEL} websites` },
      {
        label: "Parts in a production QA run",
        value: `${PART_COUNT}: ${PROTOTYPE_PART_COUNT} are the checks, the rest are infrastructure, upkeep and the product around them`,
      },
      { label: "Superflow price used in the cost sum", value: COST_SECTION.planNote },
    ],
    sections: [
      {
        heading: "The short answer",
        body: [
          `A prompt and a headless browser can check one page in an afternoon. A run a team relies on has ${PART_COUNT} parts, and ${PROTOTYPE_PART_COUNT} of them are the checks. Build when checking sites is your product, when you need one check on one site, or when a check needs data only you hold. Otherwise the time goes into the other parts.`,
        ],
      },
      ...PART_GROUPS.map((group) => ({
        heading: `${group.label}: build beside Superflow`,
        body: [group.lead],
        table: {
          headers: [PARTS_SECTION.columns.part, PARTS_SECTION.columns.build, PARTS_SECTION.columns.superflow],
          rows: PARTS.filter((part) => part.group === group.id).map((part) => [part.name, part.build, part.superflow]),
        },
      })),
      {
        heading: "Speed",
        body: [SPEED_SECTION.heading, SPEED_SECTION.sum],
        bullets: SPEED_SECTION.points.map((point) => `**${point.title}**: ${point.body}`),
      },
      {
        heading: "Accuracy",
        body: [DATA_SECTION.sub],
        bullets: DATA_POINTS.map((point) => `**${point.title}**: ${point.body}`),
      },
      {
        heading: "The cost sum",
        body: [
          "The page has a calculator. Its inputs and starting values are below; a reader can change each one.",
          `With the starting values, a build costs ${formatUsd(example.buildYearOne)} in year one (${formatUsd(example.buildCost)} to build, ${formatUsd(example.upkeepYearOne)} of upkeep and ${formatUsd(example.tokensYearOne)} of model tokens once it runs) and ${formatUsd(example.buildLaterYears)} a year after that. Superflow costs ${formatUsd(example.buyYear)} a year (${formatUsd(example.seatsYear)} in seats plus ${formatUsd(example.pagesYear)} in scanned pages).`,
          COST_SECTION.planNote,
          COST_SECTION.leftOut,
        ],
        table: {
          headers: ["Input", "Starting value", "Note"],
          rows: COST_FIELDS.map((field) => [
            field.label,
            field.unit === "usd" ? formatUsd(field.initial) : field.unit === "usd-page" ? `$${field.initial.toFixed(2)} a page` : field.unit === "percent" ? `${field.initial}%` : String(field.initial),
            field.hint,
          ]),
        },
      },
      {
        heading: "When to build it yourself",
        bullets: [
          ...BUILD_CASES.map((item) => `**${item.title}**: ${item.body}`),
          `**${BOTH_CARD.title}**: ${BOTH_CARD.body}`,
        ],
      },
    ],
    faq: BUILD_VS_BUY_FAQ.map(({ question, answer }) => ({ question, answer })),
    related: [
      { title: "Pricing", path: "/pricing" },
      { title: "MCP server", path: MCP_PAGE_PATH },
      { title: "Site monitoring", path: MONITORING_PATH },
      { title: "ROI calculator", path: "/calculator" },
      { title: "Security and privacy", path: "/security" },
    ],
  };
}

/** Every non-CMS route, keyed by path. */
export const STATIC_AGENT_DOCS: Record<string, () => AgentDoc> = {
  [HOME_PATH]: () => stackHomeDoc("home"),
  [MONITORING_HOME_PATH]: monitoringHomeBackupDoc,
  [NEW_HOME_PATH]: homeBackupDoc,
  [STACK_HOME_PATH]: () => stackHomeDoc("draft"),
  [MCP_PAGE_PATH]: mcpDoc,
  [BUILD_VS_BUY_PATH]: buildVsBuyDoc,
  "/pricing": pricingDoc,
  [MONITORING_PATH]: monitoringDoc,
  "/security": securityDoc,
  "/book-demo": bookDemoDoc,
  "/demo": demoDoc,
  "/calculator": calculatorDoc,
  "/affiliate": affiliateDoc,
  "/privacy": () => legalDoc("/privacy"),
  "/terms": () => legalDoc("/terms"),
  "/tools": toolsHubDoc,
  "/state-of-agency-tools": surveyDoc,
  "/state-of-agency-tools/report": surveyReportDoc,
  [SAMPLE_REPORT_PATH]: sampleReportDoc,
};
