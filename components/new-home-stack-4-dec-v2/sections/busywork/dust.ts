/*
 * Dust for the hero scan: as the scan line cuts through a hero part, the
 * cut edge breaks into fine specks in the part's own color that drift up
 * and fade. One canvas over the stage, drawn only while specks are alive
 * (its own rAF loop, stopped when the last one fades). Decorative: the
 * scan itself is the clip and the twins; dust only dresses the cut.
 */

type Speck = { x: number; y: number; vx: number; vy: number; size: number; age: number; life: number; color: string };

/** The most specks alive at once, so a fast scroll stays cheap. */
const MAX_SPECKS = 1600;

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

  const paint = (now: number) => {
    const dt = Math.min(48, last ? now - last : 16) / 1000;
    last = now;
    ctx.clearRect(0, 0, width, height);
    const alive: Speck[] = [];
    for (const speck of specks) {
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
      alive.push(speck);
    }
    ctx.globalAlpha = 1;
    specks = alive;
    frame = specks.length ? window.requestAnimationFrame(paint) : 0;
    if (!frame) last = 0;
  };

  return {
    resize(w, h) {
      const ratio = Math.min(2, window.devicePixelRatio || 1);
      width = w;
      height = h;
      canvas.width = Math.round(w * ratio);
      canvas.height = Math.round(h * ratio);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    },
    emit(x0, x1, y0, y1, color, count) {
      const room = Math.max(0, MAX_SPECKS - specks.length);
      const n = Math.min(room, Math.round(count));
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
      if (n && !frame) frame = window.requestAnimationFrame(paint);
    },
    clear() {
      specks = [];
      window.cancelAnimationFrame(frame);
      frame = 0;
      last = 0;
      ctx.clearRect(0, 0, width, height);
    },
    destroy() {
      this.clear();
      canvas.width = 0;
      canvas.height = 0;
      canvas.removeAttribute("style");
    },
  };
}
