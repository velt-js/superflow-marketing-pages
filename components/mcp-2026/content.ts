// Single source of truth for the Superflow Product MCP feature page (/mcp)
// and its Markdown copy (/mcp.md).
//
// Pricing numbers and credit allowances are read from the pricing data modules
// so /mcp, /mcp.md, and /pricing can never drift.

import { APP_URL, TIERS } from "@/components/pricing/pricing-data";
import {
  AI_CREDITS_INCLUDED,
  SITE_AGENTS_PRICE_LABEL,
} from "@/components/pricing-2026/site-agents-data";

export const MCP_PAGE_PATH = "/mcp";
export const MCP_PAGE_TITLE = "MCP Server for Claude, Cursor & Coding Agents";
export const MCP_PAGE_DESCRIPTION =
  "Connect Claude, Cursor, ChatGPT, or Gemini CLI to Superflow over MCP. Pull comments, pin agent reviews, run QA scans, and manage sites with 104 tools.";

export const HOSTED_MCP_URL = "https://api.usesuperflow.ai/mcp";
export const HOSTED_MCP_ALIAS_URL = "https://mcp.usesuperflow.ai/mcp";
export const TRY_MCP_URL = "https://api.usesuperflow.ai/mcp/try";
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
  eyebrow: "SUPERFLOW MCP · 104 TOOLS",
  headline: "Review and fix live sites from your coding agent.",
  subhead:
    "Connect Claude, Cursor, ChatGPT, or Gemini CLI to pull comments, push agent reviews, run QA scans, and manage sites.",
  primaryCta: { label: "Start free", href: START_FREE_HREF },
  secondaryCta: { label: "Read docs", href: MCP_DOCS_HREF },
  tertiaryCta: { label: "Try without an account", href: "#try-mcp" },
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
    prompt: "Estimate credits, run QA agents on staging.acme.com, post to Slack",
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
        label: "superflow_post_to_slack",
        detail: "Posted digest to #web-releases with direct pin links",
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
  | "gemini-cli"
  | "try-no-account";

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
    note: `Sign in once with ${LOCAL_MCP_LOGIN_CMD} to unlock all 104 tools and playbooks.`,
  },
  {
    id: "try-no-account",
    label: "No-account",
    transportBadge: "No auth · Read-only sandbox",
    fileOrContext: "Public URL preview endpoint",
    code: `claude mcp add --transport http superflow-try ${TRY_MCP_URL}`,
    note: `Zero signup. Exposes run_site_preview and get_site_preview on any public URL.`,
  },
] as const;

export const TRANSPORT_META = [
  { label: "Hosted", value: HOSTED_MCP_URL },
  { label: "Local", value: LOCAL_MCP_CMD },
  { label: "Sandbox", value: TRY_MCP_URL },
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
      "Estimate credit cost first, trigger built-in or custom plain-English agents on demand, and set cron or webhook runs.",
    tools: [
      "superflow_estimate_run",
      "superflow_run_agents",
      "superflow_run_site_care",
      "superflow_create_agent",
      "superflow_set_schedule",
      "superflow_set_site_webhook",
    ],
    prompt: "Estimate credits, run QA agents on staging.acme.com, set Monday cron",
  },
  {
    id: "manage-account-workspaces",
    number: "05",
    tag: "/onboard_agency",
    title: "Manage accounts and client sites",
    description:
      "Create projects, check install snippets, invite free guests, and manage statuses, tags, API keys, credits, and invoices.",
    tools: [
      "/onboard_agency",
      "superflow_create_project",
      "superflow_get_install_snippet",
      "superflow_verify_install",
      "superflow_invite_guest",
      "superflow_get_credit_usage",
    ],
    prompt: "Run /onboard_agency for brightdental.com and check monthly credits",
  },
  {
    id: "bulk-triage-sync",
    number: "06",
    tag: "bulk · sync",
    title: "Bulk triage and sync your stack",
    description:
      "Bulk-update up to 200 comments with dry-run previews, push tasks to Asana, ClickUp, or Monday, post to Slack, and toggle Care mode.",
    tools: [
      "superflow_bulk_update_comments",
      "superflow_push_comment",
      "superflow_post_to_slack",
      "superflow_set_site_mode",
      "superflow_set_form_testing",
    ],
    prompt: "Dry-run resolve approved-copy comments, push bugs to Asana & Slack",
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
    description: "Create project, check snippet, enable Care mode, and invite guests.",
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

export type ToolMode = "read" | "write";

export type McpToolEntry = {
  name: string;
  mode: ToolMode;
  summary: string;
};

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
      {
        name: "superflow_get_site_score",
        mode: "read",
        summary: "Overall health score and lowest-scoring pages.",
      },
      {
        name: "superflow_list_failing_checks",
        mode: "read",
        summary: "Filter failing checks by severity or QA agent.",
      },
      {
        name: "superflow_get_finding_source",
        mode: "read",
        summary: "Exact HTML line, CSS selector, and viewport crop.",
      },
      {
        name: "superflow_mark_check_fixed",
        mode: "write",
        summary: "Resolve a check and queue a live rescan.",
      },
      {
        name: "superflow_assign_check_owner",
        mode: "write",
        summary: "Assign a failing check to a teammate.",
      },
      {
        name: "superflow_exclude_check",
        mode: "write",
        summary: "Ignore intentional patterns in future runs.",
      },
    ],
  },
  {
    id: "agents",
    label: "AI Agents & Runs",
    shortLabel: "Agents & Runs",
    tools: [
      {
        name: "superflow_estimate_run",
        mode: "read",
        summary: "Preview credit cost and changed pages before running.",
      },
      {
        name: "superflow_run_agents",
        mode: "write",
        summary: "Run built-in or custom agents (confirm required).",
      },
      {
        name: "superflow_get_run",
        mode: "read",
        summary: "Check run status and finding counts.",
      },
      {
        name: "superflow_list_findings",
        mode: "read",
        summary: "Fetch structured findings from an agent run.",
      },
      {
        name: "superflow_create_agent",
        mode: "write",
        summary: "Author a custom plain-English QA rule.",
      },
      {
        name: "superflow_set_schedule",
        mode: "write",
        summary: "Set recurring cron schedules for site checks.",
      },
    ],
  },
  {
    id: "comments",
    label: "Comments & Review",
    shortLabel: "Comments",
    tools: [
      {
        name: "superflow_list_comments",
        mode: "read",
        summary: "Filter pinned threads by status, URL, or tag.",
      },
      {
        name: "superflow_create_comment",
        mode: "write",
        summary: "Pin a comment onto a live URL and element.",
      },
      {
        name: "superflow_add_reply",
        mode: "write",
        summary: "Reply to a thread with commit notes.",
      },
      {
        name: "superflow_resolve_comment",
        mode: "write",
        summary: "Resolve a thread once the fix is live.",
      },
      {
        name: "superflow_bulk_update_comments",
        mode: "write",
        summary: "Bulk-update up to 200 comments (dry-run first).",
      },
      {
        name: "superflow_export_comments",
        mode: "read",
        summary: "Export threads as CSV, JSON, or Markdown.",
      },
    ],
  },
  {
    id: "monitoring",
    label: "Site Monitoring & Care",
    shortLabel: "Monitoring",
    tools: [
      {
        name: "superflow_get_site_monitoring",
        mode: "read",
        summary: "Tracked pages, health status, and recent diffs.",
      },
      {
        name: "superflow_set_site_mode",
        mode: "write",
        summary: "Switch a site between Care and Watch modes.",
      },
      {
        name: "superflow_run_site_care",
        mode: "write",
        summary: "Trigger an on-demand Site Care scan.",
      },
      {
        name: "superflow_get_site_care_run",
        mode: "read",
        summary: "Visual diffs, broken links, and run summary.",
      },
      {
        name: "superflow_set_site_webhook",
        mode: "write",
        summary: "Configure deploy triggers and scan webhooks.",
      },
      {
        name: "superflow_set_form_testing",
        mode: "write",
        summary: "Configure automated checks on site forms.",
      },
    ],
  },
  {
    id: "admin",
    label: "Account & Workspaces",
    shortLabel: "Account",
    tools: [
      {
        name: "superflow_create_project",
        mode: "write",
        summary: "Create a client project from any URL.",
      },
      {
        name: "superflow_get_install_snippet",
        mode: "read",
        summary: "Get the snippet for Webflow, WordPress, or custom.",
      },
      {
        name: "superflow_verify_install",
        mode: "read",
        summary: "Check that the review script is live on domain.",
      },
      {
        name: "superflow_invite_guest",
        mode: "write",
        summary: "Invite unlimited free client reviewers.",
      },
      {
        name: "superflow_invite_member",
        mode: "write",
        summary: "Add team seats with workspace roles.",
      },
      {
        name: "superflow_get_credit_usage",
        mode: "read",
        summary: "Inspect credit balance, usage, and invoices.",
      },
    ],
  },
  {
    id: "integrations",
    label: "Sync, Analytics & Ingest",
    shortLabel: "Sync & Ingest",
    tools: [
      {
        name: "superflow_import_findings",
        mode: "write",
        summary: "Pin up to 500 custom agent findings onto live pages.",
      },
      {
        name: "superflow_push_comment",
        mode: "write",
        summary: "Push pinned comments to Asana, ClickUp, or Monday.",
      },
      {
        name: "superflow_post_to_slack",
        mode: "write",
        summary: "Post QA summaries and score changes to Slack.",
      },
      {
        name: "superflow_get_team_analytics",
        mode: "read",
        summary: "Team resolution speed and review rounds.",
      },
      {
        name: "superflow_get_people_analytics",
        mode: "read",
        summary: "Open workload and response times by reviewer.",
      },
      {
        name: "superflow_list_integrations",
        mode: "read",
        summary: "List connected Slack channels and PM boards.",
      },
    ],
  },
] as const;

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
    description: "Set SUPERFLOW_READ_ONLY=true to hide all 56 write tools.",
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
    detail: `45 read tools, ${AI_CREDITS_INCLUDED.starter} free AI credits, unlimited free guests.`,
  },
  paid: {
    plan: "Growth, Scale & Enterprise",
    price: `From $${GROWTH_ANNUAL_PRICE}/seat/mo yearly`,
    access: "Full Read & Write",
    detail: `All 104 tools, 4 playbooks, rescans, schedules, and stack sync. ${AI_CREDITS_INCLUDED.growth} credits/mo on Growth, ${AI_CREDITS_INCLUDED.scale}/mo on Scale (${SITE_AGENTS_PRICE_LABEL} extra).`,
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
    question: "Can I try Superflow MCP without an account?",
    answer: `Yes. Connect any MCP client to ${TRY_MCP_URL} with no signup to run site previews on any public URL.`,
  },
  {
    question: "Can an agent spend credits or bulk-edit silently?",
    answer: `No. Credit-spending runs and bulk edits (up to 200 comments) preview their cost or impact first and require confirm: true. Local sessions can also lock to read-only mode.`,
  },
  {
    question: "Which plans include MCP access?",
    answer: `Starter ($0 forever, ${AI_CREDITS_INCLUDED.starter} free AI credits) includes Read-only MCP. Growth (from $${GROWTH_ANNUAL_PRICE}/seat/mo yearly), Scale, and Enterprise include full Read & Write across all 104 tools.`,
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
