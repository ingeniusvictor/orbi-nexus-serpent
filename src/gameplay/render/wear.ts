/** RV-24 — Estelas y auras del Camino a GAIA. Solo adorno: no chocan, no iluminan rivales ni cambian el tamaño. */
import { LEGS, type Leg } from '../path';
import { css, energyMaterial, ENERGY_ORDER, GAIA_MATERIAL, type SerpentMaterial } from './serpent/materials';
type Ctx = CanvasRenderingContext2D; type Pt = { x: number; y: number }; type Mote = Pt & { vx: number; vy: number; t: number; life: number; size: number; rot: number; spin: number; k: number };
const TAU = Math.PI * 2, MAX = 44, SIDE = 72;
const matOf = (leg: string): SerpentMaterial => (leg === 'gaia' ? GAIA_MATERIAL : energyMaterial(leg));
/** El signo de cada energía, dibujado en un cuadro de −1 a 1. */
function glyph(g: Ctx, leg: Leg, m: SerpentMaterial): void {
  const rim = css(m.rim), hot = css(m.hot), acc = css(m.accent); g.lineJoin = g.lineCap = 'round'; g.fillStyle = hot; g.strokeStyle = rim; g.lineWidth = 0.13;
  const dot = (x: number, y: number, r: number, c = hot) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }, poly = (n: number, r: number, at = 0) => { g.beginPath(); for (let i = 0; i < n; i++) { const a = at + i / n * TAU; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); };
  if (leg === 'foton') { g.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, r = i % 2 ? 0.2 : 0.86; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); }
  else if (leg === 'hydro') { g.beginPath(); g.arc(0, 0, 0.62, 0, TAU); g.fillStyle = css(m.body, 0.35); g.fill(); g.stroke(); dot(-0.22, -0.24, 0.15); }
  else if (leg === 'aero') { g.lineWidth = 0.17; for (const [r, a] of [[0.78, 0.5], [0.42, 2.4]]) { g.beginPath(); g.arc(0, 0, r, a, a + 2.7); g.stroke(); } }
  else if (leg === 'termo') { g.fillStyle = acc; g.beginPath(); g.moveTo(0, -0.9); g.bezierCurveTo(0.75, -0.1, 0.62, 0.75, 0, 0.78); g.bezierCurveTo(-0.62, 0.75, -0.55, 0.05, 0, -0.9); g.fill(); dot(0, 0.34, 0.25); }
  else if (leg === 'magne') { g.lineWidth = 0.2; g.beginPath(); g.arc(0, -0.05, 0.5, Math.PI, 0); g.lineTo(0.5, 0.6); g.moveTo(-0.5, -0.05); g.lineTo(-0.5, 0.6); g.stroke(); dot(-0.5, 0.66, 0.15); dot(0.5, 0.66, 0.15); }
  else if (leg === 'aton') { g.lineWidth = 0.1; for (let i = 0; i < 3; i++) { g.save(); g.rotate(i / 3 * Math.PI); g.beginPath(); g.ellipse(0, 0, 0.85, 0.3, 0, 0, TAU); g.stroke(); g.restore(); } dot(0, 0, 0.2); }
  else if (leg === 'kinetrix') { g.lineWidth = 0.24; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; g.beginPath(); g.moveTo(Math.cos(a) * 0.5, Math.sin(a) * 0.5); g.lineTo(Math.cos(a) * 0.76, Math.sin(a) * 0.76); g.stroke(); } g.lineWidth = 0.2; g.beginPath(); g.arc(0, 0, 0.46, 0, TAU); g.stroke(); dot(0, 0, 0.13); }
  else if (leg === 'h2nova') { g.lineWidth = 0.16; g.beginPath(); g.moveTo(-0.4, 0.2); g.lineTo(0.4, -0.2); g.stroke(); dot(-0.46, 0.24, 0.34, acc); dot(0.46, -0.24, 0.34, acc); dot(-0.56, 0.14, 0.11); dot(0.36, -0.34, 0.11); }
  else if (leg === 'quantum') { g.lineWidth = 0.12; g.save(); g.translate(0.2, 0.16); g.globalAlpha = 0.5; poly(4, 0.66); g.stroke(); g.restore(); g.save(); g.translate(-0.12, -0.1); poly(4, 0.66); g.stroke(); dot(0, 0, 0.16); g.restore(); }
  else { g.fillStyle = rim; g.beginPath(); g.moveTo(0, -0.88); g.quadraticCurveTo(0.8, -0.1, 0, 0.84); g.quadraticCurveTo(-0.8, -0.1, 0, -0.88); g.fill(); g.strokeStyle = css(m.deep); g.lineWidth = 0.08; g.beginPath(); g.moveTo(0, -0.5); g.lineTo(0, 0.84); g.stroke(); }
}
const sprites = new Map<string, HTMLCanvasElement>();
/** Signo con su brillo, horneado una vez. `tint` lo pinta con otra energía. */
export function signOf(leg: Leg, tint: string = leg): HTMLCanvasElement {
  const key = leg + tint, old = sprites.get(key); if (old) return old; const c = document.createElement('canvas'); c.width = c.height = SIDE; const g = c.getContext('2d')!, m = matOf(tint), h = SIDE / 2; g.translate(h, h);
  const halo = g.createRadialGradient(0, 0, 0, 0, 0, h); halo.addColorStop(0, css(m.accent, 0.5)); halo.addColorStop(1, css(m.accent, 0)); g.fillStyle = halo; g.fillRect(-h, -h, SIDE, SIDE); g.scale(h * 0.66, h * 0.66); glyph(g, leg, m); sprites.set(key, c); return c;
}
const stamp = (ctx: Ctx, leg: Leg, tint: string, x: number, y: number, size: number, rot: number) => { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.drawImage(signOf(leg, tint), -size, -size, size * 2, size * 2); ctx.restore(); };
/** Hacia dónde flota cada una: [subida, vaivén, giro, vida]. */
const DRIFT: Record<Leg, readonly [number, number, number, number]> = { foton: [0, 26, 2.4, 0.9], hydro: [-34, 16, 0, 1.5], aero: [-8, 46, 4.5, 1.1], termo: [-46, 12, 0, 0.95], magne: [0, 22, 1.6, 1.1], aton: [0, 14, 1.3, 1.3], kinetrix: [14, 20, 3.4, 1.1], h2nova: [-26, 24, 1.1, 1.3], quantum: [0, 34, 0, 1], gaia: [-12, 30, 1.7, 1.6] };
/** Estela que sale de la cola al avanzar. Quieta no deja nada. */
export class Wake {
  private motes: Mote[] = []; private last: Pt | null = null; private left = 0; private n = 0;
  clear(): void { this.motes = []; this.last = null; }
  step(leg: Leg | null, tail: Pt | undefined, dt: number, emit: boolean): void {
    for (const m of this.motes) { m.t += dt; m.x += m.vx * dt; m.y += m.vy * dt; m.rot += m.spin * dt; } this.motes = this.motes.filter(m => m.t < m.life);
    if (!leg || !tail || !emit) { this.last = tail ? { x: tail.x, y: tail.y } : null; return; } const from = this.last ?? tail, d = Math.hypot(tail.x - from.x, tail.y - from.y); this.last = { x: tail.x, y: tail.y }; if (d > 140) return; this.left += d;
    while (this.left > 17) { this.left -= 17; const r = (k: number) => { const s = Math.sin((this.n + 1) * 12.9898 * k) * 43758.5453; return s - Math.floor(s); }, [up, sway, spin, life] = DRIFT[leg]; this.motes.push({ x: tail.x + (r(1) - 0.5) * 12, y: tail.y + (r(2) - 0.5) * 12, vx: (r(3) - 0.5) * 2 * sway, vy: up + (r(4) - 0.5) * sway, t: 0, life: life * (0.75 + r(5) * 0.5), size: 13 + r(6) * 9, rot: spin ? r(7) * TAU : 0, spin: (r(8) < 0.5 ? -1 : 1) * spin, k: this.n++ }); if (this.motes.length > MAX) this.motes.shift(); }
  }
  draw(ctx: Ctx, leg: Leg | null, scale = 1): void {
    if (!leg || !this.motes.length) return; ctx.save(); const a0 = ctx.globalAlpha;
    for (const m of this.motes) { const k = m.t / m.life, blink = leg === 'quantum' && Math.floor(m.t * 9 + m.k) % 3 === 0 ? 0.25 : 1; ctx.globalAlpha = a0 * Math.min(1, k * 9) * (1 - k) * 0.95 * blink; stamp(ctx, leg, leg === 'gaia' ? ENERGY_ORDER[m.k % 9] : leg, m.x, m.y, m.size * scale * (1.15 - k * 0.45), m.rot); } ctx.restore();
  }
}
/** Signos que giran alrededor de la cabeza, dentro de un aro tenue. */
export function drawAura(ctx: Ctx, leg: Leg | null, x: number, y: number, halfWidth: number, time: number): void {
  if (!leg) return; const i = LEGS.indexOf(leg), n = leg === 'gaia' ? 9 : 3 + (i % 3), R = halfWidth * 3.1 + 14, m = matOf(leg), dir = i % 2 ? -1 : 1, a0 = ctx.globalAlpha; ctx.save(); ctx.strokeStyle = css(m.rim); ctx.lineWidth = 1.6; ctx.globalAlpha = a0 * 0.34;
  if (i % 3 === 1) ctx.setLineDash([R * 0.34, R * 0.2]); ctx.lineDashOffset = time * 14 * dir; ctx.beginPath(); ctx.arc(x, y, R, 0, TAU); ctx.stroke(); if (i % 3 === 2) { ctx.beginPath(); ctx.arc(x, y, R - 6, 0, TAU); ctx.stroke(); } ctx.setLineDash([]);
  for (let k = 0; k < n; k++) { const a = time * 0.9 * dir + k / n * TAU, blink = leg === 'quantum' && Math.sin(time * 5 + k * 2) < -0.4 ? 0.3 : 1, r = R + Math.sin(time * 2.1 + k) * 2.5; ctx.globalAlpha = a0 * 0.85 * blink; stamp(ctx, leg, leg === 'gaia' ? ENERGY_ORDER[k] : leg, x + Math.cos(a) * r, y + Math.sin(a) * r, 11 + halfWidth * 0.16, leg === 'hydro' || leg === 'termo' ? 0 : a + Math.PI / 2); } ctx.restore();
}
