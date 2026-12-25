/**
 * RV-20 — Vital Flow: la viborita que cruza universos.
 * Reglas puras sobre una cuadrícula. No dibuja ni suena: devuelve sucesos y el juego los muestra.
 */
import { DIFFICULTIES, type Difficulty } from '../difficulty';

export const CELL = 40;
export type Cell = { x: number; y: number };
export const WORLD_IDS = ['bloques', 'anime', 'oceano', 'cosmos', 'magma', 'cristal', 'tinta', 'neon', 'retro'] as const;
export type WorldId = (typeof WORLD_IDS)[number];
export type WorldInfo = { id: WorldId; name: string; law: string; color: string };
export const WORLDS: Record<WorldId, WorldInfo> = {
  bloques: { id: 'bloques', name: 'Mundo Bloques', law: 'Mira las sombras: caen bloques', color: '#7ddc4a' },
  anime: { id: 'anime', name: 'Mundo Anime', law: 'Come seguido y multiplica tus puntos', color: '#ff7eb6' },
  oceano: { id: 'oceano', name: 'Océano', law: 'La corriente te lleva. Las medusas pican', color: '#35c8ff' },
  cosmos: { id: 'cosmos', name: 'Cosmos', law: 'La comida orbita un agujero negro', color: '#a58bff' },
  magma: { id: 'magma', name: 'Magma', law: 'Si el suelo brilla, va a estallar', color: '#ff6a2b' },
  cristal: { id: 'cristal', name: 'Cristal', law: 'Los muros se abren y se cierran', color: '#8df4ff' },
  tinta: { id: 'tinta', name: 'Tinta', law: 'Cada bocado deja una mancha', color: '#e8dfca' },
  neon: { id: 'neon', name: 'Neón', law: 'Tu estela queda encendida: no la toques', color: '#f4ff52' },
  retro: { id: 'retro', name: 'Viborita', law: 'Sal por un borde y entra por el otro', color: '#b5cf4e' }
};
export type ObstacleKind = 'solid' | 'drop' | 'stain' | 'geyser' | 'gate' | 'hole' | 'trail';
/** `t` corre desde que aparece; `on` = ahora mismo cierra el paso. */
export type Obstacle = { id: number; x: number; y: number; kind: ObstacleKind; t: number; on: boolean; seed: number; phase: number; group: number; /** mundo que lo puso */ of: WorldId };
export type Jelly = { id: number; x: number; y: number; ax: number; ay: number; dx: number; dy: number; span: number; t: number; rest: number };
export type Food = { id: number; x: number; y: number; rare: boolean; t: number };
export type Portal = { x: number; y: number; to: WorldId; t: number };
export type Current = { row: number; rows: number; dir: 1 | -1 };
export type VitalEvent =
  | { type: 'eat'; x: number; y: number; rare: boolean; chain: number; points: number }
  | { type: 'portal'; portals: Portal[] } | { type: 'cross'; from: WorldId; to: WorldId; trimmed: number; points: number; fresh: boolean }
  | { type: 'sting'; x: number; y: number } | { type: 'land'; x: number; y: number } | { type: 'erupt'; x: number; y: number }
  | { type: 'turn' } | { type: 'dead'; cause: 'WALL COLLISION' | 'SELF COLLISION' | 'HAZARD' };
export type Vital = {
  cols: number; rows: number; left: number; top: number; world: WorldId; from: WorldId | null; visited: WorldId[]; crossings: number;
  body: Cell[]; tail: Cell; next: Cell; dir: Cell; queue: Cell[]; step: number; grow: number; turned: boolean; skid: Cell; stall: number; bitten: boolean;
  foods: Food[]; obstacles: Obstacle[]; jellies: Jelly[]; portals: Portal[]; currents: Current[]; hole: Cell | null;
  eaten: number; eatenHere: number; chain: number; chainT: number; time: number; grace: number; hurt: number; started: boolean; dead: boolean;
  /** Ruptura: segundo mundo cuya regla actúa a la vez. */
  blend: WorldId | null;
  /** Recorrido libre: la misma serpiente fuera del tablero, en los otros modos. */
  free?: { line: { x: number; y: number }[]; angle: number };
  level: Difficulty; rng: () => number; nextId: number; dropT: number; worldT: number; mood: number;
};
const DIRS: Cell[] = [{ x: 1, y: 0 }, { x: -1, y: 0 }, { x: 0, y: 1 }, { x: 0, y: -1 }];
const same = (a: Cell, b: Cell) => a.x === b.x && a.y === b.y;
const cheb = (a: Cell, b: Cell) => Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));

export function createVital(o: { cols: number; rows: number; left: number; top: number; world: WorldId; blend?: WorldId | null; level?: Difficulty; rng?: () => number }): Vital {
  const c = { x: Math.floor(o.cols / 2) - 1, y: Math.floor(o.rows / 2) }, body = [0, 1, 2, 3].map(i => ({ x: c.x - i, y: c.y }));
  const v: Vital = {
    cols: o.cols, rows: o.rows, left: o.left, top: o.top, world: o.world, from: null, visited: o.blend ? [o.world, o.blend] : [o.world], crossings: 0,
    body, tail: { x: c.x - 4, y: c.y }, next: { x: c.x + 1, y: c.y }, dir: { x: 1, y: 0 }, queue: [], step: 0, grow: 0, turned: false, skid: { x: 0, y: 0 }, stall: 0, bitten: false,
    foods: [], obstacles: [], jellies: [], portals: [], currents: [], hole: null,
    eaten: 0, eatenHere: 0, chain: 0, chainT: 0, time: 0, grace: 0, hurt: 0, started: false, dead: false,
    level: o.level ?? DIFFICULTIES[1], rng: o.rng ?? Math.random, nextId: 1, dropT: 0, worldT: 0, mood: 0, blend: o.blend ?? null
  };
  furnish(v); feedBoard(v);
  return v;
}

export const inside = (v: Vital, c: Cell) => c.x >= 0 && c.y >= 0 && c.x < v.cols && c.y < v.rows;
/** ¿Rige aquí la regla de este mundo? En una Ruptura rigen dos. */
export const rules = (v: Vital, w: WorldId): boolean => v.world === w || v.blend === w;
export const wraps = (v: Vital) => rules(v, 'retro');
/** Segundos que dura encendida la estela de Neón. */
export const TRAIL_LIFE = 1.7;
const closes = (o: Obstacle) => o.kind === 'solid' || o.kind === 'hole' || o.kind === 'trail' || ((o.kind === 'drop' || o.kind === 'stain' || o.kind === 'gate') && o.on);
export const ahead = (v: Vital): Cell => {
  const h = v.body[0], n = { x: h.x + v.dir.x, y: h.y + v.dir.y };
  return wraps(v) ? { x: (n.x + v.cols) % v.cols, y: (n.y + v.rows) % v.rows } : n;
};
/** Qué impide entrar a una casilla. La última casilla del cuerpo se desocupa a tiempo, salvo que esté creciendo. */
export function blockedBy(v: Vital, c: Cell): 'WALL COLLISION' | 'SELF COLLISION' | 'HAZARD' | null {
  if (!inside(v, c)) return 'WALL COLLISION';
  const last = v.body.length - (v.grow > 0 ? 0 : 1);
  for (let i = 1; i < last; i++) if (same(v.body[i], c)) return 'SELF COLLISION';
  return v.obstacles.some(o => closes(o) && same(o, c)) ? 'HAZARD' : null;
}
const free = (v: Vital, c: Cell) => inside(v, c) && !v.body.some(b => same(b, c)) && !v.obstacles.some(o => same(o, c)) && !v.foods.some(f => same(f, c)) && !v.portals.some(p => cheb(p, c) <= 1);
/** Un obstáculo nunca encierra: todas las casillas quedan unidas y ninguna sin salida. */
export function fits(v: Vital, add: Cell[]): boolean {
  const wall = new Set<number>(), key = (c: Cell) => c.y * v.cols + c.x;
  for (const o of v.obstacles) if (o.kind !== 'geyser' && o.kind !== 'trail') wall.add(key(o)); for (const c of add) wall.add(key(c));
  const open = (c: Cell) => inside(v, c) && !wall.has(key(c)); let start: Cell | null = null, total = 0;
  for (let y = 0; y < v.rows; y++) for (let x = 0; x < v.cols; x++) {
    const c = { x, y }; if (!open(c)) continue; total++; start ??= c;
    if (DIRS.filter(d => open({ x: x + d.x, y: y + d.y })).length < 2) return false;
  }
  if (!start) return false;
  const seen = new Set([key(start)]), stack = [start];
  while (stack.length) { const c = stack.pop()!; for (const d of DIRS) { const n = { x: c.x + d.x, y: c.y + d.y }; if (open(n) && !seen.has(key(n))) { seen.add(key(n)); stack.push(n); } } }
  return seen.size === total;
}
const pick = (v: Vital, ok: (c: Cell) => boolean, edge = 0, tries = 90): Cell | null => {
  for (let i = 0; i < tries; i++) { const c = { x: edge + Math.floor(v.rng() * (v.cols - edge * 2)), y: edge + Math.floor(v.rng() * (v.rows - edge * 2)) }; if (ok(c)) return c; }
  return null;
};
/** Lejos de la cabeza y fuera de su carril inmediato. */
const fair = (v: Vital, c: Cell, r = 4) => {
  const h = v.body[0], dx = (c.x - h.x) * v.dir.x + (c.y - h.y) * v.dir.y, side = Math.abs((c.x - h.x) * v.dir.y) + Math.abs((c.y - h.y) * v.dir.x);
  return cheb(c, h) >= r && !(dx > 0 && dx < 9 && side < 1);
};
let laying: WorldId = 'bloques';
const put = (v: Vital, c: Cell, kind: ObstacleKind, on: boolean, phase = 0, group = 0) => {
  const o: Obstacle = { id: v.nextId++, x: c.x, y: c.y, kind, t: 0, on, seed: v.rng(), phase, group, of: laying }; v.obstacles.push(o); return o;
};
function scatter(v: Vital, n: number, shapes: Cell[][], kind: ObstacleKind = 'solid'): void {
  for (let k = 0; k < Math.round(n); k++) {
    const shape = shapes[Math.floor(v.rng() * shapes.length)], group = v.nextId;
    const at = pick(v, c => { const s = shape.map(q => ({ x: c.x + q.x, y: c.y + q.y })); return s.every(q => free(v, q) && fair(v, q) && !v.obstacles.some(o => cheb(o, q) <= 1)) && fits(v, s); }, 1);
    if (at) for (const q of shape) put(v, { x: at.x + q.x, y: at.y + q.y }, kind, true, 0, group);
  }
}
const ONE = [{ x: 0, y: 0 }], H2 = [...ONE, { x: 1, y: 0 }], V2 = [...ONE, { x: 0, y: 1 }], H3 = [...H2, { x: 2, y: 0 }], V3 = [...V2, { x: 0, y: 2 }], L3 = [...H2, { x: 0, y: 1 }];
export const GEYSER = { cycle: 4.2, warn: 1.5, blast: 0.9 };
export const GATE = { cycle: 6.4, shut: 3, warn: 1 };
export const DROP_WARN = 1.9;
export const CHAIN_WINDOW = 4;

/** Prepara el mundo actual. Se escala con el tamaño del tablero para que teléfono y escritorio se sientan igual. */
function furnish(v: Vital): void {
  v.obstacles = []; v.jellies = []; v.currents = []; v.hole = null; v.dropT = 0; v.worldT = 0;
  const k = v.level.hazards * Math.max(0.7, (v.cols * v.rows) / 380) * (v.blend ? 0.68 : 1);
  for (const w of v.blend ? [v.world, v.blend] : [v.world]) { laying = w; switch (w) {
    case 'bloques': scatter(v, 3 * k, [ONE, H2, V2, L3]); break;
    case 'anime': scatter(v, 4 * k, [ONE, ONE, H2, V2]); break;
    case 'oceano': {
      const h = v.body[0].y, rows = 3;
      v.currents = [{ row: Math.floor(v.rows * 0.2), rows, dir: 1 }, { row: Math.floor(v.rows * 0.72), rows, dir: -1 }];
      if (v.rows >= 20 && h !== Math.floor(v.rows * 0.46)) v.currents.push({ row: Math.floor(v.rows * 0.46), rows: 2, dir: 1 });
      scatter(v, 3 * k, [ONE, ONE, H2]);
      for (let i = 0; i < Math.max(1, Math.round(2 * k)); i++) {
        const span = 4, horiz = v.rng() < 0.5, a = pick(v, c => { for (let s = 0; s <= span; s++) { const q = { x: c.x + (horiz ? s : 0), y: c.y + (horiz ? 0 : s) }; if (!free(v, q) || !fair(v, q, 5)) return false; } return !v.jellies.some(j => cheb({ x: j.ax, y: j.ay }, c) < 5); }, 1);
        if (a) v.jellies.push({ id: v.nextId++, x: a.x, y: a.y, ax: a.x, ay: a.y, dx: horiz ? 1 : 0, dy: horiz ? 0 : 1, span, t: v.rng() * 6, rest: 0 });
      }
      break;
    }
    case 'cosmos': {
      const c = [{ x: Math.floor(v.cols / 2) - 1, y: Math.floor(v.rows * 0.3) }, { x: Math.floor(v.cols / 2) - 1, y: Math.floor(v.rows * 0.7) }, { x: Math.floor(v.cols * 0.25), y: Math.floor(v.rows / 2) }, { x: Math.floor(v.cols * 0.75) - 1, y: Math.floor(v.rows / 2) }];
      const four = (q: Cell) => [q, { x: q.x + 1, y: q.y }, { x: q.x, y: q.y + 1 }, { x: q.x + 1, y: q.y + 1 }];
      const at = c.filter(q => four(q).every(z => free(v, z) && fair(v, z, 3)) && fits(v, four(q))).sort((a, b) => cheb(b, v.body[0]) - cheb(a, v.body[0]))[0];
      if (at) { v.hole = { x: at.x + 0.5, y: at.y + 0.5 }; for (const q of four(at)) put(v, q, 'hole', true); }
      scatter(v, 2 * k, [ONE]); break;
    }
    case 'magma': {
      scatter(v, 2.4 * k, [ONE, H2, V2]);
      for (let i = 0; i < Math.round(5 * k); i++) { const c = pick(v, q => free(v, q) && fair(v, q, 3) && !v.obstacles.some(o => cheb(o, q) <= 2), 1); if (c) put(v, c, 'geyser', false, v.rng() * GEYSER.cycle); }
      break;
    }
    case 'cristal': {
      scatter(v, 1.6 * k, [ONE]);
      for (let i = 0; i < Math.max(2, Math.round(2.6 * k)); i++) {
        const shape = v.rng() < 0.5 ? H3 : V3, group = v.nextId, ph = v.rng() * GATE.cycle;
        const at = pick(v, c => { const s = shape.map(q => ({ x: c.x + q.x, y: c.y + q.y })); return s.every(q => free(v, q) && fair(v, q) && !v.obstacles.some(o => cheb(o, q) <= 1)) && fits(v, s); }, 1);
        if (at) for (const q of shape) put(v, { x: at.x + q.x, y: at.y + q.y }, 'gate', false, ph, group);
      }
      break;
    }
    case 'tinta': scatter(v, 2 * k, [ONE]); break;
    case 'neon': scatter(v, 2 * k, [ONE, H2, V2]); break;
    case 'retro': scatter(v, 2.4 * k, [H3, V3, H2]); break;
  } }
  laying = v.world;
}
/** Bocados: uno siempre; un segundo desde el décimo. En Cosmos nacen en la órbita. */
export function feedBoard(v: Vital): void {
  const want = v.eaten >= 10 ? 2 : 1;
  while (v.foods.length < want) {
    const ok = (c: Cell) => free(v, c) && cheb(c, v.body[0]) >= 3 && !v.obstacles.some(o => o.kind === 'geyser' && same(o, c)) && !v.foods.some(f => cheb(f, c) < 4);
    const c = pick(v, q => ok(q) && (!v.hole || Math.abs(cheb2(q, v.hole) - 3.5) < 1.6), 1) ?? pick(v, ok, 1) ?? pick(v, q => free(v, q), 0, 400);
    if (!c) return;
    v.foods.push({ id: v.nextId++, x: c.x, y: c.y, rare: v.eaten >= 5 && v.rng() < 0.22, t: 0 });
  }
}
const cheb2 = (c: Cell, h: Cell) => Math.max(Math.abs(c.x - h.x), Math.abs(c.y - h.y));
export const portalNeed = (v: Vital) => 5 + Math.min(4, v.crossings);
function openPortals(v: Vital, out: VitalEvent[]): void {
  const others = v.blend ? [v.blend] : WORLD_IDS.filter(w => w !== v.world), order = others.map(w => ({ w, k: v.rng() + (v.visited.includes(w) ? 2 : 0) })).sort((a, b) => a.k - b.k).map(o => o.w);
  for (const to of order.slice(0, v.crossings === 0 ? 1 : 2)) {
    const ring = (c: Cell) => { for (let y = -1; y <= 1; y++) for (let x = -1; x <= 1; x++) if (!free(v, { x: c.x + x, y: c.y + y })) return false; return true; };
    const at = pick(v, c => ring(c) && fair(v, c, 5) && !v.portals.some(p => cheb(p, c) < 6), 1, 200) ?? pick(v, c => free(v, c) && fair(v, c, 4), 1, 200);
    if (at) v.portals.push({ x: at.x, y: at.y, to, t: 0 });
  }
  if (v.portals.length) out.push({ type: 'portal', portals: v.portals });
}
function cross(v: Vital, to: WorldId, out: VitalEvent[]): void {
  const from = v.world, fresh = !v.visited.includes(to), keep = Math.max(4, Math.ceil(v.body.length * 0.55)), trimmed = v.body.length - keep;
  v.body.length = keep; v.tail = { ...v.body[keep - 1] }; v.grow = 0; v.world = to; if (v.blend) v.blend = from; v.from = from; v.crossings++; if (fresh) v.visited.push(to);
  v.portals = []; v.foods = []; v.eatenHere = 0; v.grace = 1.4; v.mood = 1;
  furnish(v); feedBoard(v);
  out.push({ type: 'cross', from, to, trimmed, fresh, points: Math.round((400 + 100 * v.crossings + trimmed * 40) * (fresh ? 1.5 : 1)) });
}

/** Un gesto = un giro. Guarda hasta dos para que un zigzag rápido nunca se pierda. */
export function steer(v: Vital, d: Cell): boolean {
  v.started = true;
  const last = v.queue[v.queue.length - 1] ?? v.dir;
  if ((d.x === last.x && d.y === last.y) || (d.x === -last.x && d.y === -last.y)) return false;
  // Giro tardío: recién pasado el centro todavía cuenta. Se corrige con un deslizamiento corto que no se nota.
  if (!v.queue.length && !v.turned && v.step > 0 && v.step < 0.32) {
    const old = v.dir; v.dir = d;
    const n = ahead(v);
    if (!blockedBy(v, n)) { v.next = n; v.skid = { x: (old.x - d.x) * v.step, y: (old.y - d.y) * v.step }; v.turned = true; return true; }
    v.dir = old;
  }
  if (v.queue.length >= 2) v.queue.pop();
  v.queue.push({ ...d });
  return true;
}
export function paceOf(v: Vital): number {
  let s = Math.min(9.2, 5.3 + v.eaten * 0.045 + v.crossings * 0.12) * v.level.pace;
  if (rules(v, 'oceano')) { const c = currentAt(v, v.body[0].y); if (c && v.dir.x) s *= v.dir.x === c.dir ? 1.45 : 0.68; }
  return s;
}
export const currentAt = (v: Vital, y: number) => v.currents.find(c => y >= c.row && y < c.row + c.rows) ?? null;
/** Casilla que la cabeza ocupa a la vista. */
export const headCell = (v: Vital): Cell => (v.step > 0.5 ? v.next : v.body[0]);

export function stepVital(v: Vital, dt: number): VitalEvent[] {
  const out: VitalEvent[] = [];
  if (v.dead || !v.started) return out;
  dt = Math.min(dt, 0.1); v.time += dt; v.worldT += dt; v.grace = Math.max(0, v.grace - dt); v.hurt = Math.max(0, v.hurt - dt); v.mood = Math.max(0, v.mood - dt * 1.4);
  if (v.chainT > 0 && (v.chainT -= dt) <= 0) v.chain = 0;
  const ease = Math.exp(-dt * 22); v.skid.x *= ease; v.skid.y *= ease;
  tickWorld(v, dt, out);
  let left = paceOf(v) * dt;
  while (left > 1e-9 && !v.dead) {
    if (v.step === 0) {
      while (v.queue.length) { const d = v.queue.shift()!; if (d.x === -v.dir.x && d.y === -v.dir.y) continue; if (d.x !== v.dir.x || d.y !== v.dir.y) { v.dir = d; v.turned = true; out.push({ type: 'turn' }); } break; }
      const why = blockedBy(v, ahead(v));
      if (why) {
        // Un instante para corregir antes de chocar.
        v.stall += dt; if (v.stall > v.level.patience && v.grace <= 0) { v.dead = true; out.push({ type: 'dead', cause: why }); }
        break;
      }
      v.stall = 0; v.next = ahead(v);
    }
    const move = Math.min(left, 1 - v.step); v.step += move; left -= move;
    if (!v.bitten && v.step >= 0.45) { v.bitten = true; const world = v.world; bite(v, v.next, out); if (v.world !== world) left = Math.min(left, 0.2); }
    if (v.step >= 1 - 1e-9) {
      v.body.unshift(v.next); v.step = 0; v.turned = false; v.bitten = false;
      if (v.grow > 0) { v.grow--; v.tail = { ...v.body[v.body.length - 1] }; } else { v.tail = v.body.pop()!; if (rules(v, 'neon') && !v.obstacles.some(o => same(o, v.tail)) && !v.body.some(b => same(b, v.tail))) { laying = 'neon'; put(v, v.tail, 'trail', true); } }
    }
  }
  if (!v.dead) hazards(v, out);
  return out;
}
function bite(v: Vital, c: Cell, out: VitalEvent[]): void {
  const i = v.foods.findIndex(f => same(f, c));
  if (i >= 0) {
    const f = v.foods.splice(i, 1)[0]; v.eaten++; v.eatenHere++; v.grow += f.rare ? 2 : 1; v.mood = 1;
    v.chain = v.chainT > 0 ? v.chain + 1 : 1; v.chainT = CHAIN_WINDOW * (rules(v, 'anime') ? 1.25 : 1);
    const mult = (rules(v, 'anime') ? Math.min(5, v.chain) : 1) * (v.portals.length ? 2 : 1);
    out.push({ type: 'eat', x: c.x, y: c.y, rare: f.rare, chain: v.chain, points: (f.rare ? 250 : 100) * mult });
    if (rules(v, 'tinta') && fits(v, [c])) { laying = 'tinta'; put(v, c, 'stain', false); }
    if (v.eatenHere >= portalNeed(v) && !v.portals.length) openPortals(v, out);
    feedBoard(v);
  }
  const p = v.portals.find(q => cheb(q, c) === 0 || (Math.abs(q.x - c.x) + Math.abs(q.y - c.y) === 1));
  if (p) cross(v, p.to, out);
}
export function tickWorld(v: Vital, dt: number, out: VitalEvent[]): void {
  for (const f of v.foods) f.t += dt; for (const p of v.portals) p.t += dt;
  const occupied = (o: Cell) => v.body.some(b => same(b, o)) || same(v.step > 0 ? v.next : ahead(v), o);
  for (const o of v.obstacles) {
    o.t += dt;
    if (o.kind === 'drop' && !o.on && o.t >= DROP_WARN && !occupied(o)) { o.on = true; out.push({ type: 'land', x: o.x, y: o.y }); }
    else if (o.kind === 'stain' && !o.on && o.t > 0.8 && !occupied(o)) o.on = true;
    else if (o.kind === 'geyser') { const was = o.on; o.on = (o.t + o.phase) % GEYSER.cycle > GEYSER.cycle - GEYSER.blast; if (o.on && !was) out.push({ type: 'erupt', x: o.x, y: o.y }); }
    else if (o.kind === 'gate') { const want = (o.t + o.phase) % GATE.cycle > GATE.cycle - GATE.shut; if (!want) o.on = false; else if (!o.on && !occupied(o) && !v.foods.some(f => same(f, o))) o.on = true; }
  }
  if (rules(v, 'tinta')) { const wet = v.obstacles.filter(o => o.kind === 'stain'), max = Math.round(9 * v.level.hazards); if (wet.length > max) { const old = wet[0]; v.obstacles = v.obstacles.filter(o => o !== old); } }
  if (rules(v, 'bloques') && (v.dropT += dt) > 5.2 / v.level.hazards && v.obstacles.length < Math.round((v.cols * v.rows) * 0.05 * v.level.hazards)) {
    v.dropT = 0; const c = pick(v, q => free(v, q) && fair(v, q, 3) && fits(v, [q])); if (c) { laying = 'bloques'; put(v, c, 'drop', false); }
  }
  if (rules(v, 'neon')) v.obstacles = v.obstacles.filter(o => o.kind !== 'trail' || o.t < TRAIL_LIFE);
  if (rules(v, 'oceano')) for (const j of v.jellies) { j.t += dt; j.rest = Math.max(0, j.rest - dt); const k = (1 - Math.cos(j.t * 0.9)) / 2 * j.span; j.x = j.ax + j.dx * k; j.y = j.ay + j.dy * k; }
  if (rules(v, 'cosmos') && v.hole) for (const f of v.foods) if (f.t > 1.05) {
    f.t = 0; const rx = f.x - v.hole.x, ry = f.y - v.hole.y, r = Math.max(Math.abs(rx), Math.abs(ry));
    // Una casilla en sentido horario por el borde del cuadrado de radio r.
    const n = Math.abs(ry + r) < 0.01 && rx < r - 0.01 ? { x: f.x + 1, y: f.y } : Math.abs(rx - r) < 0.01 && ry < r - 0.01 ? { x: f.x, y: f.y + 1 } : Math.abs(ry - r) < 0.01 && rx > -r + 0.01 ? { x: f.x - 1, y: f.y } : { x: f.x, y: f.y - 1 };
    if (free(v, n) && !same(n, ahead(v))) { f.x = n.x; f.y = n.y; }
  }
}
function hazards(v: Vital, out: VitalEvent[]): void {
  if (v.grace > 0) return;
  const h = headCell(v), hx = v.body[0].x + v.dir.x * v.step, hy = v.body[0].y + v.dir.y * v.step;
  if (v.obstacles.some(o => o.kind === 'geyser' && o.on && same(o, h))) { v.dead = true; out.push({ type: 'dead', cause: 'HAZARD' }); return; }
  for (const j of v.jellies) if (j.rest <= 0 && Math.hypot(j.x - hx, j.y - hy) < 0.75) {
    j.rest = 2.5; v.hurt = 0.7; v.chain = 0; v.grow = 0;
    if (v.body.length <= 3) { v.dead = true; out.push({ type: 'dead', cause: 'HAZARD' }); return; }
    v.body.length = Math.max(3, v.body.length - 2); v.tail = { ...v.body[v.body.length - 1] }; out.push({ type: 'sting', x: j.x, y: j.y });
  }
}

export type Pt = { x: number; y: number; a: number };
export const toWorld = (v: Vital, x: number, y: number) => ({ x: v.left + (x + 0.5) * CELL, y: v.top + (y + 0.5) * CELL });
/** Recorrido real de la cabeza a la punta, en unidades del mundo. */
export function pathOf(v: Vital): { x: number; y: number }[] {
  const h = v.body[0], raw = [{ x: h.x + v.dir.x * v.step + v.skid.x, y: h.y + v.dir.y * v.step + v.skid.y }, ...(v.step > 0.02 ? [h] : []), ...v.body.slice(1)];
  const e = v.body[v.body.length - 1], k = v.grow > 0 ? 0 : 1 - v.step;
  if (k > 0.01 && Math.abs(v.tail.x - e.x) + Math.abs(v.tail.y - e.y) === 1) raw.push({ x: e.x + (v.tail.x - e.x) * k, y: e.y + (v.tail.y - e.y) * k });
  return raw.map(q => toWorld(v, q.x, q.y));
}
/** Puntos equidistantes. `round` suaviza las esquinas para los cuerpos orgánicos. */
export function samplePath(line: { x: number; y: number }[], gap: number, round = 0): Pt[] {
  for (let k = 0; k < round && line.length > 2; k++) {
    const n = [line[0]]; for (let i = 0; i < line.length - 1; i++) { const a = line[i], b = line[i + 1]; if (i) n.push({ x: a.x * 0.75 + b.x * 0.25, y: a.y * 0.75 + b.y * 0.25 }); if (i < line.length - 2) n.push({ x: a.x * 0.25 + b.x * 0.75, y: a.y * 0.25 + b.y * 0.75 }); }
    n.push(line[line.length - 1]); line = n;
  }
  const out: Pt[] = []; let need = 0;
  for (let i = 0; i < line.length - 1; i++) {
    const a = line[i], b = line[i + 1], d = Math.hypot(b.x - a.x, b.y - a.y); if (d < 1e-6 || d > CELL * 2.5) continue;
    const ang = Math.atan2(a.y - b.y, a.x - b.x); let s = need;
    for (; s <= d; s += gap) out.push({ x: a.x + (b.x - a.x) * s / d, y: a.y + (b.y - a.y) * s / d, a: ang });
    need = s - d;
  }
  return out;
}
