"use client";

import Image from "next/image";
import Link from "next/link";
import type { ComponentType, FocusEvent as ReactFocusEvent } from "react";
import { useEffect, useId, useRef, useState } from "react";
import styles from "./SiteNav.module.css";
import {
  ChevronDownIcon,
  CloseIcon,
  MenuIcon,
  RobotIcon,
  HistoryIcon,
  SparklesIcon,
  ChartBarIcon,
  MessageIcon,
  LockIcon,
  VideoIcon,
  CameraIcon,
  KeyIcon,
  PaletteIcon,
  RouteIcon,
  LayoutKanbanIcon,
  UserCheckIcon,
  DevicesIcon,
  GlobeIcon,
  PhotoIcon,
  FileTextIcon,
  PlayerPlayIcon,
  BookIcon,
  BugIcon,
  NewsIcon,
  BriefcaseIcon,
  ScaleIcon,
  LegoIcon,
  ArrowsExchangeIcon,
  CalculatorIcon,
  ListCheckIcon,
  WandIcon,
  UsersIcon,
  BrandYoutubeIcon,
  MailIcon,
  CloudIcon,
  WebhookIcon,
  PinIcon,
  EyeIcon,
  LayoutDashboardIcon,
  PlugIcon,
} from "./HeroIcons";
import { GtmMark } from "@/components/integration-2026/IntegrationBrandMarks";
import { DIRECTORY_BASE_PATH } from "@/lib/directory/constants";
import { SOLUTIONS_BASE_PATH, solutionPath } from "@/lib/solutions/seed";
import type { SolutionSummary } from "@/lib/solutions/types";
import { useSolutionSummaries } from "@/components/solutions-2026/SolutionsChrome";

/** A single top-navigation entry. Chevron is shown for menu-style links. */
export type NavItem = {
  label: string;
  href: string;
  hasMenu?: boolean;
};

/** Minimal props shared by the inline SVG icons reused from `HeroIcons`. */
export type MenuIconComponent = ComponentType<{ size?: number; className?: string }>;

/** Colour theme applied to a feature group's heading, icon tiles and hover. */
export type FeatureTone = "ai" | "review" | "ops";

/** A single feature link inside the Product mega-menu. */
export type FeatureLink = {
  label: string;
  href: string;
  description: string;
  Icon: MenuIconComponent;
};

/** A titled group of feature links rendered inside the Product mega-menu. */
export type FeatureGroup = {
  heading: string;
  tone: FeatureTone;
  /** Desktop column span inside the 3-column Product mega-menu (2 renders a 2-column link subgrid). */
  columns?: 1 | 2;
  /** Desktop row placement inside the 2-row Product mega-menu. */
  row?: 1 | 2;
  links: readonly FeatureLink[];
};

/** A row in a nav list or grouped dropdown: label + href with a leading
    stroke icon or brand logo, and an optional "$" badge chip. */
export type NavMenuLink = {
  label: string;
  href: string;
  /** Stroke icon rendered before the label (HeroIcons / brand marks). */
  Icon?: MenuIconComponent;
  /** Brand logo asset path; takes precedence over `Icon` when set. */
  logo?: string;
  /** Renders the small "$" chip after the label (paid/tool cue). */
  badge?: boolean;
};

export const BRAND_NAME = "Superflow";
/** Transparent Superflow logo mark (shared brand asset). */
export const BRAND_MARK_SRC = "/images/home-2026/nav/superflow-mark.png";
export const CTA_LABEL = "Get Started";
/** Destination for the "Get Started" CTA (shared by desktop bar + mobile menu). */
export const CTA_HREF = "https://app.usesuperflow.com/signup";

/** Accessible labels for the mobile menu toggle in its two states. */
export const MENU_OPEN_LABEL = "Open menu";
export const MENU_CLOSE_LABEL = "Close menu";

/** Label of the nav item that owns the feature mega-menu. */
export const PRODUCT_LABEL = "Product";
/** Label of the nav item that owns the Solutions mega-menu (By agency / By job). */
export const SOLUTIONS_LABEL = "Solutions";
/** Footer row label in the Solutions mega-menu linking to the /solutions index. */
export const SOLUTIONS_ALL_LABEL = "All solutions";
/** Label of the nav item that owns the review-formats list menu (Website /
    Video / Lottie / PDF / Image review), matching the footer's "Supported
    Formats" column. */
export const ASSETS_LABEL = "Formats";
/** Label of the nav item that owns the Integrations grouped menu. */
export const INTEGRATIONS_LABEL = "Integrations";
/** Label of the nav item that owns the Resources list menu. */
export const RESOURCES_LABEL = "Resources";
/** Shared route prefix for every feature detail page (served at the root slug). */
const FEATURE_ROUTE_PREFIX = "/";

/** ScrollY (px) past which the header switches to its solid white state. */
const SCROLL_THRESHOLD_PX = 48;

/** Grace period (ms) before a hovered dropdown closes, so a quick diagonal move
    from the trigger into the panel does not dismiss it. */
const DROPDOWN_CLOSE_DELAY_MS = 200;

export const NAV_ITEMS: readonly NavItem[] = [
  { label: PRODUCT_LABEL, href: "#product", hasMenu: true },
  { label: SOLUTIONS_LABEL, href: SOLUTIONS_BASE_PATH, hasMenu: true },
  { label: ASSETS_LABEL, href: "#assets", hasMenu: true },
  { label: INTEGRATIONS_LABEL, href: "/integrations", hasMenu: true },
  { label: RESOURCES_LABEL, href: "#resources", hasMenu: true },
  { label: "Demo", href: "/demo" },
  { label: "Pricing", href: "/pricing" },
];

/**
 * Feature pages surfaced in the Product mega-menu, organized into five
 * product pillars: Agent review, Human review, Monitoring, MCP, and Reporting.
 * Shared by the desktop dropdown (V2Nav + SiteNav) and mobile accordions so
 * every navigation surface stays in sync.
 */
export const FEATURE_GROUPS: readonly FeatureGroup[] = [
  {
    heading: "Agent review",
    tone: "ai",
    row: 1,
    columns: 1,
    links: [
      {
        label: "AI Review Agents",
        href: `${FEATURE_ROUTE_PREFIX}ai-review-agents`,
        description: "QA agents that flag live page issues before launch",
        Icon: RobotIcon,
      },
      {
        label: "Memory",
        href: `${FEATURE_ROUTE_PREFIX}memory`,
        description: "Persistent context across every review",
        Icon: HistoryIcon,
      },
      {
        label: "Ask AI",
        href: `${FEATURE_ROUTE_PREFIX}ask-ai`,
        description: "Answers in the exact spot you're working",
        Icon: SparklesIcon,
      },
    ],
  },
  {
    heading: "Human review",
    tone: "review",
    row: 1,
    columns: 2,
    links: [
      {
        label: "Comments",
        href: `${FEATURE_ROUTE_PREFIX}comments`,
        description: "Pin feedback directly onto any page",
        Icon: MessageIcon,
      },
      {
        label: "Client Review",
        href: `${FEATURE_ROUTE_PREFIX}client-review`,
        description: "Clients approve from a link, no account",
        Icon: UserCheckIcon,
      },
      {
        label: "Recordings",
        href: `${FEATURE_ROUTE_PREFIX}recordings`,
        description: "Capture bugs with a quick screen record",
        Icon: VideoIcon,
      },
      {
        label: "Screenshots",
        href: `${FEATURE_ROUTE_PREFIX}screenshots`,
        description: "Snap and annotate the exact issue",
        Icon: CameraIcon,
      },
      {
        label: "Cross-Device Review",
        href: `${FEATURE_ROUTE_PREFIX}cross-device-review`,
        description: "Review on real phones and tablets",
        Icon: DevicesIcon,
      },
      {
        label: "Authenticated Pages",
        href: `${FEATURE_ROUTE_PREFIX}authenticated-pages`,
        description: "Review behind logins and gated flows",
        Icon: KeyIcon,
      },
      {
        label: "Private Comments",
        href: `${FEATURE_ROUTE_PREFIX}private-comments`,
        description: "Notes only your team can see",
        Icon: LockIcon,
      },
      {
        label: "Review Workflows",
        href: `${FEATURE_ROUTE_PREFIX}review-workflows`,
        description: "Route approvals through your process",
        Icon: RouteIcon,
      },
      {
        label: "Kanban Board",
        href: `${FEATURE_ROUTE_PREFIX}kanban-board`,
        description: "Track every review from open to done",
        Icon: LayoutKanbanIcon,
      },
    ],
  },
  {
    heading: "Monitoring",
    tone: "ops",
    row: 2,
    columns: 1,
    links: [
      {
        label: "Site Monitoring",
        href: "/monitoring",
        description: "Always-on change checks and visual diffs",
        Icon: GlobeIcon,
      },
    ],
  },
  {
    heading: "MCP",
    tone: "ai",
    row: 2,
    columns: 1,
    links: [
      {
        label: "MCP Server",
        href: "/mcp",
        description: "Connect Claude, Cursor, and Claude Code",
        Icon: PlugIcon,
      },
      {
        label: "REST API",
        href: "/docs/rest-apis/projects/create-project",
        description: "Automate reviews and fetch findings",
        Icon: CloudIcon,
      },
      {
        label: "Webhooks",
        href: "/integrations",
        description: "Trigger scans on deploys and push events",
        Icon: WebhookIcon,
      },
    ],
  },
  {
    heading: "Reporting",
    tone: "ops",
    row: 2,
    columns: 1,
    links: [
      {
        label: "Analytics",
        href: `${FEATURE_ROUTE_PREFIX}analytics`,
        description: "Track review velocity and team health",
        Icon: ChartBarIcon,
      },
      {
        label: "Sample Client Report",
        href: "/site-care-sample-report",
        description: "See a monthly before-and-after client report",
        Icon: FileTextIcon,
      },
      {
        label: "White Label",
        href: `${FEATURE_ROUTE_PREFIX}white-label`,
        description: "Brand client reports, toolbar, and domain",
        Icon: PaletteIcon,
      },
    ],
  },
];

/** A single link inside the Solutions mega-menu. */
export type SolutionNavItem = {
  slug: string;
  href: string;
  navLabel: string;
  navDescriptor: string;
  Icon: MenuIconComponent;
};

/** A titled category of solution links inside the Solutions mega-menu. */
export type SolutionGroup = {
  id: "agency" | "in-house" | "industry" | "job";
  heading: string;
  tone: FeatureTone;
  /** Desktop row placement inside the 2x2 Solutions mega-menu. */
  row: 1 | 2;
  links: readonly SolutionNavItem[];
};

/** Solution slugs grouped under "By industry" rather than "By agency". */
const INDUSTRY_SOLUTION_SLUGS = new Set([
  "dental-marketing-agencies",
  "healthcare-marketing",
  "home-services-marketing",
  "real-estate-marketing",
]);

/** Solution slugs grouped under "In-house web teams". */
const IN_HOUSE_SOLUTION_SLUGS = new Set(["in-house-web-teams"]);

/**
 * Solution pages surfaced in the Solutions mega-menu, organized into four
 * categories: By agency, In-house web teams, By industry, and By job.
 * Built from the summaries the root layout resolves (CMS merged over the
 * seed, hidden documents removed; see SolutionsChromeProvider), so a page
 * added or hidden in Sanity shows up or disappears here with no code change.
 * Shared by the desktop sheet (V2Nav + SiteNav) and mobile accordions.
 *
 * @param summaries - The resolved summaries, in display order.
 * @returns The non-empty solution groups in display order.
 */
export function buildSolutionGroups(
  summaries: readonly SolutionSummary[],
): SolutionGroup[] {
  try {
    const toItem = (summary: SolutionSummary): SolutionNavItem => ({
      slug: summary.slug,
      href: solutionPath(summary.slug),
      navLabel: summary.navLabel,
      navDescriptor: summary.navDescriptor,
      Icon: solutionIcon(summary.slug),
    });

    const agencyLinks = summaries
      .filter(
        (summary) =>
          summary?.kind === "agency" &&
          !INDUSTRY_SOLUTION_SLUGS.has(summary.slug) &&
          !IN_HOUSE_SOLUTION_SLUGS.has(summary.slug),
      )
      .map(toItem);

    const inHouseLinks = summaries
      .filter((summary) => IN_HOUSE_SOLUTION_SLUGS.has(summary?.slug ?? ""))
      .map(toItem);

    const industryLinks = summaries
      .filter((summary) => INDUSTRY_SOLUTION_SLUGS.has(summary?.slug ?? ""))
      .map(toItem);

    const jobLinks = summaries
      .filter(
        (summary) =>
          summary?.kind === "job" &&
          !INDUSTRY_SOLUTION_SLUGS.has(summary.slug) &&
          !IN_HOUSE_SOLUTION_SLUGS.has(summary.slug),
      )
      .map(toItem);

    const groups: SolutionGroup[] = [
      { id: "agency", heading: "By agency", tone: "ai", row: 1, links: agencyLinks },
      { id: "in-house", heading: "In-house web teams", tone: "review", row: 1, links: inHouseLinks },
      { id: "industry", heading: "By industry", tone: "ops", row: 2, links: industryLinks },
      { id: "job", heading: "By job", tone: "review", row: 2, links: jobLinks },
    ];

    return groups.filter((group) => group.links.length > 0);
  } catch {
    return [];
  }
}

/**
 * Menu icon per solution slug. Batch 2 slugs from the spec are listed ahead
 * of time; anything else (a CMS-only page) gets {@link SOLUTION_DEFAULT_ICON}.
 */
const SOLUTION_ICONS: Readonly<Record<string, MenuIconComponent>> = {
  "dental-marketing-agencies": UsersIcon,
  "healthcare-marketing": ScaleIcon,
  "home-services-marketing": PinIcon,
  "pre-launch-qa": ListCheckIcon,
  "site-care": HistoryIcon,
  "website-migration-qa": ArrowsExchangeIcon,
  "web-design-studios": LayoutDashboardIcon,
  "shopify-ecommerce-agencies": BriefcaseIcon,
  "in-house-web-teams": DevicesIcon,
  "white-label-agencies": KeyIcon,
  "real-estate-marketing": PinIcon,
  "brand-compliance": PaletteIcon,
  "accessibility-review": EyeIcon,
};

/** Fallback icon for a solution page with no entry in {@link SOLUTION_ICONS}. */
const SOLUTION_DEFAULT_ICON: MenuIconComponent = GlobeIcon;

/**
 * Menu icon for a solution page.
 * @param slug The page slug.
 * @returns Its icon component, or the default when the slug is unknown.
 */
export function solutionIcon(slug: string): MenuIconComponent {
  try {
    return SOLUTION_ICONS[slug] ?? SOLUTION_DEFAULT_ICON;
  } catch {
    return SOLUTION_DEFAULT_ICON;
  }
}

/**
 * Review surfaces grouped by asset type, surfaced in the Assets dropdown. Each
 * links to its dedicated `/<asset>-review` marketing page. Shared by the desktop
 * list dropdown and the mobile accordion so both stay in sync.
 */
export const ASSET_LINKS: readonly NavMenuLink[] = [
  { label: "Website Review", href: "/", Icon: GlobeIcon },
  { label: "Video Review", href: "/video-review", Icon: VideoIcon },
  { label: "Lottie Review", href: "/lottie-files-review", Icon: PlayerPlayIcon },
  { label: "PDF Review", href: "/pdf-review", Icon: FileTextIcon },
  { label: "Image Review", href: "/image-review", Icon: PhotoIcon },
];

/** A titled category of links inside a grouped dropdown panel. */
export type NavMenuGroup = {
  heading: string;
  links: readonly NavMenuLink[];
};

/** Integrations hub index; connectors without a detail page link here. */
export const INTEGRATIONS_INDEX_HREF = "/integrations";
/** Base path for the connector brand logo assets. */
const INTEGRATION_LOGO_BASE = "/images/home-2026/integrations";

/**
 * Connector links surfaced in the Integrations dropdown, grouped into the
 * four categories from the /integrations catalog (see CATEGORIES in
 * home-2026/IntegrationsSection) in nav-specific order, with the catalog's
 * "Delivery" group surfaced here as "Notifications". Connectors without a
 * public detail page fall back to the hub index, matching the catalog
 * chips. Shared by the desktop dropdown and the mobile accordion.
 */
export const INTEGRATION_GROUPS: readonly NavMenuGroup[] = [
  {
    heading: "Installation",
    links: [
      {
        label: "Webflow",
        href: `${INTEGRATIONS_INDEX_HREF}/webflow`,
        logo: `${INTEGRATION_LOGO_BASE}/webflow.png`,
      },
      {
        label: "WordPress",
        href: `${INTEGRATIONS_INDEX_HREF}/wordpress`,
        logo: `${INTEGRATION_LOGO_BASE}/wordpress.png`,
      },
      {
        label: "Shopify",
        href: `${INTEGRATIONS_INDEX_HREF}/shopify`,
        logo: `${INTEGRATION_LOGO_BASE}/shopify.svg`,
      },
      {
        label: "Google Tag Manager",
        href: `${INTEGRATIONS_INDEX_HREF}/google-tag-manager`,
        Icon: GtmMark,
      },
      {
        label: "Framer",
        href: INTEGRATIONS_INDEX_HREF,
        logo: `${INTEGRATION_LOGO_BASE}/framer.png`,
      },
    ],
  },
  {
    heading: "Task Management",
    links: [
      {
        label: "Asana",
        href: `${INTEGRATIONS_INDEX_HREF}/asana`,
        logo: `${INTEGRATION_LOGO_BASE}/asana.png`,
      },
      {
        label: "Monday.com",
        href: `${INTEGRATIONS_INDEX_HREF}/monday`,
        logo: `${INTEGRATION_LOGO_BASE}/monday.png`,
      },
      {
        label: "ClickUp",
        href: `${INTEGRATIONS_INDEX_HREF}/clickup`,
        logo: `${INTEGRATION_LOGO_BASE}/clickup.png`,
      },
    ],
  },
  {
    heading: "Notifications",
    links: [
      {
        label: "Slack",
        href: `${INTEGRATIONS_INDEX_HREF}/slack`,
        logo: `${INTEGRATION_LOGO_BASE}/slack.png`,
      },
      { label: "Email", href: INTEGRATIONS_INDEX_HREF, Icon: MailIcon },
    ],
  },
  {
    heading: "Developer",
    links: [
      { label: "Webhooks", href: INTEGRATIONS_INDEX_HREF, Icon: WebhookIcon },
      {
        label: "REST API",
        href: "/docs/rest-apis/projects/create-project",
        Icon: CloudIcon,
      },
    ],
  },
];

/** Footer row label in the Integrations dropdown linking to the hub. */
export const INTEGRATIONS_ALL_LABEL = "All Integrations";

/**
 * Resource links surfaced in the Resources dropdown, grouped by visitor
 * intent (learning the product, evaluating it, grabbing a tool, joining
 * the community). Off-site entries (YouTube, community) are absolute URLs
 * opened in a new tab; Docs is a same-origin /docs path since the docs moved
 * off docs.usesuperflow.com, so it opens in place. Shared by the desktop
 * grouped dropdown and the mobile accordion.
 */
export const RESOURCE_GROUPS: readonly NavMenuGroup[] = [
  {
    heading: "Learn",
    links: [
      // The docs home, not a deep link into one platform's setup guide: a
      // reader clicking "Docs" wants the front door.
      { label: "Docs", href: "/docs", Icon: BookIcon },
      { label: "Blog", href: "/blog", Icon: NewsIcon },
      { label: "Bug Book", href: "/bug-book", Icon: BugIcon },
    ],
  },
  {
    heading: "Evaluate",
    links: [
      { label: "Case Studies", href: "/case-study", Icon: BriefcaseIcon },
      { label: "Alternatives", href: "/alternative", Icon: ArrowsExchangeIcon },
      { label: "Comparisons", href: "/comparisons", Icon: ScaleIcon },
      { label: "Build vs Buy", href: "/build-vs-buy", Icon: LegoIcon },
    ],
  },
  {
    heading: "Tools",
    links: [
      {
        label: "ROI Calculator",
        href: "/calculator",
        Icon: CalculatorIcon,
        badge: true,
      },
      { label: "Checklists", href: "/checklist", Icon: ListCheckIcon },
      { label: "Free Tools", href: "/tools", Icon: WandIcon, badge: true },
    ],
  },
  {
    heading: "Community",
    links: [
      {
        label: "Agency Tools Survey",
        href: "/state-of-agency-tools",
        Icon: ChartBarIcon,
      },
      // Sits beside the survey because both are for the same audience. The
      // directory shipped with a sitemap entry and no link from anywhere on
      // the site, so it was reachable from search and not from the nav.
      // No `badge`: that prop renders the "$" paid cue, not a "new" chip, and
      // the directory is free to browse. There is no new-badge treatment in
      // this nav to reach for.
      {
        label: "Agency Directory",
        href: DIRECTORY_BASE_PATH,
        Icon: GlobeIcon,
      },
      {
        label: "Join Community",
        href: "https://superflowusers.slack.com/ssb/redirect",
        Icon: UsersIcon,
      },
      {
        label: "YouTube",
        href: "https://www.youtube.com/@usesuperflow",
        Icon: BrandYoutubeIcon,
      },
    ],
  },
];

/**
 * Extra anchor attributes for a link, opening off-site (http/https) URLs in a
 * new tab with a safe `rel`; same-origin routes get no extras.
 * @param href The link's destination.
 * @returns `target`/`rel` props to spread onto the anchor.
 */
export function externalLinkProps(href: string): { target?: string; rel?: string } {
  try {
    return /^https?:\/\//i.test(href)
      ? { target: "_blank", rel: "noopener noreferrer" }
      : {};
  } catch {
    return {};
  }
}

/**
 * Leading visual for a dropdown row: the brand logo image when the link
 * carries one, otherwise its stroke icon, otherwise nothing.
 *
 * @param props.link - The menu link whose visual is rendered.
 */
function NavLinkVisual({ link }: { link: NavMenuLink }) {
  try {
    if (link?.logo) {
      return (
        <Image
          className={styles.listLinkLogo}
          src={link.logo}
          alt=""
          width={18}
          height={18}
        />
      );
    }
    if (link?.Icon) {
      return <link.Icon size={16} className={styles.listLinkIcon} />;
    }
    return null;
  } catch {
    return null;
  }
}

/** Maps a group's colour tone to its CSS-module accent class. */
function toneClassName(tone: FeatureTone): string {
  try {
    if (tone === "ai") {
      return styles.toneAi;
    }
    if (tone === "review") {
      return styles.toneReview;
    }
    return styles.toneOps;
  } catch {
    return "";
  }
}

/**
 * Sticky top navigation for the 2026 homepage.
 *
 * Sits transparent over the hero at the top of the page and, once the user
 * scrolls past a small threshold, transitions into a full-width white bar with
 * dark text, a hairline bottom border and a subtle shadow. It is `position:
 * fixed` with a high z-index so it stays pinned above every section's
 * sticky/pinned scroll stages for the whole page. The scroll handler is
 * rAF-throttled and cleaned up on unmount.
 */
/** Props for {@link SiteNav}. */
interface SiteNavProps {
  /**
   * When true, the header renders its solid white treatment from the top of
   * the page instead of waiting for the user to scroll past
   * {@link SCROLL_THRESHOLD_PX}. Use on routes with light-background heroes
   * (e.g. blog pages) where the default transparent bar's white links would
   * be unreadable.
   */
  solidAtTop?: boolean;
}

export default function SiteNav({ solidAtTop = false }: SiteNavProps = {}) {
  const solutionGroups = buildSolutionGroups(useSolutionSummaries());
  const [isScrolled, setIsScrolled] = useState<boolean>(false);
  const [isMenuOpen, setIsMenuOpen] = useState<boolean>(false);
  /* Label of the desktop dropdown currently open, or null. A single value keeps
     the Product and Assets menus mutually exclusive. */
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  /* Label of the mobile accordion currently expanded, or null. */
  const [openMobileDropdown, setOpenMobileDropdown] = useState<string | null>(
    null
  );
  const menuId = useId();
  const productMenuId = useId();
  const solutionsMenuId = useId();
  const assetsMenuId = useId();
  const integrationsMenuId = useId();
  const resourcesMenuId = useId();
  const mobileProductId = useId();
  const mobileSolutionsId = useId();
  const mobileAssetsId = useId();
  const mobileIntegrationsId = useId();
  const mobileResourcesId = useId();
  const headerRef = useRef<HTMLElement | null>(null);
  const toggleButtonRef = useRef<HTMLButtonElement | null>(null);
  const mobileMenuRef = useRef<HTMLDivElement | null>(null);
  const productMenuRef = useRef<HTMLDivElement | null>(null);
  const productPanelRef = useRef<HTMLDivElement | null>(null);
  const productTriggerRef = useRef<HTMLButtonElement | null>(null);
  const solutionsMenuRef = useRef<HTMLDivElement | null>(null);
  const solutionsPanelRef = useRef<HTMLDivElement | null>(null);
  const solutionsTriggerRef = useRef<HTMLButtonElement | null>(null);
  const assetsMenuRef = useRef<HTMLDivElement | null>(null);
  const assetsTriggerRef = useRef<HTMLButtonElement | null>(null);
  const integrationsMenuRef = useRef<HTMLDivElement | null>(null);
  const integrationsTriggerRef = useRef<HTMLButtonElement | null>(null);
  const resourcesMenuRef = useRef<HTMLDivElement | null>(null);
  const resourcesTriggerRef = useRef<HTMLButtonElement | null>(null);
  /* Pending hover-intent close timer id (see scheduleDropdownClose). */
  const dropdownCloseTimerRef = useRef<number | null>(null);
  /* Tracks whether a trigger was focused by a pointer press, so pointer-driven
     focus does not also open the menu (the hover/click handlers own that). */
  const dropdownPointerFocusRef = useRef<boolean>(false);

  useEffect(() => {
    let frameId = 0;

    /** Sync the scrolled state to the current scroll offset (rAF-throttled). */
    function handleScroll() {
      try {
        if (frameId) {
          return;
        }
        frameId = window.requestAnimationFrame(() => {
          frameId = 0;
          setIsScrolled(window.scrollY > SCROLL_THRESHOLD_PX);
        });
      } catch {
        setIsScrolled(false);
      }
    }

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
      if (frameId) {
        window.cancelAnimationFrame(frameId);
      }
    };
  }, []);

  /** Toggle the mobile navigation menu open/closed. */
  function handleToggleMenu() {
    try {
      setIsMenuOpen((previous) => !previous);
    } catch {
      setIsMenuOpen(false);
    }
  }

  /** Close the mobile navigation menu (used by link/CTA taps). */
  function closeMenu() {
    setIsMenuOpen(false);
  }

  /** Clear any pending hover-intent close timer. */
  function clearDropdownCloseTimer() {
    try {
      if (dropdownCloseTimerRef?.current) {
        window.clearTimeout(dropdownCloseTimerRef.current);
      }
    } finally {
      dropdownCloseTimerRef.current = null;
    }
  }

  /** Whether a node lives inside any dropdown trigger or panel (one region). */
  function isWithinDropdownRegion(node: Node | null): boolean {
    try {
      if (!node) {
        return false;
      }
      return (
        Boolean(productMenuRef?.current?.contains(node)) ||
        Boolean(productPanelRef?.current?.contains(node)) ||
        Boolean(solutionsMenuRef?.current?.contains(node)) ||
        Boolean(solutionsPanelRef?.current?.contains(node)) ||
        Boolean(assetsMenuRef?.current?.contains(node)) ||
        Boolean(integrationsMenuRef?.current?.contains(node)) ||
        Boolean(resourcesMenuRef?.current?.contains(node))
      );
    } catch {
      return false;
    }
  }

  /** Open the given desktop dropdown, cancelling any pending close. */
  function openDropdownMenu(label: string) {
    try {
      clearDropdownCloseTimer();
      setOpenDropdown(label);
    } catch {
      setOpenDropdown(null);
    }
  }

  /** Close the open desktop dropdown immediately (no grace period). */
  function closeDropdownMenu() {
    clearDropdownCloseTimer();
    setOpenDropdown(null);
  }

  /** Close after a short grace period so a diagonal move to the panel is safe.
      Any subsequent re-enter of a trigger/panel cancels this pending close. */
  function scheduleDropdownClose() {
    try {
      clearDropdownCloseTimer();
      dropdownCloseTimerRef.current = window.setTimeout(() => {
        dropdownCloseTimerRef.current = null;
        setOpenDropdown(null);
      }, DROPDOWN_CLOSE_DELAY_MS);
    } catch {
      setOpenDropdown(null);
    }
  }

  /** Toggle the given desktop dropdown (click / Enter / Space). */
  function toggleDropdownMenu(label: string) {
    try {
      clearDropdownCloseTimer();
      setOpenDropdown((previous) => (previous === label ? null : label));
    } catch {
      setOpenDropdown(null);
    }
  }

  /** Note a pointer press so the following focus event does not double-open. */
  function handleDropdownPointerDown() {
    dropdownPointerFocusRef.current = true;
  }

  /** Open on keyboard focus only; pointer focus is handled by hover/click. */
  function handleTriggerFocus(label: string) {
    try {
      if (!dropdownPointerFocusRef?.current) {
        openDropdownMenu(label);
      }
    } catch {
      setOpenDropdown(null);
    } finally {
      dropdownPointerFocusRef.current = false;
    }
  }

  /** Close the open dropdown when focus leaves its trigger and panel entirely. */
  function handleDropdownBlur(event: ReactFocusEvent<HTMLDivElement>) {
    try {
      const nextTarget = event?.relatedTarget as Node | null;
      if (nextTarget && !isWithinDropdownRegion(nextTarget)) {
        closeDropdownMenu();
      }
    } catch {
      setOpenDropdown(null);
    }
  }

  /** Toggle the given mobile accordion within the overlay menu. */
  function handleMobileDropdownToggle(label: string) {
    try {
      setOpenMobileDropdown((previous) => (previous === label ? null : label));
    } catch {
      setOpenMobileDropdown(null);
    }
  }

  /* While the mobile menu is open, close it on Escape (restoring focus to the
     toggle) or on a pointer press outside the header. */
  useEffect(() => {
    if (!isMenuOpen) {
      return undefined;
    }

    /** Close the menu and refocus the toggle when Escape is pressed. */
    function handleKeyDown(event: KeyboardEvent) {
      try {
        if (event?.key === "Escape") {
          setIsMenuOpen(false);
          toggleButtonRef.current?.focus();
        }
      } catch {
        setIsMenuOpen(false);
      }
    }

    /** Close the menu when a pointer press lands outside the header. */
    function handlePointerDown(event: PointerEvent) {
      try {
        const headerElement = headerRef.current;
        const target = event?.target as Node | null;
        if (headerElement && target && !headerElement.contains(target)) {
          setIsMenuOpen(false);
        }
      } catch {
        setIsMenuOpen(false);
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("pointerdown", handlePointerDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [isMenuOpen]);

  /* Lock body scroll while the menu overlays the page, restoring the prior
     value on close/unmount. */
  useEffect(() => {
    if (!isMenuOpen) {
      return undefined;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isMenuOpen]);

  /* Move focus into the menu when it opens so keyboard users land on the first
     link. Progressive enhancement; silently ignore if focusing fails. */
  useEffect(() => {
    if (!isMenuOpen) {
      return;
    }

    try {
      const firstFocusable = mobileMenuRef.current?.querySelector<
        HTMLAnchorElement | HTMLButtonElement
      >("a, button");
      firstFocusable?.focus();
    } catch {
      /* no-op: focusing is a non-critical enhancement */
    }
  }, [isMenuOpen]);

  /* Collapse any expanded mobile accordion whenever the overlay menu closes so
     it always reopens in its default (collapsed) state. */
  useEffect(() => {
    if (!isMenuOpen) {
      setOpenMobileDropdown(null);
    }
  }, [isMenuOpen]);

  /* While a desktop dropdown is open, close it on Escape (restoring focus to its
     trigger) or on a pointer press outside every dropdown trigger + panel. */
  useEffect(() => {
    if (!openDropdown) {
      return undefined;
    }

    /**
     * Return focus to a trigger without its focus handler reopening the menu
     * that Escape just closed (a hover-opened menu never set the pointer flag,
     * so the programmatic focus would otherwise count as keyboard focus). The
     * focus event fires synchronously inside focus(), so the flag is cleared
     * right after it whether or not the event fired.
     */
    function refocusTrigger(trigger: HTMLButtonElement | null) {
      if (!trigger) {
        return;
      }
      dropdownPointerFocusRef.current = true;
      try {
        trigger.focus();
      } finally {
        dropdownPointerFocusRef.current = false;
      }
    }

    /** Close the dropdown and refocus its trigger when Escape is pressed. */
    function handleDropdownKeyDown(event: KeyboardEvent) {
      try {
        if (event?.key === "Escape") {
          const label = openDropdown;
          closeDropdownMenu();
          if (label === PRODUCT_LABEL) {
            refocusTrigger(productTriggerRef.current);
          } else if (label === SOLUTIONS_LABEL) {
            refocusTrigger(solutionsTriggerRef.current);
          } else if (label === ASSETS_LABEL) {
            refocusTrigger(assetsTriggerRef.current);
          } else if (label === INTEGRATIONS_LABEL) {
            refocusTrigger(integrationsTriggerRef.current);
          } else if (label === RESOURCES_LABEL) {
            refocusTrigger(resourcesTriggerRef.current);
          }
        }
      } catch {
        setOpenDropdown(null);
      }
    }

    /** Close the dropdown when a pointer press lands outside trigger + panel. */
    function handleDropdownPointer(event: PointerEvent) {
      try {
        const target = event?.target as Node | null;
        if (target && !isWithinDropdownRegion(target)) {
          closeDropdownMenu();
        }
      } catch {
        setOpenDropdown(null);
      }
    }

    document.addEventListener("keydown", handleDropdownKeyDown);
    document.addEventListener("pointerdown", handleDropdownPointer);
    return () => {
      document.removeEventListener("keydown", handleDropdownKeyDown);
      document.removeEventListener("pointerdown", handleDropdownPointer);
    };
  }, [openDropdown]);

  /* Clear any outstanding hover-intent close timer when the component unmounts. */
  useEffect(() => {
    return () => {
      if (dropdownCloseTimerRef.current) {
        window.clearTimeout(dropdownCloseTimerRef.current);
        dropdownCloseTimerRef.current = null;
      }
    };
  }, []);

  /* The bar wears its solid white treatment when scrolled AND, mirroring
     Asana's nav, whenever a dropdown is open at the top of the page - so the
     white panel connects cleanly to a white bar. Routes that opt in via
     `solidAtTop` (e.g. blog pages with light heroes) keep it solid throughout. */
  const isHeaderSolid = solidAtTop || isScrolled || openDropdown !== null;

  return (
    <header
      ref={headerRef}
      className={`${styles.header} ${isHeaderSolid ? styles.scrolled : ""} ${
        isMenuOpen ? styles.menuOpen : ""
      }`}
    >
      <nav className={styles.inner} aria-label="Primary">
        <Link className={styles.brand} href="/" aria-label={`${BRAND_NAME} home`}>
          <Image
            className={styles.brandMark}
            src={BRAND_MARK_SRC}
            alt=""
            width={17}
            height={16}
          />
          {BRAND_NAME}
        </Link>

        <div className={styles.navLinks}>
          {NAV_ITEMS.map((item) => {
            if (item?.label === PRODUCT_LABEL) {
              return (
                <div
                  key={item.label}
                  ref={productMenuRef}
                  className={styles.navItem}
                  onMouseEnter={() => openDropdownMenu(PRODUCT_LABEL)}
                  onMouseLeave={scheduleDropdownClose}
                  onBlur={handleDropdownBlur}
                >
                  <button
                    type="button"
                    ref={productTriggerRef}
                    className={`${styles.navLink} ${styles.navTrigger}`}
                    aria-expanded={openDropdown === PRODUCT_LABEL}
                    aria-controls={productMenuId}
                    onClick={() => toggleDropdownMenu(PRODUCT_LABEL)}
                    onPointerDown={handleDropdownPointerDown}
                    onFocus={() => handleTriggerFocus(PRODUCT_LABEL)}
                  >
                    {item.label}
                    <ChevronDownIcon
                      size={16}
                      className={`${styles.navChevron} ${
                        openDropdown === PRODUCT_LABEL
                          ? styles.navChevronOpen
                          : ""
                      }`}
                    />
                  </button>
                </div>
              );
            }

            if (item?.label === SOLUTIONS_LABEL) {
              return (
                <div
                  key={item.label}
                  ref={solutionsMenuRef}
                  className={styles.navItem}
                  onMouseEnter={() => openDropdownMenu(SOLUTIONS_LABEL)}
                  onMouseLeave={scheduleDropdownClose}
                  onBlur={handleDropdownBlur}
                >
                  <button
                    type="button"
                    ref={solutionsTriggerRef}
                    className={`${styles.navLink} ${styles.navTrigger}`}
                    aria-expanded={openDropdown === SOLUTIONS_LABEL}
                    aria-controls={solutionsMenuId}
                    onClick={() => toggleDropdownMenu(SOLUTIONS_LABEL)}
                    onPointerDown={handleDropdownPointerDown}
                    onFocus={() => handleTriggerFocus(SOLUTIONS_LABEL)}
                  >
                    {item.label}
                    <ChevronDownIcon
                      size={16}
                      className={`${styles.navChevron} ${
                        openDropdown === SOLUTIONS_LABEL
                          ? styles.navChevronOpen
                          : ""
                      }`}
                    />
                  </button>
                </div>
              );
            }

            if (item?.label === ASSETS_LABEL) {
              return (
                <div
                  key={item.label}
                  ref={assetsMenuRef}
                  className={styles.navItem}
                  onMouseEnter={() => openDropdownMenu(ASSETS_LABEL)}
                  onMouseLeave={scheduleDropdownClose}
                  onBlur={handleDropdownBlur}
                >
                  <button
                    type="button"
                    ref={assetsTriggerRef}
                    className={`${styles.navLink} ${styles.navTrigger}`}
                    aria-expanded={openDropdown === ASSETS_LABEL}
                    aria-controls={assetsMenuId}
                    onClick={() => toggleDropdownMenu(ASSETS_LABEL)}
                    onPointerDown={handleDropdownPointerDown}
                    onFocus={() => handleTriggerFocus(ASSETS_LABEL)}
                  >
                    {item.label}
                    <ChevronDownIcon
                      size={16}
                      className={`${styles.navChevron} ${
                        openDropdown === ASSETS_LABEL
                          ? styles.navChevronOpen
                          : ""
                      }`}
                    />
                  </button>

                  <div
                    id={assetsMenuId}
                    className={`${styles.listMenu} ${
                      openDropdown === ASSETS_LABEL ? styles.listMenuOpen : ""
                    }`}
                    role="group"
                    aria-label={`${ASSETS_LABEL} links`}
                  >
                    {ASSET_LINKS.map((link) => (
                      <a
                        key={link.href}
                        className={styles.listLink}
                        href={link.href}
                        onClick={closeDropdownMenu}
                      >
                        <NavLinkVisual link={link} />
                        {link.label}
                      </a>
                    ))}
                  </div>
                </div>
              );
            }

            if (item?.label === INTEGRATIONS_LABEL) {
              return (
                <div
                  key={item.label}
                  ref={integrationsMenuRef}
                  className={styles.navItem}
                  onMouseEnter={() => openDropdownMenu(INTEGRATIONS_LABEL)}
                  onMouseLeave={scheduleDropdownClose}
                  onBlur={handleDropdownBlur}
                >
                  <button
                    type="button"
                    ref={integrationsTriggerRef}
                    className={`${styles.navLink} ${styles.navTrigger}`}
                    aria-expanded={openDropdown === INTEGRATIONS_LABEL}
                    aria-controls={integrationsMenuId}
                    onClick={() => toggleDropdownMenu(INTEGRATIONS_LABEL)}
                    onPointerDown={handleDropdownPointerDown}
                    onFocus={() => handleTriggerFocus(INTEGRATIONS_LABEL)}
                  >
                    {item.label}
                    <ChevronDownIcon
                      size={16}
                      className={`${styles.navChevron} ${
                        openDropdown === INTEGRATIONS_LABEL
                          ? styles.navChevronOpen
                          : ""
                      }`}
                    />
                  </button>

                  <div
                    id={integrationsMenuId}
                    className={`${styles.listMenu} ${styles.groupMenu} ${
                      openDropdown === INTEGRATIONS_LABEL
                        ? styles.listMenuOpen
                        : ""
                    }`}
                    role="group"
                    aria-label={`${INTEGRATIONS_LABEL} categories`}
                  >
                    <div className={styles.groupGrid}>
                      {INTEGRATION_GROUPS.map((group) => (
                        <div key={group.heading} className={styles.groupColumn}>
                          <p className={styles.groupHeading}>{group.heading}</p>
                          {group.links.map((link) => (
                            <a
                              key={link.label}
                              className={styles.listLink}
                              href={link.href}
                              onClick={closeDropdownMenu}
                            >
                              <NavLinkVisual link={link} />
                              {link.label}
                            </a>
                          ))}
                        </div>
                      ))}
                    </div>
                    <a
                      className={`${styles.listLink} ${styles.groupAllLink}`}
                      href={INTEGRATIONS_INDEX_HREF}
                      onClick={closeDropdownMenu}
                    >
                      {INTEGRATIONS_ALL_LABEL}
                    </a>
                  </div>
                </div>
              );
            }

            if (item?.label === RESOURCES_LABEL) {
              return (
                <div
                  key={item.label}
                  ref={resourcesMenuRef}
                  className={styles.navItem}
                  onMouseEnter={() => openDropdownMenu(RESOURCES_LABEL)}
                  onMouseLeave={scheduleDropdownClose}
                  onBlur={handleDropdownBlur}
                >
                  <button
                    type="button"
                    ref={resourcesTriggerRef}
                    className={`${styles.navLink} ${styles.navTrigger}`}
                    aria-expanded={openDropdown === RESOURCES_LABEL}
                    aria-controls={resourcesMenuId}
                    onClick={() => toggleDropdownMenu(RESOURCES_LABEL)}
                    onPointerDown={handleDropdownPointerDown}
                    onFocus={() => handleTriggerFocus(RESOURCES_LABEL)}
                  >
                    {item.label}
                    <ChevronDownIcon
                      size={16}
                      className={`${styles.navChevron} ${
                        openDropdown === RESOURCES_LABEL
                          ? styles.navChevronOpen
                          : ""
                      }`}
                    />
                  </button>

                  <div
                    id={resourcesMenuId}
                    className={`${styles.listMenu} ${styles.groupMenu} ${styles.groupMenuRight} ${
                      openDropdown === RESOURCES_LABEL ? styles.listMenuOpen : ""
                    }`}
                    role="group"
                    aria-label={`${RESOURCES_LABEL} links`}
                  >
                    <div className={styles.groupGrid}>
                      {RESOURCE_GROUPS.map((group) => (
                        <div key={group.heading} className={styles.groupColumn}>
                          <p className={styles.groupHeading}>{group.heading}</p>
                          {group.links.map((link) => (
                            <a
                              key={link.href}
                              className={styles.listLink}
                              href={link.href}
                              onClick={closeDropdownMenu}
                              {...externalLinkProps(link.href)}
                            >
                              <NavLinkVisual link={link} />
                              {link.label}
                              {link.badge ? (
                                <span
                                  className={styles.listLinkBadge}
                                  aria-hidden="true"
                                >
                                  $
                                </span>
                              ) : null}
                            </a>
                          ))}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              );
            }

            return (
              <a key={item?.label} className={styles.navLink} href={item?.href}>
                {item?.label}
                {item?.hasMenu ? (
                  <ChevronDownIcon size={16} className={styles.navChevron} />
                ) : null}
              </a>
            );
          })}
        </div>

        <a className={styles.ctaButton} href={CTA_HREF}>
          {CTA_LABEL}
        </a>

        <button
          type="button"
          ref={toggleButtonRef}
          className={styles.menuToggle}
          aria-label={isMenuOpen ? MENU_CLOSE_LABEL : MENU_OPEN_LABEL}
          aria-expanded={isMenuOpen}
          aria-controls={menuId}
          onClick={handleToggleMenu}
        >
          {isMenuOpen ? <CloseIcon size={24} /> : <MenuIcon size={24} />}
        </button>
      </nav>

      <div
        id={productMenuId}
        ref={productPanelRef}
        className={`${styles.megaMenu} ${
          openDropdown === PRODUCT_LABEL ? styles.megaMenuOpen : ""
        }`}
        role="group"
        aria-label={`${PRODUCT_LABEL} features`}
        onMouseEnter={() => openDropdownMenu(PRODUCT_LABEL)}
        onMouseLeave={scheduleDropdownClose}
        onBlur={handleDropdownBlur}
      >
        <div className={styles.megaProductStack}>
          <div className={styles.megaInner}>
            {FEATURE_GROUPS.filter((group) => (group.row ?? 1) === 1).map((group) => (
              <div
                key={group.heading}
                className={`${styles.megaColumn} ${toneClassName(group.tone)} ${
                  group.columns === 2 ? styles.megaColumnWide : ""
                }`}
              >
                <p className={styles.megaHeading}>{group.heading}</p>
                <div
                  className={
                    group.columns === 2 ? styles.megaLinksTwoCol : styles.megaLinks
                  }
                >
                  {group.links.map((link) => (
                    <a
                      key={link.href}
                      className={styles.megaLink}
                      href={link.href}
                      onClick={closeDropdownMenu}
                    >
                      <span className={styles.megaLinkIcon}>
                        <link.Icon size={20} />
                      </span>
                      <span className={styles.megaLinkLabel}>{link.label}</span>
                    </a>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <div className={`${styles.megaInner} ${styles.megaRowBottom}`}>
            {FEATURE_GROUPS.filter((group) => group.row === 2).map((group) => (
              <div
                key={group.heading}
                className={`${styles.megaColumn} ${toneClassName(group.tone)}`}
              >
                <p className={styles.megaHeading}>{group.heading}</p>
                <div className={styles.megaLinks}>
                  {group.links.map((link) => (
                    <a
                      key={link.href}
                      className={styles.megaLink}
                      href={link.href}
                      onClick={closeDropdownMenu}
                    >
                      <span className={styles.megaLinkIcon}>
                        <link.Icon size={20} />
                      </span>
                      <span className={styles.megaLinkLabel}>{link.label}</span>
                    </a>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div
        id={solutionsMenuId}
        ref={solutionsPanelRef}
        className={`${styles.megaMenu} ${styles.megaMenuTwoCol} ${
          openDropdown === SOLUTIONS_LABEL ? styles.megaMenuOpen : ""
        }`}
        role="group"
        aria-label={`${SOLUTIONS_LABEL} pages`}
        onMouseEnter={() => openDropdownMenu(SOLUTIONS_LABEL)}
        onMouseLeave={scheduleDropdownClose}
        onBlur={handleDropdownBlur}
      >
        <div className={styles.megaProductStack}>
          <div className={`${styles.megaInner} ${styles.megaInnerTwoCol}`}>
            {solutionGroups
              .filter((group) => group.row === 1)
              .map((group) => (
                <div
                  key={group.id}
                  className={`${styles.megaColumn} ${toneClassName(group.tone)}`}
                >
                  <p className={styles.megaHeading}>{group.heading}</p>
                  <div className={styles.megaLinks}>
                    {group.links.map((solution) => {
                      const Icon = solution.Icon;
                      return (
                        <a
                          key={solution.slug}
                          className={styles.megaLink}
                          href={solution.href}
                          onClick={closeDropdownMenu}
                        >
                          <span className={styles.megaLinkIcon}>
                            <Icon size={20} />
                          </span>
                          <span className={styles.megaLinkText}>
                            <span className={styles.megaLinkLabel}>
                              {solution.navLabel}
                            </span>
                          </span>
                        </a>
                      );
                    })}
                  </div>
                </div>
              ))}
          </div>
          <div
            className={`${styles.megaInner} ${styles.megaInnerTwoCol} ${styles.megaRowBottom}`}
          >
            {solutionGroups
              .filter((group) => group.row === 2)
              .map((group) => (
                <div
                  key={group.id}
                  className={`${styles.megaColumn} ${toneClassName(group.tone)}`}
                >
                  <p className={styles.megaHeading}>{group.heading}</p>
                  <div className={styles.megaLinks}>
                    {group.links.map((solution) => {
                      const Icon = solution.Icon;
                      return (
                        <a
                          key={solution.slug}
                          className={styles.megaLink}
                          href={solution.href}
                          onClick={closeDropdownMenu}
                        >
                          <span className={styles.megaLinkIcon}>
                            <Icon size={20} />
                          </span>
                          <span className={styles.megaLinkText}>
                            <span className={styles.megaLinkLabel}>
                              {solution.navLabel}
                            </span>
                          </span>
                        </a>
                      );
                    })}
                  </div>
                </div>
              ))}
            <a
              className={`${styles.megaLink} ${styles.megaAllLink}`}
              href={SOLUTIONS_BASE_PATH}
              onClick={closeDropdownMenu}
            >
              {SOLUTIONS_ALL_LABEL}
            </a>
          </div>
        </div>
      </div>

      <div
        id={menuId}
        ref={mobileMenuRef}
        className={`${styles.mobileMenu} ${
          isMenuOpen ? styles.mobileMenuOpen : ""
        }`}
      >
        <nav className={styles.mobileMenuLinks} aria-label="Mobile">
          {NAV_ITEMS.map((item) => {
            if (item?.label === PRODUCT_LABEL) {
              return (
                <div key={item.label} className={styles.mobileNavGroup}>
                  <button
                    type="button"
                    className={`${styles.mobileNavLink} ${styles.mobileNavToggle}`}
                    aria-expanded={openMobileDropdown === PRODUCT_LABEL}
                    aria-controls={mobileProductId}
                    onClick={() => handleMobileDropdownToggle(PRODUCT_LABEL)}
                  >
                    {item.label}
                    <ChevronDownIcon
                      size={18}
                      className={`${styles.mobileNavChevron} ${
                        openMobileDropdown === PRODUCT_LABEL
                          ? styles.navChevronOpen
                          : ""
                      }`}
                    />
                  </button>

                  <div
                    id={mobileProductId}
                    className={`${styles.mobileSubMenu} ${
                      openMobileDropdown === PRODUCT_LABEL
                        ? styles.mobileSubMenuOpen
                        : ""
                    }`}
                  >
                    {FEATURE_GROUPS.map((group) => (
                      <div
                        key={group.heading}
                        className={`${styles.mobileSubGroup} ${toneClassName(
                          group.tone
                        )}`}
                      >
                        <p className={styles.mobileSubHeading}>
                          {group.heading}
                        </p>
                        {group.links.map((link) => (
                          <a
                            key={link.href}
                            className={styles.mobileSubLink}
                            href={link.href}
                            onClick={closeMenu}
                          >
                            <span className={styles.megaLinkIcon}>
                              <link.Icon size={18} />
                            </span>
                            <span className={styles.mobileSubLinkText}>
                              <span className={styles.mobileSubLinkLabel}>
                                {link.label}
                              </span>
                              <span className={styles.mobileSubLinkDesc}>
                                {link.description}
                              </span>
                            </span>
                          </a>
                        ))}
                      </div>
                    ))}
                  </div>
                </div>
              );
            }

            if (item?.label === SOLUTIONS_LABEL) {
              return (
                <div key={item.label} className={styles.mobileNavGroup}>
                  <button
                    type="button"
                    className={`${styles.mobileNavLink} ${styles.mobileNavToggle}`}
                    aria-expanded={openMobileDropdown === SOLUTIONS_LABEL}
                    aria-controls={mobileSolutionsId}
                    onClick={() => handleMobileDropdownToggle(SOLUTIONS_LABEL)}
                  >
                    {item.label}
                    <ChevronDownIcon
                      size={18}
                      className={`${styles.mobileNavChevron} ${
                        openMobileDropdown === SOLUTIONS_LABEL
                          ? styles.navChevronOpen
                          : ""
                      }`}
                    />
                  </button>

                  <div
                    id={mobileSolutionsId}
                    className={`${styles.mobileSubMenu} ${
                      openMobileDropdown === SOLUTIONS_LABEL
                        ? styles.mobileSubMenuOpen
                        : ""
                    }`}
                  >
                    {solutionGroups.map((group) => (
                      <div
                        key={group.id}
                        className={`${styles.mobileSubGroup} ${toneClassName(
                          group.tone
                        )}`}
                      >
                        <p className={styles.mobileSubHeading}>
                          {group.heading}
                        </p>
                        {group.links.map((solution) => {
                          const Icon = solution.Icon;
                          return (
                            <a
                              key={solution.slug}
                              className={styles.mobileSubLink}
                              href={solution.href}
                              onClick={closeMenu}
                            >
                              <span className={styles.megaLinkIcon}>
                                <Icon size={18} />
                              </span>
                              <span className={styles.mobileSubLinkText}>
                                <span className={styles.mobileSubLinkLabel}>
                                  {solution.navLabel}
                                </span>
                              </span>
                            </a>
                          );
                        })}
                      </div>
                    ))}
                    <a
                      className={styles.mobileListLink}
                      href={SOLUTIONS_BASE_PATH}
                      onClick={closeMenu}
                    >
                      {SOLUTIONS_ALL_LABEL}
                    </a>
                  </div>
                </div>
              );
            }

            if (item?.label === ASSETS_LABEL) {
              return (
                <div key={item.label} className={styles.mobileNavGroup}>
                  <button
                    type="button"
                    className={`${styles.mobileNavLink} ${styles.mobileNavToggle}`}
                    aria-expanded={openMobileDropdown === ASSETS_LABEL}
                    aria-controls={mobileAssetsId}
                    onClick={() => handleMobileDropdownToggle(ASSETS_LABEL)}
                  >
                    {item.label}
                    <ChevronDownIcon
                      size={18}
                      className={`${styles.mobileNavChevron} ${
                        openMobileDropdown === ASSETS_LABEL
                          ? styles.navChevronOpen
                          : ""
                      }`}
                    />
                  </button>

                  <div
                    id={mobileAssetsId}
                    className={`${styles.mobileSubMenu} ${
                      openMobileDropdown === ASSETS_LABEL
                        ? styles.mobileSubMenuOpen
                        : ""
                    }`}
                  >
                    {ASSET_LINKS.map((link) => (
                      <a
                        key={link.href}
                        className={styles.mobileListLink}
                        href={link.href}
                        onClick={closeMenu}
                      >
                        <NavLinkVisual link={link} />
                        {link.label}
                      </a>
                    ))}
                  </div>
                </div>
              );
            }

            if (item?.label === INTEGRATIONS_LABEL) {
              return (
                <div key={item.label} className={styles.mobileNavGroup}>
                  <button
                    type="button"
                    className={`${styles.mobileNavLink} ${styles.mobileNavToggle}`}
                    aria-expanded={openMobileDropdown === INTEGRATIONS_LABEL}
                    aria-controls={mobileIntegrationsId}
                    onClick={() =>
                      handleMobileDropdownToggle(INTEGRATIONS_LABEL)
                    }
                  >
                    {item.label}
                    <ChevronDownIcon
                      size={18}
                      className={`${styles.mobileNavChevron} ${
                        openMobileDropdown === INTEGRATIONS_LABEL
                          ? styles.navChevronOpen
                          : ""
                      }`}
                    />
                  </button>

                  <div
                    id={mobileIntegrationsId}
                    className={`${styles.mobileSubMenu} ${
                      openMobileDropdown === INTEGRATIONS_LABEL
                        ? styles.mobileSubMenuOpen
                        : ""
                    }`}
                  >
                    {INTEGRATION_GROUPS.map((group) => (
                      <div
                        key={group.heading}
                        className={styles.mobileSubGroup}
                      >
                        <p className={styles.mobileSubHeading}>
                          {group.heading}
                        </p>
                        {group.links.map((link) => (
                          <a
                            key={link.label}
                            className={styles.mobileListLink}
                            href={link.href}
                            onClick={closeMenu}
                          >
                            <NavLinkVisual link={link} />
                            {link.label}
                          </a>
                        ))}
                      </div>
                    ))}
                    <a
                      className={styles.mobileListLink}
                      href={INTEGRATIONS_INDEX_HREF}
                      onClick={closeMenu}
                    >
                      {INTEGRATIONS_ALL_LABEL}
                    </a>
                  </div>
                </div>
              );
            }

            if (item?.label === RESOURCES_LABEL) {
              return (
                <div key={item.label} className={styles.mobileNavGroup}>
                  <button
                    type="button"
                    className={`${styles.mobileNavLink} ${styles.mobileNavToggle}`}
                    aria-expanded={openMobileDropdown === RESOURCES_LABEL}
                    aria-controls={mobileResourcesId}
                    onClick={() => handleMobileDropdownToggle(RESOURCES_LABEL)}
                  >
                    {item.label}
                    <ChevronDownIcon
                      size={18}
                      className={`${styles.mobileNavChevron} ${
                        openMobileDropdown === RESOURCES_LABEL
                          ? styles.navChevronOpen
                          : ""
                      }`}
                    />
                  </button>

                  <div
                    id={mobileResourcesId}
                    className={`${styles.mobileSubMenu} ${
                      openMobileDropdown === RESOURCES_LABEL
                        ? styles.mobileSubMenuOpen
                        : ""
                    }`}
                  >
                    {RESOURCE_GROUPS.map((group) => (
                      <div key={group.heading} className={styles.mobileSubGroup}>
                        <p className={styles.mobileSubHeading}>
                          {group.heading}
                        </p>
                        {group.links.map((link) => (
                          <a
                            key={link.href}
                            className={styles.mobileListLink}
                            href={link.href}
                            onClick={closeMenu}
                            {...externalLinkProps(link.href)}
                          >
                            <NavLinkVisual link={link} />
                            {link.label}
                            {link.badge ? (
                              <span
                                className={styles.mobileListLinkBadge}
                                aria-hidden="true"
                              >
                                $
                              </span>
                            ) : null}
                          </a>
                        ))}
                      </div>
                    ))}
                  </div>
                </div>
              );
            }

            return (
              <a
                key={item?.label}
                className={styles.mobileNavLink}
                href={item?.href}
                onClick={closeMenu}
              >
                {item?.label}
              </a>
            );
          })}
        </nav>

        <a className={styles.mobileCta} href={CTA_HREF} onClick={closeMenu}>
          {CTA_LABEL}
        </a>
      </div>
    </header>
  );
}
