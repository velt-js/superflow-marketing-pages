// Words, groups, and flow metadata for the v2 integrations hub-and-spoke diagram.
//
// Lists live integrations and supported web platforms only (matches pricing-data.ts,
// footer.links.ts, and AgentLogos.tsx). Shared with lib/markdown/pages/static-pages.ts
// for /index.md.

export const INTEGRATIONS_TITLE = "Works with your existing tools.";
export const INTEGRATIONS_SUBTITLE = "Two-way sync with your stack, plus webhooks and a REST API.";
export const INTEGRATIONS_CTA = { label: "View All Integrations", href: "/integrations" } as const;

export const HUB_BRAND_MARK_SRC = "/images/home-2026/nav/superflow-mark.png";

export const HUB_COPY = {
  title: "Superflow",
  subtitle: "Central QA hub",
  capabilities: ["Live browser scan", "Team & client review", "Post-launch monitor"],
} as const;

export const INSTALLATION_FOOTER_NOTE = "Plus Ghost, Sanity, Contentful, or any live URL.";

export const DEFAULT_TOOL_ID = "claude";

const INDEX = INTEGRATIONS_CTA.href;
const ASSET_BASE = "/images/home-2026/integrations";

/**
 * How a tool button draws its icon: a logo asset file (1 DOM node via next/image)
 * or a single-path inline SVG glyph (2 DOM nodes).
 */
export type ToolIcon =
  | { kind: "file"; src: string }
  | {
      kind: "glyph";
      glyph:
        | "claude"
        | "cursor"
        | "gtm"
        | "webhook"
        | "cloud"
        | "mail"
        | "wix"
        | "squarespace"
        | "nextjs"
        | "react"
        | "hubspot"
        | "github"
        | "vercel";
    };

export type ToolFlowSide = "left" | "right";
export type ToolFlowDirection = "in" | "out" | "both";

export type Tool = {
  id: string;
  name: string;
  /** Optional shorter visible chip label when full name is used for aria-label and readout. */
  chipLabel?: string;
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
    countLabel: "All web platforms",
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
        id: "wix",
        name: "Wix",
        icon: { kind: "glyph", glyph: "wix" },
        href: INDEX,
        side: "left",
        direction: "in",
        directionBadge: "Sites -> Superflow",
        detail: "Add one custom code snippet to review live Wix pages with clients.",
      },
      {
        id: "squarespace",
        name: "Squarespace",
        icon: { kind: "glyph", glyph: "squarespace" },
        href: INDEX,
        side: "left",
        direction: "in",
        directionBadge: "Sites -> Superflow",
        detail: "Drop one header tag to review live pages and catch broken links.",
      },
      {
        id: "nextjs",
        name: "Next.js",
        icon: { kind: "glyph", glyph: "nextjs" },
        href: INDEX,
        side: "left",
        direction: "in",
        directionBadge: "Sites -> Superflow",
        detail: "Scan preview deploys or mount the script in your root layout.",
      },
      {
        id: "react",
        name: "React",
        icon: { kind: "glyph", glyph: "react" },
        href: INDEX,
        side: "left",
        direction: "in",
        directionBadge: "Sites -> Superflow",
        detail: "Mount one lightweight script in any SPA or scan staged routes live.",
      },
      {
        id: "hubspot",
        name: "HubSpot",
        icon: { kind: "glyph", glyph: "hubspot" },
        href: INDEX,
        side: "left",
        direction: "in",
        directionBadge: "Sites -> Superflow",
        detail: "Drop one tag in HubSpot CMS settings to review landing pages live.",
      },
      {
        id: "gtm",
        name: "Google Tag Manager",
        chipLabel: "Tag Manager",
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
    countLabel: "CI, MCP & API",
    side: "right",
    tools: [
      {
        id: "github",
        name: "GitHub",
        icon: { kind: "glyph", glyph: "github" },
        href: INDEX,
        side: "right",
        direction: "both",
        directionBadge: "Superflow <-> GitHub",
        detail: "Scan PR previews on push and post live QA findings back to the PR.",
      },
      {
        id: "vercel",
        name: "Vercel",
        icon: { kind: "glyph", glyph: "vercel" },
        href: INDEX,
        side: "right",
        direction: "in",
        directionBadge: "Vercel -> Superflow",
        detail: "Run full-browser QA scans automatically on every preview and deploy.",
      },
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
