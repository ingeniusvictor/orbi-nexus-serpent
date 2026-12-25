/** Herramientas comunes para pintar los mundos. */
import { css, type RGB, type SerpentMaterial } from '../../render/serpent/materials';
import { CELL, pathOf, samplePath, toWorld, type Cell, type Pt, type Vital } from '../sim';
export type Ctx = CanvasRenderingContext2D;
export type Scene = {
  v: Vital; time: number; dt: number; mat: SerpentMaterial; stage: number; cores: SerpentMaterial[]; low: boolean;
  /** Serpiente oficial del juego: la usa Cosmos. */
  official: () => void;
  /** Solo los obstáculos: así se pinta el segundo mundo de una Ruptura. */
  bare?: boolean;
};
export type Frame = { l: number; t: number; w: number; h: number; m: number };
export type WorldArt = { bake: (ctx: Ctx, f: Frame, v: Vital, r: () => number) => void; draw: (ctx: Ctx, s: Scene) => void;
  /** La serpiente con la forma del mundo, sin nada alrededor. Cosmos no la tiene: usa la oficial. */
  snake?: (ctx: Ctx, s: Scene) => void };
export { CELL, css, toWorld }; export type { Cell, Pt, RGB, SerpentMaterial, Vital };
export const TAU = Math.PI * 2;
export const frameOf = (v: Vital, m = 420): Frame => ({ l: v.left, t: v.top, w: v.cols * CELL, h: v.rows * CELL, m });
export const mix = (a: RGB, b: RGB, k: number): RGB => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
export const WHITE: RGB = [255, 255, 255], BLACK: RGB = [8, 6, 16];
export const body = (v: Vital, gap: number, round = 2): Pt[] => samplePath(v.free?.line ?? pathOf(v), gap, v.free ? 0 : round);
/** Hacia dónde mira la cabeza: cuatro direcciones en el tablero, cualquiera fuera de él. */
export const facing = (v: Vital): number => v.free ? v.free.angle : v.dir.x < 0 ? Math.PI : v.dir.y ? v.dir.y * Math.PI / 2 : 0;
export const hash = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export function disc(ctx: Ctx, x: number, y: number, r: number, fill?: string | CanvasGradient): void { ctx.beginPath(); ctx.arc(x, y, Math.max(0, r), 0, TAU); if (fill) { ctx.fillStyle = fill; ctx.fill(); } }
export function box(ctx: Ctx, x: number, y: number, w: number, h: number, r: number): void { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
export function poly(ctx: Ctx, p: readonly (readonly [number, number])[]): void { ctx.beginPath(); p.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); }
export function at(ctx: Ctx, x: number, y: number, a: number, fn: () => void, sx = 1, sy = sx): void { ctx.save(); ctx.translate(x, y); if (a) ctx.rotate(a); if (sx !== 1 || sy !== 1) ctx.scale(sx, sy); fn(); ctx.restore(); }
/** Cinta con ancho variable: el cuerpo de las serpientes orgánicas. */
export function ribbon(p: Pt[], w: (k: number, i: number) => number): Path2D {
  const path = new Path2D(), n = p.length; if (n < 2) return path;
  for (let i = 0; i < n; i++) { const q = p[i], r = w(i / (n - 1), i), x = q.x - Math.sin(q.a) * r, y = q.y + Math.cos(q.a) * r; if (i) path.lineTo(x, y); else path.moveTo(x, y); }
  for (let i = n - 1; i >= 0; i--) { const q = p[i], r = w(i / (n - 1), i); path.lineTo(q.x + Math.sin(q.a) * r, q.y - Math.cos(q.a) * r); }
  path.closePath(); return path;
}
export const taper = (k: number) => Math.min(1, 0.78 + k * 3) * (k > 0.62 ? Math.max(0.12, 1 - ((k - 0.62) / 0.38) ** 1.6) : 1);
const sprites = new Map<string, HTMLCanvasElement>();
/** Dibuja una vez y reutiliza: las piezas repetidas no vuelven a costar. */
export function sprite(key: string, size: number, paint: (ctx: Ctx, c: number) => void, res = 2): HTMLCanvasElement {
  let c = sprites.get(key);
  if (!c) { if (sprites.size > 260) sprites.clear(); c = document.createElement('canvas'); c.width = c.height = Math.ceil(size * res); const g = c.getContext('2d')!; g.scale(res, res); g.translate(size / 2, size / 2); paint(g, size / 2); sprites.set(key, c); }
  return c;
}
export const stamp = (ctx: Ctx, c: HTMLCanvasElement, x: number, y: number, size: number) => ctx.drawImage(c, x - size / 2, y - size / 2, size, size);
export const halo = (rgb: RGB, a = 0.8) => sprite(`halo${rgb.map(Math.round)}${a}`, 128, (g, c) => { const r = g.createRadialGradient(0, 0, 0, 0, 0, c); r.addColorStop(0, css(rgb, a)); r.addColorStop(0.35, css(rgb, a * 0.42)); r.addColorStop(1, css(rgb, 0)); g.fillStyle = r; g.fillRect(-c, -c, c * 2, c * 2); }, 1);
export function glow(ctx: Ctx, x: number, y: number, r: number, rgb: RGB, a = 0.8): void { const o = ctx.globalCompositeOperation; ctx.globalCompositeOperation = 'lighter'; stamp(ctx, halo(rgb, a), x, y, r * 2); ctx.globalCompositeOperation = o; }
/** Núcleos visibles según la etapa: en qué fracción del cuerpo va cada uno. */
export const coreAt = (s: Scene, n: number): Map<number, SerpentMaterial> => { const m = new Map<number, SerpentMaterial>(); s.cores.forEach((c, i) => { const k = Math.round((0.12 + 0.72 * (i + 0.5) / s.cores.length) * (n - 1)); if (k > 0 && k < n) m.set(k, c); }); return m; };
/** Ruido suave barato, para fondos. */
export function noise2(x: number, y: number): number {
  const i = Math.floor(x), j = Math.floor(y), u = x - i, w = y - j, a = u * u * (3 - 2 * u), b = w * w * (3 - 2 * w), h = (p: number, q: number) => hash(p * 1.37 + q * 57.31);
  return (h(i, j) * (1 - a) + h(i + 1, j) * a) * (1 - b) + (h(i, j + 1) * (1 - a) + h(i + 1, j + 1) * a) * b;
}
export const shade = (hex: string, k: number): string => { const n = parseInt(hex.slice(1), 16), c = (v: number) => Math.max(0, Math.min(255, Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k)))); return `rgb(${c(n >> 16)},${c((n >> 8) & 255)},${c(n & 255)})`; };
