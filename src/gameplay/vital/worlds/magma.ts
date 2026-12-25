import { GEYSER } from '../sim';
import { at, BLACK, body, CELL, coreAt, css, disc, facing, frameOf, glow, hash, mix, poly, sprite, stamp, taper, TAU, toWorld, WHITE, type Ctx, type Scene, type RGB, type WorldArt } from './kit';
const HOT: RGB = [255, 120, 30];
const slab = (k: number) => sprite('ma-ba' + k, 72, g => { const hex = (y: number, r: number): [number, number][] => Array.from({ length: 6 }, (_, i) => { const a = i * TAU / 6 + 0.2 + k; return [Math.cos(a) * r, Math.sin(a) * r * 0.86 + y]; }); g.lineJoin = 'round'; g.fillStyle = 'rgba(255,90,20,.35)'; poly(g, hex(11, 24)); g.fill(); for (let y = 10; y >= -8; y -= 2) { poly(g, hex(y, 20)); g.fillStyle = `rgb(${30 + (10 - y)},${22 + (10 - y) * 0.7},${28 + (10 - y) * 0.7})`; g.fill(); } poly(g, hex(-9, 20)); const q = g.createLinearGradient(-15, -26, 14, 8); q.addColorStop(0, '#8d7a80'); q.addColorStop(1, '#40353d'); g.fillStyle = q; g.fill(); g.strokeStyle = 'rgba(255,205,170,.55)'; g.lineWidth = 2; g.stroke(); g.strokeStyle = '#ff7a26'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(-9, -15); g.lineTo(-2, -9); g.lineTo(-4, -2); g.moveTo(-2, -9); g.lineTo(8, -11); g.stroke(); });
const ember = (c: string, d: string, id: string) => sprite('ma-em' + id, 64, g => { g.beginPath(); g.moveTo(0, -25); g.bezierCurveTo(5, -13, 18, -7, 15, 8); g.bezierCurveTo(13, 21, -13, 21, -15, 8); g.bezierCurveTo(-17, -4, -6, -7, 0, -25); g.fillStyle = d; g.fill(); g.beginPath(); g.moveTo(1, -12); g.bezierCurveTo(4, -4, 11, 0, 9, 9); g.bezierCurveTo(7, 17, -8, 17, -9, 8); g.bezierCurveTo(-9, 1, -2, -3, 1, -12); g.fillStyle = c; g.fill(); g.beginPath(); g.ellipse(0, 9, 4.6, 6, 0, 0, TAU); g.fillStyle = '#fffbe2'; g.fill(); });
function snake(ctx: Ctx, s: Scene): void {
  const { v, time, mat } = s; void time;
    // lava por dentro, roca por fuera
    const pts = body(v, 15.5, 2), n = pts.length, hot = mix(mat.accent, HOT, 0.25), cores = coreAt(s, n); ctx.lineJoin = ctx.lineCap = 'round';
    const line = (w: number, c: string) => { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); pts.slice(0, Math.max(2, n - 2)).forEach((q, i) => (i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y))); ctx.stroke(); };
    ctx.globalCompositeOperation = 'lighter'; line(58, css(hot, 0.20)); line(42, css(hot, 0.30)); ctx.globalCompositeOperation = 'source-over'; line(23, css(hot)); line(12, css(mix(hot, WHITE, 0.6)));
    for (let i = n - 1; i > 0; i--) {
      const q = pts[i], k = i / n, r = 17.5 * taper(k), c = cores.get(i);
      at(ctx, q.x, q.y, q.a, () => { const w = 6.6, d: [number, number][] = [[w, -r * 0.62], [w - 2, -r], [-w + 1, -r * 1.04], [-w - 3, -r * 0.4], [-w - 1, r * 0.4], [-w + 1, r * 1.04], [w - 2, r], [w, r * 0.62], [w + 2.4, 0]]; ctx.fillStyle = css(mix(mix([44, 32, 38], mat.body, 0.66), WHITE, i % 2 ? 0.12 : 0)); poly(ctx, d); ctx.fill(); ctx.strokeStyle = 'rgba(12,5,8,.9)'; ctx.lineWidth = 2; ctx.stroke(); ctx.strokeStyle = css(mix(mat.rim, WHITE, 0.2), 0.75); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(w - 2, -r + 1); ctx.lineTo(-w + 1, -r); ctx.moveTo(w - 2, r - 1); ctx.lineTo(-w + 1, r); ctx.stroke(); if (i % 3 === 0) { ctx.fillStyle = '#54434a'; for (const e of [-1, 1]) { poly(ctx, [[4, e * r * 0.9], [-9, e * (r + 9)], [-6, e * r * 0.9]]); ctx.fill(); } } });
      if (c) { glow(ctx, q.x, q.y, 30, c.accent, 0.9); disc(ctx, q.x, q.y, 8, css(c.rim)); disc(ctx, q.x, q.y, 4, '#fff'); }
    }
    const h = pts[0]; if (h) { const a = facing(v); glow(ctx, h.x, h.y, 62, hot, 0.65); at(ctx, h.x, h.y, a, () => {
      ctx.lineJoin = 'round'; const plate = (d: [number, number][], c: RGB) => { poly(ctx, d); ctx.fillStyle = css(c); ctx.fill(); ctx.strokeStyle = 'rgba(12,5,8,.95)'; ctx.lineWidth = 2.6; ctx.stroke(); }, base = mix([58, 42, 48], mat.body, 0.7);
      for (const e of [-1, 1]) { plate([[-2, e * 15], [-24, e * 31], [-40, e * 27], [-22, e * 19], [-14, e * 9]], [214, 184, 150]); }
      disc(ctx, 14, 0, 13, css(mix(hot, WHITE, 0.4))); for (const e of [-1, 1]) plate([[34, e * 2], [30, e * 11], [12, e * 19], [-13, e * 20], [-20, e * 8], [-18, 0], [4, 0]], mix(base, WHITE, e < 0 ? 0.13 : 0.03));
      plate([[31, 0], [16, -6], [-14, -5], [-20, 0], [-14, 5], [16, 6]], mix(base, mat.rim, 0.42)); ctx.strokeStyle = css(mix(hot, WHITE, 0.5)); ctx.lineWidth = 2.4; for (const e of [-1, 1]) { ctx.beginPath(); ctx.moveTo(28, e * 7); ctx.lineTo(12, e * 9); ctx.lineTo(-10, e * 10); ctx.stroke(); }
      for (const e of [-1, 1]) { ctx.fillStyle = v.stall > 0 || v.hurt > 0 ? '#fff' : '#fff6b8'; poly(ctx, [[19, e * 9.5], [8, e * 15.5], [5, e * 10.5]]); ctx.fill(); }
    }); }
}
export const magma: WorldArt = {
  snake,
  bake(ctx, f, v, r) {
    const g = ctx.createLinearGradient(0, f.t - f.m, 0, f.t + f.h + f.m); g.addColorStop(0, '#ff8a1f'); g.addColorStop(0.5, '#ff5a12'); g.addColorStop(1, '#e02c08'); ctx.fillStyle = g; ctx.fillRect(f.l - f.m, f.t - f.m, f.w + f.m * 2, f.h + f.m * 2);
    for (let i = 0; i < 50; i++) { const x = f.l - f.m + r() * (f.w + f.m * 2), y = f.t - f.m + r() * (f.h + f.m * 2), q = 50 + r() * 90, a = ctx.createRadialGradient(x, y, 2, x, y, q); a.addColorStop(0, i % 2 ? 'rgba(255,230,90,.6)' : 'rgba(150,10,0,.5)'); a.addColorStop(1, 'rgba(255,80,0,0)'); ctx.fillStyle = a; ctx.fillRect(x - q, y - q, q * 2, q * 2); }
    // placas de roca con vértices compartidos: las grietas quedan encendidas
    const S = 58, nx = Math.ceil((f.w + f.m * 2) / S) + 2, ny = Math.ceil((f.h + f.m * 2) / S) + 2, P = (i: number, j: number): [number, number] => [f.l - f.m + (i - 0.5 + (hash(i * 3.3 + j * 17.7) - 0.5) * 0.66) * S, f.t - f.m + (j - 0.5 + (hash(i * 9.1 + j * 5.3) - 0.5) * 0.66) * S];
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const q = [P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)], cx = (q[0][0] + q[2][0]) / 2, cy = (q[0][1] + q[2][1]) / 2, inside = cx > f.l - 12 && cx < f.l + f.w + 12 && cy > f.t - 12 && cy < f.t + f.h + 12;
      if (!inside && hash(i * 5 + j * 11) > 0.34) continue; const k = inside ? 0.92 : 0.8, d = q.map(([x, y]) => [cx + (x - cx) * k, cy + (y - cy) * k] as [number, number]), t = hash(i + j * 41);
      ctx.lineJoin = 'round'; poly(ctx, d); ctx.fillStyle = `rgb(${46 + t * 22 | 0},${34 + t * 16 | 0},${42 + t * 16 | 0})`; ctx.strokeStyle = 'rgba(20,8,10,.9)'; ctx.lineWidth = 3; ctx.fill(); ctx.stroke(); ctx.strokeStyle = 'rgba(255,190,150,.16)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(d[3][0], d[3][1]); ctx.lineTo(d[0][0], d[0][1]); ctx.lineTo(d[1][0], d[1][1]); ctx.stroke();
      if (t > 0.7) { ctx.fillStyle = 'rgba(0,0,0,.18)'; disc(ctx, cx + 6, cy + 4, 5 + t * 6, 'rgba(0,0,0,.2)'); }
    }
    ctx.lineJoin = 'round'; for (const [w, c] of [[20, 'rgba(255,90,10,.30)'], [11, '#2b1b20'], [4, '#ffb14a']] as const) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.strokeRect(f.l - 7, f.t - 7, f.w + 14, f.h + 14); }
    void v;
  },
  draw(ctx, s) {
    const { v, mat, time } = s, f = frameOf(v);
    for (const o of v.obstacles) if (o.kind === 'geyser') {
      const p = toWorld(v, o.x, o.y), c = (o.t + o.phase) % GEYSER.cycle, w = Math.max(0, Math.min(1, (c - (GEYSER.cycle - GEYSER.blast - GEYSER.warn)) / GEYSER.warn));
      disc(ctx, p.x, p.y, 17, '#1d1014'); disc(ctx, p.x, p.y, 12, css(mix([90, 20, 8], [255, 220, 90], w))); ctx.strokeStyle = '#6b5559'; ctx.lineWidth = 5; ctx.setLineDash([9, 5]); disc(ctx, p.x, p.y, 17.5); ctx.stroke(); ctx.setLineDash([]);
      if (w > 0 && !o.on) { glow(ctx, p.x, p.y, 34 + w * 26, HOT, 0.4 + w * 0.5); ctx.strokeStyle = Math.sin(o.t * 20) > 0 ? '#ffe45c' : '#ff4a1c'; ctx.lineWidth = 4; disc(ctx, p.x, p.y, 21); ctx.stroke(); }
    }
    for (const o of v.obstacles) if (o.kind === 'solid') { const p = toWorld(v, o.x, o.y); stamp(ctx, slab(o.id % 3), p.x, p.y, 70); }
    for (const q of v.foods) { const p = toWorld(v, q.x, q.y), k = 1 + Math.sin(time * 8 + q.id) * 0.07; glow(ctx, p.x, p.y, 54, q.rare ? [70, 170, 255] : [255, 170, 40], 0.85); at(ctx, p.x, p.y - 3, Math.sin(time * 5) * 0.07, () => stamp(ctx, q.rare ? ember('#d6f7ff', '#2b8dff', 'r') : ember('#ffe25a', '#ff5a14', 'n'), 0, 0, 68), 1, k); }
    if (!s.bare) snake(ctx, s);
    for (const o of v.obstacles) if (o.kind === 'geyser' && o.on) { const p = toWorld(v, o.x, o.y), k = ((o.t + o.phase) % GEYSER.cycle - (GEYSER.cycle - GEYSER.blast)) / GEYSER.blast, w = Math.sin(Math.PI * Math.min(1, k * 1.05)); glow(ctx, p.x, p.y, 92, HOT, 0.95 * w); ctx.globalCompositeOperation = 'lighter'; for (const [R, c] of [[25, 'rgba(255,80,10,.85)'], [17, 'rgba(255,190,50,.9)'], [9, '#fff8d8']] as const) { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(p.x, p.y - 26 * w, R * (0.7 + w * 0.3), (R + 30) * w + 3, 0, 0, TAU); ctx.fill(); } ctx.globalCompositeOperation = 'source-over'; for (let i = 0; i < 12; i++) { const a = hash(i + o.id) * TAU, d = k * (40 + hash(i * 3) * 46); disc(ctx, p.x + Math.cos(a) * d, p.y + Math.sin(a) * d * 0.7 - Math.sin(k * Math.PI) * 46, 5 * (1 - k) + 1, i % 2 ? '#ffd84d' : '#ff6a1f'); } }
    if (!s.bare) for (let i = 0; i < (s.low ? 10 : 30); i++) { const k = (time * (0.12 + hash(i) * 0.16) + hash(i * 5)) % 1, x = f.l - 60 + hash(i * 9) * (f.w + 120) + Math.sin(time + i) * 18, y = f.t + f.h + 80 - k * (f.h + 200); ctx.globalAlpha = Math.sin(k * Math.PI); disc(ctx, x, y, 1.6 + hash(i * 2) * 2.4, i % 3 ? '#ffb347' : '#ff6a2b'); } ctx.globalAlpha = 1; void CELL; void BLACK; void (0 as unknown as Ctx);
  }
};
