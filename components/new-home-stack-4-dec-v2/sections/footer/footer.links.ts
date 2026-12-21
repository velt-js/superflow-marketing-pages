// The v2 footer's link groups, legal links and brand line. They are the same
// links, in the same groups and order, as the site footer
// (components/home-2026/SiteFooter.tsx). That file keeps them in unexported
// constants, so they are mirrored here: when SiteFooter's columns change,
// change this file too (or export them from SiteFooter and import them here).

import { DIRECTORY_BASE_PATH } from "@/lib/directory/constants";
import { liveTools, toolPath } from "@/lib/tools/registry";
import { MONITORING_COMPARISON_LINKS } from "@/components/monitoring-comparison-2026/catalog";

/** Shared route prefix for the feature detail pages (served at the root slug). */
const FEATURE_PATH = "/";
const INTEGRATIONS_PATH = "/integrations";
const ALTERNATIVES_PATH = "/alternative";
const COMPARISONS_PATH = "/comparisons";

export type FooterLink = { label: string; href: string; paid?: boolean };

/** A titled group of links. `solutions` renders the resolved solution pages instead of `links`. */
export type FooterColumn = { title: string; links: FooterLink[]; solutions?: boolean };

/** The line beside the mark, as in the site footer. */
export const FOOTER_TAGLINE = "AI website QA, live review, and post-launch monitoring for agencies and web teams.";

/** The copyright at the start of the last line. */
export const FOOTER_COPYRIGHT = "© 2026 Superflow. All rights reserved.";

export const FOOTER_COLUMNS: FooterColumn[] = [
  {
    title: "AI Layer",
    links: [
      { label: "AI Review Agents", href: `${FEATURE_PATH}ai-review-agents` },
      { label: "Brand Memory", href: `${FEATURE_PATH}memory` },
      { label: "Ask AI", href: `${FEATURE_PATH}ask-ai` },
      { label: "MCP Server", href: "/mcp" },
    ],
  },
  {
    title: "Supported Formats",
    links: [
      { label: "Websites", href: "/" },
      { label: "Videos", href: "/video-review" },
      { label: "Images", href: "/image-review" },
      { label: "PDF", href: "/pdf-review" },
      { label: "Lottie", href: "/lottie-files-review" },
    ],
  },
  {
    title: "Operations",
    links: [
      { label: "Workflows", href: `${FEATURE_PATH}review-workflows` },
      { label: "Kanban", href: `${FEATURE_PATH}kanban-board` },
      { label: "Monitoring", href: "/monitoring" },
      { label: "Integrations", href: INTEGRATIONS_PATH },
      { label: "White-label", href: `${FEATURE_PATH}white-label` },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "Customers", href: "/case-study" },
      { label: "Trust", href: "/security" },
      { label: "Privacy Policy", href: "/privacy" },
      { label: "Pricing", href: "/pricing" },
      { label: "Blog", href: "/blog" },
      { label: "Features", href: "/#before-handoff" },
      { label: "Affiliate", href: "/affiliate", paid: true },
    ],
  },
  {
    title: "Integrations",
    links: [
      { label: "Webflow", href: `${INTEGRATIONS_PATH}/webflow` },
      { label: "WordPress", href: `${INTEGRATIONS_PATH}/wordpress` },
      { label: "Shopify", href: `${INTEGRATIONS_PATH}/shopify` },
      { label: "Google Tag Manager", href: `${INTEGRATIONS_PATH}/google-tag-manager` },
      { label: "Framer", href: INTEGRATIONS_PATH },
      { label: "Asana", href: `${INTEGRATIONS_PATH}/asana` },
      { label: "Monday.com", href: `${INTEGRATIONS_PATH}/monday` },
      { label: "ClickUp", href: `${INTEGRATIONS_PATH}/clickup` },
      { label: "Slack", href: `${INTEGRATIONS_PATH}/slack` },
      { label: "Email", href: INTEGRATIONS_PATH },
      { label: "Webhooks", href: INTEGRATIONS_PATH },
      { label: "REST API", href: "/docs/rest-apis/projects/create-project" },
      { label: "All Integrations", href: INTEGRATIONS_PATH },
    ],
  },
  {
    title: "Resources",
    links: [
      { label: "Docs", href: "/docs" },
      { label: "Free Tools", href: "/tools" },
      { label: "Bug Book", href: "/bug-book" },
      { label: "Case Study", href: "/case-study/writesonic" },
      { label: "SEO Checklist", href: "/seo-checklist-2023" },
      { label: "ROI Calculator", href: "/calculator", paid: true },
      { label: "Build vs Buy", href: "/build-vs-buy" },
      { label: "Agency Tools Survey", href: "/state-of-agency-tools" },
      { label: "Agency Directory", href: DIRECTORY_BASE_PATH },
      { label: "YouTube", href: "https://www.youtube.com/@usesuperflow" },
      { label: "Join Community", href: "https://superflowusers.slack.com/ssb/redirect" },
    ],
  },
  {
    // Read from the tools registry, as SiteFooter does, so a planned tool
    // never shows up as a dead link.
    title: "Free Tools",
    links: [
      ...liveTools().map((tool) => ({ label: tool.name, href: toolPath(tool.slug) })),
      { label: "MCP & API", href: "/tools/mcp" },
    ],
  },
  {
    title: "Competition",
    links: [
      { label: "BugHerd Alternative", href: `${ALTERNATIVES_PATH}/bugherd-alternative` },
      { label: "Markup Alternative", href: `${ALTERNATIVES_PATH}/markup-alternative` },
      { label: "Marker.io Alternative", href: `${ALTERNATIVES_PATH}/marker-io-alternative` },
      { label: "Pastel Alternative", href: `${ALTERNATIVES_PATH}/pastel-alternative` },
      { label: "Ruttl Alternative", href: `${ALTERNATIVES_PATH}/ruttl-alternative` },
      { label: "Filestage Alternative", href: `${ALTERNATIVES_PATH}/filestage-alternative` },
      { label: "Usersnap Alternative", href: `${ALTERNATIVES_PATH}/usersnap-alternative` },
      { label: "Userback Alternative", href: `${ALTERNATIVES_PATH}/userback-alternative` },
      { label: "Frame.io Alternative", href: `${ALTERNATIVES_PATH}/frame-io-alternative` },
      { label: "ProjectHuddle Alternative", href: `${ALTERNATIVES_PATH}/projecthuddle-alternative` },
      { label: "Atarim Alternative", href: `${ALTERNATIVES_PATH}/atarim-alternative` },
      { label: "Vercel Comments", href: `${ALTERNATIVES_PATH}/vercel-comments-alternative` },
      { label: "Webflow Comments", href: `${ALTERNATIVES_PATH}/webflow-comments-alternative` },
      { label: "Use Bubbles", href: `${ALTERNATIVES_PATH}/use-bubbles-alternative` },
      { label: "All Alternatives", href: ALTERNATIVES_PATH },
    ],
  },
  {
    title: "Superflow vs",
    links: [
      { label: "Superflow vs BugHerd", href: `${COMPARISONS_PATH}/superflow-vs-bugherd` },
      { label: "Superflow vs Markup", href: `${COMPARISONS_PATH}/superflow-vs-markup` },
      { label: "Superflow vs Marker.io", href: `${COMPARISONS_PATH}/superflow-vs-marker-io` },
      { label: "Superflow vs Pastel", href: `${COMPARISONS_PATH}/superflow-vs-pastel` },
      { label: "Superflow vs Ruttl", href: `${COMPARISONS_PATH}/superflow-vs-ruttl` },
      { label: "Superflow vs Filestage", href: `${COMPARISONS_PATH}/superflow-vs-filestage` },
      { label: "Superflow vs Usersnap", href: `${COMPARISONS_PATH}/superflow-vs-usersnap` },
      { label: "Superflow vs Userback", href: `${COMPARISONS_PATH}/superflow-vs-userback` },
      { label: "Superflow vs Frame.io", href: `${COMPARISONS_PATH}/superflow-vs-frame-io` },
      { label: "Superflow vs Spur", href: `${COMPARISONS_PATH}/superflow-vs-spur` },
    ],
  },
  {
    // The monitoring comparison pages, from the one list the routes use.
    title: "Monitoring Tools",
    links: MONITORING_COMPARISON_LINKS.map((link) => ({ label: link.label, href: link.href })),
  },
  {
    title: "Comparison",
    links: [
      { label: "BugHerd vs Marker.io", href: `${COMPARISONS_PATH}/bugherd-vs-marker-io` },
      { label: "BugHerd vs Ruttl", href: `${COMPARISONS_PATH}/bugherd-vs-ruttl` },
      { label: "Markup vs BugHerd", href: `${COMPARISONS_PATH}/markup-vs-bugherd` },
      { label: "Pastel vs Ruttl", href: `${COMPARISONS_PATH}/pastel-vs-ruttl` },
      { label: "Marker.io vs Usersnap", href: `${COMPARISONS_PATH}/marker-io-vs-usersnap` },
      { label: "Marker.io vs Userback", href: `${COMPARISONS_PATH}/marker-io-vs-userback` },
      { label: "Usersnap vs Userback", href: `${COMPARISONS_PATH}/usersnap-vs-userback` },
      { label: "Filestage vs Frame.io", href: `${COMPARISONS_PATH}/filestage-vs-frame-io` },
      { label: "MarkUp vs Pastel", href: `${COMPARISONS_PATH}/markup-vs-pastel` },
      { label: "MarkUp vs Ruttl", href: `${COMPARISONS_PATH}/markup-vs-ruttl` },
      { label: "Pastel vs BugHerd", href: `${COMPARISONS_PATH}/pastel-vs-bugherd` },
      { label: "All Comparisons", href: COMPARISONS_PATH },
    ],
  },
  {
    // The solution pages, resolved by the root layout (SolutionsFooterLinks).
    title: "Solutions",
    links: [],
    solutions: true,
  },
];

export const LEGAL_LINKS: FooterLink[] = [
  { label: "Privacy", href: "/privacy" },
  { label: "Terms", href: "/terms" },
];
