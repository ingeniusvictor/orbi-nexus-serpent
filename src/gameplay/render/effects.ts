/** RV-15 — efectos de mundo: restos que se deshacen, presas, agujero negro, memoria de píxeles y marcador de racha. */
import { FORMATIONS, type FormationId } from '../assault/formations';
import { feastMultiplier, feastTitle, streakWindow, type Feast } from '../feast';
import type { Hole } from '../multiverse';
type Ctx = CanvasRenderingContext2D;
type P = { x: number; y: number };

/** Un Blackout caído: el cuerpo se quiebra de la cabeza a la cola y su luz queda libre. */
export type Remains = { points: P[]; width: number; color: string; t: number; life: number; sink: P | null; seed: number };
export const createRemains = (points: readonly P[], width: number, color: string, devoured: boolean): Remains => ({
  points: points.map(p => ({ x: p.x, y: p.y })), width, color, t: 0, life: devoured ? 26 : 46, sink: null, seed: Math.floor(Math.random() * 1000)
});
const rnd = (n: number) => { const s = Math.sin(n * 91.7) * 43758.5; return s - Math.floor(s); };
export function updateRemains(list: Remains[], dt: number, mouth: P): Remains[] {
  for (const r of list) { r.t += dt; if (r.life === 26) r.sink = mouth; }
  return list.filter(r => r.t < r.life + r.points.length * 1.6);
}
export function drawRemains(ctx: Ctx, list: readonly Remains[], low: boolean): void {
  if (!list.length) return;
  ctx.save();
  for (const r of list) {
    r.points.forEach((p, i) => {
      const k = Math.min(1, Math.max(0, (r.t - i * 1.6) / r.life)), size = r.width * (1 - i / (r.points.length * 1.25));
      if (k >= 1) return;
      const out = 1 - Math.pow(1 - k, 2.4), fade = 1 - k * k;
      ctx.globalCompositeOperation = 'source-over';
      const shards = low ? 1 : 3;
      for (let s = 0; s < shards; s++) {
        const a = rnd(r.seed + i * 7 + s) * Math.PI * 2, d = out * (18 + rnd(r.seed + i + s * 13) * 42);
        let x = p.x + Math.cos(a) * d, y = p.y + Math.sin(a) * d;
        if (r.sink) { const q = k * k; x += (r.sink.x - x) * q; y += (r.sink.y - y) * q; }
        const w = size * (0.75 - s * 0.14) * (1 - k * 0.75), t = a + k * 5 * (s % 2 ? 1 : -1);
        ctx.globalAlpha = fade; ctx.fillStyle = '#1b1828'; ctx.strokeStyle = r.color; ctx.lineWidth = 1.4;
        ctx.beginPath();
        for (let v = 0; v < 4; v++) { const b = t + v * 1.57 + rnd(s + v + i) * 0.7; ctx.lineTo(x + Math.cos(b) * w, y + Math.sin(b) * w * 0.7); }
        ctx.closePath(); ctx.fill(); ctx.stroke();
      }
      // Fogonazo que recorre el cuerpo.
      const f = Math.max(0, 1 - Math.abs(r.t - i * 1.6 - 3) / 6);
      if (f > 0) {
        ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = f * 0.85; ctx.fillStyle = r.color;
        ctx.beginPath(); ctx.arc(p.x, p.y, size * (1 + f), 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(p.x, p.y, size * 0.6 * f, 0, Math.PI * 2); ctx.fill();
      }
    });
  }
  ctx.restore();
}

/** Marca de presa: mandíbula de luz que se cierra según el tiempo que queda. */
export function drawPreyMark(ctx: Ctx, x: number, y: number, radius: number, left: number, time: number): void {
  const R = radius * 2.1 + Math.sin(time * 9) * 2;
  ctx.save(); ctx.translate(x, y); ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(4,8,16,0.75)'; ctx.lineWidth = 6;
  for (const pass of [0, 1]) {
    if (pass) { ctx.strokeStyle = '#ffe08a'; ctx.lineWidth = 2.6; }
    for (const s of [0, Math.PI]) { ctx.beginPath(); ctx.arc(0, 0, R, s + 0.45, s + 0.45 + (Math.PI - 0.9) * Math.max(0.08, left)); ctx.stroke(); }
  }
  ctx.fillStyle = '#ffe08a';
  for (let i = 0; i < 4; i++) {
    const a = time * 1.5 + i * Math.PI / 2, d = R + 6 + Math.sin(time * 6) * 3;
    ctx.save(); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(d - 7, 0); ctx.lineTo(d + 3, -4); ctx.lineTo(d + 3, 4); ctx.fill(); ctx.restore();
  }
  ctx.restore();
}

export function drawRushWarning(ctx: Ctx, x: number, y: number, dx: number, dy: number, length: number, width: number, k: number): void {
  ctx.save(); ctx.translate(x, y); ctx.rotate(Math.atan2(dy, dx));
  const g = ctx.createLinearGradient(0, 0, length, 0);
  g.addColorStop(0, `rgba(255,61,90,${0.15 + k * 0.4})`); g.addColorStop(1, 'rgba(255,61,90,0.04)');
  ctx.fillStyle = g; ctx.fillRect(0, -width, length, width * 2);
  ctx.fillStyle = `rgba(255,120,130,${0.18 + k * 0.3})`; ctx.fillRect(0, -width, length * k, width * 2);
  ctx.strokeStyle = `rgba(255,170,150,${0.5 + k * 0.5})`; ctx.lineWidth = 2; ctx.strokeRect(0, -width, length, width * 2);
  // Galones: la dirección se entiende sin depender del color.
  for (let i = 1; i < 6; i++) { const cx = (i / 6) * length; ctx.beginPath(); ctx.moveTo(cx - 12, -width * 0.5); ctx.lineTo(cx + 6, 0); ctx.lineTo(cx - 12, width * 0.5); ctx.stroke(); }
  ctx.restore();
}

export function drawStun(ctx: Ctx, x: number, y: number, radius: number, time: number): void {
  ctx.save(); ctx.translate(x, y - radius * 0.2); ctx.fillStyle = '#ffe08a';
  for (let i = 0; i < 5; i++) {
    const a = time * 4 + (i / 5) * Math.PI * 2, px = Math.cos(a) * radius * 1.25, py = Math.sin(a) * radius * 0.5;
    ctx.beginPath(); for (let k = 0; k < 8; k++) { const r = k % 2 ? 3 : 8, b = k * Math.PI / 4 + time; ctx.lineTo(px + Math.cos(b) * r, py + Math.sin(b) * r); } ctx.fill();
  }
  ctx.restore();
}

export function drawHole(ctx: Ctx, h: Hole, time: number, low: boolean): void {
  ctx.save(); ctx.translate(h.x, h.y);
  const g = ctx.createRadialGradient(0, 0, h.radius * 0.8, 0, 0, h.radius * 5);
  g.addColorStop(0, 'rgba(190,120,255,0.55)'); g.addColorStop(0.25, 'rgba(120,50,230,0.28)'); g.addColorStop(1, 'rgba(20,0,60,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, h.radius * 5, 0, Math.PI * 2); ctx.fill();
  ctx.lineCap = 'round';
  const arms = low ? 5 : 11;
  for (let i = 0; i < arms; i++) {
    ctx.beginPath();
    for (let k = 0; k <= 18; k++) { const r = h.radius * (1.1 + k * 0.23), a = time * 1.9 + (i / arms) * Math.PI * 2 + k * 0.17; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r * 0.82); }
    ctx.strokeStyle = i % 3 === 0 ? 'rgba(255,190,120,0.42)' : 'rgba(200,150,255,0.34)'; ctx.lineWidth = i % 3 === 0 ? 3.5 : 2; ctx.stroke();
  }
  ctx.fillStyle = '#020106'; ctx.beginPath(); ctx.arc(0, 0, h.radius, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#ffe6c4'; ctx.lineWidth = 3; ctx.stroke();
  ctx.setLineDash([10, 16]); ctx.lineDashOffset = -time * 30; ctx.strokeStyle = 'rgba(200,160,255,0.28)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.arc(0, 0, h.reach, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
}

const LCD = { back: '#aebb6e', cell: '#a3b163', ink: '#27331a', soft: '#5d6d38' };
/** La primera viborita: pantalla monocroma de bloques, dibujada desde la partida real. */
export function drawPixelMemory(ctx: Ctx, o: {
  bounds: { left: number; top: number; width: number; height: number };
  head: P; segments: readonly P[]; pickups: readonly P[]; angle: number; time: number; margin: number; collected: number; goal: number;
}): void {
  const { left, top, width, height } = o.bounds, C = 26, m = o.margin;
  ctx.save();
  ctx.fillStyle = LCD.back; ctx.fillRect(left - m, top - m, width + m * 2, height + m * 2);
  ctx.fillStyle = LCD.cell;
  for (let x = left; x < left + width; x += C) ctx.fillRect(x, top, 1.5, height);
  for (let y = top; y < top + height; y += C) ctx.fillRect(left, y, width, 1.5);
  const cell = (p: P): P => ({ x: left + Math.floor((p.x - left) / C) * C, y: top + Math.floor((p.y - top) / C) * C });
  const block = (c: P, inset = 1.5) => ctx.fillRect(c.x + inset, c.y + inset, C - inset * 2, C - inset * 2);
  ctx.fillStyle = LCD.ink;
  for (let x = left - C; x <= left + width; x += C) { ctx.fillRect(x + 1.5, top - C + 1.5, C - 3, C - 3); ctx.fillRect(x + 1.5, top + height + 1.5, C - 3, C - 3); }
  for (let y = top; y < top + height; y += C) { ctx.fillRect(left - C + 1.5, y + 1.5, C - 3, C - 3); ctx.fillRect(left + width + 1.5, y + 1.5, C - 3, C - 3); }
  // Comida: cruz de cuatro cuadros que parpadea.
  o.pickups.forEach(p => {
    const c = cell(p), u = C / 3;
    if (Math.sin(o.time * 7) < -0.55) return;
    for (const [i, j] of [[1, 0], [0, 1], [2, 1], [1, 2]]) ctx.fillRect(c.x + i * u + 1, c.y + j * u + 1, u - 2, u - 2);
  });
  const seen = new Set<string>();
  for (const s of o.segments) { const c = cell(s), k = c.x + ',' + c.y; if (!seen.has(k)) { seen.add(k); block(c); } }
  const h = cell(o.head);
  block(h, 0);
  ctx.fillStyle = LCD.back;
  const dx = Math.round(Math.cos(o.angle)), dy = Math.round(Math.sin(o.angle));
  ctx.fillRect(h.x + C / 2 + dx * 4 - dy * 5 - 2.5, h.y + C / 2 + dy * 4 + dx * 5 - 2.5, 5, 5);
  ctx.fillRect(h.x + C / 2 + dx * 4 + dy * 5 - 2.5, h.y + C / 2 + dy * 4 - dx * 5 - 2.5, 5, 5);
  // Progreso hacia el despertar.
  const x0 = left + width / 2 - (o.goal * 34) / 2, y0 = top + height - 62;
  for (let i = 0; i < o.goal; i++) { ctx.fillStyle = i < o.collected ? LCD.ink : LCD.soft; ctx.globalAlpha = i < o.collected ? 1 : 0.35; ctx.fillRect(x0 + i * 34 + 4, y0, 24, 24); }
  ctx.globalAlpha = 1; ctx.fillStyle = LCD.ink; ctx.font = 'bold 20px "JetBrains Mono", monospace'; ctx.textAlign = 'center';
  ctx.fillText('DESPIERTA LA RED', left + width / 2, y0 - 16);
  ctx.restore();
}

/** Universo Memoria: los rivales se leen como lo que fueron, serpientes de bloques. */
export function drawPixelFoes(ctx: Ctx, foes: readonly any[], chains: ReadonlyMap<string, { chain: { points: readonly P[] } }>): void {
  ctx.save();
  for (const foe of foes) {
    if (!(foe.health > 0) || foe.archetype === 'rest_beacon' || foe.spawnPortalTimer > 0) continue;
    const C = Math.max(10, Math.min(30, foe.radius * 0.8)), cells = new Set<string>();
    const put = (p: P) => {
      const x = Math.floor(p.x / C) * C, y = Math.floor(p.y / C) * C, k = x + ',' + y;
      if (cells.has(k)) return;
      cells.add(k); ctx.fillRect(x + 1, y + 1, C - 2, C - 2);
    };
    ctx.fillStyle = 'rgba(232,248,176,0.62)';
    for (const p of chains.get(foe.id)?.chain.points ?? []) put(p);
    ctx.fillStyle = '#fbffe4';
    ctx.fillRect(foe.x - C * 0.75, foe.y - C * 0.75, C * 1.5, C * 1.5);
    ctx.fillStyle = '#10160a';
    ctx.fillRect(foe.x - C * 0.42, foe.y - C * 0.2, C * 0.28, C * 0.36); ctx.fillRect(foe.x + C * 0.14, foe.y - C * 0.2, C * 0.28, C * 0.36);
  }
  ctx.restore();
}

/** Universo Memoria: el combate completo pasa por una pantalla monocroma. */
export function drawMemoryFilter(ctx: Ctx, w: number, h: number): void {
  ctx.save();
  ctx.globalCompositeOperation = 'color'; ctx.fillStyle = '#9fb857'; ctx.fillRect(0, 0, w, h);
  ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = 'rgba(74,92,34,0.55)'; ctx.fillRect(0, 0, w, h);
  ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = 'rgba(28,38,14,0.32)';
  for (let y = 0; y < h; y += 4) ctx.fillRect(0, y, w, 1.3);
  for (let x = 0; x < w; x += 4) ctx.fillRect(x, 0, 1.3, h);
  ctx.restore();
}

export function drawFeastHud(ctx: Ctx, w: number, h: number, feast: Feast, formation: FormationId, pop: number, law: { name: string; color: string } | null): void {
  ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  const cx = w / 2, base = h - 26, small = h < 560;
  ctx.shadowColor = 'rgba(0,0,0,0.9)'; ctx.shadowBlur = 6;
  const f = FORMATIONS[formation];
  if (f.hint) {
    ctx.font = '700 15px Inter, sans-serif'; ctx.fillStyle = '#e8f6ff'; ctx.fillText('POSTURA ' + f.name, cx, base - (small ? 0 : 16));
    if (!small) { ctx.font = '500 13px Inter, sans-serif'; ctx.fillStyle = '#9fd8ea'; ctx.fillText(f.hint, cx, base + 2); }
  }
  if (law) { ctx.font = '700 13px Inter, sans-serif'; ctx.fillStyle = law.color; ctx.fillText(law.name, cx, base - (small ? 20 : 40)); }
  if (feast.streak >= 3) {
    const y = base - (small ? 44 : 68), k = 1 + pop * 0.28, m = feastMultiplier(feast.streak);
    const color = feast.streak >= 25 ? '#ff9df6' : feast.streak >= 15 ? '#ff9b5c' : feast.streak >= 8 ? '#ffd672' : '#c4fbff';
    ctx.save(); ctx.translate(cx, y); ctx.scale(k, k);
    ctx.font = `800 ${small ? 24 : 34}px "Space Grotesk", Inter, sans-serif`; ctx.fillStyle = color;
    ctx.fillText(`${feastTitle(feast.streak)} ${feast.streak}`, 0, 0); ctx.restore();
    const W = 150, left = Math.max(0, Math.min(1, feast.timer / streakWindow(feast.streak)));
    ctx.shadowBlur = 0; ctx.fillStyle = 'rgba(6,12,24,0.8)'; ctx.fillRect(cx - W / 2, y + 8, W, 5);
    ctx.fillStyle = color; ctx.fillRect(cx - W / 2, y + 8, W * left, 5);
    if (m > 1) { ctx.font = '700 14px Inter, sans-serif'; ctx.textAlign = 'left'; ctx.fillText(`×${m}`, cx + W / 2 + 8, y + 14); }
  }
  ctx.restore();
}
