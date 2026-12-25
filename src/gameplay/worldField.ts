/**
 * RV-21 — Mundos sueltos: pedazos de universo que quedan pegados en una arena de movimiento libre.
 * Cada pedazo es un pequeño tablero de Vital Flow: misma apariencia y mismos ritmos, con una regla pensada para combatir.
 * Reglas puras: no dibuja ni suena. Devuelve sucesos y cada modo decide qué hacer con ellos.
 */
import { CELL, createVital, tickWorld, WORLD_IDS, WORLDS, type Vital, type VitalEvent, type WorldId } from './vital/sim';
import type { EnergyId } from './render/serpent/materials';

/** Nueve energías, nueve mundos. */
export const ENERGY_WORLD: Record<EnergyId, WorldId> = { foton: 'neon', hydro: 'oceano', aero: 'anime', termo: 'magma', magne: 'cristal', aton: 'cosmos', kinetrix: 'bloques', h2nova: 'tinta', quantum: 'retro' };
export const worldOfEnergy = (id: string): WorldId => ENERGY_WORLD[id.toLowerCase().replace('anti_', '') as EnergyId] ?? 'neon';
/** Qué hace cada mundo cuando está suelto. Una línea: se lee en plena partida. */
export const FIELD_LAWS: Record<WorldId, string> = {
  bloques: 'Caen bloques: mira la sombra', anime: 'Aquí los puntos valen doble', oceano: 'La corriente arrastra a todos', cosmos: 'El agujero negro atrapa',
  magma: 'La lava estalla: atrae a tus rivales', cristal: 'Los cristales rompen los disparos', tinta: 'La tinta frena a tus rivales', neon: 'Aquí corres más', retro: 'Tus rivales no pueden salir'
};
export const GRID = 14, BASE_R = GRID * CELL / 2;
export type Patch = { id: number; world: WorldId; x: number; y: number; r: number; grow: number; age: number; fade: number; /** 0 = apagado, 1 = pleno color */ color: number; board: Vital; turn: number; /** a quién pertenece: un nodo de la Red Vital */ tag?: string; /** segundo mundo fundido por un puente */ mix?: { world: WorldId; left: number } | null };
export type Field = { patches: Patch[]; next: number; unions: number; planted: number };
export type Actor = { x: number; y: number; radius: number; kind: 'player' | 'rival'; ref: unknown; /** cuánto conserva de su velocidad */ pace?: number; heavy?: boolean; trapped?: number };
export type Shot = { x: number; y: number; alive: boolean };
export type FieldEvent = { type: 'hit'; actor: Actor; amount: number; world: WorldId; x: number; y: number } | { type: 'burst'; world: WorldId; x: number; y: number } | { type: 'shatter'; x: number; y: number };
export const createField = (): Field => ({ patches: [], next: 1, unions: 0, planted: 0 });

function boardFor(world: WorldId, rng: () => number): Vital {
  const v = createVital({ cols: GRID, rows: GRID, left: 0, top: 0, world, rng });
  v.body = [{ x: -90, y: -90 }]; v.tail = { x: -91, y: -90 }; v.next = { x: -89, y: -90 }; v.foods = []; v.jellies = []; v.portals = [];
  const near = (o: { x: number; y: number }) => Math.hypot(o.x + 0.5 - GRID / 2, o.y + 0.5 - GRID / 2) < GRID / 2 - 1.4;
  const cell = (kind: 'geyser' | 'gate' | 'stain' | 'hole', x: number, y: number, phase = 0) => ({ id: v.nextId++, x, y, kind, t: 5, on: kind !== 'geyser', seed: rng(), phase, group: 0, of: world });
  v.obstacles = [];
  if (world === 'magma') for (let i = 0; i < 7; i++) { const a = i * Math.PI * 2 / 6, r = i === 6 ? 0 : 4; v.obstacles.push(cell('geyser', Math.round(GRID / 2 - 0.5 + Math.cos(a) * r), Math.round(GRID / 2 - 0.5 + Math.sin(a) * r), i * 0.7)); }
  if (world === 'cristal') for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + 0.4; v.obstacles.push(cell('gate', Math.round(GRID / 2 - 0.5 + Math.cos(a) * 4.4), Math.round(GRID / 2 - 0.5 + Math.sin(a) * 4.4), i)); }
  if (world === 'tinta') for (let i = 0; i < 6; i++) { const a = rng() * 6.28, r = 1.5 + rng() * 4; v.obstacles.push(cell('stain', Math.round(GRID / 2 - 0.5 + Math.cos(a) * r), Math.round(GRID / 2 - 0.5 + Math.sin(a) * r))); }
  v.obstacles = v.obstacles.filter(near);
  v.currents = world === 'oceano' ? [{ row: 0, rows: 5, dir: 1 }, { row: 5, rows: 4, dir: 1 }, { row: 9, rows: 5, dir: 1 }] : [];
  v.hole = world === 'cosmos' ? { x: GRID / 2 - 0.5, y: GRID / 2 - 0.5 } : null;
  return v;
}
const place = (p: Patch) => { p.board.left = -BASE_R; p.board.top = -BASE_R; };
/** Planta un mundo. Si ya estaba, el nuevo nace más grande y el viejo se apaga. */
export function plant(f: Field, world: WorldId, x: number, y: number, o: { r?: number; rng?: () => number; max?: number; tag?: string } = {}): Patch {
  const rng = o.rng ?? Math.random, old = f.patches.find(p => p.world === world && !p.fade), r = Math.min(o.max ?? 340, Math.max(o.r ?? 210, old ? old.r + 40 : 0));
  if (old) old.fade = 0.001;
  const p: Patch = { id: f.next++, world, x, y, r, grow: 0, age: 0, fade: 0, color: 1, board: boardFor(world, rng), turn: Math.floor(rng() * 4) * Math.PI / 2, tag: o.tag };
  place(p); f.patches.push(p); f.planted++; return p;
}
export const living = (f: Field): Patch[] => f.patches.filter(p => !p.fade);
export const complete = (f: Field): boolean => WORLD_IDS.every(w => f.patches.some(p => p.world === w && !p.fade));
/** Los nueve se funden: el mosaico se borra y vuelve a empezar. */
export function unite(f: Field): void { for (const p of f.patches) p.fade ||= 0.001; f.unions++; }
export const reach = (p: Patch): number => p.r * (1 - (1 - p.grow) ** 3) * (p.fade ? Math.max(0, 1 - p.fade) : 1);
/** El mundo que manda en un punto: el último que cayó ahí. */
export function patchAt(f: Field, x: number, y: number): Patch | null { for (let i = f.patches.length - 1; i >= 0; i--) { const p = f.patches[i]; if (!p.fade && p.color > 0.4 && Math.hypot(x - p.x, y - p.y) < reach(p)) return p; } return null; }
export const lawsOf = (p: Patch): WorldId[] => (p.mix ? [p.world, p.mix.world] : [p.world]);
export const pointsAt = (f: Field, x: number, y: number): number => { const p = patchAt(f, x, y); return p && lawsOf(p).includes('anime') ? 2 : 1; };

const LOCAL = (p: Patch, x: number, y: number) => { const k = BASE_R / p.r, c = Math.cos(-p.turn), s = Math.sin(-p.turn), dx = (x - p.x) * k, dy = (y - p.y) * k; return { x: (dx * c - dy * s + BASE_R) / CELL, y: (dx * s + dy * c + BASE_R) / CELL }; };
export const toField = (p: Patch, cx: number, cy: number) => { const k = p.r / BASE_R, dx = ((cx + 0.5) * CELL - BASE_R) * k, dy = ((cy + 0.5) * CELL - BASE_R) * k, c = Math.cos(p.turn), s = Math.sin(p.turn); return { x: p.x + dx * c - dy * s, y: p.y + dx * s + dy * c }; };
/** Avanza todos los mundos. Mueve a los actores, rompe disparos y avisa golpes. `dt` en segundos. */
export function stepField(f: Field, dt: number, actors: Actor[], shots: Shot[] = []): FieldEvent[] {
  const out: FieldEvent[] = [];
  for (const p of f.patches) {
    p.age += dt; p.grow = Math.min(1, p.grow + dt / 0.7); if (p.mix && (p.mix.left -= dt) <= 0) p.mix = null; if (p.fade) p.fade += dt / 0.8;
    p.board.worldT += dt; const ev: VitalEvent[] = []; tickWorld(p.board, dt, ev);
    // Un bloque que ya cayó se retira: la arena nunca se llena de muros.
    if (p.world === 'bloques') p.board.obstacles = p.board.obstacles.filter(o => o.t < 4.2 && Math.hypot(o.x + 0.5 - GRID / 2, o.y + 0.5 - GRID / 2) < GRID / 2 - 1);
    if (p.fade || p.color <= 0.4) continue;
    for (const e of ev) if (e.type === 'land' || e.type === 'erupt') {
      const q = toField(p, e.x, e.y); out.push({ type: 'burst', world: p.world, x: q.x, y: q.y }); const R = p.r / BASE_R * (e.type === 'land' ? 40 : 46);
      for (const a of actors) if (patchAt(f, a.x, a.y) === p && Math.hypot(a.x - q.x, a.y - q.y) < R + a.radius * 0.6) out.push({ type: 'hit', actor: a, amount: a.kind === 'rival' ? (e.type === 'land' ? 60 : 48) : 7, world: p.world, x: q.x, y: q.y });
    }
  }
  f.patches = f.patches.filter(p => p.fade < 1);
  for (const a of actors) {
    a.pace = 1; const p = patchAt(f, a.x, a.y), rival = a.kind === 'rival';
    if (a.trapped) { a.trapped = Math.max(0, a.trapped - dt); }
    if (!p) continue;
    const dx = p.x - a.x, dy = p.y - a.y, d = Math.hypot(dx, dy) || 1, k = a.heavy ? 0.4 : 1;
    for (const w of lawsOf(p)) {
    if (w === 'oceano') { const s = (rival ? 95 : 62) * k * dt; a.x += Math.cos(p.turn) * s; a.y += Math.sin(p.turn) * s; }
    else if (w === 'cosmos') { const s = (rival ? 150 : 74) * k * (1 - d / p.r) * dt; a.x += dx / d * s; a.y += dy / d * s; if (d < p.r * 0.16) out.push({ type: 'hit', actor: a, amount: (rival ? (a.heavy ? 20 : 70) : 9) * dt, world: 'cosmos', x: p.x, y: p.y }); }
    else if (w === 'tinta' && rival) a.pace = a.heavy ? 0.8 : 0.55;
    else if (w === 'neon' && !rival) a.pace = 1.25;
    else if (w === 'cristal' && rival) { const c = LOCAL(p, a.x, a.y); if (p.board.obstacles.some(o => o.on && Math.hypot(o.x + 0.5 - c.x, o.y + 0.5 - c.y) < 0.95)) out.push({ type: 'hit', actor: a, amount: 60 * dt, world: 'cristal', x: a.x, y: a.y }); }
    }
  }
  for (const s of shots) if (s.alive) { const p = patchAt(f, s.x, s.y); if (!p || !lawsOf(p).includes('cristal')) continue; s.alive = false; out.push({ type: 'shatter', x: s.x, y: s.y }); }
  return out;
}
/** Viborita: quien entró sale por un borde y vuelve por el otro. Devuelve el salto, o nada. */
export function wrapInside(p: Patch, a: { x: number; y: number }, slack = 0): { dx: number; dy: number } | null {
  const dx = a.x - p.x, dy = a.y - p.y, d = Math.hypot(dx, dy), R = reach(p); if (d <= R + slack || d < 1) return null;
  const k = (R - 12) / d; return { dx: p.x - dx * k - a.x, dy: p.y - dy * k - a.y };
}

/** Tu otro yo: la serpiente con la que perdiste la última vez. */
export const ECHO_KEY = 'orbi_echo_v1', ECHO_MIN = 400, ECHO_AT = 38;
export type Echo = { guardian: string; stage: number; score: number; time: number; form: string | null };
export function parseEcho(raw: string | null): Echo | null {
  try { const e = JSON.parse(raw ?? 'null'); if (!e || typeof e !== 'object') return null; const n = (v: unknown, a: number, b: number) => Math.min(b, Math.max(a, Math.round(Number(v)) || 0)); const score = n(e.score, 0, 1e8);
    return score < ECHO_MIN || typeof e.guardian !== 'string' || !/^[A-Z0-9_]{2,12}$/.test(e.guardian) ? null : { guardian: e.guardian, stage: n(e.stage, 1, 9), score, time: n(e.time, 0, 1e6), form: (WORLD_IDS as readonly string[]).includes(e.form) ? e.form : null }; } catch { return null; }
}
/** Cuánta luz devuelve: un tercio de lo perdido, con tope para que no valga más que jugar bien. */
export const echoReward = (e: Echo): number => Math.min(4000, Math.round(e.score / 3 / 50) * 50);
export { WORLDS };

/** Puente: pasar de un mundo encendido a otro antes de que se enfríe el rastro los funde por un rato. */
export const BRIDGE_WINDOW = 7, BRIDGE_LIFE = 16;
export type Bridge = { from: number; to: number; left: number };
export type Walk = { last: number; since: number; bridges: Bridge[] };
export const createWalk = (): Walk => ({ last: 0, since: 0, bridges: [] });
export function stepWalk(f: Field, w: Walk, head: { x: number; y: number }, dt: number): { a: Patch; b: Patch } | null {
  for (const b of w.bridges) b.left -= dt; w.bridges = w.bridges.filter(b => b.left > 0 && f.patches.some(p => p.id === b.from && !p.fade) && f.patches.some(p => p.id === b.to && !p.fade));
  const here = patchAt(f, head.x, head.y); if (!here) { w.since += dt; return null; }
  const prev = w.last !== here.id && w.since < BRIDGE_WINDOW ? f.patches.find(p => p.id === w.last && !p.fade) : undefined; w.last = here.id; w.since = 0;
  if (!prev || w.bridges.some(b => (b.from === prev.id && b.to === here.id) || (b.from === here.id && b.to === prev.id))) return null;
  w.bridges.push({ from: prev.id, to: here.id, left: BRIDGE_LIFE }); prev.mix = { world: here.world, left: BRIDGE_LIFE }; here.mix = { world: prev.world, left: BRIDGE_LIFE };
  return { a: prev, b: here };
}
