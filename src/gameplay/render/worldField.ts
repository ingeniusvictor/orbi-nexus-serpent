/** RV-21 — Dibujo de los mundos sueltos y de las formas ganadas. Reutiliza el arte de Vital Flow. */
import { CELL, createVital, WORLDS, type Vital, type WorldId } from '../vital/sim';
import { ART } from '../vital/worlds';
import { at, hash, TAU, type Ctx, type Scene } from '../vital/worlds/kit';
import { BASE_R, reach, type Field, type Patch, type Walk } from '../worldField';
import { css, ENERGY_MATERIALS, hexToRgb, type SerpentMaterial } from './serpent/materials';

const SIDE = 560, LOBES = 4, floors = new Map<string, HTMLCanvasElement>();
/** Borde de salpicadura: irregular, suave y siempre igual para el mismo mundo. */
const edge = (a: number, seed: number) => 1 + Math.sin(a * 3 + seed) * 0.035 + Math.sin(a * 7 + seed * 2.3) * 0.028 + Math.sin(a * 13 + seed * 5.1) * 0.016;
function outline(g: Ctx, R: number, seed: number): void { g.beginPath(); for (let i = 0; i <= 90; i++) { const a = i / 90 * TAU, r = R * edge(a, seed); if (i) g.lineTo(Math.cos(a) * r, Math.sin(a) * r); else g.moveTo(r, 0); } g.closePath(); }
export const seedOf = (w: WorldId): number => w.length * 1.7 + w.charCodeAt(0) * 0.37;
/** Suelo del mundo recortado en su salpicadura. Se pinta una sola vez por mundo. */
export function floorOf(w: WorldId, size = SIDE): HTMLCanvasElement {
  const key = w + size; let c = floors.get(key); if (c) return c;
  c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d')!, k = size / 2 / 1.12 / BASE_R, seed = seedOf(w); g.translate(size / 2, size / 2); g.scale(k, k);
  g.save(); outline(g, BASE_R, seed); g.clip(); const v = blank(w, 20); let n = 3; ART[w].bake(g, { l: v.left, t: v.top, w: 20 * CELL, h: 20 * CELL, m: 120 }, v, () => hash(n++ * 2.31 + seed));
  const sh = g.createRadialGradient(0, 0, BASE_R * 0.72, 0, 0, BASE_R * 1.06); sh.addColorStop(0, 'rgba(4,4,16,0)'); sh.addColorStop(1, 'rgba(4,4,16,.5)'); g.fillStyle = sh; g.fillRect(-BASE_R * 1.1, -BASE_R * 1.1, BASE_R * 2.2, BASE_R * 2.2); g.restore();
  const rgb = hexToRgb(WORLDS[w].color); g.lineJoin = 'round'; for (const [lw, a] of [[26, 0.16], [12, 0.4], [4.5, 1]]) { g.lineWidth = lw; g.strokeStyle = lw === 4.5 ? css([rgb[0] * 0.5 + 127, rgb[1] * 0.5 + 127, rgb[2] * 0.5 + 127]) : css(rgb, a); outline(g, BASE_R, seed); g.stroke(); }
  // gotas alrededor
  for (let i = 0; i < 14; i++) { const a = hash(i + seed) * TAU, r = BASE_R * (1.04 + hash(i * 3 + seed) * 0.07); g.fillStyle = css(rgb, 0.9); g.beginPath(); g.arc(Math.cos(a) * r, Math.sin(a) * r, 3 + hash(i * 9) * 6, 0, TAU); g.fill(); }
  floors.set(key, c); void LOBES; return c;
}
const blank = (w: WorldId, n: number): Vital => { const v = createVital({ cols: n, rows: n, left: -n * CELL / 2, top: -n * CELL / 2, world: w, rng: () => 0.5 }); v.obstacles = []; v.foods = []; v.jellies = []; v.portals = []; v.currents = []; v.hole = null; return v; };
/** Prepara los suelos de a uno por cuadro, para que un estallido nunca dé un tirón. */
const waiting: WorldId[] = []; export const warmFloor = (w: WorldId): void => { if (!floors.has(w + SIDE) && !waiting.includes(w)) waiting.push(w); };
export const warmStep = (): void => { const w = waiting.shift(); if (w) floorOf(w); };
export type View = { l: number; t: number; r: number; b: number };
const FAKE = ENERGY_MATERIALS.foton;
export function drawField(ctx: Ctx, f: Field, time: number, low: boolean, view?: View): void {
  warmStep();
  for (const p of f.patches) if (!view || (p.x + p.r * 1.2 > view.l && p.x - p.r * 1.2 < view.r && p.y + p.r * 1.2 > view.t && p.y - p.r * 1.2 < view.b)) drawPatch(ctx, p, time, low);
}
export function drawPatch(ctx: Ctx, p: Patch, time: number, low: boolean): void {
  const R = reach(p), k = R / BASE_R; if (k < 0.02) return; const seed = seedOf(p.world), rgb = hexToRgb(WORLDS[p.world].color), size = R * 1.12 * 2, c = p.color;
  ctx.save(); ctx.translate(p.x, p.y);
  ctx.globalAlpha = (p.fade ? 1 - p.fade : 1) * (0.3 + 0.62 * c); if (c < 0.98 && 'filter' in ctx && !low) ctx.filter = `grayscale(${Math.round((1 - c) * 100)}%)`;
  ctx.drawImage(floorOf(p.world), -size / 2, -size / 2, size, size); if ('filter' in ctx) ctx.filter = 'none';
  if (p.mix && !p.fade) { // el otro mundo entra por la mitad, con un borde que ondula
    const k = Math.min(1, p.mix.left, 1.5), z = [...Array(17)].map((_, i) => [(i / 16 - 0.5) * 2.4 * R, Math.sin(i * 0.9 + time * 2.4) * R * 0.07] as const); ctx.save(); ctx.rotate(-0.6); ctx.beginPath(); z.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.lineTo(R * 1.3, R * 1.3); ctx.lineTo(-R * 1.3, R * 1.3); ctx.closePath(); ctx.clip(); ctx.rotate(0.6); ctx.globalAlpha = k; ctx.drawImage(floorOf(p.mix.world), -size / 2, -size / 2, size, size); ctx.restore();
    ctx.save(); outline(ctx, R, seed); ctx.clip(); ctx.rotate(-0.6); ctx.globalAlpha = k; for (const [w, col] of [[16, css(hexToRgb(WORLDS[p.mix.world].color), 0.5)], [4, '#fff']] as const) { ctx.lineWidth = w; ctx.strokeStyle = col; ctx.beginPath(); z.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); } ctx.restore();
  }
  if (c > 0.4 && !p.fade) {
    ctx.globalAlpha = 1; ctx.save(); ctx.rotate(p.turn); ctx.scale(k, k);
    if (p.world === 'oceano' || p.world === 'cosmos') { outline(ctx, BASE_R * 0.985, seed); ctx.clip(); }
    const s: Scene = { v: p.board, time, dt: 0, mat: FAKE, stage: 1, cores: [], low: true, bare: true, official: () => {} }; ART[p.world].draw(ctx, s); ctx.restore();
    if (p.world === 'retro') { ctx.setLineDash([12, 9]); ctx.lineDashOffset = -time * 30; ctx.strokeStyle = '#1d2a12'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(0, 0, R * 0.94, 0, TAU); ctx.stroke(); ctx.setLineDash([]); }
    if (p.world === 'neon' || p.world === 'anime') { const z = (time * 0.55 + seed) % 1; ctx.strokeStyle = css(rgb, 0.6 * (1 - z)); ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(0, 0, R * z, 0, TAU); ctx.stroke(); }
    if (p.world === 'anime' && !low) for (let i = 0; i < 9; i++) { const z = (time * 0.12 + hash(i)) % 1, x = (hash(i * 3) - 0.5) * R * 1.3 + z * 60, y = (z - 0.5) * R * 1.4; at(ctx, x, y, time + i, () => { ctx.fillStyle = `rgba(255,190,220,${Math.sin(z * Math.PI)})`; ctx.beginPath(); ctx.ellipse(0, 0, 8, 4, 0, 0, TAU); ctx.fill(); }); }
  }
  // estallido de nacimiento
  if (p.grow < 1 && !p.fade) { ctx.globalCompositeOperation = 'lighter'; for (const [w, a] of [[34, 0.35], [10, 0.9]]) { ctx.globalAlpha = a * (1 - p.grow); ctx.strokeStyle = css(rgb); ctx.lineWidth = w; ctx.beginPath(); ctx.arc(0, 0, R * (1 + p.grow * 0.35), 0, TAU); ctx.stroke(); } }
  ctx.restore();
}
/** Jirón de mundo que arrastra un rival: un disco pequeño de su suelo bajo la cabeza y otro a medio cuerpo. */
export function drawTrail(ctx: Ctx, w: WorldId, pts: readonly { x: number; y: number }[], r: number, time: number): void {
  const im = floorOf(w); ctx.save();
  for (const [k, s, a] of [[0.95, 0.5, 0.4], [0.55, 0.75, 0.6], [0, 1, 0.85]]) { const q = pts[Math.min(pts.length - 1, Math.floor(k * pts.length))]; if (!q) continue; const z = r * s * 2 * (1 + Math.sin(time * 3 + k * 5) * 0.05); ctx.globalAlpha = a; ctx.drawImage(im, q.x - z / 2, q.y - z / 2, z, z); }
  ctx.restore();
}

/** Hebra que une dos mundos mientras dura el puente. */
export function drawBridges(ctx: Ctx, f: Field, w: Walk, time: number): void {
  for (const b of w.bridges) { const A = f.patches.find(p => p.id === b.from), B = f.patches.find(p => p.id === b.to); if (!A || !B) continue; const k = Math.min(1, b.left / 2), a = Math.atan2(B.y - A.y, B.x - A.x), L = Math.hypot(B.x - A.x, B.y - A.y);
    at(ctx, A.x, A.y, a, () => { ctx.lineCap = 'round'; for (const [s, c] of [[1, WORLDS[A.world].color], [-1, WORLDS[B.world].color]] as const) for (const [lw, al] of [[20, 0.2], [5, 1]]) { ctx.globalAlpha = al * k; ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.beginPath(); for (let i = 0; i <= 40; i++) { const x = i / 40 * L, y = Math.sin(i * 0.42 + time * 3) * 26 * s * Math.sin(i / 40 * Math.PI); if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); } ctx.stroke(); } ctx.globalAlpha = 1; }); }
}
export type Form = { points: { x: number; y: number }[]; angle: number; halfWidth: number; material: SerpentMaterial; stage: number; cores: SerpentMaterial[]; time: number; low: boolean; mood?: number; hurt?: boolean; alpha?: number };
const NATIVE = 16.5; let actor: Vital | null = null;
export const hasForm = (w: string | null | undefined): w is WorldId => Boolean(w && ART[w as WorldId]?.snake);
/** La serpiente con la forma de un mundo, en cualquier modo. Solo cambia la apariencia: el tamaño es el de siempre. */
export function drawForm(ctx: Ctx, w: WorldId, o: Form): boolean {
  const snake = ART[w].snake; if (!snake || o.points.length < 3) return false;
  actor ??= blank('bloques', 6); const k = Math.max(0.55, o.halfWidth / NATIVE), v = actor;
  v.world = w; v.mood = o.mood ?? 0; v.hurt = o.hurt ? 1 : 0; v.stall = 0; v.grow = 0; v.free = { line: o.points.map(q => ({ x: q.x / k, y: q.y / k })), angle: o.angle };
  ctx.save(); if (o.alpha !== undefined) ctx.globalAlpha = o.alpha; ctx.scale(k, k);
  snake(ctx, { v, time: o.time, dt: 0, mat: o.material, stage: o.stage, cores: o.cores, low: o.low, official: () => {} }); ctx.restore(); return true;
}
