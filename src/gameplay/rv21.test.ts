import assert from 'node:assert/strict';
import test from 'node:test';
import { rngFrom } from './daily';
import { DIFFICULTIES } from './difficulty';
import { advance, createAtlas, formsOf, FORM_NAMES, GOALS, parseAtlas, shownForm } from './atlas';
import { breathAngles, BREATH_GAP, BREATH_SHOTS, bossIdentity } from './assault/bossIdentity';
import { doublePortal, isSewn, seamAt, seamDamage, seamLaw, seamMirror, seamSide, SEAM_BOSS, SEAM_FAR, SEAM_SEWN, UNIVERSES } from './multiverse';
import { noteRecord, parseRecords, recordText } from './records';
import { PAIRS, parseWeekly, weeklyFor } from './weekly';
import { WORLD_MEMORIES } from './codex';
import { ENERGY_ORDER } from './render/serpent/materials';
import { blockedBy, createVital, steer, stepVital, WORLD_IDS, WORLDS } from './vital/sim';
import { complete, createField, createWalk, echoReward, ENERGY_WORLD, FIELD_LAWS, living, parseEcho, patchAt, plant, pointsAt, stepField, stepWalk, unite, wrapInside, type Actor } from './worldField';

const foe = (x: number, y: number): Actor => ({ x, y, radius: 20, kind: 'rival', ref: {} }), me = (x: number, y: number): Actor => ({ x, y, radius: 20, kind: 'player', ref: {} });
test('nueve energías, nueve mundos, sin repetir', () => { assert.equal(new Set(ENERGY_ORDER.map(e => ENERGY_WORLD[e])).size, 9); for (const w of WORLD_IDS) assert.ok(FIELD_LAWS[w].length <= 40 && WORLD_MEMORIES[w].length > 40); });
test('un mundo plantado manda donde cayó, el más nuevo encima, y nunca se repite', () => {
  const f = createField(), rng = rngFrom('a'); plant(f, 'oceano', 0, 0, { r: 200, rng }); plant(f, 'magma', 120, 0, { r: 200, rng }); for (let i = 0; i < 80; i++) stepField(f, 1 / 60, []);
  assert.equal(patchAt(f, 60, 0)?.world, 'magma'); assert.equal(patchAt(f, -150, 0)?.world, 'oceano'); assert.equal(patchAt(f, 900, 0), null);
  const again = plant(f, 'oceano', 800, 0, { r: 200, rng }); assert.ok(again.r > 200); for (let i = 0; i < 80; i++) stepField(f, 1 / 60, []); assert.equal(living(f).filter(p => p.world === 'oceano').length, 1); assert.equal(f.patches.length, 2);
});
test('los nueve mundos completan el mosaico y al unirse se vacía', () => {
  const f = createField(), rng = rngFrom('b'); WORLD_IDS.forEach((w, i) => { assert.equal(complete(f), false); plant(f, w, i * 600, 0, { rng }); }); assert.ok(complete(f)); unite(f); assert.equal(f.unions, 1); for (let i = 0; i < 70; i++) stepField(f, 1 / 60, []); assert.equal(f.patches.length, 0);
});
const run = (w: (typeof WORLD_IDS)[number], a: Actor, sec: number, fps = 60, shots: { x: number; y: number; alive: boolean }[] = []) => { const f = createField(); plant(f, w, 0, 0, { r: 280, rng: rngFrom('ley' + w) }); let hurt = 0; for (let i = 0; i < 90; i++) stepField(f, 1 / 60, []); for (let i = 0; i < sec * fps; i++) for (const e of stepField(f, 1 / fps, [a], shots)) if (e.type === 'hit') hurt += e.amount; return hurt; };
test('cada regla hace lo que dice y pesa más sobre el rival', () => {
  const o = foe(0, 0), p = me(0, 0); run('oceano', o, 1); run('oceano', p, 1); assert.ok(Math.hypot(o.x, o.y) > Math.hypot(p.x, p.y) && Math.hypot(p.x, p.y) > 40);
  const c = foe(200, 0); assert.ok(run('cosmos', c, 6) > 20); assert.ok(Math.hypot(c.x, c.y) < 60);
  const t = foe(0, 60); run('tinta', t, 0.1); assert.ok(t.pace! < 0.6); const mine = me(0, 60); run('tinta', mine, 0.1); assert.equal(mine.pace, 1); const n = me(0, 60); run('neon', n, 0.1); assert.ok(n.pace! > 1.2);
  let lava = 0, own = 0; for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; lava += run('magma', foe(Math.cos(a) * 160, Math.sin(a) * 160), 5); own += run('magma', me(Math.cos(a) * 160, Math.sin(a) * 160), 5); } assert.ok(lava > 90 && own < lava / 4, `${lava} ${own}`);
  const shot = { x: 30, y: 0, alive: true }; run('cristal', foe(900, 0), 0.1, 60, [shot]); assert.equal(shot.alive, false);
  const f = createField(); plant(f, 'anime', 0, 0, { rng: rngFrom('p') }); for (let i = 0; i < 60; i++) stepField(f, 1 / 60, []); assert.equal(pointsAt(f, 0, 0), 2); assert.equal(pointsAt(f, 999, 0), 1);
});
test('la arena se comporta igual a 60 que a 120 cuadros', () => { const a = foe(150, 40), b = foe(150, 40); run('cosmos', a, 1, 60); run('cosmos', b, 1, 120); assert.ok(Math.hypot(a.x - b.x, a.y - b.y) < 6); });
test('Viborita devuelve al rival por el borde contrario', () => { const f = createField(), p = plant(f, 'retro', 100, 100, { r: 200, rng: rngFrom('v') }); p.grow = 1; assert.equal(wrapInside(p, { x: 150, y: 100 }), null); const j = wrapInside(p, { x: 320, y: 100 })!; assert.ok(320 + j.dx < 0 && Math.abs(j.dy) < 1); });
test('el puente une dos mundos solo si pasas a tiempo', () => {
  const f = createField(), w = createWalk(), rng = rngFrom('w'); plant(f, 'neon', 0, 0, { rng }); plant(f, 'tinta', 700, 0, { rng }); for (let i = 0; i < 60; i++) stepField(f, 1 / 60, []);
  assert.equal(stepWalk(f, w, { x: 0, y: 0 }, 0.1), null); for (let i = 0; i < 30; i++) assert.equal(stepWalk(f, w, { x: 350, y: 0 }, 0.1), null); const j = stepWalk(f, w, { x: 700, y: 0 }, 0.1); assert.equal(j?.a.world, 'neon'); assert.equal(j?.b.mix?.world, 'neon');
  const p = me(700, 0); stepField(f, 0.01, [p]); assert.ok(p.pace! > 1.2, 'la regla de Neón también rige en Tinta'); assert.equal(stepWalk(f, w, { x: 0, y: 0 }, 0.1), null);
  for (let i = 0; i < 100; i++) stepWalk(f, w, { x: 350, y: 0 }, 0.1); assert.equal(stepWalk(f, w, { x: 700, y: 0 }, 0.1), null, 'el rastro se enfrió');
});
test('tu otro yo se guarda sin confiar en el archivo y devuelve menos de lo perdido', () => {
  assert.equal(parseEcho(null), null); assert.equal(parseEcho('{'), null); assert.equal(parseEcho('{"guardian":"<b>","score":9000}'), null); assert.equal(parseEcho('{"guardian":"FOTON","score":10}'), null);
  const e = parseEcho('{"guardian":"FOTON","score":9000,"stage":99,"time":3,"form":"nada"}')!; assert.equal(e.stage, 9); assert.equal(e.form, null); assert.ok(echoReward(e) < 9000 / 2); assert.equal(echoReward({ ...e, score: 1e7 }), 4000);
});
test('el Atlas regala formas solo al cumplir las tres metas', () => {
  const a = createAtlas(); assert.deepEqual(formsOf(a), []); assert.equal(shownForm(a, 'anime', 0), null);
  assert.equal(advance(a, 'anime', 'eat', 19).goal, false); assert.equal(advance(a, 'anime', 'eat').goal, true); advance(a, 'anime', 'plant', 3); assert.equal(advance(a, 'anime', 'light', 2).form, 'anime'); assert.equal(advance(a, 'anime', 'light').form, null); assert.equal(shownForm(a, 'anime', 0), 'anime');
  for (const w of WORLD_IDS) for (const g of GOALS) advance(a, w, g.id, g.need); assert.ok(formsOf(a).includes('multiverso')); assert.notEqual(shownForm(a, 'multiverso', 0), shownForm(a, 'multiverso', 8)); assert.equal(Object.keys(FORM_NAMES).length, 10);
  assert.deepEqual(parseAtlas(JSON.stringify(a)), a); assert.deepEqual(parseAtlas('basura'), createAtlas());
});
test('la costura: lados, espejo, cosido y daño', () => {
  const s = seamAt(500, 400, 27, 3), p = { x: 700, y: 480 }, m = seamMirror(s, p); assert.ok(Math.abs(seamSide(s, p) + seamSide(s, m)) < 1e-6); assert.ok(Math.abs(seamSide(s, { x: 500, y: 400 })) < 1e-9);
  assert.notEqual(seamLaw(s, p, 'eco', 'espejo'), seamLaw(s, m, 'eco', 'espejo')); const line = (n: number) => Array.from({ length: 20 }, (_, i) => (i < n ? m : p)); assert.equal(isSewn(s, p, line(2)), false); assert.equal(isSewn(s, p, line(5)), true);
  assert.equal(seamDamage(s, p, true, m, true), SEAM_SEWN); assert.equal(seamDamage(s, p, false, m, false), SEAM_FAR); assert.equal(seamDamage(s, p, false, p, true), SEAM_BOSS); assert.ok(SEAM_BOSS > 0, 'nunca deja al jefe inmune');
  for (let i = 0; i < 40; i++) { const [a, b] = doublePortal('eco', ['memoria'], rngFrom('d' + i)); assert.notEqual(a, b); assert.ok(UNIVERSES[a] && UNIVERSES[b]); }
});
test('el último aliento siempre deja por dónde pasar y los jefes tienen nombre', () => { for (let g = 0; g < BREATH_SHOTS; g++) assert.equal(breathAngles(g).length, BREATH_SHOTS - BREATH_GAP); assert.equal(bossIdentity('crimson_pulsar_core', 10).name, 'Pulsar Carmesí'); assert.notEqual(bossIdentity('void_serpent_fragment', 25).name, bossIdentity('void_serpent_fragment', 15).name); });
test('récords separados por dificultad y lo antiguo se conserva en Normal', () => {
  const r = parseRecords(null, { infinite: { score: 900, mark: 95 } }); assert.equal(r.infinite?.normal?.score, 900); assert.equal(recordText(r, 'infinite', 'facil'), ''); assert.deepEqual(noteRecord(r, 'infinite', 'facil', { score: 100, mark: 20 }), { score: true, mark: true }); assert.equal(r.infinite?.normal?.score, 900); assert.deepEqual(noteRecord(r, 'infinite', 'normal', { score: 800, mark: 99 }), { score: false, mark: true }); assert.match(recordText(r, 'infinite', 'normal'), /1:39/); assert.deepEqual(parseRecords(JSON.stringify(r)), r);
});
test('la Ruptura cambia el lunes, es igual para todos y no repite pareja en meses', () => {
  const a = weeklyFor(new Date(2026, 11, 25)), b = weeklyFor(new Date(2026, 11, 27)), c = weeklyFor(new Date(2026, 11, 28)); assert.equal(a.week, '2026-12-21'); assert.deepEqual(a, b); assert.equal(c.week, '2026-12-28'); assert.notDeepEqual([a.one, a.two], [c.one, c.two]);
  const s = new Set<string>(); for (let i = 0; i < PAIRS.length; i++) { const w = weeklyFor(new Date(2027, 0, 4 + i * 7)); s.add(w.one + w.two); } assert.equal(s.size, PAIRS.length); assert.deepEqual(parseWeekly('{"x":1,"2026-12-21":{"best":5,"tries":2}}'), { '2026-12-21': { best: 5, tries: 2 } });
});
test('toda Ruptura se puede jugar: dos reglas a la vez, con portales de ida y vuelta', () => {
  const D = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([x, y]) => ({ x, y })); let crossed = 0, eaten = 0;
  for (const [one, two] of PAIRS) {
    const v = createVital({ cols: 13, rows: 23, left: 0, top: 0, world: one, blend: two, rng: rngFrom(one + two) }); v.started = true;
    for (let i = 0; i < 60 * 45 && !v.dead; i++) {
      if (v.step === 0 || v.step > 0.9) { // busca el objetivo por anchura
        const h = v.step > 0 ? v.next : v.body[0], goals = v.portals.length ? v.portals : v.foods, key = (c: { x: number; y: number }) => c.y * 40 + c.x, from = new Map<number, { x: number; y: number } | null>([[key(h), null]]), q = [h]; let hit: { x: number; y: number } | null = null;
        while (q.length && !hit) { const c = q.shift()!; for (const d of D) { const wrap = v.world === 'retro' || v.blend === 'retro', n = { x: c.x + d.x, y: c.y + d.y }; if (wrap) { n.x = (n.x + v.cols) % v.cols; n.y = (n.y + v.rows) % v.rows; } if (from.has(key(n)) || blockedBy(v, n) || v.obstacles.some(o => o.x === n.x && o.y === n.y)) continue; from.set(key(n), c === h ? d : from.get(key(c))!); if (goals.some(g => g.x === n.x && g.y === n.y)) { hit = n; break; } q.push(n); } }
        const d = hit ? from.get(key(hit)) : D.find(k => !blockedBy(v, { x: h.x + k.x, y: h.y + k.y })); if (d) steer(v, d);
      }
      for (const e of stepVital(v, 1 / 60)) if (e.type === 'cross') { crossed++; assert.deepEqual(new Set([v.world, v.blend]), new Set([one, two])); }
    }
    eaten += v.eaten; assert.ok(v.eaten >= 3, `${one}+${two}: ${v.eaten}`);
  }
  assert.ok(crossed > PAIRS.length / 2, String(crossed)); console.log(`# rupturas ${PAIRS.length}, cruces ${crossed}, bocados ${eaten}`);
});
test('los nombres nuevos caben', () => { assert.equal(WORLDS.neon.name, 'Neón'); assert.equal(DIFFICULTIES.length, 3); });
