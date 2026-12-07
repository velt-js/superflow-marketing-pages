import hs from "@/components/new-home-stack-4-dec-v2/hero/Hero.module.css";
import { createDust } from "./dust";
import { easeInOut, morphAt, scanAt, type IntroPhase } from "./intro";

/*
 * The hero scan, on the DOM. Built once the stage is armed, it finds the
 * hero's parts, measures them and the sample page's wireframe blocks, and
 * then draws any point of the intro:
 *
 *   scan:  the line runs down the screen. Each hero part is clipped away
 *          above it, and its wireframe twin (a block in the overlay, laid
 *          over the part) shows above it, so the line turns the hero into
 *          wireframe as it passes. The cut edge breaks into dust in the
 *          part's own color (./dust). The floating cursors fade.
 *   morph: every twin flies from the hero part it stands for to its block
 *          on the sample page; blocks with no hero part fade in; the frame
 *          fades in around them.
 *
 * Only transforms, opacity and clip-path, written only when they change.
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

/** Dust specks per px² the line cuts through. */
const DUST_DENSITY = 0.014;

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

/** Cached style writes: a value is set only when it changes. */
function writer() {
  const last = new WeakMap<HTMLElement, Record<string, string>>();
  return (element: HTMLElement, name: "transform" | "clipPath" | "visibility", value: string) => {
    const seen = last.get(element) ?? {};
    if (seen[name] === value) return;
    seen[name] = value;
    last.set(element, seen);
    element.style[name] = value;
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
  const dustCanvas = stage.querySelector<HTMLCanvasElement>("[data-dust]");
  if (!heading || !hero || !content || !beam) return null;

  const pick = (selector: string) => content.querySelector<HTMLElement>(selector);
  const subhead = pick(`.${hs.subhead}`);
  const proof = pick(`.${hs.proof}`);
  const field = pick(`.${hs.form} label`);
  const button = pick(`.${hs.form} button[type="submit"]`);
  const chips = Array.from(content.querySelectorAll<HTMLElement>(`li:not(.${hs.logoItem})`));
  /** The agents panel under the form: its rows are the chips, clipped out of sight while it is closed. */
  const agentsCard = content.querySelector<HTMLElement>("[data-hero-agents]");
  const trusted = pick(`.${hs.trusted}`);
  /** Whether the panel is open, so its rows are on screen (a page without the panel shows its chips). */
  const agentsShown = () => !agentsCard || agentsCard.hasAttribute("data-open");

  /** Every part the line clips away, twin or not. */
  const parts = [
    heading,
    pick(`.${hs.boxFrame}`),
    subhead,
    field,
    button,
    pick(`.${hs.small}`),
    agentsCard,
    ...chips,
    proof,
    trusted,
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
      // A closed panel hides its rows: those blocks then fade in rather than fly from out of sight.
      chip: agentsShown() ? chips.map((chip) => chip.getBoundingClientRect()) : [],
      proof: bars(proof, 0.3),
    };
  };

  const dust = dustCanvas ? createDust(dustCanvas) : null;
  /** Each group's color, as dust: the color the part is drawn in. */
  const dustColor = (): Record<Group, string> => {
    const color = (element: HTMLElement | null, fallback: string) => (element ? getComputedStyle(element).color : fallback);
    return {
      head: color(heading, "#16161a"),
      text: color(subhead, "#8a8a93"),
      input: "#c4c4ca",
      button: button ? getComputedStyle(button).backgroundColor : "#0859d4",
      chip: color(chips[0] ?? null, "#55555c"),
      proof: color(proof, "#8a8a93"),
    };
  };
  /** The hero part boxes the dust breaks off, in stage px, with their color. */
  let dustBoxes: (Box & { color: string })[] = [];
  /** Where the line was last drawn: dust falls only where it has newly cut. */
  let lastLine: number | null = null;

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
    const colors = dustColor();
    dustBoxes = (Object.keys(TWIN_GROUPS) as Group[]).flatMap((group) =>
      found[group].map((rect) => ({ ...local(rect), color: colors[group] })),
    );
    // The logo strip has no block on the page: it only turns to dust, in its gray.
    if (trusted) {
      const strip = trusted.querySelector(`.${hs.logoStrip}`) ?? trusted;
      dustBoxes.push({ ...local(strip.getBoundingClientRect()), color: "#9a9aa0" });
    }
    // The closed agents panel has no rows to fly: its header turns to dust instead.
    const agentsHead = agentsCard?.querySelector("button");
    if (agentsHead && !agentsShown()) {
      dustBoxes.push({ ...local(agentsHead.getBoundingClientRect()), color: "#9a9aa0" });
    }
    dust?.resize(stage.offsetWidth, stage.offsetHeight);
    lastLine = null;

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

  const draw = (q: number, phase: IntroPhase, top: number, bottom: number) => {
    const line = top + scanAt(q) * (bottom - top);
    write(beam, "transform", `translateY(${line.toFixed(1)}px)`);
    beam.toggleAttribute("data-on", phase === "scan");

    // Dust, only where the line has cut since the last frame, going down.
    if (dust && phase === "scan" && lastLine !== null && line > lastLine) {
      for (const box of dustBoxes) {
        const from = Math.max(lastLine, box.y);
        const to = Math.min(line, box.y + box.h);
        if (to > from) dust.emit(box.x, box.x + box.w, from, to, box.color, (to - from) * box.w * DUST_DENSITY);
      }
    }
    lastLine = phase === "scan" ? line : null;
    for (const layer of layers) layer.toggleAttribute("data-scan-off", phase !== "rest");

    // The hero parts: whole below the line, clipped across it, gone above it.
    for (const { part, top: from, bottom: to } of partBoxes) {
      const gone = phase === "morph" || phase === "story" || (phase === "scan" && line >= to);
      const cut = phase === "scan" && line > from && line < to ? `inset(${(line - from).toFixed(1)}px 0 0 0)` : "";
      write(part, "visibility", gone ? "hidden" : "");
      write(part, "clipPath", gone ? "" : cut);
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
        // On its hero part, shown above the line.
        const bottomEdge = source.y + source.h;
        const on = line > source.y;
        twin.toggleAttribute("data-on", on);
        write(twin, "transform", placed(target, source, 1));
        const hidden = bottomEdge - line;
        write(twin, "clipPath", on && hidden > 0 ? `inset(0 0 ${(hidden / (source.h / target.h)).toFixed(1)}px 0)` : "");
      } else if (phase === "morph") {
        twin.toggleAttribute("data-on", true);
        write(twin, "clipPath", "");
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
      part.style.clipPath = "";
    }
    for (const layer of layers) {
      delete layer.dataset.scanLayer;
      delete layer.dataset.scanOff;
    }
    for (const twin of twins.values()) {
      twin.removeAttribute("style");
      twin.removeAttribute("data-on");
    }
    beam.style.transform = "";
    dust?.destroy();
    beam.removeAttribute("data-on");
    stage.style.removeProperty("--bw-t");
    stage.style.removeProperty("--bw-chrome");
  };

  measure();
  return { measure, draw, reset };
}
