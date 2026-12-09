"use client";

import Image from "next/image";
import Link from "next/link";
import {
  useEffect,
  useId,
  useRef,
  useState,
  type FocusEvent as ReactFocusEvent,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import {
  ASSET_LINKS,
  ASSETS_LABEL,
  BRAND_MARK_SRC,
  BRAND_NAME,
  FEATURE_GROUPS,
  INTEGRATION_GROUPS,
  INTEGRATIONS_ALL_LABEL,
  INTEGRATIONS_INDEX_HREF,
  INTEGRATIONS_LABEL,
  MENU_CLOSE_LABEL,
  MENU_OPEN_LABEL,
  NAV_ITEMS,
  PRODUCT_LABEL,
  RESOURCE_GROUPS,
  RESOURCES_LABEL,
  SOLUTIONS_ALL_LABEL,
  SOLUTIONS_LABEL,
  buildSolutionGroups,
  externalLinkProps,
  type NavMenuGroup,
  type NavMenuLink,
  type SolutionGroup,
} from "@/components/home-2026/SiteNav";
import { ChevronDownIcon } from "@/components/home-2026/HeroIcons";
import { useSolutionSummaries } from "@/components/solutions-2026/SolutionsChrome";
import { analytics } from "@/lib/analytics/analytics-service";
import { AnalyticsEvents, AnalyticsSource } from "@/lib/analytics/events";
import { SOLUTIONS_BASE_PATH } from "@/lib/solutions/seed";
import { useAudience } from "../AudienceContext";
import { HERO_AUDIENCES } from "../content";
import { prefersReducedMotion } from "../primitives";
import s from "./V2Nav.module.css";

/* Every item, label, link and dropdown row comes from SiteNav's exported data,
   so this nav and the main site nav cannot drift. Only the look is v2's. */

/** Grace period before a hover-opened dropdown closes, so a diagonal move
    from the trigger into its card does not dismiss it. */
const HOVER_CLOSE_DELAY_MS = 150;

/** The breakpoint where the bar's links give way to the menu button. */
const DESKTOP_QUERY = "(min-width: 1024px)";

/** Hover opens dropdowns only with a mouse or trackpad. */
const FINE_POINTER_QUERY = "(hover: hover) and (pointer: fine)";

/** Focusable things inside a dropdown card or the phone panel. */
const FOCUSABLE = "a[href], button:not([disabled])";

/** How a dropdown card sits under its trigger and how wide it is. */
type PanelShape = "list" | "group" | "mega3" | "mega2";

/** One dropdown, with its desktop card and phone accordion contents. */
type Dropdown = {
  label: string;
  ariaLabel: string;
  shape: PanelShape;
  /** "end" anchors the card to the trigger's right edge (near the bar's end). */
  align: "start" | "end";
  desktop: ReactNode;
  mobile: ReactNode;
};

/** True when the media query matches. Safe on the server. */
function matches(query: string): boolean {
  try {
    return typeof window !== "undefined" && window.matchMedia(query).matches;
  } catch {
    return false;
  }
}

/** Joins class names, skipping empty ones. */
function cx(...names: Array<string | false | null | undefined>): string {
  return names.filter(Boolean).join(" ");
}

/** The leading visual of a row: brand logo, else stroke icon, else nothing. */
function RowVisual({ link, showIcon = true }: { link: NavMenuLink; showIcon?: boolean }) {
  try {
    if (link?.logo) {
      return <Image className={s.logo} src={link.logo} alt="" width={18} height={18} />;
    }
    if (link?.Icon) {
      const Icon = link.Icon;
      return (
        <span className={s.icon} aria-hidden="true">
          {showIcon ? <Icon size={16} /> : null}
        </span>
      );
    }
    return null;
  } catch {
    return null;
  }
}

/** A dropdown or panel row for a SiteNav menu link, with its "$" cue. */
function MenuRow({
  link,
  className,
  onNavigate,
  showIcon = true,
}: {
  link: NavMenuLink;
  className: string;
  onNavigate: () => void;
  showIcon?: boolean;
}) {
  try {
    return (
      <a className={className} href={link.href} onClick={onNavigate} {...externalLinkProps(link.href)}>
        <RowVisual link={link} showIcon={showIcon} />
        <span className={s.rowLabel}>{link.label}</span>
        {link.badge ? (
          <span className={s.badge} aria-hidden="true">
            $
          </span>
        ) : null}
      </a>
    );
  } catch {
    return null;
  }
}

/** Titled columns of menu links (Integrations, Resources). */
function LinkGroups({
  groups,
  gridClass,
  rowClass,
  onNavigate,
  showIcons = true,
}: {
  groups: readonly NavMenuGroup[];
  gridClass: string;
  rowClass: string;
  onNavigate: () => void;
  showIcons?: boolean;
}) {
  try {
    return (
      <div className={gridClass}>
        {groups.map((group) => (
          <div key={group.heading} className={s.column}>
            <p className={s.groupHeading}>{group.heading}</p>
            {group.links.map((link) => (
              <MenuRow
                key={`${group.heading}-${link.label}`}
                link={link}
                className={rowClass}
                onNavigate={onNavigate}
                showIcon={showIcons}
              />
            ))}
          </div>
        ))}
      </div>
    );
  } catch {
    return null;
  }
}

/** The Solutions columns (By agency / In-house web teams / By industry / By job). */
function SolutionColumns({
  groups,
  gridClass,
  rowClass,
  onNavigate,
  twoRow = false,
  showIcons = true,
}: {
  groups: readonly SolutionGroup[];
  gridClass: string;
  rowClass: string;
  onNavigate: () => void;
  twoRow?: boolean;
  showIcons?: boolean;
}) {
  const renderGroup = (group: SolutionGroup) => (
    <div key={group.id} className={s.column}>
      <p className={s.groupHeading}>{group.heading}</p>
      {group.links.map((solution) => {
        const Icon = solution.Icon;
        return (
          <a key={solution.slug} className={rowClass} href={solution.href} onClick={onNavigate}>
            <span className={s.icon} aria-hidden="true">
              {showIcons ? <Icon size={16} /> : null}
            </span>
            <span className={s.rowLabel}>{solution.navLabel}</span>
          </a>
        );
      })}
    </div>
  );

  try {
    if (!twoRow) {
      return <div className={gridClass}>{groups.map(renderGroup)}</div>;
    }
    const topGroups = groups.filter((group) => group.row === 1);
    const bottomGroups = groups.filter((group) => group.row === 2);
    return (
      <div className={s.productMega}>
        {topGroups.length > 0 ? <div className={gridClass}>{topGroups.map(renderGroup)}</div> : null}
        {bottomGroups.length > 0 ? (
          <div className={cx(gridClass, s.productRowBottom)}>{bottomGroups.map(renderGroup)}</div>
        ) : null}
      </div>
    );
  } catch {
    return null;
  }
}

/**
 * The v2 nav: the main site nav's items (Superflow logo, the Product,
 * Solutions, Formats, Integrations and Resources dropdowns, Demo, Pricing and
 * Get Started) in the design-tool canvas style.
 *
 * - A fixed bar, clear over the hero. Once the page starts scrolling it gains
 *   a slightly see-through page-colored fill and a 1px hairline (background
 *   and border fade only; nothing moves).
 * - Dropdowns are glass cards that open from their trigger: opacity and 4px of
 *   rise, 160ms ease-out. Click, Enter or Space toggles; ArrowDown opens and
 *   moves into the card; Escape closes and returns focus to the trigger;
 *   focus or a press leaving the item closes it. Hover opens only on a mouse.
 * - Below 1024px a menu button opens a full-height panel with the same
 *   accordions as SiteNav's phone menu. Focus moves in, stays inside while it
 *   is open, and returns to the button on Escape.
 * - Every color is a `--v2-*` token, so the bar follows the page's dark flip.
 *
 * Render it first inside V2Root. The hero clears it with `--v2-nav-h`.
 */
/** Minimum top clearance under the fixed navbar when scrolling to #hero-scan (px). */
const HERO_SCROLL_CLEARANCE = 88;

/** Top nav links, omitting the duplicate text Demo link now that Book demo is a primary navbar button. */
const V2_NAV_ITEMS = NAV_ITEMS.filter((item) => item.label !== "Demo");

export default function V2Nav() {
  const { audienceId } = useAudience();
  const activeAudience = HERO_AUDIENCES.find((item) => item.id === audienceId) ?? HERO_AUDIENCES[0];
  const solutionGroups = buildSolutionGroups(useSolutionSummaries());
  const [isScrolled, setIsScrolled] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [openAccordion, setOpenAccordion] = useState<string | null>(null);

  const baseId = useId();
  const menuId = `${baseId}-menu`;
  const headerRef = useRef<HTMLElement | null>(null);
  const sentinelRef = useRef<HTMLSpanElement | null>(null);
  const toggleRef = useRef<HTMLButtonElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const closeTimerRef = useRef<number | null>(null);
  const focusRafRef = useRef<number>(0);
  /* Set when the open dropdown was opened by hover, so a click on its trigger
     pins it open instead of closing it straight away. */
  const openedByHoverRef = useRef(false);
  /* Set by ArrowDown on a trigger: focus the card's first row once it opens. */
  const focusFirstRef = useRef(false);
  /* The open dropdown, current even before React re-renders. */
  const openRef = useRef<string | null>(null);

  const triggerId = (label: string) => `${baseId}-trigger-${label.toLowerCase()}`;
  const cardId = (label: string) => `${baseId}-card-${label.toLowerCase()}`;
  const accordionId = (label: string) => `${baseId}-accordion-${label.toLowerCase()}`;

  useEffect(() => {
    return () => {
      if (focusRafRef.current) {
        window.cancelAnimationFrame(focusRafRef.current);
        focusRafRef.current = 0;
      }
    };
  }, []);

  function handleDemoClick(closeMenu = false) {
    if (closeMenu) closeMobileMenu();
    try {
      analytics.trackEvent(AnalyticsEvents.BOOK_DEMO_CLICKED, {
        audience: audienceId,
        source: AnalyticsSource.NAVBAR,
      });
    } catch {
      // Analytics errors must never block navigation.
    }
  }

  function handleScanClick(event: ReactMouseEvent<HTMLAnchorElement>, closeMenu = false) {
    if (closeMenu) closeMobileMenu();
    try {
      analytics.trackEvent(AnalyticsEvents.NAV_CTA_CLICKED, {
        audience: audienceId,
        source: AnalyticsSource.NAVBAR,
      });
    } catch {
      // Analytics errors must never block navigation.
    }

    const target = document.getElementById("hero-scan");
    if (!target) return;
    event.preventDefault();

    const reduced = prefersReducedMotion();
    const rect = target.getBoundingClientRect();
    const armedTrack = target.closest<HTMLElement>("[data-armed]");
    const sticky = armedTrack?.firstElementChild as HTMLElement | null;

    let top: number;
    if (armedTrack && sticky) {
      const trackTop = window.scrollY + armedTrack.getBoundingClientRect().top;
      const offsetInSticky = rect.top - sticky.getBoundingClientRect().top;
      const maxUnscannedScroll = trackTop + Math.max(0, sticky.offsetHeight - window.innerHeight);
      const desiredTop = Math.max(
        0,
        trackTop + offsetInSticky - Math.max(HERO_SCROLL_CLEARANCE, (window.innerHeight - rect.height) / 2),
      );
      top = Math.min(desiredTop, maxUnscannedScroll);
    } else {
      top = Math.max(
        0,
        window.scrollY + rect.top - Math.max(HERO_SCROLL_CLEARANCE, (window.innerHeight - rect.height) / 2),
      );
    }

    const targetTop = Math.round(top);
    window.scrollTo({ top: targetTop, behavior: reduced ? "auto" : "smooth" });

    const input = target.querySelector<HTMLInputElement>("input");
    if (!input) return;

    const canFocusNow = () => {
      const style = window.getComputedStyle(input);
      return style.visibility !== "hidden" && style.display !== "none";
    };

    if (focusRafRef.current) {
      window.cancelAnimationFrame(focusRafRef.current);
      focusRafRef.current = 0;
    }

    if ((reduced || Math.abs(window.scrollY - targetTop) <= 8) && canFocusNow()) {
      input.focus({ preventScroll: true });
      return;
    }

    let started: number | null = null;
    const pollFocus = (now: number) => {
      if (started === null) started = now;
      const arrived = Math.abs(window.scrollY - targetTop) <= 8;
      if (arrived && canFocusNow()) {
        input.focus({ preventScroll: true });
        focusRafRef.current = 0;
        return;
      }
      if (now - started > 1800) {
        if (Math.abs(window.scrollY - targetTop) <= 80 && canFocusNow()) {
          input.focus({ preventScroll: true });
        }
        focusRafRef.current = 0;
        return;
      }
      focusRafRef.current = window.requestAnimationFrame(pollFocus);
    };
    focusRafRef.current = window.requestAnimationFrame(pollFocus);
  }

  /* ------------------------------------------------------------- scrolled */

  /* A tiny sentinel at the top of the page: once it leaves the viewport the
     hero has started scrolling. One observer, no scroll handler. */
  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel || typeof IntersectionObserver === "undefined") return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        try {
          const entry = entries[entries.length - 1];
          if (entry) setIsScrolled(!entry.isIntersecting);
        } catch {
          setIsScrolled(false);
        }
      },
      { threshold: 0 },
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, []);

  /* ------------------------------------------------------------ dropdowns */

  /** Sets the open dropdown and mirrors it in a ref, which handlers read so a
      click that follows a hover in the same frame sees the latest value. */
  function setOpen(label: string | null) {
    openRef.current = label;
    setOpenDropdown(label);
  }

  function clearCloseTimer() {
    try {
      if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    } finally {
      closeTimerRef.current = null;
    }
  }

  function openMenu(label: string, byHover: boolean) {
    clearCloseTimer();
    openedByHoverRef.current = byHover;
    setOpen(label);
  }

  function closeDropdown() {
    clearCloseTimer();
    openedByHoverRef.current = false;
    setOpen(null);
  }

  function handleTriggerClick(label: string) {
    try {
      clearCloseTimer();
      /* A mouse click lands right after the hover that opened the card: keep
         it open (pinned) rather than closing it under the pointer. */
      if (openRef.current === label && openedByHoverRef.current) {
        openedByHoverRef.current = false;
        return;
      }
      openedByHoverRef.current = false;
      setOpen(openRef.current === label ? null : label);
    } catch {
      setOpen(null);
    }
  }

  function handleItemPointerEnter(event: ReactPointerEvent<HTMLDivElement>, label: string) {
    if (event.pointerType !== "mouse" || !matches(FINE_POINTER_QUERY)) return;
    if (openRef.current === label) {
      clearCloseTimer();
      return;
    }
    openMenu(label, true);
  }

  function handleItemPointerLeave(event: ReactPointerEvent<HTMLDivElement>) {
    if (event.pointerType !== "mouse" || !matches(FINE_POINTER_QUERY)) return;
    clearCloseTimer();
    closeTimerRef.current = window.setTimeout(() => {
      closeTimerRef.current = null;
      openedByHoverRef.current = false;
      setOpen(null);
    }, HOVER_CLOSE_DELAY_MS);
  }

  /** Close when focus moves out of the trigger and its card. */
  function handleItemBlur(event: ReactFocusEvent<HTMLDivElement>) {
    try {
      const next = event.relatedTarget as Node | null;
      if (next && !event.currentTarget.contains(next)) closeDropdown();
    } catch {
      setOpen(null);
    }
  }

  function handleTriggerKeyDown(event: ReactKeyboardEvent<HTMLButtonElement>, label: string) {
    if (event.key !== "ArrowDown") return;
    event.preventDefault();
    focusFirstRef.current = true;
    if (openDropdown === label) {
      focusRow(label, 0);
      focusFirstRef.current = false;
    } else {
      openMenu(label, false);
    }
  }

  /** Focus a row of an open card by index; negative counts from the end. */
  function focusRow(label: string, index: number) {
    try {
      const rows = Array.from(document.getElementById(cardId(label))?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? []);
      if (rows.length === 0) return;
      rows[(index + rows.length) % rows.length]?.focus();
    } catch {
      /* focus is an enhancement */
    }
  }

  /** ArrowUp and ArrowDown move between a card's rows; Home and End jump. */
  function handleCardKeyDown(event: ReactKeyboardEvent<HTMLDivElement>, label: string) {
    try {
      const rows = Array.from(event.currentTarget.querySelectorAll<HTMLElement>(FOCUSABLE));
      const at = rows.indexOf(document.activeElement as HTMLElement);
      let next = -1;
      if (event.key === "ArrowDown") next = at + 1;
      else if (event.key === "ArrowUp") next = at - 1;
      else if (event.key === "Home") next = 0;
      else if (event.key === "End") next = rows.length - 1;
      else return;
      event.preventDefault();
      if (event.key === "ArrowUp" && at <= 0) {
        document.getElementById(triggerId(label))?.focus();
        return;
      }
      focusRow(label, next);
    } catch {
      /* focus is an enhancement */
    }
  }

  /* ArrowDown on a closed trigger: move into the card once it is visible. */
  useEffect(() => {
    if (!openDropdown || !focusFirstRef.current) return;
    focusFirstRef.current = false;
    focusRow(openDropdown, 0);
    // focusRow only reads the DOM by id.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openDropdown]);

  /* While a dropdown is open: Escape closes it (focus goes back to its trigger
     if it was inside), and a press outside every nav item closes it. */
  useEffect(() => {
    if (!openDropdown) return undefined;
    const label = openDropdown;

    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      const trigger = document.getElementById(triggerId(label));
      const item = trigger?.parentElement;
      const focusInside = Boolean(item && document.activeElement && item.contains(document.activeElement));
      closeDropdown();
      if (focusInside) trigger?.focus();
    }

    function onPointerDown(event: PointerEvent) {
      const target = event.target as Element | null;
      if (target && !target.closest?.("[data-v2-nav-item]")) closeDropdown();
    }

    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
    // The handlers only read ids and call stable setters.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openDropdown]);

  /* No timer outlives the nav. */
  useEffect(
    () => () => {
      if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    },
    [],
  );

  /* ----------------------------------------------------------- phone menu */

  function closeMobileMenu() {
    setIsMenuOpen(false);
    setOpenAccordion(null);
  }

  function handleToggleMenu() {
    if (isMenuOpen) closeMobileMenu();
    else {
      closeDropdown();
      setIsMenuOpen(true);
    }
  }

  function handleAccordionToggle(label: string) {
    setOpenAccordion((current) => (current === label ? null : label));
  }

  /* While the panel is open, as SiteNav: the page behind does not scroll,
     focus moves to the first row, Escape closes it and returns focus to the
     button, and a press outside the bar closes it. Better than SiteNav: Tab
     stays inside the bar and the panel, and growing past 1024px closes it. */
  useEffect(() => {
    if (!isMenuOpen) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    try {
      panelRef.current?.querySelector<HTMLElement>(FOCUSABLE)?.focus();
    } catch {
      /* focus is an enhancement */
    }

    function onKeyDown(event: KeyboardEvent) {
      try {
        if (event.key === "Escape") {
          closeMobileMenu();
          toggleRef.current?.focus();
          return;
        }
        if (event.key !== "Tab" || !headerRef.current) return;
        const focusables = Array.from(headerRef.current.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
          (element) =>
            element.tabIndex >= 0 &&
            element.getClientRects().length > 0 &&
            window.getComputedStyle(element).visibility !== "hidden",
        );
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (!first || !last) return;
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      } catch {
        closeMobileMenu();
      }
    }

    function onPointerDown(event: PointerEvent) {
      const target = event.target as Node | null;
      if (target && headerRef.current && !headerRef.current.contains(target)) closeMobileMenu();
    }

    let desktop: MediaQueryList | null = null;
    function onDesktop(event: MediaQueryListEvent) {
      if (event.matches) closeMobileMenu();
    }
    try {
      desktop = window.matchMedia(DESKTOP_QUERY);
      desktop.addEventListener("change", onDesktop);
    } catch {
      desktop = null;
    }

    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
      desktop?.removeEventListener("change", onDesktop);
    };
    // closeMobileMenu only calls stable setters.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isMenuOpen]);

  /* ------------------------------------------------------------- contents */

  const dropdowns: Dropdown[] = [
    {
      label: PRODUCT_LABEL,
      ariaLabel: `${PRODUCT_LABEL} features`,
      shape: "mega3",
      align: "start",
      desktop: (
        <div className={s.productMega}>
          <div className={s.grid3}>
            {FEATURE_GROUPS.filter((group) => (group.row ?? 1) === 1).map((group) => (
              <div
                key={group.heading}
                className={cx(s.column, group.columns === 2 && s.columnSpan2)}
              >
                <p className={s.groupHeading}>{group.heading}</p>
                <div className={group.columns === 2 ? s.subGrid2 : s.subList}>
                  {group.links.map((link) => (
                    <a key={link.href} className={s.row} href={link.href} onClick={closeDropdown}>
                      <span className={s.icon} aria-hidden="true">
                        {openDropdown === PRODUCT_LABEL ? <link.Icon size={16} /> : null}
                      </span>
                      <span className={s.rowLabel}>{link.label}</span>
                    </a>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <div className={cx(s.grid3, s.productRowBottom)}>
            {FEATURE_GROUPS.filter((group) => group.row === 2).map((group) => (
              <div key={group.heading} className={s.column}>
                <p className={s.groupHeading}>{group.heading}</p>
                <div className={s.subList}>
                  {group.links.map((link) => (
                    <a key={link.href} className={s.row} href={link.href} onClick={closeDropdown}>
                      <span className={s.icon} aria-hidden="true">
                        {openDropdown === PRODUCT_LABEL ? <link.Icon size={16} /> : null}
                      </span>
                      <span className={s.rowLabel}>{link.label}</span>
                    </a>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      ),
      mobile: FEATURE_GROUPS.map((group) => (
        <div key={group.heading} className={s.column}>
          <p className={s.groupHeading}>{group.heading}</p>
          {group.links.map((link) => (
            <a key={link.href} className={s.mRow} href={link.href} onClick={closeMobileMenu}>
              <span className={s.icon} aria-hidden="true">
                <link.Icon size={18} />
              </span>
              <span className={s.mRowText}>
                <span className={s.rowLabel}>{link.label}</span>
                <span className={s.mRowDesc}>{link.description}</span>
              </span>
            </a>
          ))}
        </div>
      )),
    },
    {
      label: SOLUTIONS_LABEL,
      ariaLabel: `${SOLUTIONS_LABEL} pages`,
      shape: "mega2",
      align: "start",
      desktop: (
        <>
          <SolutionColumns
            groups={solutionGroups}
            gridClass={s.grid2}
            rowClass={s.row}
            onNavigate={closeDropdown}
            twoRow
            showIcons={openDropdown === SOLUTIONS_LABEL}
          />
          <a className={cx(s.row, s.allRow)} href={SOLUTIONS_BASE_PATH} onClick={closeDropdown}>
            <span className={s.rowLabel}>{SOLUTIONS_ALL_LABEL}</span>
          </a>
        </>
      ),
      mobile: (
        <>
          <SolutionColumns groups={solutionGroups} gridClass={s.mStack} rowClass={s.mRow} onNavigate={closeMobileMenu} />
          <a className={cx(s.mRow, s.mAllRow)} href={SOLUTIONS_BASE_PATH} onClick={closeMobileMenu}>
            <span className={s.rowLabel}>{SOLUTIONS_ALL_LABEL}</span>
          </a>
        </>
      ),
    },
    {
      label: ASSETS_LABEL,
      ariaLabel: `${ASSETS_LABEL} links`,
      shape: "list",
      align: "start",
      desktop: ASSET_LINKS.map((link) => (
        <MenuRow
          key={link.href}
          link={link}
          className={s.row}
          onNavigate={closeDropdown}
          showIcon={openDropdown === ASSETS_LABEL}
        />
      )),
      mobile: (
        <div className={s.column}>
          {ASSET_LINKS.map((link) => (
            <MenuRow key={link.href} link={link} className={s.mRow} onNavigate={closeMobileMenu} />
          ))}
        </div>
      ),
    },
    {
      label: INTEGRATIONS_LABEL,
      ariaLabel: `${INTEGRATIONS_LABEL} categories`,
      shape: "group",
      align: "start",
      desktop: (
        <>
          <LinkGroups
            groups={INTEGRATION_GROUPS}
            gridClass={s.grid2}
            rowClass={s.row}
            onNavigate={closeDropdown}
            showIcons={openDropdown === INTEGRATIONS_LABEL}
          />
          <a className={cx(s.row, s.allRow)} href={INTEGRATIONS_INDEX_HREF} onClick={closeDropdown}>
            <span className={s.rowLabel}>{INTEGRATIONS_ALL_LABEL}</span>
          </a>
        </>
      ),
      mobile: (
        <>
          <LinkGroups groups={INTEGRATION_GROUPS} gridClass={s.mStack} rowClass={s.mRow} onNavigate={closeMobileMenu} />
          <a className={cx(s.mRow, s.mAllRow)} href={INTEGRATIONS_INDEX_HREF} onClick={closeMobileMenu}>
            <span className={s.rowLabel}>{INTEGRATIONS_ALL_LABEL}</span>
          </a>
        </>
      ),
    },
    {
      label: RESOURCES_LABEL,
      ariaLabel: `${RESOURCES_LABEL} links`,
      shape: "group",
      align: "end",
      desktop: (
        <LinkGroups
          groups={RESOURCE_GROUPS}
          gridClass={s.grid2}
          rowClass={s.row}
          onNavigate={closeDropdown}
          showIcons={openDropdown === RESOURCES_LABEL}
        />
      ),
      mobile: <LinkGroups groups={RESOURCE_GROUPS} gridClass={s.mStack} rowClass={s.mRow} onNavigate={closeMobileMenu} />,
    },
  ];

  const dropdownFor = (label: string) => dropdowns.find((dropdown) => dropdown.label === label) ?? null;

  /* ---------------------------------------------------------------- render */

  try {
    return (
      <>
        {/* Leaves the viewport as soon as the page scrolls 8px. */}
        <span ref={sentinelRef} className={s.sentinel} aria-hidden="true" />

        <header
          ref={headerRef}
          className={cx(s.header, isScrolled && s.scrolled, isMenuOpen && s.menuOpen)}
          data-v2-nav=""
        >
          <nav className={s.bar} aria-label="Primary">
            <Link className={s.brand} href="/" aria-label={`${BRAND_NAME} home`} onClick={closeMobileMenu}>
              <Image className={s.mark} src={BRAND_MARK_SRC} alt="" width={20} height={19} loading="eager" />
              <span>{BRAND_NAME}</span>
            </Link>

            <ul className={s.links}>
              {V2_NAV_ITEMS.map((item) => {
                const dropdown = item.hasMenu ? dropdownFor(item.label) : null;
                if (!dropdown) {
                  return (
                    <li key={item.label} className={s.item}>
                      <a className={s.link} href={item.href}>
                        {item.label}
                      </a>
                    </li>
                  );
                }
                const isOpen = openDropdown === dropdown.label;
                return (
                  <li key={item.label} className={s.itemWrap}>
                    <div
                      className={s.item}
                      data-v2-nav-item=""
                      onPointerEnter={(event) => handleItemPointerEnter(event, dropdown.label)}
                      onPointerLeave={handleItemPointerLeave}
                      onBlur={handleItemBlur}
                    >
                      <button
                        type="button"
                        id={triggerId(dropdown.label)}
                        className={cx(s.link, s.trigger)}
                        aria-expanded={isOpen}
                        aria-controls={cardId(dropdown.label)}
                        onClick={() => handleTriggerClick(dropdown.label)}
                        onKeyDown={(event) => handleTriggerKeyDown(event, dropdown.label)}
                      >
                        {dropdown.label}
                        <ChevronDownIcon size={14} className={s.chevron} />
                      </button>
                      <div
                        id={cardId(dropdown.label)}
                        className={cx(s.card, s[dropdown.shape], dropdown.align === "end" && s.alignEnd, isOpen && s.cardOpen)}
                        role="group"
                        aria-label={dropdown.ariaLabel}
                        onKeyDown={(event) => handleCardKeyDown(event, dropdown.label)}
                      >
                        {dropdown.desktop}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>

            <div className={s.end}>
              <Link
                href={activeAudience.demoHref}
                className={s.ctaDemo}
                onClick={() => handleDemoClick(false)}
                tabIndex={isMenuOpen ? -1 : undefined}
              >
                Book demo
              </Link>
              <Link
                href="/#hero-scan"
                className={s.ctaScan}
                onClick={(event) => handleScanClick(event, false)}
                tabIndex={isMenuOpen ? -1 : undefined}
              >
                Scan free
              </Link>
              <button
                type="button"
                ref={toggleRef}
                className={s.toggle}
                aria-label={isMenuOpen ? MENU_CLOSE_LABEL : MENU_OPEN_LABEL}
                aria-expanded={isMenuOpen}
                aria-controls={menuId}
                onClick={handleToggleMenu}
              >
                <span className={s.toggleLine} aria-hidden="true" />
                <span className={s.toggleLine} aria-hidden="true" />
              </button>
            </div>
          </nav>

          <div id={menuId} ref={panelRef} className={cx(s.panel, isMenuOpen && s.panelOpen)}>
            {isMenuOpen ? (
              <>
                <nav className={s.panelNav} aria-label="Mobile">
                  <ul className={s.panelList}>
                    {V2_NAV_ITEMS.map((item) => {
                      const dropdown = item.hasMenu ? dropdownFor(item.label) : null;
                      if (!dropdown) {
                        return (
                          <li key={item.label} className={s.panelItem}>
                            <a className={s.panelLink} href={item.href} onClick={closeMobileMenu}>
                              {item.label}
                            </a>
                          </li>
                        );
                      }
                      const isOpen = openAccordion === dropdown.label;
                      return (
                        <li key={item.label} className={s.panelItem}>
                          <button
                            type="button"
                            className={cx(s.panelLink, s.panelToggle)}
                            aria-expanded={isOpen}
                            aria-controls={accordionId(dropdown.label)}
                            onClick={() => handleAccordionToggle(dropdown.label)}
                          >
                            {dropdown.label}
                            <ChevronDownIcon size={18} className={s.chevron} />
                          </button>
                          <div id={accordionId(dropdown.label)} className={s.accordion} hidden={!isOpen}>
                            {isOpen ? dropdown.mobile : null}
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </nav>
                <div className={s.panelFoot}>
                  <Link href={activeAudience.demoHref} className={s.ctaDemo} onClick={() => handleDemoClick(true)}>
                    Book demo
                  </Link>
                  <Link href="/#hero-scan" className={s.ctaScan} onClick={(event) => handleScanClick(event, true)}>
                    Scan free
                  </Link>
                </div>
              </>
            ) : null}
          </div>
        </header>
      </>
    );
  } catch {
    return null;
  }
}
