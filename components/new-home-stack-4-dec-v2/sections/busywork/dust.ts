/*
 * Dust for the hero scan: as the scan line cuts through a hero part, the
 * cut edge breaks into fine specks in the part's own color that drift up
 * and fade. One canvas over the stage, drawn only while specks are alive
 * (its own rAF loop, stopped when the last one fades). Decorative: the
 * scan itself is the clip and the twins; dust only dresses the cut.
 */

type Speck = { x: number; y: number; vx: number; vy: number; size: number; age: number; life: number; color: string };

/** The most specks alive at once, so a fast scroll stays cheap. */
const MAX_SPECKS = 600;

export type Dust = {
  /** Fits the canvas to the stage (css px). */
  resize(width: number, height: number): void;
  /** Breaks `count` specks off the strip the line just cut, x0 to x1 and y0 to y1 (stage px). */
  emit(x0: number, x1: number, y0: number, y1: number, color: string, count: number): void;
  /** Drops every speck at once. */
  clear(): void;
  destroy(): void;
};

export function createDust(canvas: HTMLCanvasElement): Dust | null {
  const context = canvas.getContext("2d");
  if (!context) return null;
  const ctx = context;

  let specks: Speck[] = [];
  let frame = 0;
  let last = 0;
  let width = 0;
  let height = 0;
  let allocated = false;

  const ensureBuffer = () => {
    if (allocated || !width || !height) return;
    const ratio = Math.min(1.5, window.devicePixelRatio || 1);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    allocated = true;
  };

  const releaseBuffer = () => {
    if (!allocated) return;
    canvas.width = 0;
    canvas.height = 0;
    allocated = false;
  };

  const paint = (now: number) => {
    const dt = Math.min(48, last ? now - last : 16) / 1000;
    last = now;
    ctx.clearRect(0, 0, width, height);
    let writeIdx = 0;
    for (let i = 0; i < specks.length; i += 1) {
      const speck = specks[i];
      speck.age += dt;
      if (speck.age >= speck.life) continue;
      // Drift up and away, slowing, with a little sideways wander.
      speck.vx += (Math.random() - 0.5) * 60 * dt;
      speck.vx *= 1 - 1.2 * dt;
      speck.vy *= 1 - 0.9 * dt;
      speck.x += speck.vx * dt;
      speck.y += speck.vy * dt;
      const left = 1 - speck.age / speck.life;
      const size = speck.size * (0.4 + 0.6 * left);
      ctx.globalAlpha = left * left;
      ctx.fillStyle = speck.color;
      ctx.fillRect(speck.x - size / 2, speck.y - size / 2, size, size);
      specks[writeIdx++] = speck;
    }
    specks.length = writeIdx;
    ctx.globalAlpha = 1;
    if (specks.length) {
      frame = window.requestAnimationFrame(paint);
    } else {
      frame = 0;
      last = 0;
      releaseBuffer();
    }
  };

  return {
    resize(w, h) {
      width = w;
      height = h;
      if (allocated) {
        allocated = false;
        ensureBuffer();
      }
    },
    emit(x0, x1, y0, y1, color, count) {
      const room = Math.max(0, MAX_SPECKS - specks.length);
      const n = Math.min(room, Math.round(count));
      if (!n) return;
      ensureBuffer();
      for (let i = 0; i < n; i++) {
        specks.push({
          x: x0 + Math.random() * (x1 - x0),
          y: y0 + Math.random() * (y1 - y0),
          vx: (Math.random() - 0.3) * 60,
          vy: -(40 + Math.random() * 110),
          size: 1.2 + Math.random() * 2,
          age: 0,
          life: 0.5 + Math.random() * 0.8,
          color,
        });
      }
      if (!frame) frame = window.requestAnimationFrame(paint);
    },
    clear() {
      specks = [];
      window.cancelAnimationFrame(frame);
      frame = 0;
      last = 0;
      releaseBuffer();
    },
    destroy() {
      this.clear();
      canvas.removeAttribute("style");
    },
  };
}
