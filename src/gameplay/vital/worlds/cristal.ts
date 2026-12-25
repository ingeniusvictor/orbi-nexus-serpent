import { GATE } from '../sim';
import { at, body, CELL, coreAt, css, disc, facing, frameOf, glow, hash, mix, poly, sprite, stamp, taper, TAU, toWorld, WHITE, type Ctx, type Scene, type RGB, type WorldArt } from './kit';
const hsl = (h: number, s: number, l: number, a = 1) => `hsla(${((h % 360) + 360) % 360},${s}%,${l}%,${a})`;
/** Punta de cristal con dos caras y filo. */
function shard(g: Ctx, x: number, y: number, w: number, h: number, a: number, hue: number, al = 1): void { at(g, x, y, a, () => { g.lineJoin = 'round'; const t = w * 0.5; poly(g, [[-t, 0], [-t, -h * 0.68], [0, -h], [0, 0]]); g.fillStyle = hsl(hue, 85, 80, al); g.fill(); poly(g, [[t, 0], [t, -h * 0.68], [0, -h], [0, 0]]); g.fillStyle = hsl(hue + 14, 70, 56, al); g.fill(); poly(g, [[-t, -h * 0.68], [0, -h], [t, -h * 0.68], [0, -h * 0.55]]); g.fillStyle = hsl(hue - 10, 100, 92, al); g.fill(); g.strokeStyle = `rgba(255,255,255,${0.9 * al})`; g.lineWidth = 1.5; poly(g, [[-t, 0], [-t, -h * 0.68], [0, -h], [t, -h * 0.68], [t, 0]]); g.stroke(); }); }
const cluster = (k: number) => sprite('cr-cl' + k, 84, g => { g.fillStyle = 'rgba(30,10,80,.35)'; g.beginPath(); g.ellipse(4, 24, 24, 9, 0, 0, TAU); g.fill(); const h = [285, 195, 325][k]; shard(g, -11, 24, 13, 34, -0.42, h + 20); shard(g, 12, 24, 13, 32, 0.4, h - 15); shard(g, 0, 26, 19, 52, 0.02, h); shard(g, -4, 27, 10, 20, -0.2, h + 40); shard(g, 8, 28, 9, 17, 0.25, h - 30); });
const gem = (id: string, hue: number) => sprite('cr-ge' + id, 64, g => { const o = Array.from({ length: 8 }, (_, i) => { const a = i * TAU / 8 + TAU / 16; return [Math.cos(a) * 22, Math.sin(a) * 22] as [number, number]; }), q = o.map(([x, y]) => [x * 0.52, y * 0.52] as [number, number]); for (let i = 0; i < 8; i++) { const j = (i + 1) % 8; poly(g, [o[i], o[j], q[j], q[i]]); g.fillStyle = hsl(hue + (id === 'r' ? i * 45 : (i % 3) * 14), 95, 52 + 30 * Math.max(0, Math.cos(i * TAU / 8 - 3.6)) + (i % 2) * 6); g.fill(); } poly(g, q); g.fillStyle = hsl(hue, 100, 92); g.fill(); g.strokeStyle = 'rgba(255,255,255,.92)'; g.lineWidth = 1.6; g.lineJoin = 'round'; poly(g, o); g.stroke(); poly(g, q); g.stroke(); });
function snake(ctx: Ctx, s: Scene): void {
  const { v, time, mat } = s;
    const pts = body(v, 23, 2), n = pts.length, cores = coreAt(s, n), c0 = mat.accent;
    const facet = (r: number, sides: number, k: number, stretch = 1) => { const o = Array.from({ length: sides }, (_, i) => { const a = i * TAU / sides; return [Math.cos(a) * r * stretch, Math.sin(a) * r] as [number, number]; }); for (let i = 0; i < sides; i++) { const j = (i + 1) % sides, li = 0.5 + 0.5 * Math.cos(i * TAU / sides + k * 2.2 + time * 0.8), tint: RGB = li > 0.78 ? [255, 255, 255] : i % 3 === 0 ? [190, 130, 255] : i % 3 === 1 ? [120, 245, 255] : mat.rim; poly(ctx, [o[i], o[j], [0, 0]]); ctx.fillStyle = css(mix(mix(mat.body, c0, li), tint, 0.18 + li * 0.42)); ctx.fill(); } ctx.strokeStyle = 'rgba(255,255,255,.92)'; ctx.lineWidth = 1.8; ctx.lineJoin = 'round'; poly(ctx, o); ctx.stroke(); };
    if (n > 1) { ctx.lineCap = ctx.lineJoin = 'round'; ctx.strokeStyle = css(mat.rim, 0.35); ctx.lineWidth = 13; ctx.beginPath(); pts.forEach((q, i) => (i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y))); ctx.stroke(); }
    for (let i = n - 1; i > 0; i--) { const q = pts[i], r = 17.5 * taper(i / n), c = cores.get(i); ctx.fillStyle = 'rgba(20,6,60,.35)'; ctx.beginPath(); ctx.ellipse(q.x + 4, q.y + 9, r, r * 0.8, 0, 0, TAU); ctx.fill(); at(ctx, q.x, q.y, q.a, () => facet(r, 6, i * 0.5, 0.86)); if (c) { glow(ctx, q.x, q.y, 32, c.accent, 0.95); disc(ctx, q.x, q.y, 6.5, css(c.rim)); disc(ctx, q.x, q.y, 3.4, '#fff'); } }
    const h = pts[0]; if (h) { const a = facing(v); glow(ctx, h.x, h.y, 58, mat.accent, 0.6); at(ctx, h.x, h.y, a, () => {
      for (const d of [-1, 1]) { poly(ctx, [[-4, d * 13], [-34, d * 31], [-16, d * 9]]); ctx.fillStyle = css(mix(mat.rim, WHITE, 0.45)); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.6; ctx.stroke(); poly(ctx, [[-10, d * 8], [-40, d * 15], [-18, d * 3]]); ctx.fillStyle = css(mix(mat.accent, [150, 120, 255], 0.4)); ctx.fill(); ctx.stroke(); }
      const top: [number, number][] = [[33, 0], [17, -15], [-9, -19], [-19, 0], [-9, 19], [17, 15]]; top.forEach((p, i) => { const q = top[(i + 1) % 6]; poly(ctx, [p, q, [2, 0]]); ctx.fillStyle = css(mix(mix(mat.body, mat.rim, [0.9, 0.7, 0.5, 0.25, 0.4, 0.6][i]), [170, 235, 255], 0.22)); ctx.fill(); }); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.lineJoin = 'round'; poly(ctx, top); ctx.stroke(); poly(ctx, [[14, 0], [4, -7], [-9, 0], [4, 7]]); ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.fill();
      for (const d of [-1, 1]) { ctx.fillStyle = v.stall > 0 || v.hurt > 0 ? '#ff3b6b' : '#12063a'; poly(ctx, [[21, d * 7], [9, d * 13.5], [8, d * 8]]); ctx.fill(); ctx.fillStyle = '#9ffcff'; poly(ctx, [[17, d * 8], [11, d * 11], [11, d * 8.6]]); ctx.fill(); }
    }); }
}
export const cristal: WorldArt = {
  snake,
  bake(ctx, f, v, r) {
    const S = 70, nx = Math.ceil((f.w + f.m * 2) / S) + 2, ny = Math.ceil((f.h + f.m * 2) / S) + 2, P = (i: number, j: number): [number, number] => [f.l - f.m + (i - 0.5 + (hash(i * 3.1 + j * 7.7) - 0.5) * 0.7) * S, f.t - f.m + (j - 0.5 + (hash(i * 8.9 + j * 2.3) - 0.5) * 0.7) * S];
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) for (const t of [0, 1]) {
      const q = t ? [P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)] : [P(i, j), P(i + 1, j), P(i, j + 1)], cx = (q[0][0] + q[1][0] + q[2][0]) / 3, cy = (q[0][1] + q[1][1] + q[2][1]) / 3, inside = cx > f.l && cx < f.l + f.w && cy > f.t && cy < f.t + f.h, z = hash(i * 13 + j * 29 + t), k = (cy - f.t) / f.h;
      ctx.fillStyle = ctx.strokeStyle = inside ? hsl(232 + k * 48 + z * 16, 62, 30 + z * 13) : hsl(258 + z * 26, 66, 11 + z * 9); ctx.lineWidth = 1; poly(ctx, q); ctx.fill(); ctx.stroke(); if (inside && z > 0.9) { ctx.fillStyle = 'rgba(190,240,255,.20)'; ctx.fill(); }
    }
    const L = ctx.createRadialGradient(f.l + f.w * 0.3, f.t + f.h * 0.25, 10, f.l + f.w * 0.4, f.t + f.h * 0.4, f.h * 0.7); L.addColorStop(0, 'rgba(150,235,255,.32)'); L.addColorStop(1, 'rgba(120,60,255,0)'); ctx.fillStyle = L; ctx.fillRect(f.l, f.t, f.w, f.h);
    for (const [w, c] of [[18, 'rgba(140,240,255,.18)'], [4, '#bdf6ff']] as const) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.strokeRect(f.l - 4, f.t - 4, f.w + 8, f.h + 8); }
    for (let i = 0; i < 74; i++) { const s = i % 4, z = r(), d = 22 + r() * (f.m - 50), x = s < 2 ? f.l - 60 + z * (f.w + 120) : s === 2 ? f.l - d : f.l + f.w + d, y = s === 0 ? f.t - d + 20 : s === 1 ? f.t + f.h + d + 46 : f.t - 60 + z * (f.h + 120), h = 185 + r() * 150, q = 60 + r() * 90; for (const [a, k] of [[-0.45, 0.62], [0.42, 0.6], [0, 1]]) shard(ctx, x + a * 30, y, q * 0.32 * (k + 0.3), q * k, a, h + a * 40, 0.86); }
    void v;
  },
  draw(ctx, s) {
    const { v, mat, time } = s, f = frameOf(v);
    for (const o of v.obstacles) {
      const p = toWorld(v, o.x, o.y);
      if (o.kind === 'solid') { glow(ctx, p.x, p.y, 40, [190, 120, 255], 0.35); stamp(ctx, cluster(o.id % 3), p.x, p.y - 8, 80); continue; }
      const c = (o.t + o.phase) % GATE.cycle, shut = GATE.cycle - GATE.shut, warn = Math.max(0, Math.min(1, (c - (shut - GATE.warn)) / GATE.warn)), up = o.on ? 1 : 0;
      ctx.lineWidth = 3; ctx.strokeStyle = up ? '#ffffff' : warn > 0 ? (Math.sin(o.t * 22) > 0 ? '#fff27a' : '#ff5fa8') : 'rgba(170,240,255,.65)'; ctx.setLineDash(up ? [] : [7, 6]); ctx.beginPath(); ctx.roundRect(p.x - 17, p.y - 17, 34, 34, 7); ctx.stroke(); ctx.setLineDash([]);
      if (up || warn > 0) { const h = up ? 46 : 8 + warn * 12; if (up) glow(ctx, p.x, p.y - 6, 44, [120, 240, 255], 0.6); shard(ctx, p.x - 9, p.y + 14, 14, h * 0.82, -0.08, 190, up ? 1 : 0.6); shard(ctx, p.x + 9, p.y + 14, 14, h * 0.86, 0.08, 205, up ? 1 : 0.6); shard(ctx, p.x, p.y + 17, 16, h, 0, 182, up ? 1 : 0.6); }
    }
    for (const q of v.foods) { const p = toWorld(v, q.x, q.y); glow(ctx, p.x, p.y, 48 + Math.sin(time * 4) * 6, q.rare ? [255, 160, 255] : [120, 255, 220], 0.75); at(ctx, p.x, p.y - 3 + Math.sin(time * 3 + q.id) * 3, Math.sin(time * 1.4) * 0.25, () => stamp(ctx, gem(q.rare ? 'r' : 'n', q.rare ? 0 : 160), 0, 0, 58)); }
    if (s.bare) return;
    snake(ctx, s); const pts = body(v, 23, 2), n = pts.length;
    ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < (s.low ? 8 : 22); i++) { const k = (time * 0.5 + hash(i)) % 1, onBody = i % 2 && pts.length, q = onBody ? pts[Math.floor(hash(i * 7 + Math.floor(time * 0.5 + hash(i))) * n)] : null, x = q ? q.x + 6 : f.l + hash(i * 3) * f.w, y = q ? q.y - 8 : f.t + hash(i * 11) * f.h, z = Math.sin(k * Math.PI) * (q ? 15 : 11); ctx.fillStyle = 'rgba(255,255,255,.92)'; ctx.beginPath(); ctx.moveTo(x, y - z); ctx.quadraticCurveTo(x, y, x + z, y); ctx.quadraticCurveTo(x, y, x, y + z); ctx.quadraticCurveTo(x, y, x - z, y); ctx.quadraticCurveTo(x, y, x, y - z); ctx.fill(); } ctx.globalCompositeOperation = 'source-over'; void CELL;
  }
};
