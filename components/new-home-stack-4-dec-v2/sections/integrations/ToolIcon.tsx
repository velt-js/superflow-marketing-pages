import Image from "next/image";
import type { ReactNode } from "react";
import {
  MondayMark,
  ShopifyMark,
  SlackMark,
  WebflowMark,
  WordPressMark,
} from "@/components/integration-2026/IntegrationBrandMarks";
import type { ToolIcon as ToolIconSpec } from "./integrations.content";

/** Icon size inside a 60px app tile, as in the hero. */
const ICON_SIZE = 30;

const MARKS: Record<Extract<ToolIconSpec, { kind: "mark" }>["mark"], ReactNode> = {
  slack: <SlackMark size={ICON_SIZE} />,
  wordpress: <WordPressMark size={ICON_SIZE} />,
  webflow: <WebflowMark size={ICON_SIZE} />,
  shopify: <ShopifyMark size={ICON_SIZE} />,
  monday: <MondayMark size={ICON_SIZE} />,
};

type Glyph = Extract<ToolIconSpec, { kind: "glyph" }>["glyph"];

/**
 * The stroked glyphs for the API surfaces, the same vectors and brand strokes
 * as the shared home-2026 IntegrationsSection (which keeps them unexported).
 */
const GLYPHS: Record<Glyph, { viewBox: string; strokeWidth: number; stroke: string; paths: readonly string[] }> = {
  webhook: {
    viewBox: "0 0 48 48",
    strokeWidth: 3.8,
    stroke: "#1868DA",
    paths: [
      "M10.4628 27.1093C9.34229 27.8115 8.42435 28.7939 7.79972 29.9594C7.17509 31.125 6.86539 32.4334 6.90123 33.7553C6.93707 35.0772 7.3172 36.3668 8.00406 37.4968C8.69093 38.6269 9.66075 39.5581 10.8177 40.1985C11.9746 40.839 13.2787 41.1664 14.6009 41.1486C15.9232 41.1308 17.2179 40.7682 18.3572 40.0968C19.4964 39.4254 20.4408 38.4684 21.0969 37.3202C21.7531 36.1721 22.0983 34.8727 22.0984 33.5503H33.4984M29.8238 40.2034C30.839 40.7637 31.9688 41.0843 33.1269 41.1406C34.285 41.197 35.4407 40.9876 36.5054 40.5285C37.5701 40.0695 38.5157 39.3729 39.2697 38.4921C40.0237 37.6113 40.5662 36.5696 40.8557 35.4468C41.1451 34.3241 41.1738 33.15 40.9396 32.0144C40.7054 30.8788 40.2145 29.8119 39.5044 28.8953C38.7943 27.9787 37.8839 27.2367 36.8429 26.7261C35.8019 26.2156 34.6579 25.9499 33.4984 25.9496C32.157 25.9496 30.7928 26.2897 29.6984 26.8996L23.9984 16.4496M31.5984 16.4496C31.5984 14.434 30.7977 12.5009 29.3724 11.0756C27.9472 9.65032 26.0141 8.84961 23.9984 8.84961C21.9828 8.84961 20.0497 9.65032 18.6244 11.0756C17.1991 12.5009 16.3984 14.434 16.3984 16.4496C16.3984 19.311 17.8614 21.8038 20.1984 23.0996L14.4984 33.5496",
    ],
  },
  cloud: {
    viewBox: "0 0 24 24",
    strokeWidth: 2,
    stroke: "#f5325b",
    paths: [
      "M6.657 18c-2.572 0 -4.657 -2.007 -4.657 -4.483c0 -2.475 2.085 -4.482 4.657 -4.482c.393 -1.762 1.794 -3.2 3.675 -3.773c1.88 -.572 3.956 -.193 5.444 1c1.488 1.19 2.162 3.007 1.77 4.769h.99c1.913 0 3.464 1.56 3.464 3.486c0 1.927 -1.551 3.487 -3.465 3.487h-11.878",
    ],
  },
  mail: {
    viewBox: "0 0 24 24",
    strokeWidth: 2,
    stroke: "#f5325b",
    paths: [
      "M3 7a2 2 0 0 1 2 -2h14a2 2 0 0 1 2 2v10a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2v-10z",
      "M3 7l9 6l9 -6",
    ],
  },
};

/** The icon inside one tool's app tile. Decorative: the tile's link names the tool. */
export function ToolIcon({ icon }: { icon: ToolIconSpec }) {
  try {
    if (icon.kind === "mark") return <>{MARKS[icon.mark]}</>;
    if (icon.kind === "file") {
      return <Image src={icon.src} alt="" width={ICON_SIZE} height={ICON_SIZE} sizes={`${ICON_SIZE * 2}px`} />;
    }
    const glyph = GLYPHS[icon.glyph];
    return (
      <svg
        width={ICON_SIZE}
        height={ICON_SIZE}
        viewBox={glyph.viewBox}
        fill="none"
        stroke={glyph.stroke}
        strokeWidth={glyph.strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        focusable="false"
      >
        {glyph.paths.map((d) => (
          <path key={d} d={d} />
        ))}
      </svg>
    );
  } catch {
    return null;
  }
}
