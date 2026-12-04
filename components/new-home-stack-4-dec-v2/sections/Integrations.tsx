// v2 section: integrations. The shared home-2026 IntegrationsSection's words,
// groups and links (mirrored in ./integrations/integrations.content.ts),
// restyled as the reference site's logo wall built from app tiles: one row of
// glass tiles under mono group labels, gray at rest and in full color under
// the mouse, as their marquee logos are.

import {
  AppTile,
  MonoLabel,
  PillButton,
  Reveal,
  RuledHeading,
  V2Section,
  V2Text,
} from "@/components/new-home-stack-4-dec-v2/primitives";
import { ToolIcon } from "./integrations/ToolIcon";
import {
  INTEGRATIONS_CTA,
  INTEGRATIONS_SUBTITLE,
  INTEGRATIONS_TITLE,
  TOOL_GROUPS,
} from "./integrations/integrations.content";
import s from "./integrations/Integrations.module.css";

const HEADING_ID = "v2-integrations-heading";
/** Tiles pop in one after another, this far apart (ms), up to TILE_MAX_DELAY. */
const TILE_STAGGER = 40;
const TILE_MAX_DELAY = 480;

/** Where each group's tiles start in the page-wide pop order. */
const GROUP_STARTS = TOOL_GROUPS.map((_, index) =>
  TOOL_GROUPS.slice(0, index).reduce((count, group) => count + group.tools.length, 0),
);

export default function Integrations() {
  try {
    return (
      <V2Section labelledBy={HEADING_ID} texture="grid" className={s.section}>
        <header className={s.header}>
          <Reveal>
            <RuledHeading id={HEADING_ID} size="h2" align="center" rules={false} className={s.heading}>
              {INTEGRATIONS_TITLE}
            </RuledHeading>
          </Reveal>
          <Reveal delay={150} className={s.aside}>
            <V2Text variant="intro">{INTEGRATIONS_SUBTITLE}</V2Text>
            <PillButton href={INTEGRATIONS_CTA.href} variant="outline" size="sm">
              {INTEGRATIONS_CTA.label}
            </PillButton>
          </Reveal>
        </header>

        <div className={s.wall}>
          {TOOL_GROUPS.map((group, groupIndex) => (
            <div key={group.id} className={s.group}>
              <Reveal variant="fade">
                <MonoLabel as="h3" className={s.groupLabel}>
                  {group.label}
                </MonoLabel>
              </Reveal>
              <ul className={s.tiles}>
                {group.tools.map((tool, index) => {
                  const order = (GROUP_STARTS[groupIndex] ?? 0) + index;
                  const delay = Math.min(order * TILE_STAGGER, TILE_MAX_DELAY);
                  return (
                    <Reveal as="li" key={tool.name} variant="pop" delay={delay} className={s.item}>
                      <a href={tool.href} className={s.link}>
                        <AppTile className={s.tile}>
                          <span className={s.mark}>
                            <ToolIcon icon={tool.icon} />
                          </span>
                        </AppTile>
                        <span className={s.name}>{tool.name}</span>
                      </a>
                    </Reveal>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </V2Section>
    );
  } catch {
    return null;
  }
}
