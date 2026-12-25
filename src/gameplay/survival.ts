/**
 * RV-17 — Momentos de Supervivencia. La decisión ocurre dentro de la arena, sin pausar: tres ofrendas, solo una se queda.
 * Reglas puras; el juego aplica los efectos.
 */
import { ENERGY_ORDER, type EnergyId } from './render/serpent/materials';
export type Pt = { x: number; y: number };
export const RELIC_MAX = 3;
export const RELICS: Record<EnergyId, { name: string; text: string }> = {
  foton: { name: 'Fulgor', text: '+20 % puntos' },
  hydro: { name: 'Manantial', text: 'Recuperas energía' },
  aero: { name: 'Ráfaga', text: '+6 % velocidad' },
  termo: { name: 'Estela ígnea', text: 'Tu cuerpo quema más' },
  magne: { name: 'Imán', text: 'Atraes esencias' },
  aton: { name: 'Reacción', text: 'Tus presas estallan' },
  kinetrix: { name: 'Sobremarcha', text: 'Pulso más seguido' },
  h2nova: { name: 'Coraza', text: 'Bloquea un golpe' },
  quantum: { name: 'Fauces', text: 'Devoras rivales mayores' }
};
export type Relics = Partial<Record<EnergyId, number>>;
export type OfferItem = Pt & { id: EnergyId };
export type Offer = { items: OfferItem[]; life: number };
export type Golden = Pt & { angle: number; life: number; trail: Pt[] };
export type Director = {
  relics: Relics; offer: Offer | null; nextOffer: number; golden: Golden | null; nextGolden: number;
  rain: number; nextRain: number; shieldWait: number; drip: number; united: boolean;
};
export const OFFER_LIFE = 15, GOLDEN_LIFE = 20, RAIN_LIFE = 12, PICK_REACH = 58;
export const createDirector = (): Director => ({
  relics: {}, offer: null, nextOffer: 18, golden: null, nextGolden: 62, rain: 0, nextRain: 95, shieldWait: 0, drip: 0, united: false
});
export const relicLevel = (d: Director | null | undefined, id: EnergyId): number => d?.relics[id] ?? 0;
export const shieldRecharge = (level: number): number => 34 - level * 7;

/** Prefiere energías nuevas: reunir las nueve es el camino a GAIA. */
export function rollOffer(relics: Relics, rng: () => number): EnergyId[] {
  const pool = ENERGY_ORDER.filter(id => (relics[id] ?? 0) < RELIC_MAX)
    .map(id => ({ id, w: rng() + (relics[id] ? 0 : 0.55) })).sort((a, b) => b.w - a.w);
  return pool.slice(0, 3).map(p => p.id);
}
/** En abanico por delante de la cabeza, siempre dentro de la arena y separadas para que haya que elegir. `flat` limita la altura en un teléfono horizontal. */
export function placeOffer(ids: readonly EnergyId[], head: Pt & { angle: number }, width: number, height: number, near = 330, flat = Infinity): OfferItem[] {
  const m = 150, inside = (v: number, max: number) => Math.max(m, Math.min(max - m, v));
  let best: OfferItem[] = [], score = -1;
  // Primero cerca y de frente; en una esquina se abre el radio hasta que haya espacio para elegir.
  for (const R of [near, near + 100, near + 230]) for (let i = 0; i < 12; i++) {
    const a = head.angle + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * (Math.PI / 6);
    const items = ids.map((id, k) => ({ id, x: inside(head.x + Math.cos(a + (k - 1) * 0.75) * R, width), y: inside(head.y + Math.max(-flat, Math.min(flat, Math.sin(a + (k - 1) * 0.75) * R)), height) }));
    let gap = Infinity;
    items.forEach((p, k) => { gap = Math.min(gap, Math.hypot(p.x - head.x, p.y - head.y) - 40); for (const q of items.slice(k + 1)) gap = Math.min(gap, Math.hypot(p.x - q.x, p.y - q.y)); });
    if (gap > near * 0.65) return items;
    if (gap > score) { score = gap; best = items; }
  }
  return best;
}
export type Moment = { offered?: boolean; picked?: EnergyId; missed?: boolean; goldenIn?: boolean; caught?: boolean; rain?: boolean };
export function tickDirector(d: Director, head: Pt & { angle: number }, time: number, dt: number, width: number, height: number, rng: () => number, reach = 330, flat = Infinity): Moment {
  const sec = dt / 60, out: Moment = {};
  if (d.offer) {
    d.offer.life -= sec;
    const hit = d.offer.items.find(i => Math.hypot(i.x - head.x, i.y - head.y) < PICK_REACH);
    if (hit) {
      d.relics[hit.id] = Math.min(RELIC_MAX, (d.relics[hit.id] ?? 0) + 1);
      d.offer = null; d.nextOffer = time + 38; out.picked = hit.id;
    } else if (d.offer.life <= 0) { d.offer = null; d.nextOffer = time + 25; out.missed = true; }
  } else if (time >= d.nextOffer) {
    const ids = rollOffer(d.relics, rng);
    if (ids.length) { d.offer = { items: placeOffer(ids, head, width, height, reach, flat), life: OFFER_LIFE }; out.offered = true; } else d.nextOffer = Infinity;
  }
  if (d.golden) {
    const g = d.golden, away = Math.atan2(g.y - head.y, g.x - head.x), near = Math.hypot(g.x - head.x, g.y - head.y);
    g.life -= sec;
    // Huye en curvas; el borde la obliga a doblar y ahí se la atrapa.
    let want = away + Math.sin(time * 1.9) * 0.9;
    const m = 260;
    if (g.x < m || g.x > width - m || g.y < m || g.y > height - m) want = Math.atan2(height / 2 - g.y, width / 2 - g.x) + 0.5;
    let turn = want - g.angle; while (turn > Math.PI) turn -= Math.PI * 2; while (turn < -Math.PI) turn += Math.PI * 2;
    g.angle += Math.max(-0.06, Math.min(0.06, turn)) * dt;
    const v = near < 420 ? 3.7 : 2.6;
    g.x = Math.max(60, Math.min(width - 60, g.x + Math.cos(g.angle) * v * dt)); g.y = Math.max(60, Math.min(height - 60, g.y + Math.sin(g.angle) * v * dt));
    if (!g.trail.length) g.trail = Array.from({ length: 24 }, (_, i) => ({ x: g.x - Math.cos(g.angle) * i * 9, y: g.y - Math.sin(g.angle) * i * 9 }));
    g.trail[0] = { x: g.x, y: g.y };
    for (let i = 1; i < g.trail.length; i++) {
      const a = g.trail[i - 1], b = g.trail[i], q = Math.hypot(b.x - a.x, b.y - a.y) || 1;
      if (q > 9) g.trail[i] = { x: a.x + (b.x - a.x) / q * 9, y: a.y + (b.y - a.y) / q * 9 };
    }
    if (near < 52) { d.golden = null; d.nextGolden = time + 70; out.caught = true; }
    else if (g.life <= 0) { d.golden = null; d.nextGolden = time + 55; }
  } else if (time >= d.nextGolden) {
    const a = rng() * Math.PI * 2;
    d.golden = { x: Math.max(300, Math.min(width - 300, head.x + Math.cos(a) * 620)), y: Math.max(300, Math.min(height - 300, head.y + Math.sin(a) * 620)), angle: a, life: GOLDEN_LIFE, trail: [] };
    out.goldenIn = true;
  }
  if (d.rain > 0) { d.rain -= sec; if (d.rain <= 0) d.nextRain = time + 85; }
  else if (time >= d.nextRain) { d.rain = RAIN_LIFE; out.rain = true; }
  d.shieldWait = Math.max(0, d.shieldWait - sec);
  return out;
}
export const allUnited = (d: Director): boolean => ENERGY_ORDER.every(id => (d.relics[id] ?? 0) > 0);

/** Las nueve anti-energías entran por turnos: primero se aprende una idea, después se mezclan. */
export const ANTI_ORDER = ['anti_foton', 'anti_hydro', 'anti_aero', 'anti_termo', 'anti_kinetrix', 'anti_magne', 'anti_h2nova', 'anti_aton', 'anti_quantum'] as const;
export const antiPool = (time: number): (typeof ANTI_ORDER)[number][] => ANTI_ORDER.slice(0, Math.min(9, 2 + Math.floor(time / 30)));
export const spawnEvery = (time: number): number => (time < 60 ? 16 : time < 150 ? 13 : time < 270 ? 10 : 8);
/** Los rivales también crecen: nivel 1 al inicio y uno más cada 34 s. Nunca dejan de ser un desafío para GAIA. */
export const rivalLevel = (time: number): number => Math.min(8, 1 + Math.floor(time / 34));
/** Nunca todos iguales: junto al nivel del momento aparecen presas menores y algún depredador mayor. */
export const rivalMix = (time: number, roll: number): number =>
  Math.max(1, Math.min(9, rivalLevel(time) + (time < 45 ? 0 : [-2, -1, 0, 0, 1, 2][Math.min(5, Math.floor(roll * 6))])));
export const packSize = (time: number): number => (time < 150 ? 1 : time < 300 ? 2 : 3);
/** Cuánto evoluciona la serpiente por esencia. Aparte de la energía vital, para que ninguna etapa se salte. */
export const growthFrom = (type: string | undefined): number => (type === 'NEXUS' ? 3 : 1);

/** Punto del cuerpo contra el que se estrella una embestida. El cuello no cuenta: ahí el golpe es para ti. */
export function crashPoint(foe: Pt & { radius: number }, body: readonly Pt[], from = 5): number {
  for (let i = from; i < body.length; i++) if (Math.hypot(body[i].x - foe.x, body[i].y - foe.y) < foe.radius + 14) return i;
  return -1;
}

/** Presión creciente: los golpes duelen más y las esencias curan menos. Sin esto la partida no terminaba nunca. */
export const SURVIVAL_ENERGY_MAX = 140;
export const hurtScale = (time: number): number => 1 + Math.min(2, time / 200);
export const healScale = (time: number): number => Math.max(0.08, 1 - time / 190);
