import { BUSYWORK_HEADING, BUSYWORK_SUB } from "@/components/new-home-stack-4-dec/content";
import { DotPattern, DottedGrid, ScrollFill } from "@/components/new-home-stack-4-dec-v2/primitives";
import BusyworkScene from "./busywork/BusyworkScene";
import s from "./busywork/Busywork.module.css";

/**
 * How far the statement holds while its words ink in (px). The reference
 * pins for 1875px, which is long for one sentence and its sub line: this
 * fills the 21 words in about one screen of scrolling.
 */
const PIN_DISTANCE = 900;

/**
 * 2. "Agents do the busywork. Your team keeps the judgment."
 *
 * The page's one scroll-filled statement: it holds in the middle of the
 * screen over the dot pattern while its words ink in, the sub line last.
 * Then the picture: the sample client site in a browser on the dotted grid,
 * where the agents' cursors drop their findings as comments and then the
 * people add theirs (./busywork/BusyworkScene).
 */
export default function Busywork() {
  try {
    return (
      <section id="busywork" className={s.section} aria-labelledby="busywork-heading">
        <div className={s.statement}>
          <DotPattern spotlight />
          <ScrollFill id="busywork-heading" text={BUSYWORK_HEADING} sub={BUSYWORK_SUB} pinDistance={PIN_DISTANCE} breakAtStops className={s.fill} />
        </div>
        <div className={s.stage}>
          <DottedGrid trail />
          <BusyworkScene />
        </div>
      </section>
    );
  } catch {
    return null;
  }
}
