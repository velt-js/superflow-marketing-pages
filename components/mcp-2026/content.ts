// Single source of truth for the Superflow Product MCP feature page (/mcp)
// and its Markdown copy (/mcp.md).
//
// Pricing numbers and credit allowances are read from the pricing data modules
// so /mcp, /mcp.md, and /pricing can never drift.
//
// Tool names, read or write modes, and every tool count come from
// ./tools-data.ts, the copy of what the MCP server registers. Name only tools
// listed there (scripts/check-mcp-tools.mjs fails the gate otherwise), and
// never write a tool count as a number.

import { APP_URL, TIERS } from "@/components/pricing/pricing-data";
import {
  AI_CREDITS_INCLUDED,
  SITE_AGENTS_PRICE_LABEL,
} from "@/components/pricing-2026/site-agents-data";
import {
  MCP_READ_TOOL_COUNT,
  MCP_TOOL_COUNT,
  MCP_WRITE_TOOL_COUNT,
  mcpToolMode,
  type McpToolMode,
  type McpToolName,
} from "./tools-data";

export const MCP_PAGE_PATH = "/mcp";
export const MCP_PAGE_TITLE = "MCP Server for Claude, Cursor & Coding Agents";
export const MCP_PAGE_DESCRIPTION = `Connect Claude, Cursor, ChatGPT, or Gemini CLI to Superflow over MCP. Pull comments, pin agent reviews, run QA scans, and manage sites with ${MCP_TOOL_COUNT} tools.`;

export const HOSTED_MCP_URL = "https://api.usesuperflow.ai/mcp";
export const HOSTED_MCP_ALIAS_URL = "https://mcp.usesuperflow.ai/mcp";
export const LOCAL_MCP_PACKAGE = "@usesuperflow/mcp";
export const LOCAL_MCP_CMD = "npx -y @usesuperflow/mcp";
export const LOCAL_MCP_LOGIN_CMD = "npx -y @usesuperflow/mcp login";

export const START_FREE_HREF = APP_URL;
export const MCP_DOCS_HREF = "/docs/mcp/overview";
export const FREE_TOOLS_MCP_HREF = "/tools/mcp";
export const PRICING_HREF = "/pricing";

const GROWTH_TIER = TIERS.find((tier) => tier.id === "growth");
export const GROWTH_ANNUAL_PRICE = GROWTH_TIER?.annualPrice ?? "24";
export const GROWTH_MONTHLY_PRICE = GROWTH_TIER?.monthlyPrice ?? "29";

export const HERO_COPY = {
  eyebrow: `SUPERFLOW MCP · ${MCP_TOOL_COUNT} TOOLS`,
  headline: "Review and fix live sites from your coding agent.",
  subhead:
    "Connect Claude, Cursor, ChatGPT, or Gemini CLI to pull comments, push agent reviews, run QA scans, and manage sites.",
  primaryCta: { label: "Start free", href: START_FREE_HREF },
  secondaryCta: { label: "Read docs", href: MCP_DOCS_HREF },
  clientsLabel: "Works with",
  clients: [
    "Claude",
    "Cursor",
    "ChatGPT",
    "Gemini CLI",
    "GitHub Copilot",
    "Windsurf",
    "Cline",
  ],
} as const;

export type SessionTraceLine = {
  kind: "tool" | "result" | "finding" | "ok";
  label: string;
  detail: string;
};

export type HeroSessionTab = {
  id: "triage" | "fix" | "run-agents";
  label: string;
  clientLabel: string;
  prompt: string;
  lines: readonly SessionTraceLine[];
  footerNote: string;
};

export const HERO_SESSION_TABS: readonly HeroSessionTab[] = [
  {
    id: "triage",
    label: "/triage",
    clientLabel: "claude code · superflow mcp",
    prompt: "/triage acme-marketing",
    lines: [
      {
        kind: "tool",
        label: "superflow_get_site_score",
        detail: "84/100 · 9 failing checks · 4 open comments",
      },
      {
        kind: "finding",
        label: "P0 · Layout",
        detail: "Billing toggle clips at 390px (/pricing, .billing-toggle)",
      },
      {
        kind: "finding",
        label: "P0 · Links",
        detail: "Checkout CTA returns 404 across 6 pages",
      },
      {
        kind: "finding",
        label: "P1 · Client",
        detail: "Sarah M. pinned hero video jump on mobile Safari",
      },
    ],
    footerNote: "Shared header and footer bugs grouped once across 12 pages.",
  },
  {
    id: "fix",
    label: "/fix",
    clientLabel: "claude code · 3 subagents",
    prompt: "/fix acme-marketing --top 3",
    lines: [
      {
        kind: "tool",
        label: "superflow_get_finding_source",
        detail: "HTML line 142 · selector .billing-toggle · 390px crop",
      },
      {
        kind: "result",
        label: "subagent[1..3]",
        detail: "Patched PricingToggle.module.css, checkout href, HeroVideo.tsx",
      },
      {
        kind: "tool",
        label: "superflow_mark_check_fixed",
        detail: "Resolved checks & client thread · queued live rescan",
      },
      {
        kind: "ok",
        label: "Rescan passed",
        detail: "0 regressions at 1440px and 390px · score 84 -> 96",
      },
    ],
    footerNote: "Patches up to 3 issues in parallel and rescans to confirm.",
  },
  {
    id: "run-agents",
    label: "Run agents",
    clientLabel: "cursor · superflow mcp",
    prompt: "Estimate credits, run QA agents on staging.acme.com, list findings",
    lines: [
      {
        kind: "tool",
        label: "superflow_estimate_run",
        detail: "14 changed pages (14 credits) · 86 unchanged skipped ($0)",
      },
      {
        kind: "tool",
        label: "superflow_run_agents",
        detail: "confirm=true · running all 7 QA agents on desktop + mobile",
      },
      {
        kind: "result",
        label: "superflow_get_run",
        detail: "Done in 38s · 2 layout issues, 1 broken form endpoint",
      },
      {
        kind: "ok",
        label: "superflow_list_findings",
        detail: "3 findings listed with severity and confidence",
      },
    ],
    footerNote: "Unchanged pages use 0 credits. Spend calls require confirm: true.",
  },
] as const;

export type ClientSetupTabId =
  | "claude-code"
  | "cursor"
  | "claude-ai"
  | "chatgpt"
  | "claude-desktop"
  | "gemini-cli";

export type ClientSetupOption = {
  id: ClientSetupTabId;
  label: string;
  transportBadge: string;
  fileOrContext: string;
  code: string;
  note: string;
};

export const CLIENT_SETUP_OPTIONS: readonly ClientSetupOption[] = [
  {
    id: "claude-code",
    label: "Claude Code",
    transportBadge: "Hosted HTTP · OAuth 2.1",
    fileOrContext: "Terminal",
    code: `claude mcp add --transport http superflow ${HOSTED_MCP_URL}`,
    note: "Browser OAuth opens on first tool call. Add --scope user to enable across all projects.",
  },
  {
    id: "cursor",
    label: "Cursor",
    transportBadge: "Local stdio or Hosted HTTP",
    fileOrContext: "~/.cursor/mcp.json",
    code: `{
  "mcpServers": {
    "superflow": {
      "command": "npx",
      "args": ["-y", "${LOCAL_MCP_PACKAGE}"]
    }
  }
}`,
    note: `Run ${LOCAL_MCP_LOGIN_CMD} once (saved in OS keychain), or use hosted URL ${HOSTED_MCP_URL}.`,
  },
  {
    id: "claude-ai",
    label: "claude.ai",
    transportBadge: "Hosted HTTP · OAuth 2.1",
    fileOrContext: "Settings > Connectors > Add custom connector",
    code: HOSTED_MCP_URL,
    note: "Paste the URL and approve the OAuth prompt. No token to copy.",
  },
  {
    id: "chatgpt",
    label: "ChatGPT",
    transportBadge: "Hosted HTTP · OAuth 2.1",
    fileOrContext: "Custom MCP connector",
    code: HOSTED_MCP_URL,
    note: "Add as a custom MCP connector and finish OAuth sign-in in the browser.",
  },
  {
    id: "claude-desktop",
    label: "Claude Desktop",
    transportBadge: "Local stdio · Keychain",
    fileOrContext: "claude_desktop_config.json",
    code: `{
  "mcpServers": {
    "superflow": {
      "command": "npx",
      "args": ["-y", "${LOCAL_MCP_PACKAGE}"]
    }
  }
}`,
    note: `Authenticate once with ${LOCAL_MCP_LOGIN_CMD}, or set SUPERFLOW_API_KEY=sf_pat_... for CI.`,
  },
  {
    id: "gemini-cli",
    label: "Gemini CLI",
    transportBadge: "Local stdio · Node 20+",
    fileOrContext: "Terminal",
    code: `gemini mcp add -s user superflow ${LOCAL_MCP_CMD}`,
    note: `Sign in once with ${LOCAL_MCP_LOGIN_CMD} to unlock all ${MCP_TOOL_COUNT} tools and playbooks.`,
  },
] as const;

export const TRANSPORT_META = [
  { label: "Hosted", value: HOSTED_MCP_URL },
  { label: "Local", value: LOCAL_MCP_CMD },
] as const;

export type McpUseCase = {
  id: string;
  number: string;
  tag: string;
  title: string;
  description: string;
  tools: readonly string[];
  prompt: string;
};

export const FLAGSHIP_USE_CASES: readonly McpUseCase[] = [
  {
    id: "pull-and-fix",
    number: "01",
    tag: "/triage · /fix",
    title: "Pull comments, triage, and fix",
    description:
      "Read pinned comments and exact HTML source lines in your editor, patch code with /fix, and rescan to confirm.",
    tools: [
      "/triage",
      "/fix",
      "superflow_get_finding_source",
      "superflow_mark_check_fixed",
      "superflow_resolve_comment",
    ],
    prompt: "/triage acme.com and /fix the top 3 failing checks",
  },
  {
    id: "push-agent-reviews",
    number: "02",
    tag: "/push_my_review",
    title: "Pin agent reviews onto live pages",
    description:
      "Push findings from your own prompts or local agent directly onto live pages under your agent's name for client review.",
    tools: [
      "superflow_import_findings",
      "/push_my_review",
      "superflow_create_comment",
      "superflow_add_reply",
    ],
    prompt: "Pin our launch review onto preview.acme.com with /push_my_review",
  },
  {
    id: "reports-scores-analytics",
    number: "03",
    tag: "client_update",
    title: "Get reports, scores, and analytics",
    description:
      "Pull site scores, run summaries, and team response metrics, draft client updates, or export comments as CSV, JSON, or Markdown.",
    tools: [
      "superflow_get_site_score",
      "superflow_get_site_care_run",
      "superflow_get_team_analytics",
      "superflow_get_people_analytics",
      "superflow_comment_stats",
      "client_update",
      "superflow_export_comments",
    ],
    prompt: "Pull acme.com site score, draft client_update, export open comments",
  },
  {
    id: "trigger-schedule-agents",
    number: "04",
    tag: "estimate · run",
    title: "Trigger and schedule QA runs",
    description:
      "Estimate credit cost first, trigger built-in or custom plain-English agents on demand, and set cron schedules.",
    tools: [
      "superflow_estimate_run",
      "superflow_run_agents",
      "superflow_run_site_care",
      "superflow_create_agent",
      "superflow_set_schedule",
      "superflow_list_schedules",
    ],
    prompt: "Estimate credits, run QA agents on staging.acme.com, set Monday cron",
  },
  {
    id: "manage-account-workspaces",
    number: "05",
    tag: "/onboard_agency",
    title: "Manage accounts and client sites",
    description:
      "Create projects, check install snippets, manage statuses and tags, and read credits and invoices. Invites and API keys stay in the Superflow portal.",
    tools: [
      "/onboard_agency",
      "superflow_create_project",
      "superflow_get_install_snippet",
      "superflow_verify_install",
      "superflow_get_credit_usage",
      "superflow_get_invoices",
    ],
    prompt: "Run /onboard_agency for brightdental.com and check monthly credits",
  },
  {
    id: "bulk-triage-sync",
    number: "06",
    tag: "bulk · care",
    title: "Bulk triage and Care mode",
    description:
      "Bulk-update up to 200 comments with dry-run previews, merge tags, and toggle Care mode. Slack posts and tracker pushes stay in the Superflow portal.",
    tools: [
      "superflow_bulk_update_comments",
      "superflow_merge_tags",
      "superflow_set_site_mode",
      "superflow_set_form_testing",
    ],
    prompt: "Dry-run resolve approved-copy comments, then put acme.com in Care mode",
  },
] as const;

export type PlaybookItem = {
  command: string;
  badge: string;
  description: string;
  tools: readonly string[];
};

export const PLAYBOOKS: readonly PlaybookItem[] = [
  {
    command: "/triage",
    badge: "Read",
    description: "Rank failing checks and open comments with shared bugs deduped.",
    tools: [
      "superflow_get_site_score",
      "superflow_list_failing_checks",
      "superflow_list_comments",
    ],
  },
  {
    command: "/fix",
    badge: "3 subagents",
    description: "Read HTML lines, patch in parallel, resolve threads, and rescan.",
    tools: [
      "superflow_get_finding_source",
      "superflow_mark_check_fixed",
      "superflow_resolve_comment",
    ],
  },
  {
    command: "/push_my_review",
    badge: "500/call",
    description: "Pin your own agent's review directly onto live pages for sign-off.",
    tools: [
      "superflow_import_findings",
      "superflow_create_comment",
      "superflow_add_reply",
    ],
  },
  {
    command: "/onboard_agency",
    badge: "Setup",
    description: "Create project, check snippet, enable Care mode, and read first results.",
    tools: [
      "superflow_create_project",
      "superflow_get_install_snippet",
      "superflow_verify_install",
      "superflow_set_site_mode",
    ],
  },
] as const;

export const PLAYBOOKS_EXTRAS_NOTE =
  "Plus 11 workflow prompts (including client_update) and 6 readable MCP resources such as superflow://projects.";

export type ToolMode = McpToolMode;

export type McpToolEntry = {
  name: McpToolName;
  mode: ToolMode;
  summary: string;
};

/** A tool card. The name must be a registered tool, and its mode is read from tools-data.ts. */
function tool(name: McpToolName, summary: string): McpToolEntry {
  return { name, mode: mcpToolMode(name), summary };
}

export type McpToolCategory = {
  id:
    | "checks"
    | "agents"
    | "comments"
    | "monitoring"
    | "admin"
    | "integrations";
  label: string;
  shortLabel: string;
  tools: readonly McpToolEntry[];
};

export const TOOL_CATEGORIES: readonly McpToolCategory[] = [
  {
    id: "checks",
    label: "Checks & Site Score",
    shortLabel: "Checks & Score",
    tools: [
      tool("superflow_get_site_score", "Overall health score and lowest-scoring pages."),
      tool("superflow_list_failing_checks", "Filter failing checks by severity or QA agent."),
      tool("superflow_get_finding_source", "Exact HTML line, CSS selector, and viewport crop."),
      tool("superflow_mark_check_fixed", "Resolve a check and queue a live rescan."),
      tool("superflow_assign_check_owner", "Assign a failing check to a teammate."),
      tool("superflow_exclude_check", "Ignore intentional patterns in future runs."),
    ],
  },
  {
    id: "agents",
    label: "AI Agents & Runs",
    shortLabel: "Agents & Runs",
    tools: [
      tool("superflow_estimate_run", "Preview credit cost and changed pages before running."),
      tool("superflow_run_agents", "Run built-in or custom agents (confirm required)."),
      tool("superflow_get_run", "Check run status and finding counts."),
      tool("superflow_list_findings", "Fetch structured findings from an agent run."),
      tool("superflow_create_agent", "Author a custom plain-English QA rule."),
      tool("superflow_set_schedule", "Set recurring cron schedules for site checks."),
    ],
  },
  {
    id: "comments",
    label: "Comments & Review",
    shortLabel: "Comments",
    tools: [
      tool("superflow_list_comments", "Filter pinned threads by status, URL, or tag."),
      tool("superflow_create_comment", "Pin a comment onto a live URL and element."),
      tool("superflow_add_reply", "Reply to a thread with commit notes."),
      tool("superflow_resolve_comment", "Resolve a thread once the fix is live."),
      tool("superflow_bulk_update_comments", "Bulk-update up to 200 comments (dry-run first)."),
      tool("superflow_export_comments", "Export threads as CSV, JSON, or Markdown."),
    ],
  },
  {
    id: "monitoring",
    label: "Site Monitoring & Care",
    shortLabel: "Monitoring",
    tools: [
      tool("superflow_get_site_monitoring", "Tracked pages, health status, and recent diffs."),
      tool("superflow_set_site_mode", "Switch a site between Care and Watch modes."),
      tool("superflow_run_site_care", "Trigger an on-demand Site Care scan."),
      tool("superflow_get_site_care_run", "Visual diffs, broken links, and run summary."),
      tool("superflow_list_forms", "A site's forms, test settings, and last results."),
      tool("superflow_set_form_testing", "Configure automated checks on site forms."),
    ],
  },
  {
    id: "admin",
    label: "Account & Workspaces",
    shortLabel: "Account",
    tools: [
      tool("superflow_create_project", "Create a client project from any URL."),
      tool("superflow_get_install_snippet", "Get the snippet for Webflow, WordPress, or custom."),
      tool("superflow_verify_install", "Check that the review script is live on domain."),
      tool("superflow_list_members", "List your team and a project's guests."),
      tool("superflow_get_billing", "Read the plan, its status, and when the period ends."),
      tool("superflow_get_credit_usage", "Inspect credit balance, usage, and invoices."),
    ],
  },
  {
    id: "integrations",
    label: "Analytics & Ingest",
    shortLabel: "Analytics",
    tools: [
      tool("superflow_import_findings", "Pin up to 500 custom agent findings onto live pages."),
      tool("superflow_comment_stats", "Comment counts by page, status, or assignee."),
      tool("superflow_get_team_analytics", "Team resolution speed and review rounds."),
      tool("superflow_get_people_analytics", "Open workload and response times by reviewer."),
      tool("superflow_get_all_time_analytics", "All-time rollup for the workspace."),
      tool("superflow_list_activity", "Changes made through the API, newest first."),
    ],
  },
] as const;

/**
 * Jobs the MCP server leaves to the portal on purpose (its removed tools, see
 * REMOVED_MCP_TOOLS in ./tools-data.ts). Stated in /mcp.md so an agent reading
 * the copy does not promise them.
 */
export const MCP_PORTAL_ONLY_NOTE =
  "Inviting or removing members and guests, guest mode, API keys, review links, picking or paying for a plan, connecting Slack or a task tracker, posting to Slack, pushing comments to a task tracker, attaching files by URL, and a site's webhook report. No MCP tool does these.";

export type GuardrailItem = {
  id: string;
  title: string;
  badge: string;
  description: string;
};

export const GUARDRAILS: readonly GuardrailItem[] = [
  {
    id: "oauth-scopes",
    title: "OAuth 2.1 + PKCE",
    badge: "Scoped auth",
    description: "Per-user scopes with instant revocation in settings.",
  },
  {
    id: "read-only-mode",
    title: "Local read-only mode",
    badge: "SUPERFLOW_READ_ONLY",
    description: `Set SUPERFLOW_READ_ONLY=true to hide all ${MCP_WRITE_TOOL_COUNT} write tools.`,
  },
  {
    id: "confirm-and-estimate",
    title: "Confirm before spend",
    badge: "confirm: true",
    description: "Paid runs and bulk edits preview impact before running.",
  },
  {
    id: "prompt-injection",
    title: "Untrusted data boundary",
    badge: "Prompt safety",
    description: "Visitor comments are flagged as untrusted data for agents.",
  },
] as const;

export const PLAN_AVAILABILITY = {
  heading: "Included on every plan.",
  starter: {
    plan: "Starter",
    price: "$0 forever",
    access: "Read-only MCP",
    detail: `${MCP_READ_TOOL_COUNT} read tools, ${AI_CREDITS_INCLUDED.starter} free AI credits, unlimited free guests.`,
  },
  paid: {
    plan: "Growth, Scale & Enterprise",
    price: `From $${GROWTH_ANNUAL_PRICE}/seat/mo yearly`,
    access: "Full Read & Write",
    detail: `All ${MCP_TOOL_COUNT} tools, 4 playbooks, rescans, and schedules. ${AI_CREDITS_INCLUDED.growth} credits/mo on Growth, ${AI_CREDITS_INCLUDED.scale}/mo on Scale (${SITE_AGENTS_PRICE_LABEL} extra).`,
  },
} as const;

export type McpFaqItem = {
  question: string;
  answer: string;
};

export const MCP_FAQ_ITEMS: readonly McpFaqItem[] = [
  {
    question: "Hosted MCP server vs. npx @usesuperflow/mcp?",
    answer: `Use hosted ${HOSTED_MCP_URL} (OAuth 2.1, zero install) in Claude Code, claude.ai, ChatGPT, and Cursor. Use ${LOCAL_MCP_CMD} (Node.js 20+) for stdio-only clients like Claude Desktop or Gemini CLI, local SUPERFLOW_READ_ONLY=true, or CI with SUPERFLOW_API_KEY.`,
  },
  {
    question: "Can an agent spend credits or bulk-edit silently?",
    answer: `No. Credit-spending runs and bulk edits (up to 200 comments) preview their cost or impact first and require confirm: true. Local sessions can also lock to read-only mode.`,
  },
  {
    question: "Which plans include MCP access?",
    answer: `Starter ($0 forever, ${AI_CREDITS_INCLUDED.starter} free AI credits) includes Read-only MCP. Growth (from $${GROWTH_ANNUAL_PRICE}/seat/mo yearly), Scale, and Enterprise include full Read & Write across all ${MCP_TOOL_COUNT} tools.`,
  },
  {
    question: "How is /mcp different from /tools/mcp?",
    answer: `This page covers the authenticated Product MCP server (${HOSTED_MCP_URL}) for your real sites, comments, QA runs, and workspaces. /tools/mcp is our separate no-auth server for free SEO and web utilities.`,
  },
] as const;

export const FREE_TOOLS_CALLOUT = {
  heading: "Looking for the no-auth Free Tools MCP server?",
  body: "Our separate public server for free SEO, schema, and llms.txt tools.",
  ctaLabel: "Open Free Tools MCP",
  ctaHref: FREE_TOOLS_MCP_HREF,
} as const;
