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
import HeroTrusted from "./HeroTrusted";
import s from "./Hero.module.css";

/**
 * The v2 hero, kept to its words: the headline at a huge, tight size (its
 * selection box shows on hover and drags), the subhead, the URL form with
 * its small print, the agents a scan runs, the proof line and the strip of
 * agencies that use it, on a dotted
 * grid that clears behind the words and lights under the pointer.
 * HeroScene adds two drifting agent cursors on desktop.
 *
 * Words first: everything readable is server HTML in its end state. The
 * busywork section's stage holds the hero and scans it into the page under
 * review as you scroll.
 */
export default function V2Hero() {
  try {
    return (
      <section className={s.hero} aria-labelledby="v2-hero-heading" data-v2-drag-bounds="">
        <DottedGrid trail className={s.grid} />

        <div className={s.content}>
          <SelectionBox draggable className={s.box} frameClassName={s.boxFrame}>
            <RuledHeading as="h1" id="v2-hero-heading" size="hero" align="center" lines={HERO_HEADLINE_LINES} className={s.headline} />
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
          <HeroTrusted />
        </div>

        <HeroScene />
      </section>
    );
  } catch {
    return null;
  }
}
