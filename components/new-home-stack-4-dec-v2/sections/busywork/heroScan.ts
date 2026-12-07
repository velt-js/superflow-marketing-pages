import hs from "@/components/new-home-stack-4-dec-v2/hero/Hero.module.css";
import { easeInOut, morphAt, scanAt, type IntroPhase } from "./intro";

/*
 * The hero scan, on the DOM. Built once the stage is armed, it finds the
 * hero's parts, measures them and the sample page's wireframe blocks, and
 * then draws any point of the intro:
 *
 *   scan:  the line runs down the screen with a dithered band around it.
 *          In the band each hero part breaks up in an ordered (Bayer)
 *          pattern while its wireframe twin (a block in the overlay, laid
 *          over the part) shows through the gaps in the same pattern, so the
 *          two never overlap: the hero dissolves into wireframe pixel by
 *          pixel. Above the band only the twins are left. The cursors fade.
 *   morph: every twin flies from the hero part it stands for to its block
 *          on the sample page; blocks with no hero part fade in; the frame
 *          fades in around them.
 *
 * Only transforms, opacity and masks, written only when they change.
 * The twins land exactly on the page's own blocks, so the hand-over to the
 * story (overlay hidden, page shown) cannot be seen.
 */

type Box = { x: number; y: number; w: number; h: number };

/** Which hero parts each group of page blocks stands for, in order. */
export const TWIN_GROUPS = {
  head: ["head1", "head2", "head3"],
  text: ["text1", "text2"],
  input: ["input"],
  button: ["button"],
  chip: ["chip1", "chip2", "chip3", "chip4", "chip5", "chip6", "chip7"],
  proof: ["proof"],
} as const;

type Group = keyof typeof TWIN_GROUPS;

/** How long each twin waits behind the one before it, as a share of the morph. */
const STAGGER = 0.025;

/** The dither: square cells of this many px, ramped over a band this tall (px). */
const CELL = 3;
const BAND = 132;

/** The 4x4 Bayer matrix: the order cells switch on in as a level rises. */
const BAYER = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];

/**
 * One tile (4 cells wide, the band tall) of a vertical ramp, dithered: an
 * SVG data URL. `rising` fills toward the bottom (the hero, still whole below
 * the band); the other fills toward the top (the twins, done above it). The
 * two are exact complements, so a hero pixel and a twin pixel never overlap.
 */
function ditherTile(rising: boolean, color = "#000"): string {
  const rows = Math.round(BAND / CELL);
  let path = "";
  for (let row = 0; row < rows; row++) {
    const level = ((row + 0.5) / rows) * 16;
    for (let col = 0; col < 4; col++) {
      const on = BAYER[row % 4][col] < level;
      if (on === rising) path += `M${col * CELL} ${row * CELL}h${CELL}v${CELL}h-${CELL}z`;
    }
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${4 * CELL}" height="${rows * CELL}" shape-rendering="crispEdges"><path fill="${color}" d="${path}"/></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

/** A text element's visual lines, as boxes (wrapped lines included). */
function lineBoxes(element: Element): DOMRect[] {
  const range = document.createRange();
  range.selectNodeContents(element);
  const rects = Array.from(range.getClientRects())
    .filter((rect) => rect.width > 1 && rect.height > 1)
    .sort((a, b) => a.top - b.top);
  const lines: DOMRect[] = [];
  for (const rect of rects) {
    const last = lines[lines.length - 1];
    const middle = rect.top + rect.height / 2;
    if (last && middle > last.top && middle < last.bottom) {
      const left = Math.min(last.left, rect.left);
      const right = Math.max(last.right, rect.right);
      const top = Math.min(last.top, rect.top);
      const bottom = Math.max(last.bottom, rect.bottom);
      lines[lines.length - 1] = new DOMRect(left, top, right - left, bottom - top);
    } else {
      lines.push(rect);
    }
  }
  return lines;
}

/** Cached style writes: a value is set only when it changes. Names are CSS property names. */
function writer() {
  const last = new WeakMap<HTMLElement, Record<string, string>>();
  return (element: HTMLElement, name: string, value: string) => {
    const seen = last.get(element) ?? {};
    if (seen[name] === value) return;
    seen[name] = value;
    last.set(element, seen);
    if (value) element.style.setProperty(name, value);
    else element.style.removeProperty(name);
  };
}

export type HeroScan = {
  /** Measures the hero and the page again (after a resize, or as the scan starts). */
  measure(): void;
  /** Draws the intro at progress `q`, with the scan line running from `top` to `bottom` (stage px). */
  draw(q: number, phase: IntroPhase, top: number, bottom: number): void;
  /** Puts the hero back as it was. */
  reset(): void;
};

/**
 * Sets up the scan for a stage holding the hero and the sample page, or
 * returns null when the stage has no hero (nothing then pins).
 */
export function createHeroScan(stage: HTMLElement): HeroScan | null {
  const heading = stage.querySelector<HTMLElement>("#v2-hero-heading");
  const hero = heading?.closest<HTMLElement>("section");
  const content = hero?.querySelector<HTMLElement>(`.${hs.content}`);
  const beam = stage.querySelector<HTMLElement>("[data-beam]");
  if (!heading || !hero || !content || !beam) return null;

  const pick = (selector: string) => content.querySelector<HTMLElement>(selector);
  const subhead = pick(`.${hs.subhead}`);
  const proof = pick(`.${hs.proof}`);
  const field = pick(`.${hs.form} label`);
  const button = pick(`.${hs.form} button[type="submit"]`);
  const chips = Array.from(content.querySelectorAll<HTMLElement>("li"));
  const agentsLabel = content.querySelector("ul")?.previousElementSibling as HTMLElement | null;

  /** Every part the line clips away, twin or not. */
  const parts = [
    heading,
    pick(`.${hs.boxFrame}`),
    subhead,
    field,
    button,
    pick(`.${hs.small}`),
    agentsLabel,
    ...chips,
    proof,
  ].filter((part): part is HTMLElement => Boolean(part));

  /** The floating cursors, comments and tiles around the words: they fade as the scan starts. */
  const layers = Array.from(hero.querySelectorAll<HTMLElement>(`.${hs.sceneBack}, .${hs.sceneFront}`));
  for (const layer of layers) layer.dataset.scanLayer = "";

  const twins = new Map(
    Array.from(stage.querySelectorAll<HTMLElement>("[data-twin]")).map((twin) => [twin.dataset.twin as string, twin]),
  );
  const blocks = new Map(
    Array.from(stage.querySelectorAll<HTMLElement>("[data-wire]")).map((block) => [block.dataset.wire as string, block]),
  );

  /** The hero part boxes for each group, in reading order. Text lines become bars, as on the page. */
  const sources = (): Record<Group, DOMRect[]> => {
    const bars = (element: HTMLElement | null, inset: number) =>
      element ? lineBoxes(element).map((r) => new DOMRect(r.x, r.y + r.height * inset, r.width, r.height * (1 - 2 * inset))) : [];
    const box = (element: HTMLElement | null) => (element ? [element.getBoundingClientRect()] : []);
    return {
      head: bars(heading, 0.26),
      text: bars(subhead, 0.3),
      input: box(field),
      button: box(button),
      chip: chips.map((chip) => chip.getBoundingClientRect()),
      proof: bars(proof, 0.3),
    };
  };

  // The dither tiles, for the CSS masks (see [data-dither] in the CSS).
  stage.style.setProperty("--bw-dither-in", ditherTile(true));
  stage.style.setProperty("--bw-dither-out", ditherTile(false));
  stage.style.setProperty("--bw-dither-wash", ditherTile(true, "#0859d4"));
  stage.style.setProperty("--bw-dither-band", `${BAND}px`);

  let partBoxes: { part: HTMLElement; top: number; bottom: number }[] = [];
  let plans: { twin: HTMLElement; target: Box; source: Box | null; order: number }[] = [];
  const write = writer();

  const measure = () => {
    const origin = stage.getBoundingClientRect();
    const local = (rect: DOMRect): Box => ({ x: rect.left - origin.left, y: rect.top - origin.top, w: rect.width, h: rect.height });

    partBoxes = parts.map((part) => {
      const rect = part.getBoundingClientRect();
      return { part, top: rect.top - origin.top, bottom: rect.bottom - origin.top };
    });

    const found = sources();
    const sourceOf = new Map<string, Box>();
    (Object.keys(TWIN_GROUPS) as Group[]).forEach((group) => {
      TWIN_GROUPS[group].forEach((id, index) => {
        const rect = found[group][index];
        if (rect) sourceOf.set(id, local(rect));
      });
    });

    plans = [];
    let order = 0;
    for (const [id, twin] of twins) {
      const block = blocks.get(id);
      const rect = block?.getBoundingClientRect();
      if (!rect || rect.width === 0) continue;
      const target = local(rect);
      twin.style.left = `${target.x}px`;
      twin.style.top = `${target.y}px`;
      twin.style.width = `${target.w}px`;
      twin.style.height = `${target.h}px`;
      const source = sourceOf.get(id) ?? null;
      plans.push({ twin, target, source, order: source ? order++ : 0 });
    }
  };

  /** The twin's transform, `k` of the way back to its hero part (1 on it, 0 on its block). */
  const placed = (target: Box, source: Box, k: number) => {
    const dx = (source.x - target.x) * k;
    const dy = (source.y - target.y) * k;
    const sx = 1 + (source.w / target.w - 1) * k;
    const sy = 1 + (source.h / target.h - 1) * k;
    return `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) scale(${sx.toFixed(4)}, ${sy.toFixed(4)})`;
  };

  const px = (value: number) => `${value.toFixed(1)}px`;

  const draw = (q: number, phase: IntroPhase, top: number, bottom: number) => {
    // The line starts half a band above the top and ends half a band past
    // the bottom, so the band has fully crossed everything when the scan ends.
    const line = top - BAND / 2 + scanAt(q) * (bottom - top + BAND);
    const bandTop = line - BAND / 2;
    const bandEnd = line + BAND / 2;
    write(beam, "transform", `translateY(${line.toFixed(1)}px)`);
    beam.toggleAttribute("data-on", phase === "scan");
    for (const layer of layers) layer.toggleAttribute("data-scan-off", phase !== "rest");

    // The hero parts: whole below the band, dithered away across it, gone above it.
    for (const { part, top: from, bottom: to } of partBoxes) {
      const gone = phase === "morph" || phase === "story" || (phase === "scan" && bandTop >= to);
      const inBand = phase === "scan" && !gone && bandEnd > from && bandTop < to;
      write(part, "visibility", gone ? "hidden" : "");
      part.toggleAttribute("data-dither", inBand);
      // In the part's own px: where the band starts, and where the solid rest below it starts.
      write(part, "--bw-dy0", inBand ? px(bandTop - from) : "");
      write(part, "--bw-dy1", inBand ? px(bandEnd - from) : "");
    }

    const morph = morphAt(q);
    stage.style.setProperty("--bw-t", morph.toFixed(3));
    stage.style.setProperty("--bw-chrome", Math.min(1, Math.max(0, (morph - 0.35) / 0.55)).toFixed(3));
    const count = plans.filter((plan) => plan.source).length;

    for (const { twin, target, source, order } of plans) {
      if (!source) {
        // A block with no hero part: it fades in with the morph (see the CSS).
        twin.toggleAttribute("data-on", phase === "morph");
        twin.toggleAttribute("data-fade", true);
        continue;
      }
      if (phase === "scan") {
        // On its hero part: whole above the band, in the gaps of the hero's dither across it.
        const on = bandEnd > source.y;
        const inBand = on && bandTop < source.y + source.h;
        twin.toggleAttribute("data-on", on);
        twin.toggleAttribute("data-dither", inBand);
        write(twin, "transform", placed(target, source, 1));
        // The twin is scaled from its block to the part, so its mask is drawn in the block's px.
        const sx = source.w / target.w;
        const sy = source.h / target.h;
        write(twin, "--bw-dy0", inBand ? px((bandTop - source.y) / sy) : "");
        write(twin, "--bw-dsx", inBand ? px((4 * CELL) / sx) : "");
        write(twin, "--bw-dsy", inBand ? px(BAND / sy) : "");
      } else if (phase === "morph") {
        twin.toggleAttribute("data-on", true);
        twin.toggleAttribute("data-dither", false);
        const own = Math.min(1, Math.max(0, (morph - order * STAGGER) / (1 - (count - 1) * STAGGER)));
        write(twin, "transform", placed(target, source, 1 - easeInOut(own)));
      } else {
        twin.toggleAttribute("data-on", false);
      }
    }
  };

  const reset = () => {
    for (const part of parts) {
      part.style.visibility = "";
      part.style.removeProperty("--bw-dy0");
      part.style.removeProperty("--bw-dy1");
      part.removeAttribute("data-dither");
    }
    for (const layer of layers) {
      delete layer.dataset.scanLayer;
      delete layer.dataset.scanOff;
    }
    for (const twin of twins.values()) {
      twin.removeAttribute("style");
      twin.removeAttribute("data-on");
      twin.removeAttribute("data-dither");
    }
    beam.style.transform = "";
    beam.removeAttribute("data-on");
    stage.style.removeProperty("--bw-t");
    stage.style.removeProperty("--bw-chrome");
    for (const name of ["--bw-dither-in", "--bw-dither-out", "--bw-dither-wash", "--bw-dither-band"]) stage.style.removeProperty(name);
  };

  measure();
  return { measure, draw, reset };
}
