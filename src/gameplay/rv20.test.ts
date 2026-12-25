import { cooldownSeconds } from './cooldown';
import { radarDots } from './radar';
import { createDirector } from './survival';
import test from 'node:test';
import assert from 'node:assert/strict';
import { ahead, blockedBy, createVital, fits, headCell, inside, pathOf, portalNeed, samplePath, steer, stepVital, WORLD_IDS, WORLDS, wraps, type Cell, type Vital, type WorldId } from './vital/sim';
import { DIFFICULTIES, difficultyOf } from './difficulty';
import { rngFrom } from './daily';

const make = (world: WorldId, seed = 'a', level = DIFFICULTIES[1], cols = 16, rows = 25) => createVital({ cols, rows, left: 0, top: 0, world, level, rng: rngFrom(seed + world) });
const DIRS: Cell[] = [{ x: 1, y: 0 }, { x: -1, y: 0 }, { x: 0, y: 1 }, { x: 0, y: -1 }];
/** Piloto: camino más corto a la meta sin encerrarse; si no hay, la casilla con más espacio. */
function pilot(v: Vital): void {
  if (v.step > 0.4 || v.queue.length) return;
  const goals: Cell[] = v.portals.length ? v.portals : v.foods, h = v.body[0], K = (c: Cell) => c.y * v.cols + c.x;
  const bad = (c: Cell) => Boolean(blockedBy(v, c)) || v.obstacles.some(o => o.x === c.x && o.y === c.y && (o.kind !== 'gate')) || v.jellies.some(j => Math.hypot(j.x - c.x, j.y - c.y) < 1.8);
  const nb = (c: Cell, d: Cell) => { const n = { x: c.x + d.x, y: c.y + d.y }; return wraps(v) ? { x: (n.x + v.cols) % v.cols, y: (n.y + v.rows) % v.rows } : n; };
  const from = new Map<number, Cell>(), q: Cell[] = []; const seen = new Set([K(h)]);
  for (const d of DIRS) { if (d.x === -v.dir.x && d.y === -v.dir.y) continue; const n = nb(h, d); if (!bad(n)) { seen.add(K(n)); from.set(K(n), d); q.push(n); } }
  let best: Cell | null = null;
  for (let i = 0; i < q.length; i++) { const c = q[i]; if (goals.some(g => g.x === c.x && g.y === c.y)) { best = from.get(K(c))!; break; } for (const d of DIRS) { const n = nb(c, d); if (!seen.has(K(n)) && !bad(n)) { seen.add(K(n)); from.set(K(n), from.get(K(c))!); q.push(n); } } }
  const room = (d: Cell) => { const s = nb(h, d); if (bad(s)) return -1; const sn = new Set([K(s), K(h)]), st = [s]; while (st.length && sn.size < 200) { const c = st.pop()!; for (const e of DIRS) { const n = nb(c, e); if (!sn.has(K(n)) && !bad(n)) { sn.add(K(n)); st.push(n); } } } return sn.size; };
  if (!best || room(best) < Math.min(60, v.body.length + 4)) best = DIRS.filter(d => !(d.x === -v.dir.x && d.y === -v.dir.y)).map(d => ({ d, r: room(d) })).sort((a, b) => b.r - a.r)[0].d;
  v.started = true; steer(v, best);
}
test('los nueve mundos tienen nombre, ley y color', () => { assert.equal(WORLD_IDS.length, 9); for (const w of WORLD_IDS) assert.ok(WORLDS[w].name && WORLDS[w].law.length <= 42 && /^#/.test(WORLDS[w].color), w); });
test('ningún mundo encierra al jugador ni pone obstáculos encima o justo delante', () => {
  for (const w of WORLD_IDS) for (const l of DIFFICULTIES) for (let i = 0; i < 25; i++) for (const [c, r] of [[16, 25], [27, 15], [33, 16]]) {
    const v = make(w, 's' + i, l, c, r); assert.ok(fits(v, []), w); assert.equal(v.foods.length, 1);
    for (const o of v.obstacles) { assert.ok(inside(v, o)); assert.ok(Math.max(Math.abs(o.x - v.body[0].x), Math.abs(o.y - v.body[0].y)) >= 3, w); assert.ok(!v.foods.some(f => f.x === o.x && f.y === o.y)); }
  }
});
test('espera el primer gesto, gira sin perder un zigzag rápido y nunca da media vuelta', () => {
  const v = make('anime'); v.obstacles = []; assert.equal(stepVital(v, 0.05).length, 0); assert.equal(v.time, 0);
  steer(v, { x: 0, y: -1 }); steer(v, { x: -1, y: 0 }); assert.equal(v.queue.length, 2);
  for (let i = 0; i < 40; i++) stepVital(v, 1 / 60);
  assert.deepEqual(v.dir, { x: -1, y: 0 }); assert.equal(steer(v, { x: 1, y: 0 }), false); assert.equal(v.dead, false);
});
test('da un respiro antes de chocar y el margen depende de la dificultad', () => {
  const t = DIFFICULTIES.map(l => { const v = make('anime', 'm', l); v.obstacles = []; v.foods = []; v.body = [{ x: 15, y: 5 }, { x: 14, y: 5 }, { x: 13, y: 5 }]; v.started = true; let n = 0; while (!v.dead && n < 200) { stepVital(v, 1 / 60); n++; } return n; });
  assert.ok(t[0] > t[1] && t[1] > t[2] && t[2] >= 6, t.join());
  const v = make('anime'); v.obstacles = []; v.body = [{ x: 15, y: 5 }, { x: 14, y: 5 }, { x: 13, y: 5 }]; v.started = true; for (let i = 0; i < 6; i++) stepVital(v, 1 / 60); steer(v, { x: 0, y: 1 }); for (let i = 0; i < 20; i++) stepVital(v, 1 / 60); assert.equal(v.dead, false, 'girar a tiempo salva');
});
test('el resultado no depende de los cuadros por segundo', () => {
  const run = (hz: number) => { const v = make('anime', 'hz'); v.obstacles = []; v.foods = []; steer(v, { x: 0, y: -1 }); for (let i = 0; i < hz; i++) stepVital(v, 1 / hz); return v.body[0].y + v.dir.y * v.step; };
  assert.ok(Math.abs(run(30) - run(120)) < 0.02, `${run(30)} ${run(120)}`);
});
test('en Viborita los bordes se atraviesan; en los demás no', () => {
  for (const w of ['retro', 'anime'] as const) { const v = make(w); v.obstacles = []; v.foods = []; v.body = [{ x: 15, y: 5 }, { x: 14, y: 5 }, { x: 13, y: 5 }]; v.started = true; for (let i = 0; i < 90; i++) stepVital(v, 1 / 60); assert.equal(v.dead, w !== 'retro'); }
});
test('un piloto recorre los mundos: abre portales, los cruza, se acorta y suma', () => {
  const seen = new Set<string>(); let crossings = 0, longest = 0, dead = 0; const causes: Record<string, number> = {};
  for (let s = 0; s < 24; s++) {
    const v = make(WORLD_IDS[s % 9], 'run' + s, DIFFICULTIES[s % 3]); pilot(v);
    for (let i = 0; i < 60 * 150 && !v.dead; i++) {
      const len = v.body.length; pilot(v);
      for (const e of stepVital(v, 1 / 60)) {
        if (e.type === 'cross') { crossings++; seen.add(e.to); assert.ok(v.body.length <= Math.max(4, len)); assert.equal(v.portals.length, 0); assert.ok(e.points > 0 && e.from !== e.to); assert.ok(fits(v, [])); }
        if (e.type === 'portal') { assert.ok(v.eatenHere >= portalNeed(v)); assert.ok(e.portals.every(p => p.to !== v.world)); }
        if (e.type === 'dead') { dead++; causes[v.world + ':' + e.cause] = (causes[v.world + ':' + e.cause] ?? 0) + 1; }
      }
      longest = Math.max(longest, v.body.length); for (const c of v.body) assert.ok(inside(v, c)); assert.ok(v.foods.length >= 1); assert.ok(headCell(v)); void ahead(v);
    }
  }
  console.log('# cruces', crossings, 'muertes', dead, JSON.stringify(causes), 'largo', longest);
  assert.equal(seen.size, 9); assert.ok(crossings > 100, String(crossings));
});
test('el dibujo sigue el recorrido: puntos parejos y sin saltos', () => {
  const v = make('anime'); v.obstacles = []; steer(v, { x: 0, y: -1 }); for (let i = 0; i < 25; i++) stepVital(v, 1 / 60);
  for (const round of [0, 2]) { const p = samplePath(pathOf(v), 10, round); assert.ok(p.length > 10); for (let i = 1; i < p.length; i++) assert.ok(Math.hypot(p[i].x - p[i - 1].x, p[i].y - p[i - 1].y) <= 10.5); }
});
test('la dificultad normal no altera el juego y lo desconocido cae en normal', () => {
  const n = difficultyOf('rara'); assert.equal(n.id, 'normal'); for (const k of ['taken', 'foeHealth', 'foeSpeed', 'score', 'pace', 'hazards'] as const) assert.equal(n[k], 1);
});

test('el Pulso siempre llega a cero en pantalla, a cualquier ritmo de cuadros', () => {
  for (const dt of [1, 0.6667, 0.5, 0.41667, 0.37, 1.7, 2.9]) {
    let left = 8 * 60, shown = cooldownSeconds(left); const seen = [shown];
    while (left > 0) { left = Math.max(0, left - dt); const n = cooldownSeconds(left); if (n !== shown) { shown = n; seen.push(n); } }
    assert.equal(shown, 0, String(dt)); assert.deepEqual(seen, [8, 7, 6, 5, 4, 3, 2, 1, 0]);
  }
});
test('el radar lee los datos reales de cada modo', () => {
  const director = createDirector(); assert.deepEqual(radarDots({ survival: { antiSerpents: [], director } }, 'infinite'), []);
  director.offer = { life: 9, items: [{ id: 'hydro', x: 10, y: 20 }, { id: 'aero', x: 30, y: 40 }] }; director.golden = { x: 5, y: 5, angle: 0, life: 4, trail: [] };
  const s = radarDots({ survival: { antiSerpents: [{ x: 1, y: 2, alive: true, isAlpha: true }, { x: 1, y: 2, alive: false }], director } }, 'infinite');
  assert.equal(s.length, 4); assert.equal(s.filter(d => d.k === 'goal').length, 3); assert.equal(s[0].k, 'boss');
  const a = radarDots({ assaultRun: { enemies: [{ x: 0, y: 0, health: 5, isBoss: true }, { x: 0, y: 0, health: 0 }, { x: NaN, y: 0, health: 3 }] } }, 'nexus_assault'); assert.equal(a.length, 1); assert.equal(a[0].k, 'boss');
  const r = radarDots({ vitalNet: { nodes: [{ id: 'hydro', x: 0, y: 0, lit: true, attackedBy: 'z' }] }, corruptionZones: [{ x: 1, y: 1, active: true }] }, 'demo'); assert.equal(r.length, 2); assert.ok(r[0].blink);
  assert.deepEqual(radarDots({}, 'demo'), []);
});
test('la dificultad ordena de verdad: fácil perdona más y puntúa menos que difícil', () => {
  const [f, n, d] = ['facil', 'normal', 'dificil'].map(difficultyOf);
  assert.ok(f.taken < n.taken && n.taken < d.taken); assert.ok(f.foeHealth < n.foeHealth && n.foeHealth < d.foeHealth); assert.ok(f.foeSpeed < d.foeSpeed); assert.ok(f.score < n.score && n.score < d.score);
});
test('los tableros de teléfono caben en los nueve mundos', () => {
  for (const [c, r] of [[13, 24], [13, 22], [24, 12], [16, 23]]) for (const w of WORLD_IDS) for (let i = 0; i < 20; i++) { const v = make(w, 't' + i, DIFFICULTIES[2], c, r); assert.ok(fits(v, []), `${w} ${c}x${r}`); assert.ok(v.foods.length >= 1); }
});
