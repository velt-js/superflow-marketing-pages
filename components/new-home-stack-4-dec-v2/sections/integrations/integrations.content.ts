// Words, groups, and flow metadata for the v2 integrations hub-and-spoke diagram.
//
// Lists live integrations only (matches pricing-data.ts, footer.links.ts, and
// AgentLogos.tsx). Shared with lib/markdown/pages/static-pages.ts for /index.md.

export const INTEGRATIONS_TITLE = "Works with your existing tools.";
export const INTEGRATIONS_SUBTITLE = "Two-way sync with your stack, plus webhooks and a REST API.";
export const INTEGRATIONS_CTA = { label: "View All Integrations", href: "/integrations" } as const;

export const HUB_BRAND_MARK_SRC = "/images/home-2026/nav/superflow-mark.png";

export const HUB_COPY = {
  title: "Superflow",
  subtitle: "Central QA hub",
  capabilities: ["Live browser scan", "Team & client review", "Post-launch monitor"],
} as const;

export const DEFAULT_TOOL_ID = "claude";

const INDEX = INTEGRATIONS_CTA.href;
const ASSET_BASE = "/images/home-2026/integrations";

/**
 * How a tool button draws its icon: a logo asset file (1 DOM node via next/image)
 * or a single-path inline SVG glyph (2 DOM nodes).
 */
export type ToolIcon =
  | { kind: "file"; src: string }
  | { kind: "glyph"; glyph: "claude" | "cursor" | "gtm" | "webhook" | "cloud" | "mail" };

export type ToolFlowSide = "left" | "right";
export type ToolFlowDirection = "in" | "out" | "both";

export type Tool = {
  id: string;
  name: string;
  icon: ToolIcon;
  href: string;
  side: ToolFlowSide;
  direction: ToolFlowDirection;
  directionBadge: string;
  detail: string;
  linkLabel?: string;
};

export type ToolGroup = {
  id: "installation" | "delivery-tasks" | "developer";
  label: string;
  countLabel: string;
  side: ToolFlowSide;
  tools: readonly Tool[];
};

export const TOOL_GROUPS: readonly ToolGroup[] = [
  {
    id: "installation",
    label: "Installation",
    countLabel: "5 sites",
    side: "left",
    tools: [
      {
        id: "webflow",
        name: "Webflow",
        icon: { kind: "file", src: `${ASSET_BASE}/webflow.png` },
        href: `${INDEX}/webflow`,
        side: "left",
        direction: "in",
        directionBadge: "Sites -> Superflow",
        detail: "Install in one click and recheck pages automatically on publish.",
        linkLabel: "View integration",
      },
      {
        id: "wordpress",
        name: "WordPress",
        icon: { kind: "file", src: `${ASSET_BASE}/wordpress.png` },
        href: `${INDEX}/wordpress`,
        side: "left",
        direction: "in",
        directionBadge: "Sites -> Superflow",
        detail: "Add the plugin or scan any staging URL without editing your theme.",
        linkLabel: "View integration",
      },
      {
        id: "shopify",
        name: "Shopify",
        icon: { kind: "file", src: `${ASSET_BASE}/shopify.svg` },
        href: `${INDEX}/shopify`,
        side: "left",
        direction: "in",
        directionBadge: "Sites -> Superflow",
        detail: "Pin comments on live product pages and catch broken links pre-launch.",
        linkLabel: "View integration",
      },
      {
        id: "framer",
        name: "Framer",
        icon: { kind: "file", src: `${ASSET_BASE}/framer.png` },
        href: INDEX,
        side: "left",
        direction: "in",
        directionBadge: "Sites -> Superflow",
        detail: "Paste one script in site settings to collect desktop and mobile pins.",
      },
      {
        id: "gtm",
        name: "Google Tag Manager",
        icon: { kind: "glyph", glyph: "gtm" },
        href: `${INDEX}/google-tag-manager`,
        side: "left",
        direction: "in",
        directionBadge: "Sites -> Superflow",
        detail: "Deploy across client sites from GTM without touching code.",
        linkLabel: "View integration",
      },
    ],
  },
  {
    id: "delivery-tasks",
    label: "Delivery & Tasks",
    countLabel: "5 connectors",
    side: "right",
    tools: [
      {
        id: "slack",
        name: "Slack",
        icon: { kind: "file", src: `${ASSET_BASE}/slack.png` },
        href: `${INDEX}/slack`,
        side: "right",
        direction: "out",
        directionBadge: "Superflow -> Alerts",
        detail: "Send channel alerts when a deploy breaks a page or a comment lands.",
        linkLabel: "View integration",
      },
      {
        id: "email",
        name: "Email",
        icon: { kind: "glyph", glyph: "mail" },
        href: INDEX,
        side: "right",
        direction: "out",
        directionBadge: "Superflow -> Alerts",
        detail: "Deliver instant mention alerts and monthly client summaries by email.",
      },
      {
        id: "asana",
        name: "Asana",
        icon: { kind: "file", src: `${ASSET_BASE}/asana.png` },
        href: `${INDEX}/asana`,
        side: "right",
        direction: "both",
        directionBadge: "Two-way sync",
        detail: "Turn pinned issues into tasks and sync resolved status both ways.",
        linkLabel: "View integration",
      },
      {
        id: "monday",
        name: "Monday.com",
        icon: { kind: "file", src: `${ASSET_BASE}/monday.png` },
        href: `${INDEX}/monday`,
        side: "right",
        direction: "both",
        directionBadge: "Two-way sync",
        detail: "Push findings to boards and mirror status updates both ways.",
        linkLabel: "View integration",
      },
      {
        id: "clickup",
        name: "ClickUp",
        icon: { kind: "file", src: `${ASSET_BASE}/clickup.png` },
        href: `${INDEX}/clickup`,
        side: "right",
        direction: "both",
        directionBadge: "Two-way sync",
        detail: "Create tasks from page pins and close threads when fixes ship.",
        linkLabel: "View integration",
      },
    ],
  },
  {
    id: "developer",
    label: "AI & Developer",
    countLabel: "MCP + API",
    side: "right",
    tools: [
      {
        id: "claude",
        name: "Claude (MCP)",
        icon: { kind: "glyph", glyph: "claude" },
        href: "/tools/mcp",
        side: "right",
        direction: "both",
        directionBadge: "Superflow <-> MCP",
        detail: "Read open findings and pinned comments over MCP to draft fixes.",
        linkLabel: "View integration",
      },
      {
        id: "cursor",
        name: "Cursor (MCP)",
        icon: { kind: "glyph", glyph: "cursor" },
        href: "/tools/mcp",
        side: "right",
        direction: "both",
        directionBadge: "Superflow <-> MCP",
        detail: "Pull exact DOM selectors and review threads straight over MCP.",
        linkLabel: "View integration",
      },
      {
        id: "webhooks",
        name: "Webhooks",
        icon: { kind: "glyph", glyph: "webhook" },
        href: INDEX,
        side: "right",
        direction: "both",
        directionBadge: "Two-way sync",
        detail: "Trigger scans after deploys and emit signed events to your stack.",
      },
      {
        id: "rest-api",
        name: "REST API",
        icon: { kind: "glyph", glyph: "cloud" },
        href: "/docs/rest-apis/projects/create-project",
        side: "right",
        direction: "both",
        directionBadge: "Two-way sync",
        detail: "Create projects, run scans, and query findings from your own tools.",
        linkLabel: "View integration",
      },
    ],
  },
];
