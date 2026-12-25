import { DROP_WARN } from '../sim';
import { body, box, CELL, coreAt, css, frameOf, glow, hash, mix, noise2, shade, toWorld, WHITE, type Ctx, type Scene, type WorldArt } from './kit';
/** Cubo visto desde arriba y un poco de frente: cara superior, cara frontal y sombra. */
function cube(ctx: Ctx, x: number, y: number, s: number, h: number, top: string, front: string, lift = 0, shadow = 0.28): void {
  if (shadow) { ctx.fillStyle = `rgba(16,40,20,${shadow})`; ctx.fillRect(x - s + 5, y - s + 7, s * 2 + 3, s * 2); }
  const y0 = y - lift;
  ctx.fillStyle = front; ctx.fillRect(x - s, y0 + s - h, s * 2, h);
  ctx.fillStyle = top; ctx.fillRect(x - s, y0 - s - h, s * 2, s * 2);
  ctx.fillStyle = 'rgba(255,255,255,.34)'; ctx.fillRect(x - s, y0 - s - h, s * 2, 3); ctx.fillRect(x - s, y0 - s - h, 3, s * 2);
  ctx.fillStyle = 'rgba(0,0,0,.14)'; ctx.fillRect(x + s - 3, y0 - s - h, 3, s * 2); ctx.fillStyle = 'rgba(0,0,0,.2)'; ctx.fillRect(x - s, y0 + s - 4, s * 2, 4);
}
const STONE = ['#b9c0c9', '#a5aeb9', '#c6ccd4'], WOOD = ['#d99a4e', '#cf8d3f'];
type Item = { y: number; fn: () => void };
function cubes(ctx: Ctx, s: Scene, items: Item[]): void {
  const { v, mat, time } = s;
    const pts = body(v, 35, 0), n = pts.length, cores = coreAt(s, n);
    pts.forEach((q, i) => items.push({ y: q.y + (i ? 0 : 1), fn: () => {
      const k = i / Math.max(1, n - 1), size = i ? 17.5 - k * 5 : 20.5, h = i ? 20 - k * 8 : 26, hop = i ? Math.max(0, Math.sin(time * 9 - i * 0.7)) * 2.5 : 0, c = i % 2 ? mix(mat.body, mat.rim, 0.55) : mix(mat.accent, mat.rim, 0.25);
      cube(ctx, q.x, q.y, size, h, css(v.hurt > 0 ? mix(c, WHITE, 0.7) : c), css(mix(mat.deep, mat.body, 0.7)), hop);
      const core = cores.get(i), y = q.y - h - hop;
      if (core) { glow(ctx, q.x, y, 30, core.accent, 0.75); ctx.fillStyle = css(core.rim); ctx.fillRect(q.x - 8, y - 8, 16, 16); ctx.fillStyle = '#fff'; ctx.fillRect(q.x - 4.5, y - 4.5, 9, 9); }
      if (i) return;
      // Cara cuadrada: ojos hacia donde avanza.
      const d = v.free ? { x: Math.cos(v.free.angle), y: Math.sin(v.free.angle) } : v.dir, px = -d.y, py = d.x, eye = (sd: number) => { const ex = q.x + d.x * 7 + px * 10 * sd, ey = y + d.y * 7 + py * 10 * sd; ctx.fillStyle = '#fff'; ctx.fillRect(ex - 7, ey - 7, 14, 14); ctx.fillStyle = '#141a2c'; if (v.stall > 0) { ctx.fillRect(ex - 5, ey - 2, 10, 4); return; } ctx.fillRect(ex - 3.5 + d.x * 3, ey - 3.5 + d.y * 3, 7.5, 7.5); ctx.fillStyle = '#fff'; ctx.fillRect(ex - 3 + d.x * 3, ey - 3 + d.y * 3, 3, 3); };
      eye(1); eye(-1); ctx.fillStyle = css(mat.hot); ctx.fillRect(q.x - d.x * 13 - 4, y - d.y * 13 - 4, 8, 8);
      if (d.y > 0.7) { ctx.fillStyle = '#141a2c'; ctx.fillRect(q.x - 8, y + 20.5 + 9, 16, v.mood > 0 ? 9 : 4); }
    } }));
}
export const bloques: WorldArt = {
  snake(ctx, s) { const items: Item[] = []; cubes(ctx, s, items); items.sort((a, b) => a.y - b.y).forEach(i => i.fn()); },
  bake(ctx, f, v, r) {
    const cells = Math.ceil(f.m / CELL);
    for (let y = -cells; y < v.rows + cells; y++) for (let x = -cells; x < v.cols + cells; x++) {
      const p = toWorld(v, x, y), inside = x >= 0 && y >= 0 && x < v.cols && y < v.rows;
      if (inside) {
        const c = (x + y) % 2 ? '#8ddb57' : '#7fd04b'; ctx.fillStyle = shade(c, (hash(x * 9 + y * 131) - 0.5) * 0.07); ctx.fillRect(p.x - 20, p.y - 20, 40.5, 40.5);
        ctx.fillStyle = 'rgba(255,255,255,.17)'; ctx.fillRect(p.x - 20, p.y - 20, 40, 2.5); ctx.fillStyle = 'rgba(20,80,20,.13)'; ctx.fillRect(p.x - 20, p.y + 17.5, 40, 2.5);
        if (hash(x * 31 + y * 7) > 0.93) { const q = hash(x + y * 3); ctx.fillStyle = q > 0.5 ? '#ffe45c' : '#ffffff'; ctx.fillRect(p.x - 5 + q * 6, p.y - 5, 8, 8); ctx.fillStyle = '#ff9d2e'; ctx.fillRect(p.x - 2.5 + q * 6, p.y - 2.5, 3, 3); }
        continue;
      }
      const ring = x >= -1 && y >= -1 && x <= v.cols && y <= v.rows, n = noise2(x * 0.23 + 40, y * 0.23 + 9);
      if (ring) { cube(ctx, p.x, p.y, 20, 18, STONE[(x * 7 + y * 3 + 99) % 3], '#747f8c', 0, 0); continue; }
      if (n < 0.36) { ctx.fillStyle = shade('#3fb4ee', (hash(x * 3 + y) - 0.5) * 0.12); ctx.fillRect(p.x - 20, p.y - 20, 40.5, 40.5); ctx.fillStyle = 'rgba(255,255,255,.35)'; if (hash(x + y * 17) > 0.6) ctx.fillRect(p.x - 12, p.y - 2, 18, 3); continue; }
      const h = 6 + Math.floor(n * 5) * 9; cube(ctx, p.x, p.y, 20, h, shade(n > 0.72 ? '#a9785a' : '#57b63a', (hash(x * 5 + y * 77) - 0.5) * 0.12), n > 0.72 ? '#6d4a36' : '#8a5a34', 0, 0);
      if (hash(x * 13 + y * 29) > 0.86 && n <= 0.72) { cube(ctx, p.x, p.y - h, 7, 22, '#9a6335', '#7a4c27', 0, 0); cube(ctx, p.x, p.y - h - 16, 19, 26, '#3fae46', '#2b8436', 0, 0); cube(ctx, p.x, p.y - h - 40, 12, 12, '#58c65a', '#2f9140', 0, 0); }
    }
    void r;
  },
  draw(ctx, s) {
    const { v, time } = s, items: { y: number; fn: () => void }[] = [];
    for (const o of v.obstacles) {
      const p = toWorld(v, o.x, o.y);
      if (o.kind === 'drop' && (!o.on || o.t < DROP_WARN + 0.25)) {
        const k = Math.min(1, o.t / DROP_WARN), fall = o.on ? 0 : Math.max(0, 1 - Math.max(0, k - 0.72) / 0.28), size = 8 + 11 * k;
        ctx.fillStyle = `rgba(40,20,10,${0.2 + 0.35 * k})`; ctx.fillRect(p.x - size, p.y - size, size * 2, size * 2);
        ctx.strokeStyle = Math.sin(o.t * 14) > 0 ? '#ff3b30' : '#ffe14a'; ctx.lineWidth = 3.5; ctx.strokeRect(p.x - 18, p.y - 18, 36, 36);
        if (k > 0.72 || o.on) items.push({ y: p.y + 400, fn: () => cube(ctx, p.x, p.y, 19, 26, WOOD[0], '#9c5f24', fall * fall * 620, 0) });
        continue;
      }
      items.push({ y: p.y, fn: () => {
        if (o.kind === 'drop') { cube(ctx, p.x, p.y, 19, 26, WOOD[o.id % 2], '#9c5f24'); ctx.strokeStyle = 'rgba(110,60,18,.65)'; ctx.lineWidth = 3; ctx.strokeRect(p.x - 13, p.y - 39, 26, 26); ctx.beginPath(); ctx.moveTo(p.x - 13, p.y - 39); ctx.lineTo(p.x + 13, p.y - 13); ctx.stroke(); }
        else { const h = 20 + Math.floor(o.seed * 3) * 9; cube(ctx, p.x, p.y, 19.5, h, STONE[o.id % 3], '#6e7884'); ctx.fillStyle = 'rgba(60,70,84,.25)'; ctx.fillRect(p.x - 8, p.y - h - 6, 9, 7); ctx.fillRect(p.x + 3, p.y - h - 14, 7, 6); }
      } });
    }
    for (const fd of v.foods) {
      const p = toWorld(v, fd.x, fd.y), bob = 7 + Math.sin(time * 4 + fd.id) * 4;
      items.push({ y: p.y, fn: () => {
        if (fd.rare) { glow(ctx, p.x, p.y - bob, 46, [255, 214, 60], 0.7); cube(ctx, p.x, p.y, 13, 15, '#ffe03d', '#e09a00', bob); ctx.fillStyle = '#fffbe0'; ctx.fillRect(p.x - 6, p.y - 21 - bob, 12, 12); }
        else { cube(ctx, p.x, p.y, 12.5, 14, '#ff4b3e', '#bf1f1c', bob); ctx.fillStyle = '#6b3b18'; ctx.fillRect(p.x - 2, p.y - 24 - bob, 5, 9); ctx.fillStyle = '#4fd043'; ctx.fillRect(p.x + 3, p.y - 26 - bob, 10, 6); }
      } });
    }
    if (!s.bare) cubes(ctx, s, items);
    items.sort((a, b) => a.y - b.y).forEach(i => i.fn());
    void box; void frameOf;
  }
};
