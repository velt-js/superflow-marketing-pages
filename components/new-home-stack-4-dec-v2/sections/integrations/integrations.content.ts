// Words, groups and links for the v2 integrations section.
//
// They are the shared home-2026 IntegrationsSection's, character for character
// and link for link. That component keeps them as unexported constants
// (SECTION_TITLE, SECTION_SUBTITLE, CTA_LABEL, CATEGORIES), so they cannot be
// imported, and the shared file is not ours to change. They are mirrored here
// instead: if the shared list changes, change it here too, or export it from
// there and import it here. The 12 in the subtitle counts Delivery (3),
// Installation (4) and Task Management (5); Developer lists API surfaces.

export const INTEGRATIONS_TITLE = "Works with your existing tools";
export const INTEGRATIONS_SUBTITLE = "12 integrations verified, two-way where it counts";
export const INTEGRATIONS_CTA = { label: "View All Integrations", href: "/integrations" } as const;

const INDEX = INTEGRATIONS_CTA.href;
const ASSET_BASE = "/images/home-2026/integrations";

/**
 * How a tool's tile draws its icon: an inline brand mark (the hero's set), a
 * logo file, or a stroked glyph (API surfaces). Asana and ClickUp use their
 * files: their inline marks carry fixed SVG ids, and a second copy on the page
 * paints nothing when the hero's copy is hidden on phones.
 */
export type ToolIcon =
  | { kind: "mark"; mark: "slack" | "wordpress" | "webflow" | "shopify" | "monday" }
  | { kind: "file"; src: string }
  | { kind: "glyph"; glyph: "webhook" | "cloud" | "mail" };

export type Tool = { name: string; icon: ToolIcon; href: string };

export type ToolGroup = { id: string; label: string; tools: readonly Tool[] };

export const TOOL_GROUPS: readonly ToolGroup[] = [
  {
    id: "developer",
    label: "Developer",
    tools: [
      { name: "Webhooks", icon: { kind: "glyph", glyph: "webhook" }, href: INDEX },
      { name: "REST API", icon: { kind: "glyph", glyph: "cloud" }, href: INDEX },
    ],
  },
  {
    id: "delivery",
    label: "Delivery",
    tools: [
      { name: "Slack", icon: { kind: "mark", mark: "slack" }, href: `${INDEX}/slack` },
      { name: "Email", icon: { kind: "glyph", glyph: "mail" }, href: INDEX },
      { name: "WhatsApp", icon: { kind: "file", src: `${ASSET_BASE}/whatsapp.png` }, href: INDEX },
    ],
  },
  {
    id: "installation",
    label: "Installation",
    tools: [
      { name: "Framer", icon: { kind: "file", src: `${ASSET_BASE}/framer.png` }, href: INDEX },
      { name: "WordPress", icon: { kind: "mark", mark: "wordpress" }, href: `${INDEX}/wordpress` },
      { name: "Webflow", icon: { kind: "mark", mark: "webflow" }, href: `${INDEX}/webflow` },
      { name: "Shopify", icon: { kind: "mark", mark: "shopify" }, href: `${INDEX}/shopify` },
    ],
  },
  {
    id: "task-management",
    label: "Task Management",
    tools: [
      { name: "Asana", icon: { kind: "file", src: `${ASSET_BASE}/asana.png` }, href: `${INDEX}/asana` },
      { name: "Trello", icon: { kind: "file", src: `${ASSET_BASE}/trello.png` }, href: INDEX },
      { name: "Monday.com", icon: { kind: "mark", mark: "monday" }, href: `${INDEX}/monday` },
      { name: "ClickUp", icon: { kind: "file", src: `${ASSET_BASE}/clickup.png` }, href: `${INDEX}/clickup` },
      { name: "Jira", icon: { kind: "file", src: `${ASSET_BASE}/jira.svg` }, href: INDEX },
    ],
  },
];
