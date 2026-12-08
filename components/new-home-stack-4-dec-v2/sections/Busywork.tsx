import type { ReactNode } from "react";
import { BUSYWORK_HEADING } from "@/components/new-home-stack-4-dec/content";
import BusyworkScene from "./busywork/BusyworkScene";

/**
 * 2. The busywork picture, told by scrolling, joined to the hero above it:
 * a scan line turns the hero into wireframe and the blocks fly into a
 * browser frame, where agents and people review the page, an AI agent fixes
 * the findings over Superflow MCP and the agents recheck, with a progress
 * bar for the three steps (./busywork/BusyworkScene).
 *
 * The hero is passed in so the two can share one pinned stage; without
 * JavaScript, or with reduced motion, they simply stack.
 *
 * The big scroll-filled statement that used to open the section is gone. Its
 * words stay as the section's heading for screen readers and the page
 * outline, without being drawn.
 */
export default function Busywork({ hero }: { hero?: ReactNode }) {
  try {
    return <BusyworkScene hero={hero} heading={BUSYWORK_HEADING} />;
  } catch {
    return null;
  }
}
