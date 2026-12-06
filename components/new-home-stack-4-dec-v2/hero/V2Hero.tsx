import {
  HERO_CTA,
  HERO_HEADLINE_LINES,
  HERO_PROOF_LINE,
  HERO_SMALL_PRINT,
  HERO_SUBHEAD,
} from "@/components/new-home-stack-4-dec/content";
import { DottedGrid } from "../primitives/Textures";
import { SelectionBox } from "../primitives/SelectionBox";
import { MonoLabel, RuledHeading, V2Text } from "../primitives/Type";
import HeroAgents from "./HeroAgents";
import HeroForm from "./HeroForm";
import HeroScene from "./HeroScene";
import s from "./Hero.module.css";

/**
 * The v2 hero: the headline at a huge, tight size inside a draggable
 * selection box, the subhead, the URL form with its small print, and the
 * list of agents a scan runs, and the proof line, on a dotted grid that lights under the pointer. Around it,
 * HeroScene draws the seven agents as multiplayer cursors, their findings as
 * comment bubbles, app tiles and wireframe browsers.
 *
 * Words first: everything readable is server HTML in its end state. The
 * picture fades in around it on load, without ever holding the scroll.
 */
export default function V2Hero() {
  try {
    return (
      <section className={s.hero} aria-labelledby="v2-hero-heading" data-v2-drag-bounds="">
        <DottedGrid trail className={s.grid} />
        <HeroScene layer="back" />

        <div className={s.content}>
          <SelectionBox draggable className={s.box} frameClassName={s.boxFrame}>
            <RuledHeading as="h1" id="v2-hero-heading" size="hero" align="center" rules={false} lines={HERO_HEADLINE_LINES} className={s.headline} />
          </SelectionBox>
          <V2Text variant="intro" align="center" className={s.subhead}>
            {HERO_SUBHEAD}
          </V2Text>
          <div className={s.form}>
            <HeroForm submitLabel={HERO_CTA} />
          </div>
          <MonoLabel tone="faint" className={s.small}>
            {HERO_SMALL_PRINT}
          </MonoLabel>
          <HeroAgents />
          <V2Text variant="small" align="center" className={s.proof}>
            {HERO_PROOF_LINE}
          </V2Text>
        </div>

        <HeroScene layer="front" />
      </section>
    );
  } catch {
    return null;
  }
}
