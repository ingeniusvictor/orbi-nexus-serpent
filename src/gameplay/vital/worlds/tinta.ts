import { at, body, CELL, coreAt, css, disc, facing, frameOf, hash, mix, ribbon, sprite, stamp, TAU, toWorld, WHITE, type Ctx, type Scene, type Pt, type WorldArt } from './kit';
const INK = '#17131a';
/** Mancha con salpicaduras. */
const splat = (k: number) => sprite('ti-sp' + k, 96, g => { g.fillStyle = INK; g.beginPath(); const n = 22; for (let i = 0; i <= n; i++) { const a = i * TAU / n, r = 19 + (hash(k * 31 + (i % n)) ** 3) * 17; const b = a - TAU / n / 2; g.quadraticCurveTo(Math.cos(b) * 15, Math.sin(b) * 15, Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); for (let i = 0; i < 13; i++) { const a = hash(k + i * 3) * TAU, d = 27 + hash(k * 7 + i) * 17; disc(g, Math.cos(a) * d, Math.sin(a) * d, 0.8 + hash(i + k) * 3); g.fill(); } g.fillStyle = 'rgba(255,255,255,.16)'; g.beginPath(); g.ellipse(-7, -8, 7, 3.6, -0.6, 0, TAU); g.fill(); });
const fruit = (rare: boolean) => sprite('ti-fr' + rare, 64, g => { const c = rare ? '#d79a1c' : '#cf2f22'; g.fillStyle = c; for (let i = 0; i < 3; i++) { g.globalAlpha = 0.6; g.beginPath(); g.ellipse(i - 1, 3 + (i % 2), 17 - i, 16 - i, i * 0.5, 0, TAU); g.fill(); } g.globalAlpha = 1; g.strokeStyle = INK; g.lineCap = 'round'; g.lineWidth = 4; g.beginPath(); g.arc(0, 3, 17.5, -1.2, 4.3); g.stroke(); g.lineWidth = 3; g.beginPath(); g.moveTo(1, -13); g.quadraticCurveTo(3, -21, 9, -23); g.stroke(); g.fillStyle = '#4a6b45'; g.beginPath(); g.ellipse(-8, -17, 9, 4, 0.4, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.ellipse(-6, -4, 4, 2.4, -0.7, 0, TAU); g.fill(); });
/** Trazo de pincel: cargado al centro, seco en los bordes. */
function brush(ctx: Ctx, p: [number, number][], w: number, a: number, seed: number): void { for (let k = 0; k < 7; k++) { ctx.strokeStyle = `rgba(23,19,26,${a * (0.45 + hash(seed + k) * 0.55)})`; ctx.lineWidth = w * (0.2 + hash(seed + k * 3) * 0.5); ctx.lineCap = ctx.lineJoin = 'round'; const o = (hash(seed + k * 7) - 0.5) * w; ctx.beginPath(); p.forEach(([x, y], i) => (i ? ctx.lineTo(x + o, y + o * 0.6) : ctx.moveTo(x + o, y + o * 0.6))); ctx.stroke(); } }
function snake(ctx: Ctx, s: Scene): void {
  const { v, mat, time } = s, boil = Math.floor(time * 7) % 3, jit = (i: number) => (hash(i * 1.7 + boil * 91) - 0.5);
    const p = body(v, 6, 3), n = p.length; if (n < 4) return;
    const W = 15.5, w = (k: number, i: number) => W * Math.min(1, 0.6 + k * 4) * (k > 0.45 ? Math.max(0.06, 1 - ((k - 0.45) / 0.55) ** 1.4) : 1) * (0.93 + hash(i * 0.9 + boil * 13) * 0.14), tone = mix(mat.accent, mat.body, 0.25);
    ctx.lineJoin = ctx.lineCap = 'round';
    // aguada de color por debajo, tinta encima
    ctx.globalAlpha = 0.30; ctx.fillStyle = css(tone); ctx.save(); ctx.translate(6, 7); ctx.fill(ribbon(p, (k, i) => w(k, i) * 1.45)); ctx.restore(); ctx.globalAlpha = 1;
    ctx.fillStyle = INK; for (let i = n - 8; i > 5; i -= 5) { const q = p[i], r = w(i / n, i); at(ctx, q.x, q.y, q.a, () => { for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(5, d * r * 0.7); ctx.quadraticCurveTo(-6, d * (r + 7), -17 + jit(i) * 5, d * (r + 10 + jit(i + 3) * 5)); ctx.quadraticCurveTo(-7, d * (r + 1), -6, d * r * 0.6); ctx.fill(); } }); }
    const shape = ribbon(p, w); ctx.fillStyle = INK; ctx.fill(shape);
    // pincel seco: vetas de papel hacia la cola
    ctx.save(); ctx.clip(shape); for (let k = 0; k < 6; k++) { ctx.strokeStyle = k % 2 ? css(mix(tone, WHITE, 0.25), 0.9) : 'rgba(246,238,219,.8)'; ctx.lineWidth = 1.3 + hash(k) * 1.5; const off = (hash(k * 5) - 0.5) * 1.6; ctx.beginPath(); for (let i = Math.floor(n * (0.12 + hash(k * 9) * 0.3)); i < n; i++) { const q = p[i] as Pt, r = w(i / n, 0) * off; if (hash(k * 71 + Math.floor(i / 5)) > 0.36) ctx.lineTo(q.x - Math.sin(q.a) * r, q.y + Math.cos(q.a) * r); else ctx.moveTo(q.x - Math.sin(q.a) * r, q.y + Math.cos(q.a) * r); } ctx.stroke(); } ctx.restore();
    coreAt(s, n).forEach((c, i) => { const q = p[i]; ctx.globalAlpha = 0.55; disc(ctx, q.x + 2, q.y + 2, 13, css(c.accent)); ctx.globalAlpha = 1; disc(ctx, q.x, q.y, 8, css(mix(c.accent, c.body, 0.25))); disc(ctx, q.x - 2, q.y - 2, 2.6, '#fff'); });
    const h = p[0], a = facing(v);
    at(ctx, h.x, h.y, a, () => {
      ctx.strokeStyle = INK; for (const d of [-1, 1]) { ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(25, d * 6); ctx.bezierCurveTo(44, d * (15 + Math.sin(time * 4) * 6), 26, d * 40, -4, d * (39 + Math.sin(time * 4 + 1) * 7)); ctx.stroke(); ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(-3, d * 11); ctx.quadraticCurveTo(-17, d * 25, -37, d * 23); ctx.stroke(); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-18, d * 21); ctx.lineTo(-25, d * 33); ctx.stroke(); }
      for (let i = 0; i < 9; i++) { ctx.lineWidth = 3.4; ctx.beginPath(); ctx.moveTo(-9, -13 + i * 3.2); ctx.quadraticCurveTo(-23, -18 + i * 4.4, -31 - (i % 3) * 5, -21 + i * 5.2 + jit(i) * 5); ctx.stroke(); }
      ctx.fillStyle = INK; ctx.beginPath(); ctx.moveTo(-15, -14); ctx.bezierCurveTo(-2, -23, 14, -17, 20, -11); ctx.quadraticCurveTo(32, -11, 32, -3); ctx.lineTo(32, 3); ctx.quadraticCurveTo(32, 11, 20, 11); ctx.bezierCurveTo(14, 17, -2, 23, -15, 14); ctx.closePath(); ctx.fill(); ctx.strokeStyle = css(mix(tone, WHITE, 0.3)); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(24, 0); ctx.quadraticCurveTo(6, -3, -13, 0); ctx.stroke();
      for (const d of [-1, 1]) { disc(ctx, 28, d * 5, 1.8, '#f6eedb'); ctx.fillStyle = '#f6eedb'; ctx.beginPath(); ctx.ellipse(8, d * 10, 7, 4.6, d * 0.35, 0, TAU); ctx.fill(); disc(ctx, 9.6, d * 10, 3.5, v.stall > 0 || v.hurt > 0 ? '#cf2f22' : css(mix(mat.body, mat.deep, 0.2))); disc(ctx, 10.2, d * 10, 1.5, INK); }
    });
}
export const tinta: WorldArt = {
  snake,
  bake(ctx, f, v, r) {
    const X = f.l - f.m, Y = f.t - f.m, W = f.w + f.m * 2, H = f.h + f.m * 2; ctx.fillStyle = '#e4d8bd'; ctx.fillRect(X, Y, W, H);
    for (let i = 0; i < 70; i++) { const x = X + r() * W, y = Y + r() * H, q = 60 + r() * 170, g = ctx.createRadialGradient(x, y, 2, x, y, q); g.addColorStop(0, i % 2 ? 'rgba(255,250,232,.35)' : 'rgba(150,120,80,.13)'); g.addColorStop(1, 'rgba(255,250,232,0)'); ctx.fillStyle = g; ctx.fillRect(x - q, y - q, q * 2, q * 2); }
    // montañas a la aguada, arriba y abajo
    const ridge = (y0: number, h: number, a: number, s: number) => { ctx.beginPath(); ctx.moveTo(X, y0 + 200); for (let x = 0; x <= W; x += 26) ctx.lineTo(X + x, y0 - Math.abs(Math.sin(x * 0.0042 + s) + Math.sin(x * 0.011 + s * 3) * 0.4) * h - hash(x + s) * 9); ctx.lineTo(X + W, y0 + 200); ctx.closePath(); const g = ctx.createLinearGradient(0, y0 - h * 1.3, 0, y0 + 40); g.addColorStop(0, `rgba(40,42,58,${a})`); g.addColorStop(1, 'rgba(40,42,58,0)'); ctx.fillStyle = g; ctx.fill(); };
    ridge(f.t - 60, 150, 0.34, 1); ridge(f.t - 24, 90, 0.5, 4); ridge(f.t + f.h + 230, 120, 0.3, 2);
    disc(ctx, f.l + f.w * 0.76, f.t - 190, 52, 'rgba(207,47,34,.88)');
    ctx.fillStyle = '#f6eedb'; ctx.fillRect(f.l, f.t, f.w, f.h); for (let i = 0; i < 900; i++) { ctx.strokeStyle = `rgba(130,105,70,${0.05 + r() * 0.12})`; ctx.lineWidth = 0.8; const x = f.l + r() * f.w, y = f.t + r() * f.h, a = r() * 6; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * 14, y + Math.sin(a) * 14); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(120,95,60,.13)'; ctx.lineWidth = 1.2; for (let i = 1; i < v.cols; i++) { ctx.beginPath(); ctx.moveTo(f.l + i * CELL, f.t); ctx.lineTo(f.l + i * CELL, f.t + f.h); ctx.stroke(); } for (let i = 1; i < v.rows; i++) { ctx.beginPath(); ctx.moveTo(f.l, f.t + i * CELL); ctx.lineTo(f.l + f.w, f.t + i * CELL); ctx.stroke(); }
    const e = 6; brush(ctx, [[f.l - 14, f.t - e], [f.l + f.w + 10, f.t - e + 2]], 13, 0.95, 1); brush(ctx, [[f.l + f.w + e, f.t - 12], [f.l + f.w + e - 1, f.t + f.h + 10]], 13, 0.95, 9); brush(ctx, [[f.l + f.w + 14, f.t + f.h + e], [f.l - 8, f.t + f.h + e - 2]], 13, 0.95, 17); brush(ctx, [[f.l - e, f.t + f.h + 14], [f.l - e + 1, f.t - 8]], 13, 0.95, 25);
    // bambú y sello
    for (let i = 0; i < 9; i++) { const x = i % 2 ? f.l - 60 - i * 26 : f.l + f.w + 60 + i * 24, y = f.t + f.h + 200; for (let k = 0; k < 9; k++) brush(ctx, [[x + k * 3, y - k * 96], [x + k * 3 + 3, y - k * 96 - 88]], 12, 0.6, i * 20 + k); for (let k = 0; k < 9; k++) { const yy = y - 150 - k * 90, d = k % 2 ? 1 : -1; ctx.fillStyle = 'rgba(23,19,26,.62)'; for (const q of [-0.4, 0.1, 0.5]) at(ctx, x + k * 3, yy, (d > 0 ? 0 : Math.PI) + q, () => { ctx.beginPath(); ctx.moveTo(4, 0); ctx.quadraticCurveTo(26, -8, 52, 0); ctx.quadraticCurveTo(26, 7, 4, 0); ctx.fill(); }); } }
    at(ctx, f.l + f.w - 34, f.t + f.h + 58, 0.04, () => { ctx.fillStyle = '#c42a1f'; ctx.beginPath(); ctx.roundRect(-23, -23, 46, 46, 6); ctx.fill(); ctx.strokeStyle = '#f6eedb'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, 0, 11, 0.6, 5.7); ctx.stroke(); disc(ctx, 0, 0, 4, '#f6eedb'); });
  },
  draw(ctx, s) {
    const { v, mat, time } = s, boil = Math.floor(time * 7) % 3, jit = (i: number) => (hash(i * 1.7 + boil * 91) - 0.5);
    for (const o of v.obstacles) { const p = toWorld(v, o.x, o.y), k = o.on ? 1 : 0.45 + 0.4 * Math.min(1, o.t / 0.8); ctx.globalAlpha = o.on ? 0.96 : 0.5; at(ctx, p.x, p.y, o.seed * 6, () => stamp(ctx, splat(o.id % 5), 0, 0, 92 * k)); ctx.globalAlpha = 1; if (!o.on && o.kind === 'stain') { ctx.strokeStyle = '#cf2f22'; ctx.lineWidth = 3; disc(ctx, p.x, p.y, 21); ctx.stroke(); } }
    for (const q of v.foods) { const p = toWorld(v, q.x, q.y); at(ctx, p.x, p.y, Math.sin(time * 3) * 0.08 + jit(q.id) * 0.06, () => stamp(ctx, fruit(q.rare), 0, 0, 64)); }
    if (s.bare) return;
    snake(ctx, s);
    void frameOf;
  }
};
