"use client";

import { useId, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { analytics } from "@/lib/analytics/analytics-service";
import { AnalyticsEvents } from "@/lib/analytics/events";
import {
  BUILD_VS_BUY_PATH,
  DEFAULT_PART_GROUP,
  PARTS,
  PARTS_SECTION,
  PART_COUNT,
  PART_GROUPS,
  PROTOTYPE_PART_COUNT,
  partCountLabel,
  type Part,
  type PartGroupId,
} from "./content";
import PartIcon from "./PartIcon";
import s from "./BuildVsBuy.module.css";

/** Each group's parts, worked out once: the lists never change. */
const PARTS_BY_GROUP: Readonly<Record<PartGroupId, readonly Part[]>> = {
  checks: PARTS.filter((part) => part.group === "checks"),
  infrastructure: PARTS.filter((part) => part.group === "infrastructure"),
  upkeep: PARTS.filter((part) => part.group === "upkeep"),
  product: PARTS.filter((part) => part.group === "product"),
};

/**
 * The cursor palette from the home page, in the order the parts take it. Each
 * part keeps one color in both places it shows: its cell in the map and its
 * icon on its card.
 */
const HUES = [
  "var(--v2-c-violet)",
  "var(--v2-c-teal)",
  "var(--v2-c-orange)",
  "var(--v2-c-green)",
  "var(--v2-c-pink)",
  "var(--v2-c-sky)",
  "var(--v2-c-yellow)",
] as const;

/** Each part's color, by its place in the full list, so neighbors never match. */
const PART_HUE: Readonly<Record<string, string>> = Object.fromEntries(
  PARTS.map((part, index) => [part.id, HUES[index % HUES.length]]),
);

/**
 * The parts as a map and a set of cards.
 *
 * The map is one strip of cells, one per part, cut into the four groups, each group as
 * wide as its share of the parts, so the checks read as a small slice of the
 * whole before any text is read. Each group is a tab; its parts show below as
 * cards with an icon and one line for each side. A part's cell and its icon
 * share a color; the selected group's cells show at full strength.
 *
 * Every panel is in the HTML and the unselected ones are `hidden`, so the
 * page reads the same without JavaScript and to a crawler. Motion: a newly
 * shown panel's cards fade up 30ms apart (CSS, starts when the panel is
 * displayed); the map's colors ease over 160ms.
 */
export default function PartsExplorer() {
  const [selected, setSelected] = useState<PartGroupId>(DEFAULT_PART_GROUP);
  const baseId = useId();
  const tabRefs = useRef<Partial<Record<PartGroupId, HTMLButtonElement | null>>>({});

  function choose(next: PartGroupId) {
    try {
      if (next === selected) return;
      setSelected(next);
      analytics.trackEvent(AnalyticsEvents.CTA_CLICK, {
        source: "parts-map",
        page: BUILD_VS_BUY_PATH,
        group: next,
      });
    } catch {
      // A failed tracker must never stop the switch.
    }
  }

  /** Arrow keys, Home and End move between the tabs, as a tab list should. */
  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    try {
      const last = PART_GROUPS.length - 1;
      let target = -1;
      if (event.key === "ArrowRight" || event.key === "ArrowDown") target = index === last ? 0 : index + 1;
      else if (event.key === "ArrowLeft" || event.key === "ArrowUp") target = index === 0 ? last : index - 1;
      else if (event.key === "Home") target = 0;
      else if (event.key === "End") target = last;
      if (target < 0) return;

      event.preventDefault();
      const next = PART_GROUPS[target].id;
      choose(next);
      tabRefs.current[next]?.focus();
    } catch {
      // Leave the key to the browser.
    }
  }

  try {
    return (
      <div
        className={s.parts}
        data-parts-explorer=""
        data-selected={selected}
        style={{ "--bvb-parts": PART_COUNT } as CSSProperties}
      >
        <div className={s.mapNotes} aria-hidden="true">
          <span className={s.mapNote} style={{ gridColumn: `span ${PROTOTYPE_PART_COUNT}` }}>
            {PARTS_SECTION.map.covered}
          </span>
          <span className={s.mapNote} style={{ gridColumn: `span ${PART_COUNT - PROTOTYPE_PART_COUNT}` }}>
            {PARTS_SECTION.map.leftOut}
          </span>
        </div>

        <div className={s.map} role="tablist" aria-label={PARTS_SECTION.map.label}>
          {PART_GROUPS.map((group, index) => {
            const parts = PARTS_BY_GROUP[group.id];
            const isSelected = group.id === selected;
            return (
              <button
                key={group.id}
                ref={(node) => {
                  tabRefs.current[group.id] = node;
                }}
                type="button"
                role="tab"
                id={`${baseId}-tab-${group.id}`}
                className={s.mapTab}
                style={{ gridColumn: `span ${parts.length}` }}
                aria-selected={isSelected}
                aria-controls={`${baseId}-panel-${group.id}`}
                tabIndex={isSelected ? 0 : -1}
                data-part-tab={group.id}
                onClick={() => choose(group.id)}
                onKeyDown={(event) => handleKeyDown(event, index)}
              >
                <span className={s.mapCells} aria-hidden="true">
                  {parts.map((part) => (
                    <span
                      key={part.id}
                      className={s.mapCell}
                      style={{ "--bvb-hue": PART_HUE[part.id] } as CSSProperties}
                    />
                  ))}
                </span>
                <span className={s.mapLabel}>{group.label}</span>
                <span className={s.mapCount}>{partCountLabel(parts.length)}</span>
              </button>
            );
          })}
        </div>

        {PART_GROUPS.map((group) => (
          <div
            key={group.id}
            role="tabpanel"
            id={`${baseId}-panel-${group.id}`}
            className={s.partsPanel}
            aria-labelledby={`${baseId}-tab-${group.id}`}
            hidden={group.id !== selected}
            data-part-group={group.id}
          >
            <div className={s.panelHead}>
              <p className={s.panelLead}>{group.lead}</p>
              <ul className={s.legend} aria-hidden="true">
                <li className={s.legendItem}>
                  <PartIcon name="build" size={14} className={s.lineMark} />
                  {PARTS_SECTION.columns.build}
                </li>
                <li className={`${s.legendItem} ${s.legendCovered}`}>
                  <PartIcon name="covered" size={14} className={s.lineMark} />
                  {PARTS_SECTION.columns.superflow}
                </li>
              </ul>
            </div>

            <ul className={s.partCards}>
              {PARTS_BY_GROUP[group.id].map((part, index) => (
                <li
                  key={part.id}
                  className={s.partCard}
                  style={{ "--bvb-i": index, "--bvb-hue": PART_HUE[part.id] } as CSSProperties}
                  data-part={part.id}
                >
                  <div className={s.partCardHead}>
                    <span className={s.partIcon}>
                      <PartIcon name={part.id} />
                    </span>
                    <h3 className={s.partName}>{part.name}</h3>
                  </div>
                  <p className={s.partBuild}>
                    <PartIcon name="build" size={14} className={s.lineMark} />
                    <span>
                      <span className={s.srOnly}>{PARTS_SECTION.columns.build}: </span>
                      {part.buildShort}
                    </span>
                  </p>
                  <p className={s.partSuperflow}>
                    <PartIcon name="covered" size={14} className={s.lineMark} />
                    <span>
                      <span className={s.srOnly}>{PARTS_SECTION.columns.superflow}: </span>
                      {part.superflowShort}
                    </span>
                  </p>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    );
  } catch {
    return null;
  }
}
