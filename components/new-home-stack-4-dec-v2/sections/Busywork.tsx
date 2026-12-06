import { BUSYWORK_HEADING } from "@/components/new-home-stack-4-dec/content";
import BusyworkScene from "./busywork/BusyworkScene";
import s from "./busywork/Busywork.module.css";

/**
 * 2. The busywork picture, told by scrolling: the sample client site in a
 * browser on the dotted grid pins while agents and people review it, an AI
 * agent fixes the findings over Superflow MCP and the agents recheck, with a
 * progress bar for the three steps (./busywork/BusyworkScene).
 *
 * The big scroll-filled statement that used to open the section is gone. Its
 * words stay as the section's heading for screen readers and the page
 * outline, without being drawn.
 */
export default function Busywork() {
  try {
    return (
      <section id="busywork" className={s.section} aria-labelledby="busywork-heading">
        <h2 id="busywork-heading" className={s.srOnly}>
          {BUSYWORK_HEADING}
        </h2>
        <BusyworkScene />
      </section>
    );
  } catch {
    return null;
  }
}
