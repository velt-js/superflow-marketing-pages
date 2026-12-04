/*
 * The v2 toolkit. Import from here:
 *   import { V2Section, RuledHeading, PillButton } from "@/components/new-home-stack-4-dec-v2/primitives";
 *
 * Every piece reads the `--v2-*` tokens from ../theme.module.css, so it only
 * looks right inside V2Root. Motion rules every piece keeps: transform and
 * opacity only (plus clip-path and color where the effect is a color), the end
 * state is the base style, reduced motion shows the end state, hover motion is
 * mouse only, and constant motion pauses off screen.
 */

export { V2Section, V2Container, type V2Width } from "./Section";
export { MonoLabel, RuledHeading, V2Text, type HeadingSize } from "./Type";
export { PillButton } from "./PillButton";
export { DottedGrid, DotPattern } from "./Textures";
export { SelectionBox } from "./SelectionBox";
export { AgentCursor, CURSOR_COLORS, cursorColor, type CursorColor } from "./AgentCursor";
export { CommentBubble } from "./CommentBubble";
export { AppTile } from "./AppTile";
export { BrowserFrame } from "./BrowserFrame";
export { Reveal, RevealGroup, type RevealVariant } from "./Reveal";
export { ScrollFill } from "./ScrollFill";
export { DarkPage } from "./DarkPage";
export { SelectionHighlight } from "./SelectionHighlight";
export { prefersReducedMotion, hasFinePointer, watchVisibility, findV2Root, clamp, easeInOutSine } from "./motion";
