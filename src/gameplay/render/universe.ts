/** RV-18 — Penumbra y Espejo. La oscuridad se compone a un cuarto de resolución: cuesta poco y el borde queda suave. */
import { LANTERN_REACH, type Lantern, type Pair } from '../multiverse';
type Ctx = CanvasRenderingContext2D;
type P = { x: number; y: number };
export type Seen = { centerX: number; centerY: number; zoom: number; viewW: number; viewH: number };
let mask: HTMLCanvasElement | null = null;

export function drawDarkness(ctx: Ctx, cam: Seen, head: P, angle: number, body: readonly P[], lanterns: readonly Lantern[], sparks: readonly P[], foes: readonly any[], time: number): void {
  const Q = 4, w = Math.ceil(cam.viewW / Q), h = Math.ceil(cam.viewH / Q);
  mask ??= document.createElement('canvas');
  if (mask.width !== w || mask.height !== h) { mask.width = w; mask.height = h; }
  const m = mask.getContext('2d')!, z = cam.zoom;
  const sx = (x: number) => ((x - cam.centerX) * z + cam.viewW / 2) / Q, sy = (y: number) => ((y - cam.centerY) * z + cam.viewH / 2) / Q;
  m.globalCompositeOperation = 'source-over'; m.clearRect(0, 0, w, h); m.fillStyle = 'rgba(2,3,9,0.955)'; m.fillRect(0, 0, w, h);
  m.globalCompositeOperation = 'destination-out';
  const light = (x: number, y: number, r: number, a: number) => {
    const X = sx(x), Y = sy(y), R = (r * z) / Q;
    if (X < -R || Y < -R || X > w + R || Y > h + R) return;
    const g = m.createRadialGradient(X, Y, R * 0.12, X, Y, R); g.addColorStop(0, `rgba(0,0,0,${a})`); g.addColorStop(0.55, `rgba(0,0,0,${a * 0.55})`); g.addColorStop(1, 'rgba(0,0,0,0)');
    m.fillStyle = g; m.beginPath(); m.arc(X, Y, R, 0, Math.PI * 2); m.fill();
  };
  // La mirada abre un cono: girar la cabeza es explorar.
  light(head.x + Math.cos(angle) * 170, head.y + Math.sin(angle) * 170, 290, 0.95); light(head.x, head.y, 210, 1);
  for (let i = 3; i < body.length; i += 4) light(body[i].x, body[i].y, 125, 0.7);
  for (const l of lanterns) light(l.x, l.y, LANTERN_REACH * Math.min(1, 0.3 + l.age / 30) * (1 + Math.sin(time * 5 + l.x) * 0.025), 0.98);
  for (const s of sparks.slice(0, 40)) light(s.x, s.y, 58, 0.75);
  ctx.save(); ctx.imageSmoothingEnabled = true; ctx.drawImage(mask, 0, 0, w * Q, h * Q);
  // Los ojos nunca se apagan: el peligro siempre avisa.
  for (const f of foes) {
    if (!(f.health > 0) || f.archetype === 'rest_beacon' || f.spawnPortalTimer > 0) continue;
    const x = sx(f.x) * Q, y = sy(f.y) * Q; if (x < -20 || y < -20 || x > cam.viewW + 20 || y > cam.viewH + 20) continue;
    const e = Math.max(3.2, Math.min(9, f.radius * 0.2 * z)), blink = Math.sin(time * 0.9 + f.x * 0.01) > 0.985 ? 0.15 : 1;
    ctx.shadowColor = '#ff2d4f'; ctx.shadowBlur = 12; ctx.fillStyle = '#ff5a70';
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(x + s * e * 1.5, y, e, e * 0.62 * blink, s * 0.35, 0, Math.PI * 2); ctx.fill(); }
  }
  ctx.restore();
}
export function drawLanterns(ctx: Ctx, list: readonly Lantern[], time: number): void {
  for (const l of list) {
    const k = Math.min(1, l.age / 30), f = 1 + Math.sin(time * 7 + l.x) * 0.06;
    ctx.save(); ctx.translate(l.x, l.y);
    const g = ctx.createRadialGradient(0, 0, 4, 0, 0, LANTERN_REACH); g.addColorStop(0, 'rgba(255,196,107,0.34)'); g.addColorStop(1, 'rgba(255,170,70,0)');
    ctx.globalAlpha = k; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, LANTERN_REACH, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(255,205,130,0.35)'; ctx.setLineDash([3, 15]); ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, LANTERN_REACH - 6, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = '#fff3cf'; ctx.shadowColor = '#ffb24a'; ctx.shadowBlur = 22;
    ctx.beginPath(); ctx.moveTo(0, -17 * f); ctx.quadraticCurveTo(11, -2, 0, 11); ctx.quadraticCurveTo(-11, -2, 0, -17 * f); ctx.fill(); ctx.restore();
  }
}
/** El lazo entre un rival y su reflejo: rosa a un lado, cian al otro. */
export function drawReflections(ctx: Ctx, pairs: readonly Pair<any>[], width: number, height: number, head: P, time: number): void {
  ctx.save();
  const cx = width / 2, cy = height / 2;
  for (const { a, b } of pairs) {
    if (a.spawnPortalTimer > 0) continue;
    for (const [f, c] of [[a, '#ff9fe0'], [b, '#8fe9ff']] as const) {
      ctx.strokeStyle = c; ctx.globalAlpha = 0.75; ctx.lineWidth = 2.5;
      ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(time * 0.8 + (f === b ? Math.PI / 4 : 0));
      const r = f.radius + 13; ctx.beginPath(); ctx.moveTo(r, 0); ctx.lineTo(0, r); ctx.lineTo(-r, 0); ctx.lineTo(0, -r); ctx.closePath(); ctx.stroke(); ctx.restore();
    }
    const near = Math.min(Math.hypot(a.x - head.x, a.y - head.y), Math.hypot(b.x - head.x, b.y - head.y));
    if (near < 520) {
      const g = ctx.createLinearGradient(a.x, a.y, b.x, b.y); g.addColorStop(0, '#ff9fe0'); g.addColorStop(0.5, 'rgba(255,255,255,0.05)'); g.addColorStop(1, '#8fe9ff');
      ctx.strokeStyle = g; ctx.globalAlpha = 0.34 * (1 - near / 520) + 0.08; ctx.lineWidth = 2; ctx.setLineDash([10, 12]); ctx.lineDashOffset = -time * 60;
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.quadraticCurveTo(cx, cy, b.x, b.y); ctx.stroke(); ctx.setLineDash([]);
    }
  }
  ctx.globalAlpha = 0.5; const s = 1 + Math.sin(time * 1.4) * 0.06;
  ctx.translate(cx, cy); ctx.rotate(time * 0.1); ctx.strokeStyle = '#ffd3f3'; ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) { const r = (46 + i * 22) * s; ctx.rotate(Math.PI / 6); ctx.strokeRect(-r, -r, r * 2, r * 2); }
  ctx.restore();
}
/** Palanca flotante: aparece donde apoyas el pulgar. */
export function drawStick(ctx: Ctx, s: { active: boolean; startX: number; startY: number; curX: number; curY: number }, color: string): void {
  if (!s.active) return;
  const dx = s.curX - s.startX, dy = s.curY - s.startY, d = Math.hypot(dx, dy) || 1, k = Math.min(1, 38 / d);
  ctx.save(); ctx.globalAlpha = 0.5; ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.fillStyle = 'rgba(5,12,24,0.35)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(s.startX, s.startY, 46, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.globalAlpha = 0.85; ctx.fillStyle = color; ctx.beginPath(); ctx.arc(s.startX + dx * k, s.startY + dy * k, 19, 0, Math.PI * 2); ctx.fill(); ctx.restore();
}
/** RV-21 — La costura: cada mitad con su color, el borde rasgado y, si estás en ambos, puntadas de luz. */
export function drawSeam(ctx: Ctx, s: { x: number; y: number; a: number }, one: string, two: string, sewn: boolean, time: number, low: boolean): void {
  const L = 1700, N = low ? 24 : 48, pt = (i: number, amp: number, sp: number) => [(i / N - 0.5) * 2 * L, Math.sin(i * 1.7 + time * sp) * amp + Math.sin(i * 0.63 - time * sp * 0.7) * amp * 0.8] as const;
  const path = (amp: number, sp: number) => { ctx.beginPath(); for (let i = 0; i <= N; i++) { const [x, y] = pt(i, amp, sp); if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); } };
  ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(s.a); ctx.lineJoin = ctx.lineCap = 'round';
  for (const [c, d] of [[one, 1], [two, -1]] as const) { const g = ctx.createLinearGradient(0, 0, 0, d * 620); g.addColorStop(0, c); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.globalAlpha = 0.3; ctx.fillStyle = g; path(9, 1.3); ctx.lineTo(L, d * 640); ctx.lineTo(-L, d * 640); ctx.closePath(); ctx.fill(); }
  ctx.globalCompositeOperation = 'lighter'; for (const [w, a, c, o] of [[34, 0.3, one, 5], [34, 0.3, two, -5], [9, 0.8, '#ffffff', 0]] as const) { ctx.save(); ctx.translate(0, o); ctx.globalAlpha = a; ctx.strokeStyle = c; ctx.lineWidth = w; path(9, 1.3); ctx.stroke(); ctx.restore(); }
  if (sewn) { ctx.globalCompositeOperation = 'source-over'; ctx.strokeStyle = '#ffe04d'; ctx.lineWidth = 6; ctx.globalAlpha = 1; const step = 62, off = (time * 60) % step; ctx.beginPath(); for (let x = -L; x < L; x += step) { ctx.moveTo(x + off - 13, -19); ctx.lineTo(x + off + 13, 19); } ctx.stroke(); }
  ctx.restore();
}
/** Recorta a la mitad de un lado de la costura, en coordenadas del mundo. */
export function clipSide(ctx: Ctx, s: { x: number; y: number; a: number }, plus: boolean): void {
  const L = 6000, c = Math.cos(s.a), n = Math.sin(s.a), d = plus ? L : -L; ctx.beginPath(); ctx.moveTo(s.x - c * L, s.y - n * L); ctx.lineTo(s.x + c * L, s.y + n * L); ctx.lineTo(s.x + c * L - n * d, s.y + n * L + c * d); ctx.lineTo(s.x - c * L - n * d, s.y - n * L + c * d); ctx.closePath(); ctx.clip();
}
/** Caída de un jefe: haces de luz, anillos y destellos a lo largo de su cuerpo. `k` va de 0 a 1. */
export function drawBossFall(ctx: Ctx, f: { x: number; y: number; k: number; pts: readonly P[]; color: string }, low: boolean): void {
  const e = 1 - (1 - f.k) ** 3; ctx.save(); ctx.globalCompositeOperation = 'lighter';
  if (!low) for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2 + f.k * 0.7, w = 0.05 + (i % 3) * 0.03, R = 900 * Math.min(1, f.k * 2.4); ctx.globalAlpha = 0.34 * (1 - f.k); ctx.fillStyle = i % 2 ? '#ffffff' : f.color; ctx.beginPath(); ctx.moveTo(f.x, f.y); ctx.lineTo(f.x + Math.cos(a - w) * R, f.y + Math.sin(a - w) * R); ctx.lineTo(f.x + Math.cos(a + w) * R, f.y + Math.sin(a + w) * R); ctx.fill(); }
  for (let i = 0; i < 4; i++) { const z = Math.max(0, e * 1.5 - i * 0.16); if (z <= 0) continue; ctx.globalAlpha = Math.max(0, 1 - z) * 0.9; ctx.strokeStyle = i % 2 ? '#ffffff' : f.color; ctx.lineWidth = 26 * (1 - Math.min(1, z)) + 2; ctx.beginPath(); ctx.arc(f.x, f.y, z * 760, 0, Math.PI * 2); ctx.stroke(); }
  f.pts.forEach((q, i) => { const z = f.k * 1.7 - i / Math.max(1, f.pts.length) * 0.8; if (z <= 0 || z >= 0.7) return; const r = 20 + z * 120, g = ctx.createRadialGradient(q.x, q.y, 2, q.x, q.y, r); g.addColorStop(0, '#ffffff'); g.addColorStop(0.35, f.color); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.globalAlpha = 1 - z / 0.7; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(q.x, q.y, r, 0, Math.PI * 2); ctx.fill(); });
  ctx.restore();
}
