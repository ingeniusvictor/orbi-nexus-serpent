/**
 * RV-22 — Fisuras: salas de Assault dentro de otro mundo, cada una con su propia forma de jugar.
 * Aprobado por Victor (2026-12-25): el multiverso aparece desde la sala 3. Los rivales siguen siendo serpientes.
 * Reglas puras: no dibuja ni suena. Devuelve sucesos y el juego los muestra. Tiempo en segundos, distancia en píxeles de la arena.
 */
import { WORLD_IDS, type WorldId } from '../vital/sim';
import { FIRST_PORTAL_ROOM } from '../multiverse';

export type Pt = { x: number; y: number };
export type RiftInfo = { name: string; how: string; goal: number; unit: string; seconds: number; /** segmentos prestados mientras dura */ grow: number; pace: number };
export const RIFTS: Record<WorldId, RiftInfo> = {
  retro: { name: 'La primera partida', how: 'Come 12 puntos. Sal por un borde y entra por el otro. No te muerdas.', goal: 12, unit: 'puntos', seconds: 50, grow: 0, pace: 1.45 },
  neon: { name: 'Duelo de estelas', how: 'Crúzate delante de ellos: quien toca tu estela, estalla.', goal: 10, unit: 'choques', seconds: 55, grow: 4, pace: 1.5 },
  anime: { name: 'Rescate', how: 'Junta crías en fila y llévalas al portal. Tu cuerpo las protege.', goal: 10, unit: 'crías', seconds: 60, grow: 0, pace: 1.4 },
  oceano: { name: 'Cadena alimenticia', how: 'Come a las de aro verde. Huye de las de aro rojo hasta crecer.', goal: 14, unit: 'bocados', seconds: 55, grow: 0, pace: 1.4 },
  magma: { name: 'Marea de lava', how: 'Entra a la isla antes de que suba la lava. Las brasas suman.', goal: 9, unit: 'pasos', seconds: 55, grow: 0, pace: 1.45 },
  cristal: { name: 'Un solo trazo', how: 'Cubre todos los sellos a la vez con tu cuerpo.', goal: 6, unit: 'figuras', seconds: 60, grow: 6, pace: 1.35 },
  cosmos: { name: 'Lazo de estrellas', how: 'Dibuja un círculo y cierra las estrellas dentro. Deja fuera las negras.', goal: 12, unit: 'estrellas', seconds: 55, grow: 16, pace: 1.5 },
  bloques: { name: 'Rompemuros', how: 'Junta fuerza y embiste. El número es lo que te cuesta romperlo.', goal: 14, unit: 'bloques', seconds: 60, grow: 0, pace: 1.45 },
  tinta: { name: 'Pinta el papel', how: 'Sal, da una vuelta y vuelve a tu color: lo de adentro es tuyo.', goal: 40, unit: '% pintado', seconds: 65, grow: 0, pace: 1.5 }
};
/** RV-24: la primera Fisura de alguien nuevo es siempre una de las dos que se entienden sin leer, y las primeras salas pegan la mitad. */
export const FIRST_RIFTS: [WorldId, WorldId] = ['retro', 'anime'], FIRST_GUARD = 0.5;
export const RIFT_FIRST_ROOM = 3, RIFT_PREP = 2.6, RIFT_FAREWELL = 1.5, ALLY_EVERY = 6, ALLY_MAX = 3, NINE_POWER = 1.25;
/** Nueve salas de Fisura antes de los portales: 3, 6, 8, 11, 13, 16, 18, 21 y 23. Después, una por cada universo. */
export const isRiftRoom = (room: number): boolean => room >= RIFT_FIRST_ROOM && (room % 5 === 3 || (room % 5 === 1 && room <= FIRST_PORTAL_ROOM));
/** Dos caminos: siempre primero los mundos que faltan por ganar. */
export function chooseRifts(won: readonly WorldId[], last: WorldId | null, rng: () => number): [WorldId, WorldId] {
  const p = WORLD_IDS.map(id => ({ id, k: rng() + (won.includes(id) ? 2 : 0) + (id === last ? 1 : 0) })).sort((a, b) => a.k - b.k); return [p[0].id, p[1].id];
}

export type Kind = 'food' | 'gate' | 'ember' | 'plate' | 'star' | 'black' | 'power' | 'shard';
export type Thing = { id: number; kind: Kind; x: number; y: number; r: number; vx: number; vy: number; n: number; on: boolean; t: number };
export type Foe = { id: number; x: number; y: number; a: number; want: number; think: number; size: number; r: number; speed: number; line: Pt[]; trail: Pt[]; stun: number; wake: number; mark: 'prey' | 'danger' | 'hunter' };
export type Chick = { id: number; x: number; y: number; a: number; follow: boolean; free: number; line: Pt[] };
export type Block = { id: number; x: number; y: number; w: number; h: number; n: number; max: number; hit: number };
export type Isle = { x: number; y: number; r: number };
export type RiftEvent =
  | { type: 'point'; x: number; y: number; n: number; text?: string } | { type: 'hurt'; amount: number; x: number; y: number; text?: string } | { type: 'kill'; x: number; y: number } | { type: 'pick'; x: number; y: number }
  | { type: 'grow'; n: number } | { type: 'jump'; dx: number; dy: number } | { type: 'shove'; dx: number; dy: number } | { type: 'flood' } | { type: 'crack'; x: number; y: number } | { type: 'end'; won: boolean };
export type Rift = {
  id: WorldId; box: { x: number; y: number; w: number; h: number }; prep: number; left: number; time: number; have: number; goal: number; done: null | 'win' | 'out'; bye: number; safe: number; next: number; rng: () => number;
  things: Thing[]; foes: Foe[]; chicks: Chick[]; blocks: Block[]; path: Pt[]; mine: (Pt & { t: number })[]; size: number; force: number; push: Pt; isle: Isle; goalIsle: Isle; phase: number; flood: number; burnt: boolean; loop: Pt[]; loopT: number;
  cols: number; rows: number; own: Uint8Array; trail: number[]; version: number; row: number; streak: number; /** rapidez de los rivales */ tough: number;
};
export const INK_CELL = 40;
const TAU = Math.PI * 2, clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v)), dist = (a: Pt, b: Pt) => Math.hypot(a.x - b.x, a.y - b.y);
const turnTo = (a: number, to: number, max: number) => { let d = (to - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return a + clamp(d, -max, max); };

export function createRift(id: WorldId, head: Pt, world: { w: number; h: number }, o: { portrait?: boolean; rng?: () => number; length?: number; tough?: number } = {}): Rift {
  const rng = o.rng ?? Math.random, w = o.portrait ? 1000 : 1480, h = o.portrait ? 1480 : 1000, m = 190;
  const box = { x: clamp(head.x - w / 2, m, world.w - m - w), y: clamp(head.y - h / 2, m, world.h - m - h), w, h }, info = RIFTS[id];
  const r: Rift = {
    id, box, prep: RIFT_PREP, left: info.seconds, time: 0, have: 0, goal: info.goal, done: null, bye: 0, safe: 0, next: 1, rng, things: [], foes: [], chicks: [], blocks: [], path: [], mine: [], size: 2, force: 10, push: { x: 0, y: 0 },
    isle: { x: head.x, y: head.y, r: 150 }, goalIsle: { x: head.x, y: head.y, r: 130 }, phase: 0, flood: 0, burnt: false, loop: [], loopT: 0, cols: w / INK_CELL, rows: h / INK_CELL, own: new Uint8Array(0), trail: [], version: 0, row: 0.6, streak: 0, tough: o.tough ?? 1
  };
  if (id === 'retro') addFood(r, head);
  if (id === 'neon') for (let i = 0; i < 3; i++) addFoe(r, head, 'hunter', 3, 236);
  if (id === 'anime') { for (let i = 0; i < 10; i++) addChick(r, head); addThing(r, 'gate', spot(r, head, 420, 90), 62); for (let i = 0; i < 2; i++) addFoe(r, head, 'hunter', 3, 158); }
  if (id === 'oceano') stockSea(r, head);
  if (id === 'magma') { r.isle = { x: clamp(head.x, box.x + 170, box.x + w - 170), y: clamp(head.y, box.y + 170, box.y + h - 170), r: 150 }; nextIsle(r); }
  if (id === 'cristal') { newFigure(r, o.length ?? 260); for (let i = 0; i < 2; i++) { const t = addThing(r, 'shard', spot(r, head, 380, 80), 22), a = rng() * TAU; t.vx = Math.cos(a) * 125; t.vy = Math.sin(a) * 125; } }
  if (id === 'cosmos') { for (let i = 0; i < 8; i++) addStar(r, head, 'star'); for (let i = 0; i < 3; i++) addStar(r, head, 'black'); }
  if (id === 'bloques') for (let i = 0; i < 4; i++) addPower(r, head);
  if (id === 'tinta') {
    r.own = new Uint8Array(r.cols * r.rows); const cx = clamp(Math.floor((head.x - box.x) / INK_CELL), 4, r.cols - 5), cy = clamp(Math.floor((head.y - box.y) / INK_CELL), 4, r.rows - 5);
    for (let y = 0; y < r.rows; y++) for (let x = 0; x < r.cols; x++) if (Math.hypot(x - cx, y - cy) < 3.4) r.own[y * r.cols + x] = 1;
    r.have = painted(r); for (let i = 0; i < 2; i++) addFoe(r, head, 'hunter', 3, 124);
  }
  return r;
}
/** Un lugar libre de la sala, lejos de un punto. */
function spot(r: Rift, from: Pt, far: number, pad: number): Pt {
  const b = r.box; let best: Pt = { x: b.x + b.w / 2, y: b.y + b.h / 2 }, top = -1;
  for (let i = 0; i < 14; i++) { const q = { x: b.x + pad + r.rng() * (b.w - pad * 2), y: b.y + pad + r.rng() * (b.h - pad * 2) }, d = dist(q, from); if (d >= far) return q; if (d > top) { top = d; best = q; } }
  return best;
}
function addThing(r: Rift, kind: Kind, q: Pt, rad: number, n = 0): Thing { const t: Thing = { id: r.next++, kind, x: q.x, y: q.y, r: rad, vx: 0, vy: 0, n, on: false, t: 0 }; r.things.push(t); return t; }
const addFood = (r: Rift, head: Pt) => addThing(r, 'food', spot(r, head, 260, 70), 22);
const addPower = (r: Rift, head: Pt) => { const n = 3 + Math.floor(r.rng() * 5); addThing(r, 'power', spot(r, head, 170, 80), 22, n); };
function addStar(r: Rift, head: Pt, kind: 'star' | 'black'): void { const t = addThing(r, kind, spot(r, head, 200, 90), kind === 'star' ? 18 : 26), a = r.rng() * TAU, v = 18 + r.rng() * 26; t.vx = Math.cos(a) * v; t.vy = Math.sin(a) * v; }
function addFoe(r: Rift, head: Pt, mark: Foe['mark'], size: number, speed: number): Foe {
  const q = spot(r, head, 430, 70), a = Math.atan2(r.box.y + r.box.h / 2 - q.y, r.box.x + r.box.w / 2 - q.x), rad = 7 + size * 3, n = 7 + size * 2;
  const f: Foe = { id: r.next++, x: q.x, y: q.y, a, want: a, think: 0, size, r: rad, speed: speed * r.tough, line: Array.from({ length: n }, (_, i) => ({ x: q.x - Math.cos(a) * i * rad * 0.8, y: q.y - Math.sin(a) * i * rad * 0.8 })), trail: [], stun: 0, wake: 0.7, mark }; r.foes.push(f); return f;
}
function addChick(r: Rift, head: Pt): void { const q = spot(r, head, 150, 80), a = r.rng() * TAU; r.chicks.push({ id: r.next++, x: q.x, y: q.y, a, follow: false, free: 0, line: Array.from({ length: 6 }, (_, i) => ({ x: q.x - Math.cos(a) * i * 6, y: q.y - Math.sin(a) * i * 6 })) }); }
function stockSea(r: Rift, head: Pt): void {
  let prey = r.foes.filter(f => f.size < r.size).length, big = r.foes.length - prey;
  while (prey < 6) { addFoe(r, head, 'prey', 1 + Math.floor(r.rng() * (r.size - 1)), 92 + r.rng() * 30); prey++; }
  while (big < 3) { addFoe(r, head, 'danger', r.size + 1 + Math.floor(r.rng() * 2), 122 + r.rng() * 26); big++; }
  for (const f of r.foes) f.mark = f.size < r.size ? 'prey' : 'danger';
}
function nextIsle(r: Rift): void {
  const rad = Math.max(92, 138 - r.phase * 5), b = r.box; r.goalIsle = { ...spotNear(r, r.isle, 330, 560, rad + 24), r: rad };
  r.things = r.things.filter(t => t.kind !== 'ember'); const q = spotNear(r, r.isle, 170, 380, 50); if (dist(q, r.goalIsle) > rad + 40) addThing(r, 'ember', q, 20); void b;
}
function spotNear(r: Rift, from: Pt, min: number, max: number, pad: number): Pt {
  const b = r.box; let best = spot(r, from, min, pad);
  for (let i = 0; i < 20; i++) { const a = r.rng() * TAU, d = min + r.rng() * (max - min), q = { x: from.x + Math.cos(a) * d, y: from.y + Math.sin(a) * d }; if (q.x > b.x + pad && q.x < b.x + b.w - pad && q.y > b.y + pad && q.y < b.y + b.h - pad) { best = q; break; } }
  return best;
}
/** Figura de cristal: se traza una curva del largo del cuerpo y los sellos se ponen sobre ella. Por eso siempre se puede. */
export function newFigure(r: Rift, length: number): void {
  const n = r.have >= 2 && length > 330 ? 4 : 3, span = Math.min(length * 0.74, 620), b = r.box; r.things = r.things.filter(t => t.kind !== 'plate');
  for (let k = 0; k < 40; k++) {
    let q = spot(r, { x: -9e9, y: 0 }, 0, 130), a = r.rng() * TAU; const bend = (r.rng() < 0.5 ? -1 : 1) / (span * (0.5 + r.rng() * 0.6)), out: Pt[] = [q];
    for (let i = 1; i < n; i++) { for (let j = 0; j < 12; j++) { a += bend * span / (n - 1) / 12; q = { x: q.x + Math.cos(a) * span / (n - 1) / 12, y: q.y + Math.sin(a) * span / (n - 1) / 12 }; } out.push(q); }
    if (k < 39 && out.some(p => p.x < b.x + 70 || p.x > b.x + b.w - 70 || p.y < b.y + 70 || p.y > b.y + b.h - 70)) continue;
    for (const p of out) addThing(r, 'plate', { x: clamp(p.x, b.x + 50, b.x + b.w - 50), y: clamp(p.y, b.y + 50, b.y + b.h - 50) }, 40); return;
  }
}
export const painted = (r: Rift): number => { let n = 0; for (const c of r.own) n += c; return Math.floor((n / Math.max(1, r.own.length)) * 100); };
/** Cierra el trazo: todo lo que el borde de la sala no alcanza pasa a ser tuyo. */
export function closeInk(r: Rift): number {
  const { cols, rows, own } = r; let before = 0; for (const c of own) before += c; for (const c of r.trail) own[c] = 1; r.trail = [];
  const seen = new Uint8Array(own.length), queue: number[] = [], push = (x: number, y: number) => { if (x < 0 || y < 0 || x >= cols || y >= rows) return; const i = y * cols + x; if (seen[i] || own[i]) return; seen[i] = 1; queue.push(i); };
  for (let x = 0; x < cols; x++) { push(x, 0); push(x, rows - 1); } for (let y = 0; y < rows; y++) { push(0, y); push(cols - 1, y); }
  while (queue.length) { const i = queue.pop()!, x = i % cols, y = (i - x) / cols; push(x + 1, y); push(x - 1, y); push(x, y + 1); push(x, y - 1); }
  let after = 0; for (let i = 0; i < own.length; i++) { if (!seen[i]) own[i] = 1; after += own[i]; } r.version++; return after - before;
}
export const inkAt = (r: Rift, q: Pt): number => { const x = Math.floor((q.x - r.box.x) / INK_CELL), y = Math.floor((q.y - r.box.y) / INK_CELL); return x < 0 || y < 0 || x >= r.cols || y >= r.rows ? -1 : y * r.cols + x; };
export const inside = (loop: readonly Pt[], q: Pt): boolean => { let hit = false; for (let i = 0, j = loop.length - 1; i < loop.length; j = i++) { const a = loop[i], b = loop[j]; if ((a.y > q.y) !== (b.y > q.y) && q.x < (b.x - a.x) * (q.y - a.y) / (b.y - a.y) + a.x) hit = !hit; } return hit; };
const areaOf = (p: readonly Pt[]) => { let s = 0; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; s += a.x * b.y - b.x * a.y; } return Math.abs(s / 2); };

function follow(f: { x: number; y: number; line: Pt[] }, gap: number): void { f.line[0] = { x: f.x, y: f.y }; for (let i = 1; i < f.line.length; i++) { const p = f.line[i - 1], q = f.line[i], dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy) || 1; if (d > gap) f.line[i] = { x: p.x + dx / d * gap, y: p.y + dy / d * gap }; } }
function drive(r: Rift, f: Foe, want: number, dt: number, agile = 3.4): void {
  const b = r.box; f.want = want; if (f.stun > 0) { f.stun -= dt; return; } if (f.wake > 0) { f.wake -= dt; return; }
  f.a = turnTo(f.a, want, agile * dt); f.x += Math.cos(f.a) * f.speed * dt; f.y += Math.sin(f.a) * f.speed * dt;
  const x = clamp(f.x, b.x + f.r, b.x + b.w - f.r), y = clamp(f.y, b.y + f.r, b.y + b.h - f.r); if (x !== f.x || y !== f.y) { f.x = x; f.y = y; f.a = f.want = Math.atan2(b.y + b.h / 2 - y, b.x + b.w / 2 - x); f.think = 0.5; } follow(f, f.r * 0.8);
}
export type Me = { x: number; y: number; angle: number; body: readonly Pt[]; speed: number };
export type Pulse = { x: number; y: number; r: number } | null;
/** Avanza la Fisura. `dt` en segundos. El que llama aplica los sucesos sobre la serpiente. */
export function stepRift(r: Rift, me: Me, dt: number, pulse: Pulse = null): RiftEvent[] {
  const ev: RiftEvent[] = []; r.time += dt; r.loopT = Math.max(0, r.loopT - dt);
  if (r.done) { r.bye += dt; return ev; } if (r.prep > 0) { r.prep -= dt; if (r.id === 'retro' || r.id === 'cosmos') return ev; r.path = [{ x: me.x, y: me.y }]; return ev; }
  r.left -= dt; r.safe = Math.max(0, r.safe - dt);
  const hurt = (amount: number, q: Pt, text?: string): boolean => { if (r.safe > 0) return false; r.safe = 1.1; r.streak = 0; ev.push({ type: 'hurt', amount, x: q.x, y: q.y, text }); return true; };
  const score = (n: number, q: Pt, text?: string) => { r.have += n; r.streak++; ev.push({ type: 'point', x: q.x, y: q.y, n, text }); };
  if (pulse) for (const f of r.foes) if (dist(f, pulse) < pulse.r + f.r) f.stun = Math.max(f.stun, 1.6);
  STEP[r.id](r, me, dt, ev, hurt, score);
  if (r.have >= r.goal) { r.done = 'win'; ev.push({ type: 'end', won: true }); } else if (r.left <= 0) { r.left = 0; r.done = 'out'; ev.push({ type: 'end', won: false }); }
  return ev;
}
type Step = (r: Rift, me: Me, dt: number, ev: RiftEvent[], hurt: (amount: number, q: Pt, text?: string) => boolean, score: (n: number, q: Pt, text?: string) => void) => void;
const STEP: Record<WorldId, Step> = {
  retro(r, me, _dt, ev, hurt, score) {
    const b = r.box, dx = me.x < b.x ? b.w : me.x > b.x + b.w ? -b.w : 0, dy = me.y < b.y ? b.h : me.y > b.y + b.h ? -b.h : 0; if (dx || dy) { ev.push({ type: 'jump', dx, dy }); return; }
    for (const t of r.things) if (dist(t, me) < 36) { t.r = 0; score(1, t); ev.push({ type: 'grow', n: 2 }); }
    if (r.things.some(t => !t.r)) { r.things = r.things.filter(t => t.r); addFood(r, me); }
    if (me.body.some((q, i) => i > 9 && dist(q, me) < 10) && hurt(6, me, 'TE MORDISTE')) { r.have = Math.max(0, r.have - 2); ev.push({ type: 'grow', n: -4 }); }
  },
  neon(r, me, dt, ev, hurt, score) {
    const last = r.mine[r.mine.length - 1]; if (!last || dist(last, me) > 13) r.mine.push({ x: me.x, y: me.y, t: 0 }); for (const q of r.mine) q.t += dt; r.mine = r.mine.filter(q => q.t < 3.4);
    const wall = [...r.mine.slice(0, -1), ...me.body.slice(1)], b = r.box;
    for (const f of r.foes) {
      if (f.wake > 0) { f.wake -= dt; continue; } const t0 = f.trail[f.trail.length - 1]; if (!t0 || dist(t0, f) > 14) f.trail.push({ x: f.x, y: f.y }); if (f.trail.length > 34) f.trail.shift();
      f.think -= dt; if (f.think <= 0) { // Quiere cortarte el paso; mira adelante, pero no siempre a tiempo.
        f.think = 0.12 + r.rng() * 0.26; const lead = { x: me.x + Math.cos(me.angle) * 190, y: me.y + Math.sin(me.angle) * 190 }, go = Math.atan2(lead.y - f.y, lead.x - f.x), danger = [...wall, ...r.foes.flatMap(o => o.trail.slice(0, o === f ? -5 : undefined))];
        const clear = (a: number) => [34, 64, 96].every(z => { const q = { x: f.x + Math.cos(a) * z, y: f.y + Math.sin(a) * z }; return q.x > b.x + 20 && q.x < b.x + b.w - 20 && q.y > b.y + 20 && q.y < b.y + b.h - 20 && !danger.some(p => dist(p, q) < 24); });
        f.want = [0, 0.7, -0.7, 1.4, -1.4, 2.2, -2.2].map(d => go + d).find(clear) ?? go;
      }
      drive(r, f, f.want, dt, 4.2);
      if (wall.some(q => dist(q, f) < 15) || r.foes.some(o => o !== f && o.trail.some(q => dist(q, f) < 12))) { const mine = r.mine.some(q => dist(q, f) < 17); f.r = 0; if (mine) score(1, f, 'CHOQUE'); /* contra un cuerpo quieto no vale: hay que dibujar la estela */ ev.push({ type: 'kill', x: f.x, y: f.y }); continue; }
      if (f.trail.slice(0, -2).some(q => dist(q, me) < 13) && hurt(8, me, 'SU ESTELA')) f.trail = [];
    }
    const out = r.foes.filter(f => !f.r).length; r.foes = r.foes.filter(f => f.r); for (let i = 0; i < out; i++) addFoe(r, me, 'hunter', 3, 236 + r.have * 5);
  },
  anime(r, me, dt, ev, hurt, score) {
    const p0 = r.path[0]; if (!p0 || dist(p0, me) > 6) r.path.unshift({ x: me.x, y: me.y }); if (r.path.length > 260) r.path.length = 260;
    let len = 0, prev: Pt = me; for (const q of me.body) { len += dist(q, prev); prev = q; } const train = r.chicks.filter(c => c.follow);
    let walked = 0, k = 0, a: Pt = me; for (const q of r.path) { const d = dist(a, q); while (k < train.length && walked + d >= len + 26 + k * 34 && d > 0) { const c = train[k], z = (len + 26 + k * 34 - walked) / d, tx = a.x + (q.x - a.x) * z, ty = a.y + (q.y - a.y) * z, e = 1 - Math.exp(-dt * 12); c.a = Math.atan2(ty - c.y, tx - c.x); c.x += (tx - c.x) * e; c.y += (ty - c.y) * e; k++; } walked += d; a = q; if (k >= train.length) break; }
    for (const c of r.chicks) { c.free = Math.max(0, c.free - dt); if (!c.follow) { c.a += (r.rng() - 0.5) * 5 * dt; const b = r.box; c.x = clamp(c.x + Math.cos(c.a) * 22 * dt, b.x + 40, b.x + b.w - 40); c.y = clamp(c.y + Math.sin(c.a) * 22 * dt, b.y + 40, b.y + b.h - 40); if (!c.free && dist(c, me) < 42) { c.follow = true; ev.push({ type: 'pick', x: c.x, y: c.y }); } } follow(c, 6); }
    const gate = r.things.find(t => t.kind === 'gate')!; gate.on = train.length > 0;
    if (train.length && dist(gate, me) < gate.r + 14) { score(train.length, gate, train.length > 1 ? `${train.length} JUNTAS` : undefined); r.chicks = r.chicks.filter(c => !c.follow); while (r.chicks.length < 7) addChick(r, me); Object.assign(gate, spot(r, me, 420, 90)); return; }
    for (const f of r.foes) {
      const prey = r.chicks.filter(c => c.follow).sort((x, y) => dist(x, f) - dist(y, f))[0]; const t = prey && dist(prey, f) < 520 ? prey : me; drive(r, f, Math.atan2(t.y - f.y, t.x - f.x), dt, 2.6); if (f.stun > 0 || f.wake > 0) continue;
      if (me.body.slice(2).some(q => dist(q, f) < f.r + 10)) { f.stun = 1.3; ev.push({ type: 'crack', x: f.x, y: f.y }); f.x -= Math.cos(f.a) * 26; f.y -= Math.sin(f.a) * 26; f.a += Math.PI; continue; }
      if (dist(f, me) < f.r + 15 && hurt(8, me)) { f.stun = 1.5; continue; }
      const line = r.chicks.filter(c => c.follow), i = line.findIndex(c => dist(c, f) < f.r + 12); if (i >= 0) { line.slice(i).forEach((c, j) => { c.follow = false; c.free = 1; c.a = f.a + (j % 2 ? 1 : -1) * (0.6 + j * 0.3); }); f.stun = 1.5; r.streak = 0; ev.push({ type: 'crack', x: f.x, y: f.y }); }
    }
  },
  oceano(r, me, dt, ev, hurt, score) {
    r.push = { x: Math.cos(r.time * 0.22) * 34, y: Math.sin(r.time * 0.22) * 34 };
    for (const f of r.foes) {
      const d = dist(f, me), at = Math.atan2(me.y - f.y, me.x - f.x); f.think -= dt; if (f.think <= 0) { f.think = 0.8 + r.rng(); f.want = f.a + (r.rng() - 0.5) * 1.6; }
      if (d < 170 && f.mark === 'prey') f.want = at + Math.PI + Math.sin(r.time * 3 + f.id) * 0.5; else if (d < 380 && f.mark === 'danger') f.want = at;
      drive(r, f, f.want, dt, f.mark === 'danger' ? 1.9 : 2.8); f.x += r.push.x * dt * 0.6; f.y += r.push.y * dt * 0.6; if (f.wake > 0) continue;
      if (dist(f, me) < f.r + 24) { if (f.mark === 'prey') { f.r = 0; score(1, f); ev.push({ type: 'kill', x: f.x, y: f.y }); } else if (f.stun <= 0 && hurt(7 + f.size, me, 'MUY GRANDE')) f.stun = 1.6; }
    }
    r.foes = r.foes.filter(f => f.r); const size = 2 + Math.floor(r.have / 3.5); if (size > r.size) { r.size = size; ev.push({ type: 'grow', n: 3 }); } stockSea(r, me);
  },
  magma(r, me, dt, ev, hurt, score) {
    const calm = Math.max(2.5, 3.9 - r.phase * 0.14); r.flood += dt;
    for (const t of r.things) if (t.kind === 'ember' && dist(t, me) < 40) { t.r = 0; score(1, t, 'BRASA'); } r.things = r.things.filter(t => t.r);
    if (r.flood < calm) return; if (r.flood - dt < calm) { ev.push({ type: 'flood' }); r.burnt = false; }
    if (dist(me, r.goalIsle) > r.goalIsle.r + 8 && !r.burnt) { r.burnt = true; hurt(11, me, 'LAVA'); }
    if (r.flood > calm + 0.9) { r.flood = 0; r.phase++; r.isle = r.goalIsle; if (!r.burnt) score(1, r.isle); nextIsle(r); }
  },
  cristal(r, me, dt, ev, hurt, score) {
    const b = r.box, line = [me, ...me.body], plates = r.things.filter(t => t.kind === 'plate');
    for (const t of plates) { const on = line.some(q => dist(q, t) < t.r); if (on && !t.on) ev.push({ type: 'pick', x: t.x, y: t.y }); t.on = on; t.t += dt; }
    if (plates.length && plates.every(t => t.on)) { const c = plates[Math.floor(plates.length / 2)]; score(1, c, 'FIGURA'); let len = 0, p: Pt = me; for (const q of me.body) { len += dist(p, q); p = q; } newFigure(r, len); }
    for (const t of r.things) if (t.kind === 'shard') { t.x += t.vx * dt; t.y += t.vy * dt; if (t.x < b.x + t.r || t.x > b.x + b.w - t.r) { t.vx *= -1; t.x = clamp(t.x, b.x + t.r, b.x + b.w - t.r); } if (t.y < b.y + t.r || t.y > b.y + b.h - t.r) { t.vy *= -1; t.y = clamp(t.y, b.y + t.r, b.y + b.h - t.r); } if (dist(t, me) < t.r + 13) hurt(7, me); }
  },
  cosmos(r, me, dt, ev, hurt, score) {
    const b = r.box; for (const t of r.things) { t.x += t.vx * dt; t.y += t.vy * dt; t.t += dt; if (t.x < b.x + 60 || t.x > b.x + b.w - 60) { t.vx = Math.abs(t.vx) * (t.x < b.x + 60 ? 1 : -1); } if (t.y < b.y + 60 || t.y > b.y + b.h - 60) { t.vy = Math.abs(t.vy) * (t.y < b.y + 60 ? 1 : -1); } }
    if (r.loopT > 0) return; const n = me.body.findIndex((q, i) => i > 8 && dist(q, me) < 25); if (n < 0) return;
    const loop = [{ x: me.x, y: me.y }, ...me.body.slice(0, n + 1).map(q => ({ x: q.x, y: q.y }))]; if (areaOf(loop) < 2600) return; r.loop = loop; r.loopT = 0.7;
    const got = r.things.filter(t => t.kind === 'star' && inside(loop, t)), bad = r.things.filter(t => t.kind === 'black' && inside(loop, t)); ev.push({ type: 'crack', x: me.x, y: me.y });
    if (bad.length) { hurt(8, bad[0], 'ESTRELLA NEGRA'); r.things = r.things.filter(t => !bad.includes(t)); bad.forEach(() => addStar(r, me, 'black')); return; }
    if (!got.length) return; const extra = got.length >= 3 ? 1 : 0; got.forEach((t, i) => score(1 + (i ? 0 : extra), t, i === 0 && got.length > 1 ? `${got.length} DE UN LAZO` : undefined)); r.things = r.things.filter(t => !got.includes(t)); got.forEach(() => addStar(r, me, 'star'));
  },
  bloques(r, me, dt, ev, hurt, score) {
    const b = r.box, W = 118, H = 66; r.row -= dt;
    if (r.row <= 0) { r.row = 2.7; const n = Math.floor(b.w / (W + 6)), off = (b.w - n * (W + 6) + 6) / 2; for (let i = 0; i < n; i++) if (r.rng() < 0.62) { const v = 1 + Math.floor(r.rng() ** 1.7 * Math.min(12, 6 + r.have * 0.5)); r.blocks.push({ id: r.next++, x: b.x + off + i * (W + 6), y: b.y - H, w: W, h: H, n: v, max: v, hit: 0 }); } }
    for (const t of r.things) if (dist(t, me) < 42) { r.force = Math.min(40, r.force + t.n); ev.push({ type: 'pick', x: t.x, y: t.y }); t.r = 0; } const gone = r.things.filter(t => !t.r).length; r.things = r.things.filter(t => t.r); for (let i = 0; i < gone; i++) addPower(r, me);
    for (const k of r.blocks) {
      k.y += 58 * dt; k.hit = Math.max(0, k.hit - dt); const px = clamp(me.x, k.x, k.x + k.w), py = clamp(me.y, k.y, k.y + k.h), dx = me.x - px, dy = me.y - py, d = Math.hypot(dx, dy); if (d >= 21) continue;
      if (k.hit <= 0) { k.hit = 0.065; if (r.force > 0) { r.force--; k.n--; ev.push({ type: 'crack', x: px, y: py }); if (k.n <= 0) { score(1, { x: k.x + k.w / 2, y: k.y + k.h / 2 }); ev.push({ type: 'kill', x: k.x + k.w / 2, y: k.y + k.h / 2 }); continue; } } else hurt(4, me, 'SIN FUERZA'); }
      if (d > 0.01) ev.push({ type: 'shove', dx: dx / d * (21 - d), dy: dy / d * (21 - d) }); else ev.push({ type: 'shove', dx: 0, dy: k.y + k.h + 21 - me.y });
    }
    r.blocks = r.blocks.filter(k => k.n > 0 && k.y < b.y + b.h - 10);
  },
  tinta(r, me, dt, ev, hurt, score) {
    const c = inkAt(r, me); if (c >= 0) { if (r.own[c]) { if (r.trail.length) { const n = closeInk(r), had = r.have, now = painted(r); r.have = had; if (n > 4) score(Math.max(0, now - had), me, `+${Math.max(1, now - had)} %`); else r.have = now; for (const f of r.foes) { const i = inkAt(r, f); if (i >= 0 && r.own[i]) { f.r = 0; ev.push({ type: 'kill', x: f.x, y: f.y }); } } } } else if (r.trail[r.trail.length - 1] !== c && !r.trail.includes(c)) { r.trail.push(c); r.version++; } }
    const lost = r.foes.filter(f => !f.r).length; r.foes = r.foes.filter(f => f.r); for (let i = 0; i < lost; i++) { const f = addFoe(r, me, 'hunter', 3, 124 + r.have); f.wake = 3; }
    for (const f of r.foes) {
      const goal = r.trail.length ? r.trail.map(i => ({ x: r.box.x + (i % r.cols + 0.5) * INK_CELL, y: r.box.y + (Math.floor(i / r.cols) + 0.5) * INK_CELL })).sort((a, b) => dist(a, f) - dist(b, f))[0] : null;
      f.think -= dt; if (f.think <= 0 && !goal) { f.think = 1 + r.rng(); f.want = f.a + (r.rng() - 0.5) * 2; } const old = { x: f.x, y: f.y }; drive(r, f, goal ? Math.atan2(goal.y - f.y, goal.x - f.x) : f.want, dt, 2.6); if (f.stun > 0 || f.wake > 0) continue;
      const i = inkAt(r, f); if (i >= 0 && r.own[i]) { f.x = old.x; f.y = old.y; f.a += Math.PI * (0.7 + r.rng() * 0.6); f.think = 0.8; f.want = f.a; if (r.own[Math.max(0, inkAt(r, f))]) { const q = spot(r, me, 420, 70); f.x = q.x; f.y = q.y; } continue; }
      if (r.trail.includes(i) && r.trail.indexOf(i) < r.trail.length - 1) { r.trail = []; r.version++; hurt(5, me, 'CORTARON TU TRAZO'); f.stun = 1.4; }
      else if (dist(f, me) < f.r + 14 && hurt(5, me)) f.stun = 1.4;
    }
  }
};
/** Lo que se consigue al ganar: puntos por rapidez. */
export const riftPrize = (r: Rift): number => (r.done === 'win' ? 500 + Math.round(r.left) * 20 : r.goal ? Math.round(300 * Math.min(1, r.have / r.goal)) : 0);
