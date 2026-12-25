import { at, body, CELL, coreAt, css, disc, facing, frameOf, glow, hash, mix, poly, sprite, stamp, TAU, toWorld, WHITE, type Ctx, type RGB, type Scene, type WorldArt } from './kit';
let net: HTMLCanvasElement | null = null;
/** Luz del agua: distancia a los puntos más cercanos, una sola vez y en mosaico. */
function caustics(): HTMLCanvasElement {
  if (net) return net; const N = 160, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d')!, im = g.createImageData(N, N), P = Array.from({ length: 26 }, (_, i) => [hash(i * 3.1) * N, hash(i * 7.7 + 2) * N]);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let a = 1e9, b = 1e9; for (const [px, py] of P) { let dx = Math.abs(x - px), dy = Math.abs(y - py); if (dx > N / 2) dx = N - dx; if (dy > N / 2) dy = N - dy; const d = dx * dx + dy * dy; if (d < a) { b = a; a = d; } else if (d < b) b = d; } const e = Math.sqrt(b) - Math.sqrt(a), i = (y * N + x) * 4; im.data[i] = 150; im.data[i + 1] = 240; im.data[i + 2] = 255; im.data[i + 3] = Math.max(0, 1 - e / 5) ** 2 * 175; }
  g.putImageData(im, 0, 0); return (net = c);
}
function coral(g: Ctx, x: number, y: number, r: number, a: number, k: number, c: RGB): void { if (k <= 0) return; const ex = x + Math.cos(a) * r, ey = y + Math.sin(a) * r; g.lineCap = 'round'; g.strokeStyle = css(mix(c, WHITE, 0.10 * (4 - k))); g.lineWidth = 3 + k * 3; g.beginPath(); g.moveTo(x, y); g.lineTo(ex, ey); g.stroke(); coral(g, ex, ey, r * 0.76, a - 0.55, k - 1, c); coral(g, ex, ey, r * 0.76, a + 0.5, k - 1, c); if (k === 1) disc(g, ex, ey, 4, css(mix(c, WHITE, 0.6))); }
const HUES: RGB[] = [[255, 110, 140], [255, 160, 70], [190, 110, 255], [70, 220, 190]];
const coralSprite = (k: number) => sprite('oc-co' + k, 76, g => { g.fillStyle = 'rgba(0,20,50,.45)'; g.beginPath(); g.ellipse(3, 22, 24, 9, 0, 0, TAU); g.fill(); for (const a of [-1.57, -2.25, -0.9]) { coral(g, 0, 20, 15, a, 3, mix(HUES[k], [0, 20, 60], 0.28)); } for (const a of [-1.75, -1.2]) coral(g, 0, 18, 14, a, 3, HUES[k]); });
/** Burbuja: borde luminoso, tornasol y reflejo. */
const bubble = (c: RGB, id: string) => sprite('oc-bu' + id, 80, g => { const r = 36, a = g.createRadialGradient(-8, -10, 2, 0, 0, r); a.addColorStop(0, css(mix(c, WHITE, 0.72), 0.85)); a.addColorStop(0.55, css(c, 0.74)); a.addColorStop(0.86, css(mix(c, WHITE, 0.2), 0.86)); a.addColorStop(1, css(mix(c, WHITE, 0.7), 0.95)); disc(g, 0, 0, r, a); g.lineCap = 'round'; g.lineWidth = 4; g.strokeStyle = 'rgba(255,150,230,.55)'; g.beginPath(); g.arc(0, 0, r - 6, 0.2, 1.3); g.stroke(); g.strokeStyle = 'rgba(150,255,210,.55)'; g.beginPath(); g.arc(0, 0, r - 6, 1.5, 2.4); g.stroke(); g.fillStyle = 'rgba(255,255,255,.95)'; g.beginPath(); g.ellipse(-14, -17, 9, 5.5, -0.7, 0, TAU); g.fill(); disc(g, -23, -5, 2.8, 'rgba(255,255,255,.9)'); });
const clam = () => sprite('oc-cl', 64, g => { g.fillStyle = 'rgba(0,20,50,.4)'; g.beginPath(); g.ellipse(2, 17, 20, 7, 0, 0, TAU); g.fill(); const fan = (c1: string, c2: string, y: number) => { g.beginPath(); g.moveTo(0, 16); for (let i = 0; i <= 6; i++) { const a = -2.75 + i * 0.395; g.quadraticCurveTo(Math.cos(a - 0.2) * 27, y + Math.sin(a - 0.2) * 27, Math.cos(a) * 23, y + Math.sin(a) * 23); } g.closePath(); g.fillStyle = c1; g.fill(); g.strokeStyle = c2; g.lineWidth = 2.4; for (let i = 0; i <= 6; i++) { const a = -2.75 + i * 0.395; g.beginPath(); g.moveTo(0, 15); g.lineTo(Math.cos(a) * 22, y + Math.sin(a) * 22); g.stroke(); } }; fan('#ffb0cf', '#e8769f', 8); g.fillStyle = '#ff8db7'; g.beginPath(); g.ellipse(0, 15, 19, 7, 0, 0, TAU); g.fill(); const q = g.createRadialGradient(-3, 4, 1, 0, 8, 10); q.addColorStop(0, '#fff'); q.addColorStop(0.6, '#f4ecff'); q.addColorStop(1, '#b9a9dd'); disc(g, 0, 8, 9, q); });
const star = () => sprite('oc-st', 64, g => { g.lineJoin = 'round'; const p: [number, number][] = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * TAU / 10, r = i % 2 ? 11 : 24; p.push([Math.cos(a) * r, Math.sin(a) * r]); } poly(g, p); g.lineWidth = 9; g.strokeStyle = '#ffb21f'; g.stroke(); g.fillStyle = '#ffd34d'; g.fill(); for (let i = 0; i < 5; i++) for (const r of [8, 15]) { const a = -Math.PI / 2 + i * TAU / 5; disc(g, Math.cos(a) * r, Math.sin(a) * r, 2.2, '#fff3b8'); } disc(g, -4, -1, 2, '#5a2b00'); disc(g, 4, -1, 2, '#5a2b00'); });
function snake(ctx: Ctx, s: Scene): void {
  const { v, time, mat } = s;
    // serpiente de burbujas
    const pts = body(v, 21, 2), n = pts.length, cores = coreAt(s, n), rgb = mix(mat.accent, mat.rim, 0.2);
    for (let i = n - 1; i > 0; i--) { const q = pts[i], k = i / n, r = (19.5 - k * 8) * (1 + Math.sin(time * 5 - i * 0.9) * 0.07) * (i % 2 ? 1 : 0.84), wob = Math.sin(time * 3 - i * 0.6) * 2.2, x = q.x - Math.sin(q.a) * wob, y = q.y + Math.cos(q.a) * wob, c = cores.get(i); if (c) { glow(ctx, x, y, 34, c.accent, 0.8); disc(ctx, x, y, r * 0.52, css(c.rim)); disc(ctx, x - 2, y - 2, r * 0.24, '#fff'); } stamp(ctx, bubble(rgb, mat.id), x, y, r * 2.22); }
    const h = pts[0]; if (h) {
      const a = facing(v); glow(ctx, h.x, h.y, 46, rgb, 0.4);
      at(ctx, h.x, h.y, a, () => { ctx.fillStyle = css(mix(rgb, WHITE, 0.35), 0.8); const fl = Math.sin(time * 9) * 5; for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(-4, d * 17); ctx.quadraticCurveTo(-13, d * (36 + fl), -29, d * (32 + fl)); ctx.quadraticCurveTo(-22, d * 22, -15, d * 12); ctx.fill(); } });
      const pop = 1 + v.mood * 0.12; stamp(ctx, bubble(rgb, mat.id), h.x, h.y, 55 * pop);
      at(ctx, h.x, h.y, a, () => { for (const d of [-1, 1]) { if (v.stall > 0 || v.hurt > 0) { ctx.strokeStyle = '#06224a'; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(3, d * 5); ctx.lineTo(12, d * 10); ctx.lineTo(3, d * 14); ctx.stroke(); continue; } disc(ctx, 9, d * 10, 8.2, '#fff'); disc(ctx, 11.5, d * 10, 5, '#06224a'); disc(ctx, 9.4, d * 10 - 2, 2, '#fff'); } });
    }
    for (let i = 0; i < (s.low ? 6 : 16); i++) { const q = pts[Math.floor(hash(i) * n)]; if (!q) break; const k = (time * 0.7 + hash(i * 5)) % 1; ctx.globalAlpha = (1 - k) * 0.8; ctx.strokeStyle = '#e8ffff'; ctx.lineWidth = 1.8; disc(ctx, q.x + Math.sin(k * 9 + i) * 7, q.y - k * 60, 2.5 + hash(i) * 3.5); ctx.stroke(); } ctx.globalAlpha = 1;
}
export const oceano: WorldArt = {
  snake,
  bake(ctx, f, v, r) {
    const g = ctx.createLinearGradient(0, f.t - f.m, 0, f.t + f.h + f.m); g.addColorStop(0, '#0c6fb0'); g.addColorStop(0.5, '#0a4f8f'); g.addColorStop(1, '#062a5c'); ctx.fillStyle = g; ctx.fillRect(f.l - f.m, f.t - f.m, f.w + f.m * 2, f.h + f.m * 2);
    const b = ctx.createRadialGradient(f.l + f.w * 0.5, f.t + f.h * 0.35, 20, f.l + f.w * 0.5, f.t + f.h * 0.5, f.h * 0.75); b.addColorStop(0, 'rgba(70,205,235,.62)'); b.addColorStop(1, 'rgba(20,110,170,.10)'); ctx.fillStyle = b; ctx.fillRect(f.l, f.t, f.w, f.h);
    for (let i = 0; i < 9; i++) { const x = f.l + r() * f.w, y = f.t + r() * f.h, q = 70 + r() * 90, s = ctx.createRadialGradient(x, y, 4, x, y, q); s.addColorStop(0, 'rgba(255,232,170,.12)'); s.addColorStop(1, 'rgba(255,232,170,0)'); ctx.fillStyle = s; ctx.fillRect(x - q, y - q, q * 2, q * 2); }
    ctx.strokeStyle = 'rgba(255,240,200,.13)'; ctx.lineWidth = 3; for (let i = 0; i < 40; i++) { const x = f.l + r() * f.w, y = f.t + r() * f.h; ctx.beginPath(); ctx.moveTo(x - 30, y); ctx.quadraticCurveTo(x - 10, y - 9, x + 8, y); ctx.quadraticCurveTo(x + 20, y + 7, x + 36, y - 1); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(190,245,255,.85)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.roundRect(f.l - 4, f.t - 4, f.w + 8, f.h + 8, 18); ctx.stroke(); ctx.strokeStyle = 'rgba(120,225,255,.25)'; ctx.lineWidth = 16; ctx.stroke();
    for (let i = 0; i < 70; i++) { const s = i % 4, z = r(), d = 40 + r() * (f.m - 60), x = s < 2 ? f.l - 60 + z * (f.w + 120) : s === 2 ? f.l - d : f.l + f.w + d, y = s === 0 ? f.t - d : s === 1 ? f.t + f.h + d : f.t - 60 + z * (f.h + 120); ctx.globalAlpha = 0.55 + r() * 0.4; stamp(ctx, coralSprite(i % 4), x, y, 90 + r() * 90); } ctx.globalAlpha = 1;
    void v;
  },
  draw(ctx, s) {
    const { v, time, mat } = s, f = frameOf(v);
    ctx.save(); ctx.beginPath(); ctx.rect(f.l, f.t, f.w, f.h); ctx.clip();
    // corrientes
    for (const c of v.currents) {
      const y = f.t + c.row * CELL, h = c.rows * CELL, g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, 'rgba(160,250,255,0)'); g.addColorStop(0.5, 'rgba(160,250,255,.24)'); g.addColorStop(1, 'rgba(160,250,255,0)'); ctx.fillStyle = g; ctx.fillRect(f.l, y, f.w, h);
      ctx.lineCap = 'round'; for (let i = 0; i < 13; i++) { const L = 40 + hash(i) * 60, sp = 130 + hash(i + 5) * 90, W = f.w + 200, x = f.l - 100 + (((hash(i * 3) * W + c.dir * time * sp) % W) + W) % W, yy = y + 10 + hash(i * 9) * (h - 20); ctx.strokeStyle = `rgba(230,255,255,${0.28 + hash(i) * 0.3})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, yy); ctx.quadraticCurveTo(x - c.dir * L / 2, yy - 6 * Math.sin(time * 3 + i), x - c.dir * L, yy); ctx.stroke(); }
      for (let i = 0; i < 3; i++) { const W = f.w + 80, x = f.l - 40 + (((i / 3 * W + c.dir * time * 90) % W) + W) % W; at(ctx, x, y + h / 2, c.dir < 0 ? Math.PI : 0, () => { ctx.strokeStyle = 'rgba(255,255,255,.62)'; ctx.lineWidth = 5; ctx.lineJoin = 'round'; for (const q of [-9, 5]) { ctx.beginPath(); ctx.moveTo(q - 6, -11); ctx.lineTo(q + 5, 0); ctx.lineTo(q - 6, 11); ctx.stroke(); } }); }
    }
    const C = caustics(), Z = 360; ctx.globalCompositeOperation = 'lighter';
    for (let L = 0; L < (s.low ? 1 : 2); L++) { const ox = ((time * (L ? -13 : 17)) % Z + Z) % Z, oy = ((time * (L ? 11 : 8)) % Z + Z) % Z; ctx.globalAlpha = L ? 0.12 : 0.2; for (let y = f.t - Z + oy; y < f.t + f.h; y += Z) for (let x = f.l - Z + ox; x < f.l + f.w; x += Z) ctx.drawImage(C, x, y, Z + 1, Z + 1); }
    ctx.restore();
    for (const o of v.obstacles) { const p = toWorld(v, o.x, o.y); at(ctx, p.x, p.y + 18, Math.sin(time * 1.3 + o.id) * 0.05, () => stamp(ctx, coralSprite(o.id % 4), 0, -20, 76)); }
    for (const q of v.foods) { const p = toWorld(v, q.x, q.y); glow(ctx, p.x, p.y, 40 + Math.sin(time * 4) * 5, q.rare ? [255, 210, 90] : [255, 220, 245], 0.65); if (q.rare) at(ctx, p.x, p.y, Math.sin(time * 1.5) * 0.3, () => stamp(ctx, star(), 0, 0, 58)); else stamp(ctx, clam(), p.x, p.y - 2, 70); }
    if (!s.bare) snake(ctx, s);
    // medusas y su camino
    for (const j of v.jellies) {
      const a = toWorld(v, j.ax, j.ay), b = toWorld(v, j.ax + j.dx * j.span, j.ay + j.dy * j.span), p = toWorld(v, j.x, j.y); ctx.setLineDash([3, 13]); ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(255,170,240,.6)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); ctx.setLineDash([]);
      const beat = Math.sin(time * 4 + j.id); glow(ctx, p.x, p.y, 62, [255, 90, 220], j.rest > 0 ? 0.25 : 0.62); ctx.globalAlpha = j.rest > 0 ? 0.45 : 1; ctx.strokeStyle = 'rgba(255,190,245,.85)'; ctx.lineWidth = 3; for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(p.x + i * 6.5, p.y + 3); ctx.bezierCurveTo(p.x + i * 6 + Math.sin(time * 5 + i) * 7, p.y + 14, p.x + i * 8 - Math.sin(time * 5 + i) * 7, p.y + 23, p.x + i * 8 + Math.sin(time * 4 + i * 2) * 5, p.y + 33 + beat * 3); ctx.stroke(); }
      const R = 20 - beat * 1.6, g = ctx.createRadialGradient(p.x - 6, p.y - 10, 2, p.x, p.y, R + 6); g.addColorStop(0, '#fff'); g.addColorStop(0.4, 'rgba(255,150,235,.92)'); g.addColorStop(1, 'rgba(190,40,190,.8)'); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(p.x, p.y + 4, R, 21 + beat * 1.6, 0, Math.PI, 0); for (let i = 0; i < 4; i++) ctx.quadraticCurveTo(p.x + R - R / 4 - i * R / 2, p.y + 11, p.x + R - (i + 1) * R / 2, p.y + 4); ctx.fill(); ctx.globalAlpha = 1;
    }
  }
};
