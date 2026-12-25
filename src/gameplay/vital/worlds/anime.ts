import { at, body, box, CELL, coreAt, css, disc, facing, frameOf, hash, mix, ribbon, shade, sprite, stamp, taper, TAU, toWorld, WHITE, type Ctx, type Scene, type WorldArt } from './kit';
const INK = '#2b1d3f';
const blob = (ctx: Ctx, x: number, y: number, r: number, seed: number, n = 9, k = 0.16) => { ctx.beginPath(); for (let i = 0; i < n; i++) { const a = TAU * i / n, b = TAU * (i + 1) / n, q = r * (1 - k + hash(seed + i) * k); if (!i) ctx.moveTo(x + Math.cos(a) * q, y + Math.sin(a) * q); const m = (a + b) / 2, z = r * (1.12 + hash(seed + i * 3) * k), e = r * (1 - k + hash(seed + (i + 1) % n) * k); ctx.quadraticCurveTo(x + Math.cos(m) * z * 1.12, y + Math.sin(m) * z * 1.12, x + Math.cos(b) * e, y + Math.sin(b) * e); } ctx.closePath(); };
function cherry(ctx: Ctx, x: number, y: number, r: number, seed: number): void {
  ctx.fillStyle = 'rgba(38,60,70,.25)'; blob(ctx, x + 12, y + 20, r, seed); ctx.fill();
  ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.fillStyle = '#ff9cc6'; blob(ctx, x, y, r, seed); ctx.fill(); ctx.stroke();
  ctx.save(); blob(ctx, x, y, r, seed); ctx.clip(); ctx.fillStyle = '#f277ad'; blob(ctx, x + r * 0.25, y + r * 0.45, r * 0.95, seed + 5); ctx.fill(); ctx.fillStyle = '#ffc7e0'; blob(ctx, x - r * 0.28, y - r * 0.34, r * 0.55, seed + 8); ctx.fill(); ctx.fillStyle = '#fff0f7'; blob(ctx, x - r * 0.42, y - r * 0.48, r * 0.2, seed + 2, 6); ctx.fill(); ctx.restore();
  for (let i = 0; i < 7; i++) disc(ctx, x + (hash(seed + i * 9) - 0.5) * r * 1.4, y + (hash(seed + i * 4) - 0.5) * r * 1.4, 3.5, '#fff5fa');
}
export const anime: WorldArt = {
  snake: (ctx, s) => dragon(ctx, s),
  bake(ctx, f, v, r) {
    ctx.fillStyle = '#56b98c'; ctx.fillRect(f.l - f.m, f.t - f.m, f.w + f.m * 2, f.h + f.m * 2);
    for (let i = 0; i < 90; i++) { ctx.fillStyle = i % 2 ? '#4aa980' : '#66c796'; blob(ctx, f.l - f.m + r() * (f.w + f.m * 2), f.t - f.m + r() * (f.h + f.m * 2), 30 + r() * 60, i * 11, 7); ctx.fill(); }
    // tablero: pradera de color plano con dos tonos y borde de tinta
    box(ctx, f.l - 9, f.t - 9, f.w + 18, f.h + 18, 22); ctx.fillStyle = '#fff3d6'; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke();
    ctx.save(); box(ctx, f.l, f.t, f.w, f.h, 14); ctx.clip();
    const g = ctx.createLinearGradient(0, f.t, 0, f.t + f.h); g.addColorStop(0, '#c4f2a4'); g.addColorStop(1, '#8fe0b2'); ctx.fillStyle = g; ctx.fillRect(f.l, f.t, f.w, f.h);
    for (let i = 0; i < 16; i++) { ctx.fillStyle = i % 2 ? 'rgba(255,255,220,.30)' : 'rgba(80,190,150,.20)'; blob(ctx, f.l + r() * f.w, f.t + r() * f.h, 60 + r() * 90, i * 7 + 3, 8); ctx.fill(); }
    ctx.strokeStyle = 'rgba(46,140,110,.55)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    for (let i = 0; i < f.w * f.h / 9000; i++) { const x = f.l + r() * f.w, y = f.t + r() * f.h; ctx.beginPath(); for (const d of [-5, 0, 5]) { ctx.moveTo(x + d * 0.6, y); ctx.quadraticCurveTo(x + d, y - 6, x + d * 1.7, y - 10); } ctx.stroke(); }
    for (let i = 0; i < f.w * f.h / 16000; i++) { const x = f.l + r() * f.w, y = f.t + r() * f.h, c = ['#ffffff', '#ffd1e6', '#fff29a'][i % 3]; for (let k = 0; k < 5; k++) disc(ctx, x + Math.cos(k * TAU / 5) * 4.6, y + Math.sin(k * TAU / 5) * 4.6, 3.4, c); disc(ctx, x, y, 2.6, '#ffb02e'); }
    ctx.restore();
    for (let i = 0; i < 46; i++) { const side = i % 4, z = r(), d = 74 + r() * (f.m - 90), R = 44 + r() * 34; cherry(ctx, side < 2 ? f.l - 40 + z * (f.w + 80) : side === 2 ? f.l - d : f.l + f.w + d, side === 0 ? f.t - d : side === 1 ? f.t + f.h + d : f.t - 40 + z * (f.h + 80), R, i * 31); }
  },
  draw(ctx, s) {
    const { v, mat, time } = s;
    for (const o of v.obstacles) { const p = toWorld(v, o.x, o.y); stamp(ctx, rock(o.id % 3), p.x, p.y - 4, 64); }
    for (const q of v.foods) { const p = toWorld(v, q.x, q.y), b = Math.sin(time * 5 + q.id); ctx.fillStyle = 'rgba(40,90,70,.28)'; ctx.beginPath(); ctx.ellipse(p.x, p.y + 15, 15, 5, 0, 0, TAU); ctx.fill(); at(ctx, p.x, p.y - 4 - b * 3, b * 0.08, () => stamp(ctx, q.rare ? dango() : onigiri(), 0, 0, 66)); }
    if (s.bare) return;
    dragon(ctx, s);
    // pétalos con el viento
    const f = frameOf(v), n = s.low ? 10 : 24;
    for (let i = 0; i < n; i++) { const w = f.w + 300, h = f.h + 300, x = f.l - 150 + ((hash(i) * w + time * (34 + hash(i + 9) * 30)) % w), y = f.t - 150 + ((hash(i * 3 + 1) * h + time * (26 + hash(i + 4) * 24)) % h); at(ctx, x, y + Math.sin(time * 1.6 + i) * 14, time * 1.2 + i, () => { ctx.fillStyle = i % 3 ? '#ffb3d3' : '#fff'; ctx.beginPath(); ctx.ellipse(0, 0, 8, 4.4 * Math.abs(Math.cos(time * 2 + i)) + 1, 0, 0, TAU); ctx.fill(); }); }
    if (v.chain >= 2) speed(ctx, s);
    void css; void CELL;
  }
};
/** Líneas de velocidad: la racha se siente como una viñeta de acción. */
function speed(ctx: Ctx, s: Scene): void {
  const { v, time } = s, p = body(v, 20)[0]; if (!p) return; const k = Math.min(1, (v.chain - 1) / 3) * Math.min(1, v.chainT);
  ctx.fillStyle = `rgba(255,255,255,${0.55 * k})`; const t = Math.floor(time * 14);
  for (let i = 0; i < 34; i++) { const a = TAU * (i + hash(i + t)) / 34, r0 = 330 + hash(i * 7 + t) * 170, w = 0.010 + hash(i + t * 3) * 0.018; ctx.beginPath(); ctx.moveTo(p.x + Math.cos(a) * r0, p.y + Math.sin(a) * r0); ctx.lineTo(p.x + Math.cos(a - w) * 1500, p.y + Math.sin(a - w) * 1500); ctx.lineTo(p.x + Math.cos(a + w) * 1500, p.y + Math.sin(a + w) * 1500); ctx.fill(); }
}
const rock = (k: number) => sprite('an-rock' + k, 64, g => { g.fillStyle = 'rgba(40,90,70,.3)'; g.beginPath(); g.ellipse(3, 17, 24, 9, 0, 0, TAU); g.fill(); g.lineWidth = 4.5; g.strokeStyle = INK; g.lineJoin = 'round'; const p = () => { g.beginPath(); g.moveTo(-21, 16); g.quadraticCurveTo(-25, -4 - k * 3, -12, -16 - k * 2); g.quadraticCurveTo(2, -26, 14, -13); g.quadraticCurveTo(25, 0, 21, 16); g.closePath(); }; p(); g.fillStyle = '#c3c8dc'; g.fill(); g.save(); g.clip(); g.fillStyle = '#9097b8'; g.beginPath(); g.moveTo(26, -20); g.quadraticCurveTo(2, 4, 6, 24); g.lineTo(30, 24); g.fill(); g.fillStyle = '#8fdc7e'; g.beginPath(); g.ellipse(-8, -19, 17, 9, -0.3, 0, TAU); g.fill(); g.fillStyle = '#eef0fa'; g.beginPath(); g.ellipse(-12, -2, 4, 8, 0.3, 0, TAU); g.fill(); g.restore(); p(); g.stroke(); if (k === 1) { g.strokeStyle = '#fff3d6'; g.lineWidth = 6; g.beginPath(); g.moveTo(-22, 3); g.quadraticCurveTo(0, 10, 23, 2); g.stroke(); g.strokeStyle = INK; g.lineWidth = 1.6; for (let i = -18; i < 22; i += 7) { g.beginPath(); g.moveTo(i, 3); g.lineTo(i + 4, 10); g.stroke(); } } });
const onigiri = () => sprite('an-oni', 56, g => { g.lineJoin = 'round'; g.lineWidth = 4.5; g.strokeStyle = INK; g.fillStyle = '#fffdf6'; g.beginPath(); g.moveTo(0, -19); g.quadraticCurveTo(7, -19, 19, 6); g.quadraticCurveTo(23, 16, 13, 16); g.lineTo(-13, 16); g.quadraticCurveTo(-23, 16, -19, 6); g.quadraticCurveTo(-7, -19, 0, -19); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#28503f'; box(g, -8, 5, 16, 11, 2); g.fill(); g.lineWidth = 3; g.stroke(); disc(g, -6, -3, 2.3, INK); disc(g, 6, -3, 2.3, INK); g.lineWidth = 2; g.beginPath(); g.arc(0, -2, 3, 0.3, 2.8); g.stroke(); g.fillStyle = '#ffb0b8'; disc(g, -10, 1, 2.6, '#ffb0b8'); disc(g, 10, 1, 2.6, '#ffb0b8'); });
const dango = () => sprite('an-dan', 56, g => { g.rotate(0.5); g.strokeStyle = INK; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, -20); g.lineTo(0, 25); g.stroke(); g.strokeStyle = '#e9b872'; g.lineWidth = 3.4; g.stroke(); [['#ff9cc6', -15], ['#fffdf0', -1], ['#9fe07a', 13]].forEach(([c, y]) => { disc(g, 0, y as number, 9.5, c as string); g.lineWidth = 4; g.strokeStyle = INK; g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(-3.4, (y as number) - 3.6, 3, 2, -0.6, 0, TAU); g.fill(); }); });
/** Dragón dibujado: contorno de tinta, dos tonos planos, brillo y ojos enormes. */
function dragon(ctx: Ctx, s: Scene): void {
  const { v, mat, time } = s, p = body(v, 5, 3), n = p.length; if (n < 4) return;
  const W = 14.5 + Math.min(3, s.stage * 0.4), main = css(mix(mat.accent, mat.rim, 0.15)), dark = css(mix(mat.body, mat.deep, 0.12)), light = css(mix(mat.rim, WHITE, 0.55)), w = (k: number) => W * taper(k);
  ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  ctx.save(); ctx.translate(5, 10); ctx.fillStyle = 'rgba(40,90,70,.26)'; ctx.fill(ribbon(p, w)); ctx.restore();
  // penacho de la cola y púas
  const e = p[n - 1]; at(ctx, e.x, e.y, e.a + Math.sin(time * 6) * 0.25, () => { ctx.fillStyle = light; ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(4, 0); ctx.quadraticCurveTo(-8, -15, -27, -9); ctx.quadraticCurveTo(-20, -3, -30, 3); ctx.quadraticCurveTo(-16, 5, -20, 13); ctx.quadraticCurveTo(-4, 11, 4, 0); ctx.fill(); ctx.stroke(); });
  for (let i = n - 9; i > 7; i -= 6) { const q = p[i], r = w(i / (n - 1)); at(ctx, q.x, q.y, q.a, () => { ctx.fillStyle = light; ctx.strokeStyle = INK; ctx.lineWidth = 3.4; for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(6, d * (r - 3)); ctx.quadraticCurveTo(-4, d * (r + 11), -13, d * (r + 7)); ctx.quadraticCurveTo(-6, d * (r + 1), -7, d * (r - 3)); ctx.closePath(); ctx.fill(); ctx.stroke(); } }); }
  const shape = ribbon(p, w); ctx.lineWidth = 8.5; ctx.strokeStyle = INK; ctx.stroke(shape); ctx.fillStyle = main; ctx.fill(shape);
  ctx.save(); ctx.clip(shape); ctx.translate(4, 7.5); ctx.fillStyle = dark; ctx.globalAlpha = 0.9; const inner = ribbon(p, w); ctx.translate(-4, -7.5); const cut = new Path2D(); cut.rect(-1e5, -1e5, 2e5, 2e5); const moved = new Path2D(); moved.addPath(inner, new DOMMatrix([1, 0, 0, 1, -4, -7])); cut.addPath(moved); ctx.fill(cut, 'evenodd'); ctx.globalAlpha = 1; ctx.restore();
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 3.6; ctx.globalAlpha = 0.85; ctx.beginPath(); for (let i = 6; i < n * 0.8; i++) { const q = p[i], r = w(i / (n - 1)) * 0.5; if (i % 26 < 15) ctx.lineTo(q.x - r * 0.7, q.y - r * 0.9); else ctx.moveTo(q.x - r * 0.7, q.y - r * 0.9); } ctx.stroke(); ctx.globalAlpha = 1;
  coreAt(s, n).forEach((c, i) => { const q = p[i]; disc(ctx, q.x, q.y, 9, css(c.accent)); ctx.lineWidth = 3.6; ctx.strokeStyle = INK; ctx.stroke(); disc(ctx, q.x - 2.8, q.y - 3, 3, '#fff'); });
  // cabeza
  const h = p[0], happy = v.mood > 0.15, worried = v.stall > 0 || v.hurt > 0; let da = facing(v);
  at(ctx, h.x, h.y, da, () => {
    const k = 1.06 + Math.min(0.2, s.stage * 0.03) + (happy ? Math.sin(v.mood * 9) * 0.06 : 0); ctx.scale(k, k); ctx.strokeStyle = INK; ctx.lineWidth = 4.6;
    ctx.fillStyle = light; ctx.beginPath(); ctx.moveTo(-6, -17); for (let i = 0; i < 5; i++) { const y = -17 + i * 8.5; ctx.quadraticCurveTo(-26 - (i % 2) * 7 + Math.sin(time * 5 + i) * 2, y - 2, -32 - (i === 2 ? 8 : 0), y + 1); ctx.quadraticCurveTo(-22, y + 4, -14, y + 6); } ctx.lineTo(-6, 17); ctx.fill(); ctx.stroke();
    for (const d of [-1, 1]) { ctx.fillStyle = '#fff3d6'; ctx.beginPath(); ctx.moveTo(-5, d * 14); ctx.quadraticCurveTo(-13, d * 26, -25, d * 27); ctx.quadraticCurveTo(-16, d * 19, -14, d * 11); ctx.closePath(); ctx.fill(); ctx.stroke(); }
    const head = () => { ctx.beginPath(); ctx.moveTo(-17, -14); ctx.bezierCurveTo(-8, -25, 14, -23, 21, -14); ctx.bezierCurveTo(31, -11, 33, 11, 21, 14); ctx.bezierCurveTo(14, 23, -8, 25, -17, 14); ctx.bezierCurveTo(-23, 6, -23, -6, -17, -14); ctx.closePath(); };
    head(); ctx.fillStyle = main; ctx.fill(); ctx.save(); ctx.clip(); ctx.fillStyle = light; ctx.beginPath(); ctx.ellipse(27, 0, 13, 13, 0, 0, TAU); ctx.fill(); ctx.restore(); head(); ctx.stroke();
    for (const d of [-1, 1]) {
      disc(ctx, 27, d * 4.6, 1.7, INK); ctx.fillStyle = '#ff9db4'; ctx.globalAlpha = 0.8; ctx.beginPath(); ctx.ellipse(18, d * 15, 4.4, 2.8, 0, 0, TAU); ctx.fill(); ctx.globalAlpha = 1;
      if (happy || worried) { ctx.lineWidth = 4.2; ctx.beginPath(); if (happy) { ctx.arc(3, d * 11.5, 6, 1.9, 4.4); } else { ctx.moveTo(-2, d * 6); ctx.lineTo(9, d * 11); ctx.lineTo(-2, d * 16); } ctx.stroke(); ctx.lineWidth = 4.6; continue; }
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(4, d * 11, 9.4, 7.8, 0, 0, TAU); ctx.fill(); ctx.lineWidth = 3.6; ctx.stroke(); ctx.fillStyle = css(mix(mat.body, mat.accent, 0.3)); ctx.beginPath(); ctx.ellipse(6.2, d * 11, 6.4, 6, 0, 0, TAU); ctx.fill(); disc(ctx, 7.4, d * 11, 3.7, INK); disc(ctx, 4, d * 11 - 2.6, 2.6, '#fff'); disc(ctx, 9, d * 11 + 2.4, 1.4, '#fff'); ctx.lineWidth = 4.6;
    }
    if (worried) { ctx.fillStyle = '#9fe3ff'; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(-10, -27); ctx.quadraticCurveTo(-3, -36, -13, -40); ctx.quadraticCurveTo(-20, -34, -10, -27); ctx.fill(); ctx.stroke(); }
  });
  ctx.restore(); void shade;
}
