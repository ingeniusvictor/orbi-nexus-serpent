import { TRAIL_LIFE } from '../sim';
import { at, body, CELL, coreAt, css, disc, facing, frameOf, glow, hash, mix, sprite, stamp, TAU, toWorld, WHITE, type Ctx, type RGB, type Scene, type WorldArt } from './kit';
const CY: RGB = [70, 240, 255], MG: RGB = [255, 60, 190], YE: RGB = [244, 255, 82];
/** Pilar de luz: una torre vista desde arriba con sus bordes encendidos. */
const tower = (k: number) => sprite('ne-to' + k, 72, g => { const c = [CY, MG, YE][k]; g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(-14, -10, 38, 34); g.fillStyle = '#0c0b22'; g.fillRect(-20, -20, 40, 40); g.fillStyle = css(c, 0.16); g.fillRect(-20, -20, 40, 40); g.lineWidth = 7; g.strokeStyle = css(c, 0.3); g.strokeRect(-18, -18, 36, 36); g.lineWidth = 2.6; g.strokeStyle = css(mix(c, WHITE, 0.45)); g.strokeRect(-18, -18, 36, 36); g.strokeRect(-9, -9, 18, 18); g.beginPath(); for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { g.moveTo(x * 18, y * 18); g.lineTo(x * 9, y * 9); } g.stroke(); g.fillStyle = css(mix(c, WHITE, 0.6)); g.fillRect(-4, -4, 8, 8); });
/** Celda de energía: anillo y rayo. */
const cell = (rare: boolean) => sprite('ne-ce' + rare, 64, g => { const c = rare ? YE : MG; disc(g, 0, 0, 20, '#0b0a20'); g.lineWidth = 9; g.strokeStyle = css(c, 0.35); disc(g, 0, 0, 19); g.stroke(); g.lineWidth = 3.4; g.strokeStyle = css(mix(c, WHITE, 0.35)); disc(g, 0, 0, 19); g.stroke(); g.beginPath(); g.moveTo(4, -13); g.lineTo(-7, 3); g.lineTo(-1, 3); g.lineTo(-4, 13); g.lineTo(8, -4); g.lineTo(1, -4); g.closePath(); g.fillStyle = '#fff'; g.fill(); });
function snake(ctx: Ctx, s: Scene): void {
  const { v, time, mat } = s, pts = body(v, 12, 1), n = pts.length, h = pts[0]; if (n < 3 || !h) return;
  const c = mix(mat.accent, mat.rim, 0.3), cores = coreAt(s, n); ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  const line = (off = 0) => { ctx.beginPath(); pts.forEach((q, i) => { const w = off * Math.min(1, (n - i) / 9), x = q.x - Math.sin(q.a) * w, y = q.y + Math.cos(q.a) * w; if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); }); };
  ctx.globalCompositeOperation = 'lighter'; line(); ctx.strokeStyle = css(c, 0.16); ctx.lineWidth = 50; ctx.stroke(); ctx.globalCompositeOperation = 'source-over';
  line(); ctx.strokeStyle = '#0a0920'; ctx.lineWidth = 27; ctx.stroke(); ctx.strokeStyle = css(mix(mat.body, mat.deep, 0.3), 0.85); ctx.lineWidth = 20; ctx.stroke();
  for (const d of [-1, 1]) { line(d * 11.5); ctx.strokeStyle = css(c, 0.4); ctx.lineWidth = 7; ctx.stroke(); ctx.strokeStyle = css(mix(c, WHITE, 0.45)); ctx.lineWidth = 2.8; ctx.stroke(); }
  // la corriente corre hacia la cola
  line(); ctx.setLineDash([16, 26]); ctx.lineDashOffset = -time * 130; ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.stroke(); ctx.setLineDash([]);
  cores.forEach((m, i) => { const q = pts[i]; glow(ctx, q.x, q.y, 32, m.accent, 0.9); at(ctx, q.x, q.y, q.a + Math.PI / 4, () => { ctx.fillStyle = css(m.rim); ctx.fillRect(-7, -7, 14, 14); ctx.fillStyle = '#fff'; ctx.fillRect(-3.5, -3.5, 7, 7); }); });
  glow(ctx, h.x, h.y, 62, c, 0.7);
  at(ctx, h.x, h.y, facing(v), () => {
    const shell = () => { ctx.beginPath(); ctx.moveTo(33, 0); ctx.lineTo(20, -15); ctx.lineTo(-8, -20); ctx.lineTo(-22, -11); ctx.lineTo(-22, 11); ctx.lineTo(-8, 20); ctx.lineTo(20, 15); ctx.closePath(); };
    for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(-4, d * 17); ctx.lineTo(-34, d * 29); ctx.lineTo(-20, d * 12); ctx.closePath(); ctx.fillStyle = '#0a0920'; ctx.fill(); ctx.strokeStyle = css(mix(c, WHITE, 0.3)); ctx.lineWidth = 2.6; ctx.stroke(); }
    shell(); ctx.fillStyle = '#0e0d28'; ctx.fill(); ctx.strokeStyle = css(c, 0.4); ctx.lineWidth = 8; ctx.stroke(); ctx.strokeStyle = css(mix(c, WHITE, 0.45)); ctx.lineWidth = 3; ctx.stroke();
    const bad = v.stall > 0 || v.hurt > 0; ctx.beginPath(); ctx.moveTo(23, -6); ctx.lineTo(9, -13); ctx.lineTo(3, -9); ctx.lineTo(12, 0); ctx.lineTo(3, 9); ctx.lineTo(9, 13); ctx.lineTo(23, 6); ctx.closePath(); ctx.fillStyle = bad ? '#ff3355' : v.mood > 0.2 ? '#fff' : css(mix(CY, WHITE, 0.5)); ctx.fill();
  });
  ctx.restore();
}
export const neon: WorldArt = {
  snake,
  bake(ctx, f, v, r) {
    const g = ctx.createLinearGradient(0, f.t - f.m, 0, f.t + f.h + f.m); g.addColorStop(0, '#1a0a38'); g.addColorStop(0.5, '#0a0a26'); g.addColorStop(1, '#1b0730'); ctx.fillStyle = g; ctx.fillRect(f.l - f.m, f.t - f.m, f.w + f.m * 2, f.h + f.m * 2);
    // la ciudad alrededor del tablero
    for (let i = 0; i < 190; i++) { const w = 34 + r() * 60, h = 34 + r() * 60, x = f.l - f.m + r() * (f.w + f.m * 2), y = f.t - f.m + r() * (f.h + f.m * 2); if (x + w > f.l - 30 && x < f.l + f.w + 30 && y + h > f.t - 30 && y < f.t + f.h + 30) continue; const c = [CY, MG, YE][Math.floor(r() * 3)]; ctx.fillStyle = '#0c0b22'; ctx.fillRect(x, y, w, h); ctx.strokeStyle = css(c, 0.16); ctx.lineWidth = 7; ctx.strokeRect(x, y, w, h); ctx.strokeStyle = css(c, 0.75); ctx.lineWidth = 2; ctx.strokeRect(x, y, w, h); for (let k = 0; k < 7; k++) if (r() > 0.4) { ctx.fillStyle = css(mix(c, WHITE, 0.4), 0.7); ctx.fillRect(x + 7 + r() * (w - 18), y + 7 + r() * (h - 18), 5, 5); } }
    ctx.fillStyle = '#0a0a24'; ctx.fillRect(f.l, f.t, f.w, f.h); const b = ctx.createRadialGradient(f.l + f.w / 2, f.t + f.h * 0.45, 10, f.l + f.w / 2, f.t + f.h * 0.5, Math.hypot(f.w, f.h) * 0.55); b.addColorStop(0, 'rgba(60,40,170,.62)'); b.addColorStop(1, 'rgba(30,10,70,.05)'); ctx.fillStyle = b; ctx.fillRect(f.l, f.t, f.w, f.h);
    for (const [w, a] of [[6, 0.10], [1.4, 0.42]]) { ctx.lineWidth = w; ctx.beginPath(); for (let x = 0; x <= f.w; x += CELL) { ctx.moveTo(f.l + x, f.t); ctx.lineTo(f.l + x, f.t + f.h); } ctx.strokeStyle = css(MG, a); ctx.stroke(); ctx.beginPath(); for (let y = 0; y <= f.h; y += CELL) { ctx.moveTo(f.l, f.t + y); ctx.lineTo(f.l + f.w, f.t + y); } ctx.strokeStyle = css(CY, a); ctx.stroke(); }
    // circuitos
    ctx.lineWidth = 2.2; for (let i = 0; i < 16; i++) { let x = f.l + Math.floor(r() * (f.w / CELL)) * CELL, y = f.t + Math.floor(r() * (f.h / CELL)) * CELL; ctx.strokeStyle = css(i % 2 ? CY : MG, 0.5); ctx.beginPath(); ctx.moveTo(x, y); for (let k = 0; k < 3; k++) { if (r() > 0.5) x = Math.max(f.l, Math.min(f.l + f.w, x + (r() > 0.5 ? 2 : -2) * CELL)); else y = Math.max(f.t, Math.min(f.t + f.h, y + (r() > 0.5 ? 2 : -2) * CELL)); ctx.lineTo(x, y); } ctx.stroke(); disc(ctx, x, y, 4, css(i % 2 ? CY : MG, 0.85)); }
    for (const [w, c, a] of [[20, MG, 0.22], [8, MG, 0.5], [3, WHITE, 0.95]] as const) { ctx.lineWidth = w; ctx.strokeStyle = css(c, a); ctx.strokeRect(f.l - 3, f.t - 3, f.w + 6, f.h + 6); } void v;
  },
  draw(ctx, s) {
    const { v, time, mat } = s, f = frameOf(v), c = mix(mat.accent, mat.rim, 0.3);
    if (!s.bare) { ctx.save(); ctx.beginPath(); ctx.rect(f.l, f.t, f.w, f.h); ctx.clip(); ctx.globalCompositeOperation = 'lighter'; const y = f.t + ((time * 120) % (f.h + 300)) - 150, g = ctx.createLinearGradient(0, y - 90, 0, y); g.addColorStop(0, 'rgba(70,240,255,0)'); g.addColorStop(1, 'rgba(70,240,255,.13)'); ctx.fillStyle = g; ctx.fillRect(f.l, y - 90, f.w, 90); ctx.restore(); }
    // la estela se apaga desde lo más viejo
    for (const o of v.obstacles) if (o.kind === 'trail') { const p = toWorld(v, o.x, o.y), k = 1 - o.t / TRAIL_LIFE, z = 13 + 4 * k; ctx.globalAlpha = 0.35 + 0.65 * k; ctx.fillStyle = css(c, 0.28); ctx.fillRect(p.x - z - 4, p.y - z - 4, z * 2 + 8, z * 2 + 8); ctx.fillStyle = css(mix(c, WHITE, 0.25 + 0.5 * k), 0.9); ctx.fillRect(p.x - z * 0.62, p.y - z * 0.62, z * 1.24, z * 1.24); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.strokeRect(p.x - z, p.y - z, z * 2, z * 2); ctx.globalAlpha = 1; }
    for (const o of v.obstacles) if (o.kind !== 'trail') { const p = toWorld(v, o.x, o.y); glow(ctx, p.x, p.y, 38, [CY, MG, YE][o.id % 3], 0.35); stamp(ctx, tower(o.id % 3), p.x, p.y, 72); }
    for (const q of v.foods) { const p = toWorld(v, q.x, q.y); glow(ctx, p.x, p.y, 48 + Math.sin(time * 6) * 6, q.rare ? YE : MG, 0.85); at(ctx, p.x, p.y, Math.sin(time * 2.2 + q.id) * 0.3, () => stamp(ctx, cell(q.rare), 0, 0, 60)); }
    if (s.bare) return;
    snake(ctx, s);
    ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < (s.low ? 6 : 16); i++) { const k = (time * (0.2 + hash(i) * 0.2) + hash(i * 5)) % 1, vert = i % 2, x = vert ? f.l + Math.floor(hash(i * 3) * (f.w / CELL)) * CELL : f.l + k * f.w, y = vert ? f.t + k * f.h : f.t + Math.floor(hash(i * 7) * (f.h / CELL)) * CELL; disc(ctx, x, y, 2.6, css(i % 3 ? CY : MG, Math.sin(k * Math.PI))); } ctx.globalCompositeOperation = 'source-over'; void TAU;
  }
};
