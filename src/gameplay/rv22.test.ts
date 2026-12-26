import test from 'node:test';
import assert from 'node:assert/strict';
import { chooseRifts, closeInk, createRift, inkAt, INK_CELL, inside, isRiftRoom, painted, RIFTS, stepRift, type Pt, type Rift, type RiftEvent } from './assault/rifts';
import { selectAssaultEncounterType } from './assault/encounterDirector';
import { WORLD_IDS, type WorldId } from './vital/sim';
import { rngFrom } from './daily';

const WORLD = { w: 5066, h: 2850 }, d = (a: Pt, b: Pt) => Math.hypot(a.x - b.x, a.y - b.y);
/** Serpiente de prueba: gira y avanza como la del juego y sigue una idea simple por Fisura. */
export function play(id: WorldId, seed: string, o: { idle?: boolean; portrait?: boolean; segs?: number; circle?: boolean } = {}) {
  const rng = rngFrom(seed), me = { x: 2533, y: 1425, angle: 0, speed: 0, body: [] as Pt[] }; let segs = o.segs ?? 16; const base = segs;
  me.body = Array.from({ length: segs }, (_, i) => ({ x: me.x - 14 * (i + 1), y: me.y })); segs += RIFTS[id].grow;
  const r = createRift(id, me, WORLD, { rng, portrait: o.portrait, length: 14 * segs }), log: RiftEvent[] = [], dt = 1 / 60; let hurt = 0, mem = { a: 0, t: 0 };
  for (let f = 0; f < 60 * 80 && r.bye <= 0.1; f++) {
    const want = o.idle ? 0 : brain(r, me, mem, f / 60), v = 196 * RIFTS[id].pace; let da = (want - me.angle) % (Math.PI * 2); if (da > Math.PI) da -= Math.PI * 2; if (da < -Math.PI) da += Math.PI * 2; me.angle += da * 0.11; me.speed = v;
    me.x += Math.cos(me.angle) * v * dt; me.y += Math.sin(me.angle) * v * dt; if (id !== 'retro' || r.prep > 0) { me.x = Math.max(r.box.x + 16, Math.min(r.box.x + r.box.w - 16, me.x)); me.y = Math.max(r.box.y + 16, Math.min(r.box.y + r.box.h - 16, me.y)); }
    const ev = stepRift(r, me, dt); log.push(...ev);
    for (const e of ev) { if (e.type === 'hurt') hurt += e.amount; if (e.type === 'grow') segs = Math.max(8, segs + e.n); if (e.type === 'jump' || e.type === 'shove') { me.x += e.dx; me.y += e.dy; if (e.type === 'jump') for (const q of me.body) { q.x += e.dx; q.y += e.dy; } } }
    while (me.body.length < segs) me.body.push({ ...me.body[me.body.length - 1] }); me.body.length = segs;
    let p: Pt = me; for (const q of me.body) { const z = d(p, q) || 1; if (z > 14) { q.x = p.x + (q.x - p.x) / z * 14; q.y = p.y + (q.y - p.y) / z * 14; } p = q; }
    assert.ok(Number.isFinite(me.x) && Number.isFinite(me.y));
  }
  return { r, log, hurt, segs, base };
}
function brain(r: Rift, me: { x: number; y: number; angle: number; body: Pt[] }, mem: { a: number; t: number }, t: number): number {
  const to = (q: Pt) => Math.atan2(q.y - me.y, q.x - me.x), near = <T extends Pt>(l: T[]) => [...l].sort((a, b) => d(a, me) - d(b, me))[0];
  if (r.id === 'retro') { const f = r.things[0]; if (!f) return me.angle; const dx = f.x - me.x, dy = f.y - me.y; const a = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 0 : Math.PI) : Math.PI / 2 * Math.sign(dy); return Math.abs(Math.cos(a - me.angle) + 1) < 0.2 ? me.angle + 1.57 : a; }
  if (r.id === 'neon') { const f = near(r.foes); return f ? to({ x: f.x + Math.cos(f.a) * 150, y: f.y + Math.sin(f.a) * 150 }) : t; }
  if (r.id === 'anime') { const n = r.chicks.filter(c => c.follow).length, g = r.things[0]; return n >= 3 ? to(g) : to(near(r.chicks.filter(c => !c.follow)) ?? g); }
  if (r.id === 'oceano') { const big = near(r.foes.filter(f => f.mark === 'danger')); if (big && d(big, me) < 130) return to(big) + Math.PI; return to(near(r.foes.filter(f => f.mark === 'prey')) ?? r.box); }
  if (r.id === 'magma') return d(me, r.goalIsle) > r.goalIsle.r * 0.6 ? to(r.goalIsle) : me.angle + 1;
  if (r.id === 'cristal') { const p = r.things.filter(k => k.kind === 'plate'), off = p.filter(k => !k.on); if (!p.length) return 0; const first = d(p[0], me) < d(p[p.length - 1], me) ? p : [...p].reverse(); if (off.length === p.length) { mem.t = first[0] === p[0] ? 1 : -1; const a = first[0], b = first[1], z = d(a, b), pre = { x: a.x - (b.x - a.x) / z * 70, y: a.y - (b.y - a.y) / z * 70 }; return mem.a && d(pre, me) > 40 && d(a, me) > 100 ? to(pre) : (mem.a = 1, to(a)); } const run = mem.t > 0 ? p : [...p].reverse(); return to(run.find(k => !k.on && d(k, me) > 5) ?? run[0]); }
  if (r.id === 'cosmos') { const s = near(r.things.filter(k => k.kind === 'star')); return d(s, me) > 80 ? to(s) + 0.35 : to(s) + 1.45; }
  if (r.id === 'bloques') { if (r.force < 6) return to(near(r.things)); const k = near(r.blocks.filter(b => b.n <= r.force).map(b => ({ ...b, x: b.x + b.w / 2, y: b.y + b.h / 2 }))); return k ? to(k) : to(near(r.things)); }
  const b = r.box; if (r.trail.length > 16 || mem.t > 0) { mem.t = r.trail.length ? 1 : 0; const c = r.own.findIndex((v, i) => v && true && i >= 0); let best = c, bd = 1e9; r.own.forEach((v, i) => { if (!v) return; const z = Math.hypot(b.x + (i % r.cols + 0.5) * INK_CELL - me.x, b.y + (Math.floor(i / r.cols) + 0.5) * INK_CELL - me.y); if (z < bd) { bd = z; best = i; } }); return to({ x: b.x + (best % r.cols + 0.5) * INK_CELL, y: b.y + (Math.floor(best / r.cols) + 0.5) * INK_CELL }); }
  return mem.a = me.angle + (r.trail.length > 6 ? 0.42 : me.x < b.x + 90 || me.x > b.x + b.w - 90 || me.y < b.y + 90 || me.y > b.y + b.h - 90 ? 0.8 : 0.05);
}
if (process.env.TUNE) for (const id of WORLD_IDS) for (const portrait of [false, true]) {
  const runs = Array.from({ length: 12 }, (_, i) => play(id, id + i, { portrait })), idle = Array.from({ length: 6 }, (_, i) => play(id, 'q' + i, { idle: true, portrait }));
  console.log(id.padEnd(8), portrait ? 'alto ' : 'ancho', 'gana', runs.filter(x => x.r.done === 'win').length + '/12', 'tiempo', (runs.reduce((s, x) => s + RIFTS[id].seconds - x.r.left, 0) / 12).toFixed(0), 'have', runs.map(x => x.r.have).join(','), 'daño', (runs.reduce((s, x) => s + x.hurt, 0) / 12).toFixed(0), '| quieto gana', idle.filter(x => x.r.done === 'win').length, 'daño', (idle.reduce((s, x) => s + x.hurt, 0) / 6).toFixed(0));
}

if (!process.env.TUNE) {
test('las Fisuras aparecen nueve veces antes de los portales y nunca sobre un jefe', () => {
  const rooms = Array.from({ length: 25 }, (_, i) => i + 1).filter(isRiftRoom); assert.equal(rooms.length, 9); assert.equal(rooms[0], 3);
  for (let r = 1; r <= 60; r++) if (isRiftRoom(r)) assert.notEqual(selectAssaultEncounterType(r), 'boss');
  assert.ok(isRiftRoom(28) && !isRiftRoom(26));
});
test('los caminos ofrecen primero los mundos que faltan', () => {
  const rng = rngFrom('x'), won: WorldId[] = []; let last: WorldId | null = null;
  for (let i = 0; i < 9; i++) { const [a, b] = chooseRifts(won, last, rng); assert.notEqual(a, b); assert.ok(!won.includes(a)); won.push(a); last = a; }
  assert.equal(new Set(won).size, 9);
});
for (const id of WORLD_IDS) test(`${RIFTS[id].name}: se puede ganar en ancho y alto, y no se gana sin jugar`, () => {
  for (const portrait of [false, true]) { const wins = Array.from({ length: 4 }, (_, i) => play(id, id + i, { portrait })); assert.ok(wins.filter(x => x.r.done === 'win').length >= 2, id + ' ' + portrait); for (const w of wins) assert.ok(w.r.done, 'siempre termina'); }
  assert.notEqual(play(id, 'q1', { idle: true }).r.done, 'win');
});
test('un sello de cristal siempre cabe en la sala y en el cuerpo', () => {
  for (let i = 0; i < 80; i++) { const r = createRift('cristal', { x: 100, y: 100 }, WORLD, { rng: rngFrom('c' + i), length: 210 }), p = r.things.filter(t => t.kind === 'plate'); assert.equal(p.length, 3);
    let len = 0; for (let k = 1; k < p.length; k++) len += d(p[k], p[k - 1]); assert.ok(len < 210); for (const q of p) assert.ok(q.x > r.box.x && q.x < r.box.x + r.box.w && q.y > r.box.y && q.y < r.box.y + r.box.h); }
});
test('cerrar un trazo de tinta llena lo de adentro y nada más', () => {
  const r = createRift('tinta', { x: 2533, y: 1425 }, WORLD, { rng: rngFrom('t') }), before = painted(r); r.own.fill(0); r.trail = [];
  for (let x = 5; x <= 10; x++) r.trail.push(5 * r.cols + x, 10 * r.cols + x); for (let y = 6; y < 10; y++) r.trail.push(y * r.cols + 5, y * r.cols + 10);
  assert.equal(closeInk(r), 36); assert.equal(r.own[2 * r.cols + 2], 0); assert.equal(r.own[7 * r.cols + 7], 1); assert.ok(before > 0); assert.equal(inkAt(r, { x: -1, y: -1 }), -1);
});
test('un lazo distingue lo que quedó dentro', () => { const sq = [{ x: 0, y: 0 }, { x: 10, y: 0 }, { x: 10, y: 10 }, { x: 0, y: 10 }]; assert.ok(inside(sq, { x: 5, y: 5 })); assert.ok(!inside(sq, { x: 15, y: 5 })); });
test('la sala de la Fisura nunca sale de la arena', () => { for (const id of WORLD_IDS) for (const head of [{ x: 20, y: 20 }, { x: 5040, y: 2830 }]) for (const portrait of [true, false]) { const b = createRift(id, head, WORLD, { portrait }).box; assert.ok(b.x >= 60 && b.y >= 60 && b.x + b.w <= WORLD.w - 59 && b.y + b.h <= WORLD.h - 59); } });
test('el papel empieza con tu color aunque llegues desde una esquina', () => { for (const head of [{ x: 20, y: 20 }, { x: 5040, y: 2830 }]) assert.ok(createRift('tinta', head, WORLD).have >= 3); });
test('el Pulso aturde a los rivales de la Fisura', () => { const r = createRift('neon', { x: 2533, y: 1425 }, WORLD, { rng: rngFrom('p') }); r.prep = 0; const f = r.foes[0]; stepRift(r, { x: 2533, y: 1425, angle: 0, speed: 200, body: [] }, 1 / 60, { x: f.x, y: f.y, r: 50 }); assert.ok(f.stun > 1); });
}
