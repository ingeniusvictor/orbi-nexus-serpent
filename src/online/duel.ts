/**
 * RV-23 — Duelo de estelas en línea: reglas puras. El servidor manda; el teléfono usa las mismas reglas para adelantarse.
 * Sin dibujo, sin red y sin reloj propio: todo avanza de a un paso fijo.
 */
export const STEP = 1 / 30, SNAP_EVERY = 2, ARENA = { w: 1800, h: 1200 }, MAX_PLAYERS = 4, MATCH_SECONDS = 90, GOLD_SECONDS = 20, COUNT_SECONDS = 3.4, PROTOCOL = 1;
export const SPEED = 262, BOOST = 1.6, TURN = 4.9, GAP = 16, TRAIL_START = 24, TRAIL_MAX = 64, REACH = 14, LIGHTS = 16, RESPAWN = 1.5, SHIELD = 1.7, PAD = 20;
export type Pt = { x: number; y: number };
export type Input = { a: number; b: boolean };
/** Lo único que se adelanta en el teléfono: posición, rumbo e impulso. */
export type Mover = { x: number; y: number; a: number; fuel: number; dead: number; shield: number };
export type Rider = Mover & { id: number; energy: string; bot: boolean; score: number; falls: number; len: number; trail: Pt[]; input: Input; /** puntos nuevos desde el último envío y si hay que borrar lo anterior */ fresh: Pt[]; wiped: boolean; think: number; boosting: boolean };
export type Light = { id: number; x: number; y: number };
export type DuelEvent = { type: 'crash'; who: number; by: number; x: number; y: number } | { type: 'light'; who: number; x: number; y: number } | { type: 'back'; who: number };
export type Duel = { tick: number; left: number; gold: boolean; over: boolean; riders: Rider[]; lights: Light[]; next: number; rng: () => number; lightsChanged: boolean };
const TAU = Math.PI * 2, clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v)), dist = (a: Pt, b: Pt) => Math.hypot(a.x - b.x, a.y - b.y);
export const angleGap = (from: number, to: number): number => { let d = (to - from) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
/** Un paso de movimiento. Es la misma función en los dos lados: por eso el teléfono no tiene que esperar la respuesta. */
export function move(m: Mover, i: Input): boolean {
  if (m.dead > 0) return false; const boosting = i.b && m.fuel > 0; m.fuel = clamp(m.fuel + (boosting ? -46 : 7) * STEP, 0, 100);
  m.a += clamp(angleGap(m.a, i.a), -TURN * STEP, TURN * STEP); if (m.a > Math.PI) m.a -= TAU; if (m.a < -Math.PI) m.a += TAU;
  const v = SPEED * (boosting ? BOOST : 1) * STEP; m.x = clamp(m.x + Math.cos(m.a) * v, PAD, ARENA.w - PAD); m.y = clamp(m.y + Math.sin(m.a) * v, PAD, ARENA.h - PAD); return boosting;
}
export function createDuel(list: { id: number; energy: string; bot: boolean }[], rng: () => number = Math.random): Duel {
  const d: Duel = { tick: 0, left: MATCH_SECONDS, gold: false, over: false, riders: [], lights: [], next: 1, rng, lightsChanged: true }, n = list.length;
  list.forEach((p, k) => { const a = (k / n) * TAU + 0.6, x = ARENA.w / 2 + Math.cos(a) * 470, y = ARENA.h / 2 + Math.sin(a) * 330, look = a + Math.PI / 2; d.riders.push({ ...p, x, y, a: angleGap(0, look), fuel: 60, dead: 0, shield: SHIELD, score: 0, falls: 0, len: TRAIL_START, trail: [{ x, y }], input: { a: look, b: false }, fresh: [{ x, y }], wiped: true, think: 0, boosting: false }); });
  while (d.lights.length < LIGHTS) addLight(d); return d;
}
function addLight(d: Duel, at?: Pt): void { d.lights.push({ id: d.next++, x: Math.round(at ? clamp(at.x, 40, ARENA.w - 40) : 60 + d.rng() * (ARENA.w - 120)), y: Math.round(at ? clamp(at.y, 40, ARENA.h - 40) : 60 + d.rng() * (ARENA.h - 120)) }); d.lightsChanged = true; }
const toSegment = (p: Pt, a: Pt, b: Pt): number => { const vx = b.x - a.x, vy = b.y - a.y, l = vx * vx + vy * vy, t = l ? clamp(((p.x - a.x) * vx + (p.y - a.y) * vy) / l, 0, 1) : 0; return Math.hypot(p.x - a.x - vx * t, p.y - a.y - vy * t); };
/** Distancia de un punto a la estela completa, incluida la cabeza. */
export const toTrail = (p: Pt, r: Rider): number => { let best = 1e9; const t = r.trail; for (let i = 1; i <= t.length; i++) { const z = toSegment(p, t[i - 1], i === t.length ? r : t[i]); if (z < best) best = z; } return best; };
function rebirth(d: Duel, r: Rider): void {
  let best = { x: ARENA.w / 2, y: ARENA.h / 2 }, top = -1; for (let k = 0; k < 24; k++) { const q = { x: 140 + d.rng() * (ARENA.w - 280), y: 140 + d.rng() * (ARENA.h - 280) }, z = Math.min(...d.riders.filter(o => o !== r && o.dead <= 0).map(o => Math.min(dist(q, o), toTrail(q, o) * 1.5)), 900); if (z > top) { top = z; best = q; } }
  r.x = best.x; r.y = best.y; r.a = Math.atan2(ARENA.h / 2 - r.y, ARENA.w / 2 - r.x); r.input = { a: r.a, b: false }; r.dead = 0; r.shield = SHIELD; r.fuel = Math.max(45, r.fuel); r.len = TRAIL_START; r.trail = [{ x: r.x, y: r.y }]; r.fresh = [...r.trail]; r.wiped = true;
}
/** Avanza un paso. Las entradas ya quedaron puestas en cada serpiente. */
export function stepDuel(d: Duel): DuelEvent[] {
  const ev: DuelEvent[] = []; if (d.over) return ev; d.tick++; d.left = Math.max(0, d.left - STEP);
  for (const r of d.riders) {
    if (r.dead > 0) { r.dead -= STEP; if (r.dead <= 0) { rebirth(d, r); ev.push({ type: 'back', who: r.id }); } continue; }
    if (r.bot) think(d, r); r.shield = Math.max(0, r.shield - STEP); r.boosting = move(r, r.input);
    const last = r.trail[r.trail.length - 1]; if (dist(last, r) >= GAP) { const q = { x: Math.round(r.x), y: Math.round(r.y) }; r.trail.push(q); r.fresh.push(q); if (r.trail.length > r.len) r.trail.splice(0, r.trail.length - r.len);
      // Cruzar tu propia estela la corta ahí: dar vueltas en el mismo lugar no sirve para esperar escondido.
      for (let i = r.trail.length - 7; i > 0; i--) if (toSegment(r, r.trail[i - 1], r.trail[i]) < 9) { r.trail.splice(0, i); r.fresh = r.trail.map(p => ({ ...p })); r.wiped = true; break; } }
    for (const l of d.lights) if (dist(l, r) < 30) { r.len = Math.min(TRAIL_MAX, r.len + 3); r.fuel = Math.min(100, r.fuel + 14); ev.push({ type: 'light', who: r.id, x: l.x, y: l.y }); l.id = -1; }
    if (d.lights.some(l => l.id < 0)) { d.lights = d.lights.filter(l => l.id >= 0); d.lightsChanged = true; while (d.lights.length < LIGHTS) addLight(d); }
  }
  const alive = d.riders.filter(r => r.dead <= 0 && r.shield <= 0), fall: [Rider, Rider | null][] = [];
  for (const r of alive) { let by: Rider | null | undefined; for (const o of alive) { if (o === r) continue; if (dist(o, r) < REACH * 1.5) { by = null; break; } if (toTrail(r, o) < REACH) by ??= o; } if (by !== undefined) fall.push([r, by]); }
  for (const [r, by] of fall) {
    r.dead = RESPAWN; r.falls++; r.boosting = false; if (by) { by.score++; by.len = Math.min(TRAIL_MAX, by.len + 6); by.fuel = Math.min(100, by.fuel + 25); }
    ev.push({ type: 'crash', who: r.id, by: by?.id ?? -1, x: Math.round(r.x), y: Math.round(r.y) }); for (let k = 4; k < r.trail.length && d.lights.length < LIGHTS + 14; k += 7) addLight(d, r.trail[k]); r.trail = []; r.fresh = []; r.wiped = true;
  }
  if (d.left <= 0) { const [a, b] = ranking(d); if (!d.gold && b && a.score === b.score) { d.gold = true; d.left = GOLD_SECONDS; } else d.over = true; }
  else if (d.gold) { const [a, b] = ranking(d); if (a.score !== b?.score) d.over = true; }
  return ev;
}
/** Gana quien más hizo chocar; si empatan, quien cayó menos. */
export const ranking = (d: Duel): Rider[] => [...d.riders].sort((a, b) => b.score - a.score || a.falls - b.falls || a.id - b.id);
/** Rival automático: quiere cortarte el paso y mira adelante, pero no siempre a tiempo. */
function think(d: Duel, r: Rider): void {
  r.think -= STEP; if (r.think > 0) return; r.think = 0.1 + d.rng() * 0.2; const foes = d.riders.filter(o => o !== r && o.dead <= 0);
  const near = [...foes].sort((a, b) => dist(a, r) - dist(b, r))[0], light = [...d.lights].sort((a, b) => dist(a, r) - dist(b, r))[0], hunt = near && (r.id + d.tick / 240 | 0) % 3 !== 0;
  const goal = hunt ? { x: near.x + Math.cos(near.a) * 170, y: near.y + Math.sin(near.a) * 170 } : light ?? { x: ARENA.w / 2, y: ARENA.h / 2 }, go = Math.atan2(goal.y - r.y, goal.x - r.x);
  const clear = (a: number) => [40, 80, 120].every(z => { const q = { x: r.x + Math.cos(a) * z, y: r.y + Math.sin(a) * z }; return q.x > 30 && q.x < ARENA.w - 30 && q.y > 30 && q.y < ARENA.h - 30 && !foes.some(o => toTrail(q, o) < 26); });
  r.input = { a: [0, 0.6, -0.6, 1.2, -1.2, 1.9, -1.9, 2.6, -2.6].map(k => go + k).find(clear) ?? go, b: hunt === true && dist(near, r) < 330 && r.fuel > 35 && d.rng() < 0.5 };
}
