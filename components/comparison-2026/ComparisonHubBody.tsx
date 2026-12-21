import { Fragment } from "react";
import Image from "next/image";
import Link from "next/link";

import SiteNav from "@/components/home-2026/SiteNav";
import SiteFooter from "@/components/home-2026/SiteFooter";

import styles from "./comparison.module.css";
import { getToolLogosFromSlug } from "./toolLogos";
import type { ComparisonHubDoc, ComparisonHubItem } from "./types";
import { toInternalHref } from "@/lib/links";

// Promoted from /preview/comparison and /preview/alternative - the 2026
// templates now serve at the root paths and the previews redirect here.
const BASE_PATH = "/comparisons";
const ALTERNATIVES_BASE_PATH = "/alternative";

/**
 * Detail-page base path for a hub item; alternatives listicles live under
 * their own route.
 */
function itemBasePath(itemType: ComparisonHubItem["_type"]): string {
  try {
    return itemType === "comparisonPreviewAlternativesPage"
      ? ALTERNATIVES_BASE_PATH
      : BASE_PATH;
  } catch {
    return BASE_PATH;
  }
}

/** Hub group definitions, in render order. */
const HUB_GROUPS: readonly {
  type: ComparisonHubItem["_type"];
  heading: string;
  lead: string;
}[] = [
  {
    type: "comparisonPreviewVsPage",
    heading: "Superflow vs the field",
    lead: "Head-to-head pages: one competitor, eight dimensions, every claim dated.",
  },
  {
    type: "comparisonPreviewAlternativesPage",
    heading: "Alternatives, ranked honestly",
    lead: "The switcher listicles: the best options per tool, including one reason to stay.",
  },
  {
    type: "comparisonPreviewArbiterPage",
    heading: "Tool vs tool",
    lead: "Neutral comparisons between two third-party tools. We publish; we don't compete above the disclosure line.",
  },
];

/** A hub group whose pages are written in code, not Sanity. */
export type ComparisonHubExtraGroup = {
  id: string;
  heading: string;
  lead: string;
  /** Render this group right after the Sanity group of this class. */
  after?: ComparisonHubItem["_type"];
  items: { id: string; title: string; href: string; blurb?: string }[];
};

/** The logos a hub card's slug names, e.g. both tools in "superflow-vs-oh-dear". */
function HubCardLogos({ slug }: { slug?: string }) {
  try {
    const logoSrcs = getToolLogosFromSlug(slug);
    if (logoSrcs.length === 0) {
      return null;
    }
    return (
      <span className={styles.hubCardLogos}>
        {logoSrcs.map((src) => (
          <Image
            key={src}
            src={src}
            alt=""
            aria-hidden="true"
            width={22}
            height={22}
            className={styles.toolLogo}
            unoptimized
          />
        ))}
      </span>
    );
  } catch {
    return null;
  }
}

/**
 * One code-written group: the same heading, lead and cards as a Sanity group.
 */
function ExtraGroup({ group }: { group: ComparisonHubExtraGroup }) {
  try {
    if (!group?.items?.length) {
      return null;
    }
    return (
      <div id={group.id}>
        <h2 className={styles.hubGroupHeading}>{group.heading}</h2>
        <p className={styles.hubGroupLead}>{group.lead}</p>
        <ul className={styles.hubGrid}>
          {group.items.map((item) => (
            <li key={item.id}>
              <Link className={styles.hubCard} href={item.href}>
                <HubCardLogos slug={item.href.split("/").pop()} />
                <p className={styles.hubCardTitle}>{item.title}</p>
                {item.blurb ? (
                  <p className={styles.hubCardBlurb}>{item.blurb}</p>
                ) : null}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    );
  } catch {
    return null;
  }
}

/**
 * The comparison hub body: a compact gradient hero plus the catalog of
 * published preview pages, grouped by class. `visibleTypes` limits which
 * groups render (the alternatives class gets its own hub); `heroOverride`
 * replaces the doc's hero copy on hubs without their own Sanity doc;
 * `crossLinks` renders pointer pills to sibling hubs; `extraGroups` adds
 * groups of pages written in code.
 */
export default function ComparisonHubBody({
  doc,
  items,
  visibleTypes,
  heroOverride,
  crossLinks,
  extraGroups,
}: {
  doc: ComparisonHubDoc | null;
  items: ComparisonHubItem[];
  visibleTypes?: ComparisonHubItem["_type"][];
  heroOverride?: { kicker?: string; headline?: string; subhead?: string };
  crossLinks?: { label: string; href: string }[];
  extraGroups?: ComparisonHubExtraGroup[];
}) {
  const kicker = heroOverride?.kicker ?? doc?.kicker;
  const headline =
    heroOverride?.headline ?? doc?.headline ?? "Comparisons, done honestly.";
  const subhead = heroOverride?.subhead ?? doc?.subhead;
  const groups = HUB_GROUPS.filter(
    (group) => !visibleTypes || visibleTypes.includes(group.type),
  );
  const groupTypes = new Set(groups.map((group) => group.type));
  // An extra group with no anchor, or one whose anchor group is not shown
  // here, goes after the last Sanity group.
  const trailingExtras = (extraGroups ?? []).filter(
    (extra) => !extra.after || !groupTypes.has(extra.after),
  );

  return (
    <div className={styles.page}>
      <SiteNav />

      <header className={styles.hero}>
        <div className={styles.heroInner}>
          {kicker ? <p className={styles.heroKicker}>{kicker}</p> : null}
          <h1 className={styles.heroHeadline}>{headline}</h1>
          {subhead ? <p className={styles.heroSecondary}>{subhead}</p> : null}
        </div>
        <div className={styles.heroFade} aria-hidden="true" />
      </header>

      <section className={styles.section}>
        {groups.map((group) => {
          const groupItems = (items ?? []).filter(
            (item) => item?._type === group.type,
          );
          const extrasAfter = (extraGroups ?? [])
            .filter((extra) => extra.after === group.type)
            .map((extra) => <ExtraGroup key={extra.id} group={extra} />);
          if (groupItems.length === 0) {
            return extrasAfter.length > 0 ? (
              <Fragment key={group.type}>{extrasAfter}</Fragment>
            ) : null;
          }
          return (
            <Fragment key={group.type}>
              <div>
                <h2 className={styles.hubGroupHeading}>{group.heading}</h2>
                <p className={styles.hubGroupLead}>{group.lead}</p>
                <ul className={styles.hubGrid}>
                  {groupItems.map((item) => {
                    const logoSrcs = getToolLogosFromSlug(item.slug);
                    return (
                      <li key={item._id}>
                        <Link
                          className={styles.hubCard}
                          href={`${itemBasePath(item._type)}/${item.slug}`}
                        >
                          {logoSrcs.length > 0 ? (
                            <span className={styles.hubCardLogos}>
                              {logoSrcs.map((src) => (
                                <Image
                                  key={src}
                                  src={src}
                                  alt=""
                                  aria-hidden="true"
                                  width={22}
                                  height={22}
                                  className={styles.toolLogo}
                                  unoptimized
                                />
                              ))}
                            </span>
                          ) : null}
                          <p className={styles.hubCardTitle}>{item.title}</p>
                          {item?.metaDescription ? (
                            <p className={styles.hubCardBlurb}>
                              {item.metaDescription}
                            </p>
                          ) : null}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
              {extrasAfter}
            </Fragment>
          );
        })}

        {trailingExtras.map((extra) => (
          <ExtraGroup key={extra.id} group={extra} />
        ))}

        {crossLinks && crossLinks.length > 0 ? (
          <ul className={styles.relatedList}>
            {crossLinks.map((link) => (
              <li key={link.href} className={styles.relatedItem}>
                <Link href={toInternalHref(link.href) ?? "#"}>
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        ) : null}
      </section>

      <SiteFooter />
    </div>
  );
}
