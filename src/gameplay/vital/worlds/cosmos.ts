import { CELL, TAU, at, body, coreAt, css, disc, facing, frameOf, glow, halo, hash, mix, poly, ribbon, sprite, stamp, taper, toWorld, type Ctx, type RGB, type Scene, type WorldArt } from './kit';
const asteroid = (k: number) => sprite('co-as' + k, 64, g => { const p: [number, number][] = Array.from({ length: 11 }, (_, i) => { const a = i * TAU / 11, r = 17 + hash(k * 9 + i) * 8; return [Math.cos(a) * r, Math.sin(a) * r]; }); poly(g, p); const q = g.createRadialGradient(-9, -11, 2, 0, 0, 27); q.addColorStop(0, '#d8cbe8'); q.addColorStop(0.5, '#7d6f98'); q.addColorStop(1, '#2b2142'); g.fillStyle = q; g.fill(); g.save(); g.clip(); for (let i = 0; i < 6; i++) { const x = (hash(k + i * 3) - 0.5) * 32, y = (hash(k * 5 + i) - 0.5) * 32, r = 3 + hash(i + k) * 4; disc(g, x, y, r, 'rgba(24,14,44,.55)'); g.strokeStyle = 'rgba(235,220,255,.5)'; g.lineWidth = 1.5; g.beginPath(); g.arc(x, y, r, 0.4, 2.4); g.stroke(); } g.restore(); g.strokeStyle = 'rgba(190,160,255,.75)'; g.lineWidth = 2; poly(g, p); g.stroke(); });
const star = (c: string, id: string) => sprite('co-st' + id, 64, g => { g.fillStyle = c; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * TAU / 8 - Math.PI / 2, r = i % 2 ? 11 : 27; i ? g.lineTo(Math.cos(a) * r, Math.sin(a) * r) : g.moveTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 2.4; g.lineJoin = 'round'; g.stroke(); disc(g, 0, 0, 7, '#fff'); });
const swirl = () => sprite('co-sw', 220, g => { for (let i = 0; i < 260; i++) { const a = hash(i) * TAU, r = 42 + hash(i * 7) ** 1.5 * 62, c: RGB = hash(i * 3) > 0.5 ? [255, 190, 110] : [190, 120, 255]; g.strokeStyle = css(c, 0.16 + 0.5 * (1 - (r - 42) / 62)); g.lineWidth = 1 + hash(i + 2) * 3.4; g.beginPath(); g.arc(0, 0, r, a, a + 0.5 + hash(i * 11) * 1.1); g.stroke(); } }, 1.5);
/** Forma Constelación: un velo de nebulosa con estrellas unidas por líneas. En el mundo Cosmos sigue siendo la oficial. */
function constellation(ctx: Ctx, s: Scene): void {
  const { v, time, mat } = s, p = body(v, 7, 2), n = p.length, h = p[0]; if (n < 5 || !h) return; const c = mix(mat.accent, mat.rim, 0.35), w = (k: number) => 17 * taper(k), shape = ribbon(p, w);
  ctx.save(); ctx.lineJoin = ctx.lineCap = 'round'; ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = css(c, 0.14); ctx.lineWidth = 26; ctx.stroke(shape); ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = '#0b0726'; ctx.fill(shape); ctx.save(); ctx.clip(shape); for (let i = 0; i < n; i += 5) { const q = p[i], a = hash(i) * TAU; ctx.globalAlpha = 0.55; stamp(ctx, halo(i % 10 ? mat.accent : [150, 90, 255], 0.8), q.x + Math.cos(a + time) * 8, q.y + Math.sin(a + time) * 8, 52); } ctx.globalAlpha = 1; for (let i = 0; i < n; i += 2) { const q = p[i], off = (hash(i * 7) - 0.5) * 26, tw = 0.4 + 0.6 * Math.abs(Math.sin(time * 2.4 + i)); disc(ctx, q.x - Math.sin(q.a) * off, q.y + Math.cos(q.a) * off, 0.8 + hash(i * 3) * 1.2, `rgba(255,255,255,${tw})`); } ctx.restore();
  ctx.strokeStyle = css(mix(c, [255, 255, 255], 0.3)); ctx.lineWidth = 2.4; ctx.stroke(shape);
  const star4 = (x: number, y: number, r: number, col: string) => { ctx.fillStyle = col; ctx.beginPath(); for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + time * 0.5, q = i % 2 ? r * 0.34 : r; if (i) ctx.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); else ctx.moveTo(x + q * Math.cos(a), y + q * Math.sin(a)); } ctx.closePath(); ctx.fill(); };
  const knots: [number, number][] = []; for (let i = 7; i < n - 4; i += 9) { const q = p[i], o = (knots.length % 2 ? 1 : -1) * w(i / n) * 0.5; knots.push([q.x - Math.sin(q.a) * o, q.y + Math.cos(q.a) * o]); } ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(h.x, h.y); for (const [x, y] of knots) ctx.lineTo(x, y); ctx.stroke(); for (const [x, y] of knots) star4(x, y, 7.5, '#fff');
  coreAt(s, n).forEach((m, i) => { const q = p[i]; glow(ctx, q.x, q.y, 30, m.accent, 0.95); star4(q.x, q.y, 13, css(m.rim)); disc(ctx, q.x, q.y, 3.4, '#fff'); });
  glow(ctx, h.x, h.y, 64, c, 0.7); at(ctx, h.x, h.y, facing(v), () => { for (const d of [-1, 1]) { ctx.fillStyle = css(c, 0.8); ctx.beginPath(); ctx.moveTo(-6, d * 13); ctx.quadraticCurveTo(-20, d * 34, -44, d * 26 + Math.sin(time * 5) * 4); ctx.quadraticCurveTo(-24, d * 18, -16, d * 7); ctx.fill(); } ctx.beginPath(); ctx.moveTo(31, 0); ctx.bezierCurveTo(26, -13, 6, -22, -17, -14); ctx.quadraticCurveTo(-24, 0, -17, 14); ctx.bezierCurveTo(6, 22, 26, 13, 31, 0); ctx.fillStyle = '#120b38'; ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.6; ctx.stroke(); });
  const a = facing(v); for (const d of [-1, 1]) star4(h.x + Math.cos(a) * 8 - Math.sin(a) * 9 * d, h.y + Math.sin(a) * 8 + Math.cos(a) * 9 * d, 9, v.hurt > 0 ? '#ff5470' : css(mat.hot));
  ctx.restore();
}
export const cosmos: WorldArt = {
  snake: constellation,
  bake(ctx, f, v, r) {
    ctx.fillStyle = '#060414'; ctx.fillRect(f.l - f.m, f.t - f.m, f.w + f.m * 2, f.h + f.m * 2);
    const hue: RGB[] = [[70, 40, 190], [190, 40, 150], [20, 110, 190], [110, 40, 200]];
    for (let i = 0; i < 26; i++) { const x = f.l - f.m + r() * (f.w + f.m * 2), y = f.t - f.m + r() * (f.h + f.m * 2), q = 140 + r() * 240, g = ctx.createRadialGradient(x, y, 4, x, y, q); g.addColorStop(0, css(hue[i % 4], 0.26)); g.addColorStop(1, css(hue[i % 4], 0)); ctx.fillStyle = g; ctx.fillRect(x - q, y - q, q * 2, q * 2); }
    for (let i = 0; i < 620; i++) { const q = r(); disc(ctx, f.l - f.m + r() * (f.w + f.m * 2), f.t - f.m + r() * (f.h + f.m * 2), 0.6 + q * q * 2.1, `rgba(${200 + r() * 55 | 0},${210 + r() * 45 | 0},255,${0.3 + r() * 0.7})`); }
    // la red del espacio se hunde hacia el agujero
    const H = v.hole ? toWorld(v, v.hole.x, v.hole.y) : null, warp = (x: number, y: number): [number, number] => { if (!H) return [x, y]; const dx = H.x - x, dy = H.y - y, d = Math.hypot(dx, dy) + 1, k = Math.min(0.92, 5200 / (d * d + 2600)); return [x + dx * k, y + dy * k]; };
    ctx.strokeStyle = 'rgba(140,120,255,.30)'; ctx.lineWidth = 1.5;
    for (let i = 0; i <= v.cols; i++) { ctx.beginPath(); for (let y = 0; y <= f.h; y += 8) { const [a, b] = warp(f.l + i * CELL, f.t + y); y ? ctx.lineTo(a, b) : ctx.moveTo(a, b); } ctx.stroke(); }
    for (let i = 0; i <= v.rows; i++) { ctx.beginPath(); for (let x = 0; x <= f.w; x += 8) { const [a, b] = warp(f.l + x, f.t + i * CELL); x ? ctx.lineTo(a, b) : ctx.moveTo(a, b); } ctx.stroke(); }
    for (const [w, a] of [[18, 0.16], [8, 0.35], [3.5, 1]]) { ctx.strokeStyle = `rgba(165,139,255,${a})`; ctx.lineWidth = w; ctx.beginPath(); ctx.roundRect(f.l - 3, f.t - 3, f.w + 6, f.h + 6, 12); ctx.stroke(); }
    const planet = (x: number, y: number, R: number, a: string, b: string, ring: boolean) => { const g = ctx.createRadialGradient(x - R * 0.4, y - R * 0.4, R * 0.1, x, y, R); g.addColorStop(0, a); g.addColorStop(1, b); if (ring) { ctx.strokeStyle = 'rgba(255,220,170,.55)'; ctx.lineWidth = R * 0.16; ctx.beginPath(); ctx.ellipse(x, y, R * 1.7, R * 0.5, -0.35, Math.PI, TAU); ctx.stroke(); } disc(ctx, x, y, R, g); if (ring) { ctx.beginPath(); ctx.ellipse(x, y, R * 1.7, R * 0.5, -0.35, 0, Math.PI); ctx.stroke(); } };
    planet(f.l + f.w * 0.82, f.t - 130, 84, '#ffcf8d', '#6d1f4d', true); planet(f.l + f.w * 0.16, f.t + f.h + 120, 66, '#8df0ff', '#123a8a', false); planet(f.l - 190, f.t + f.h * 0.4, 96, '#d9a5ff', '#33135f', true); planet(f.l + f.w + 200, f.t + f.h * 0.6, 74, '#9dffce', '#0c4a52', false);
  },
  draw(ctx, s) {
    const { v, time } = s;
    if (v.hole) {
      const h = toWorld(v, v.hole.x, v.hole.y); glow(ctx, h.x, h.y, 150, [150, 90, 255], 0.55); ctx.save(); ctx.globalCompositeOperation = 'lighter'; at(ctx, h.x, h.y, time * 1.5, () => stamp(ctx, swirl(), 0, 0, 176)); ctx.globalAlpha = 0.6; at(ctx, h.x, h.y, time * 0.7 + 2, () => stamp(ctx, swirl(), 0, 0, 226)); ctx.restore();
      disc(ctx, h.x, h.y, 38, '#000'); ctx.strokeStyle = '#fff1cf'; ctx.lineWidth = 3.4; disc(ctx, h.x, h.y, 39); ctx.stroke(); ctx.strokeStyle = 'rgba(255,190,110,.55)'; ctx.lineWidth = 9; disc(ctx, h.x, h.y, 42); ctx.stroke();
      for (let i = 0; i < (s.low ? 6 : 14); i++) { const k = (time * 0.35 + hash(i)) % 1, R = 150 * (1 - k) + 38, a = hash(i * 7) * TAU + k * 5; disc(ctx, h.x + Math.cos(a) * R, h.y + Math.sin(a) * R, 1 + 2 * k, `rgba(255,220,255,${k})`); }
      for (const q of v.foods) { const p = toWorld(v, q.x, q.y); ctx.setLineDash([2, 12]); ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(255,225,150,.5)'; ctx.lineWidth = 3; const rr = Math.max(Math.abs(p.x - h.x), Math.abs(p.y - h.y)); ctx.strokeRect(h.x - rr, h.y - rr, rr * 2, rr * 2); ctx.setLineDash([]); }
    }
    for (const o of v.obstacles) if (o.kind === 'solid') { const p = toWorld(v, o.x, o.y); at(ctx, p.x, p.y, time * 0.25 * (o.seed > 0.5 ? 1 : -1) + o.id, () => stamp(ctx, asteroid(o.id % 3), 0, 0, 60)); }
    for (const q of v.foods) { const p = toWorld(v, q.x, q.y), g = 48 + Math.sin(time * 5) * 6; glow(ctx, p.x, p.y, g, q.rare ? [120, 230, 255] : [255, 205, 80], 0.8); at(ctx, p.x, p.y, time * 0.8, () => stamp(ctx, star(q.rare ? '#8df4ff' : '#ffd84d', q.rare ? 'r' : 'n'), 0, 0, 62)); }
    if (!s.bare) s.official(); void frameOf;
  }
};
