import { WORLDS, WORLD_IDS, type Vital, type WorldId } from '../sim';
import { anime } from './anime'; import { bloques } from './bloques'; import { cosmos } from './cosmos'; import { cristal } from './cristal'; import { magma } from './magma'; import { oceano } from './oceano'; import { retro } from './retro'; import { tinta } from './tinta'; import { neon } from './neon';
import { at, disc, frameOf, glow, hash, TAU, toWorld, type Ctx, type RGB, type Scene, type WorldArt } from './kit';
import { hexToRgb } from '../../render/serpent/materials';
export type { Scene } from './kit';
export const ART: Record<WorldId, WorldArt> = { bloques, anime, oceano, cosmos, magma, cristal, tinta, neon, retro };
const M = 420;
/** Fondos ya pintados. El del mundo actual va en detalle; los de los portales, en miniatura. */
export class Worlds {
  private big = new Map<string, HTMLCanvasElement>(); private small = new Map<WorldId, HTMLCanvasElement>(); private queue: (() => void)[] = [];
  private paint(id: WorldId, v: Vital, scale: number): HTMLCanvasElement {
    const f = frameOf(v, M), c = document.createElement('canvas'); c.width = Math.ceil((f.w + M * 2) * scale); c.height = Math.ceil((f.h + M * 2) * scale);
    const g = c.getContext('2d', { alpha: false })!; g.scale(scale, scale); g.translate(-(f.l - M), -(f.t - M)); let n = 7; ART[id].bake(g, f, id === v.world ? v : { ...v, world: id, hole: null }, () => hash(n++ * 1.618 + id.length * 13)); return c;
  }
  ground(id: WorldId, v: Vital, density: number): HTMLCanvasElement {
    const key = id + (id === 'cosmos' && v.hole ? v.hole.x + ',' + v.hole.y : '') + v.cols + 'x' + v.rows; let c = this.big.get(key);
    if (!c) { const f = frameOf(v, M), area = (f.w + M * 2) * (f.h + M * 2); if (this.big.size > 2) this.big.delete(this.big.keys().next().value!); c = this.paint(id, v, Math.min(2, Math.max(1, density), Math.sqrt(6.5e6 / area))); this.big.set(key, c); }
    return c;
  }
  /** Prepara lo que se verá tras el portal, un fondo por cuadro libre, para que cruzar no dé tirones. */
  prepare(v: Vital, density: number): void { for (const p of v.portals) { this.queue.push(() => { if (!this.small.has(p.to)) this.small.set(p.to, this.paint(p.to, v, 0.34)); }); if (p.to !== 'cosmos') this.queue.push(() => { this.ground(p.to, v, density); }); } }
  private peek(id: WorldId): HTMLCanvasElement | undefined { return this.small.get(id); }
  clear(): void { this.big.clear(); this.small.clear(); this.queue = []; }
  private scene(ctx: Ctx, id: WorldId, s: Scene, density: number): void { const f = frameOf(s.v, M); ctx.drawImage(this.ground(id, s.v, density), f.l - M, f.t - M, f.w + M * 2, f.h + M * 2); }
  /** Ruptura: el segundo mundo asoma por una grieta en diagonal que respira. */
  private torn(ctx: Ctx, s: Scene, density: number): void {
    const v = s.v, f = frameOf(v), N = 16, line: [number, number][] = []; for (let i = 0; i <= N; i++) { const k = i / N; line.push([f.l - 30 + (f.w + 60) * k + (hash(i * 3.3) - 0.5) * 34, f.t + f.h * (0.78 - 0.56 * k) + (hash(i * 7.1) - 0.5) * 46 + Math.sin(s.time * 0.9 + i) * 7]); }
    const path = (g: Ctx) => { g.beginPath(); line.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); };
    ctx.save(); path(ctx); ctx.lineTo(f.l + f.w + M, f.t + f.h + M); ctx.lineTo(f.l - M, f.t + f.h + M); ctx.closePath(); ctx.clip(); this.scene(ctx, v.blend!, s, density); ctx.restore();
    const c = hexToRgb(WORLDS[v.blend!].color); ctx.save(); ctx.lineJoin = 'round'; for (const [w, a] of [[22, 0.22], [9, 0.55], [3, 1]]) { ctx.lineWidth = w; ctx.strokeStyle = w === 3 ? '#fff' : `rgba(${c.join(',')},${a})`; path(ctx); ctx.stroke(); } ctx.restore();
  }
  private actors(ctx: Ctx, s: Scene): void {
    const v = s.v; if (!v.blend) { ART[v.world].draw(ctx, s); return; }
    const only = (w: WorldId, foods: Vital['foods']): Vital => ({ ...v, world: w, foods, obstacles: v.obstacles.filter(o => o.of === w), jellies: w === 'oceano' ? v.jellies : [], currents: w === 'oceano' ? v.currents : [], hole: w === 'cosmos' ? v.hole : null });
    ART[v.blend].draw(ctx, { ...s, v: only(v.blend, []), bare: true }); ART[v.world].draw(ctx, { ...s, v: only(v.world, v.foods) });
  }
  /** `reveal` 0–1: cuánto se ha abierto el mundo nuevo desde el portal. */
  draw(ctx: Ctx, s: Scene, density: number, reveal: number, cx: number, cy: number): void {
    const v = s.v, f = frameOf(v, M), R = reveal ** 1.7 * Math.hypot(f.w, f.h) * 1.25;
    this.queue.shift()?.();
    if (reveal < 1 && v.from) { this.scene(ctx, v.from, s, density); ctx.save(); disc(ctx, cx, cy, R); ctx.clip(); }
    this.scene(ctx, v.world, s, density); if (v.blend) this.torn(ctx, s, density); portals(ctx, s, id => this.peek(id)); this.actors(ctx, s); names(ctx, s);
    if (reveal < 1 && v.from) {
      ctx.restore(); const c = hexToRgb(WORLDS[v.world].color); ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (const [w, a] of [[46, 0.25], [16, 0.7], [5, 1]]) { ctx.strokeStyle = `rgba(${c.join(',')},${a * (1 - reveal * 0.6)})`; ctx.lineWidth = w; disc(ctx, cx, cy, R); ctx.stroke(); } ctx.restore();
    }
  }
}
/** Portal: una ventana al otro mundo, con su nombre. */
function portals(ctx: Ctx, s: Scene, peek: (id: WorldId) => HTMLCanvasElement | undefined): void {
  for (const p of s.v.portals) {
    const w = WORLDS[p.to], c = hexToRgb(w.color) as RGB, q = toWorld(s.v, p.x, p.y), open = Math.min(1, p.t / 0.6), k = 1 - (1 - open) ** 3, R = 46 * k * (1 + Math.sin(s.time * 3) * 0.03); if (k <= 0) continue;
    glow(ctx, q.x, q.y, R * 2.5, c, 0.75); ctx.save(); disc(ctx, q.x, q.y, R, '#05030f'); ctx.clip(); const im = peek(p.to); if (im) { const z = 150, sx = im.width * 0.5 - z / 2 + Math.sin(s.time * 0.7) * 16, sy = im.height * 0.42 - z / 2 + Math.cos(s.time * 0.6) * 16; ctx.drawImage(im, sx, sy, z, z, q.x - R, q.y - R, R * 2, R * 2); }
    const g = ctx.createRadialGradient(q.x, q.y, R * 0.45, q.x, q.y, R); g.addColorStop(0, `rgba(${c.join(',')},0)`); g.addColorStop(1, `rgba(${c.join(',')},.85)`); ctx.fillStyle = g; ctx.fillRect(q.x - R, q.y - R, R * 2, R * 2); ctx.restore();
    at(ctx, q.x, q.y, s.time * 1.9, () => { ctx.lineCap = 'round'; for (let i = 0; i < 9; i++) { const a = i * TAU / 9; ctx.strokeStyle = i % 3 ? w.color : '#fff'; ctx.lineWidth = i % 3 ? 7 : 4.5; ctx.beginPath(); ctx.arc(0, 0, R + 2 + (i % 2) * 4, a, a + 0.46); ctx.stroke(); } });
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 10; i++) { const t = (s.time * 0.9 + hash(i)) % 1, a = hash(i * 7) * TAU + t * 2.4, d = R + 46 * (1 - t); ctx.fillStyle = `rgba(${c.join(',')},${t})`; disc(ctx, q.x + Math.cos(a) * d, q.y + Math.sin(a) * d, 2.6 * t + 1); ctx.fill(); } ctx.restore();
  }
}
/** Los nombres van encima de todo para que nada los tape. */
function names(ctx: Ctx, s: Scene): void {
  for (const p of s.v.portals) { if (p.t < 0.35) continue; const w = WORLDS[p.to], q = toWorld(s.v, p.x, p.y), R = 46;
    ctx.font = 'italic 900 23px "Exo 2", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; const f = frameOf(s.v), hw = ctx.measureText(w.name).width / 2 + 6, tx = Math.max(f.l + hw, Math.min(f.l + f.w - hw, q.x)), ty = q.y + (p.y > s.v.rows - 4 ? -R - 24 : R + 24); ctx.lineWidth = 7; ctx.strokeStyle = 'rgba(5,3,15,.88)'; ctx.strokeText(w.name, tx, ty); ctx.fillStyle = '#fff'; ctx.fillText(w.name, tx, ty);
  }
}
export { WORLD_IDS };
