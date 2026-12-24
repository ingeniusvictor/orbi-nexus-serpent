import test from 'node:test';
import assert from 'node:assert/strict';
import { chargeSeconds, chooseAttack, createNet, GIFTS, hasGift, litCount, NODE_REACH, onVein, resolveAttack, tickNet, veinPoint } from './redVital';
import { DAILY_ROOMS, DAILY_RULES, dailyFor, dayKey, parseDailyLog, recordDaily, rngFrom, shareText, withSeed, type DailyResult } from './daily';
import { ENERGY_ORDER } from './render/serpent/materials';

const W = 5067, H = 2850;
test('la red tiene las nueve energías, alcanzables, separadas y con la propia cerca', () => {
  for (let seed = 0; seed < 300; seed++) {
    const net = createNet(W, H, 'termo', rngFrom('n' + seed));
    assert.deepEqual([...net.nodes.map(n => n.id)].sort(), [...ENERGY_ORDER].sort());
    assert.equal(net.nodes[0].id, 'termo');
    for (const n of net.nodes) assert.ok(n.x > 200 && n.x < W - 200 && n.y > 200 && n.y < H - 200);
    for (const a of net.nodes) for (const b of net.nodes) if (a !== b) assert.ok(Math.hypot(a.x - b.x, a.y - b.y) > NODE_REACH * 1.5, `seed ${seed}`);
    const d = (n: { x: number; y: number }) => Math.hypot(n.x - W / 2, n.y - H / 2);
    assert.ok(d(net.nodes[0]) > NODE_REACH, 'no se enciende solo al empezar');
  }
  assert.equal(Object.keys(GIFTS).length, 9);
});
test('rodear un nodo con el cuerpo lo enciende antes, y alejarse lo descarga', () => {
  const run = (body: number) => {
    const net = createNet(W, H, 'foton', rngFrom('a')), n = net.nodes[0];
    let f = 0; while (!n.lit && f < 2000) { tickNet(net, n, Array.from({ length: body }, () => n), 1); f++; }
    return f;
  };
  assert.ok(run(12) < run(0) * 0.5);
  assert.ok(chargeSeconds(16, 8) < 5 && chargeSeconds(0, 0) < 5);
  const net = createNet(W, H, 'foton', rngFrom('a')), n = net.nodes[0];
  for (let i = 0; i < 60; i++) tickNet(net, n, [], 1);
  const c = n.charge; for (let i = 0; i < 60; i++) tickNet(net, { x: -999, y: -999 }, [], 1);
  assert.ok(n.charge < c && !n.lit);
});
test('la corriente solo impulsa entre dos nodos encendidos', () => {
  const net = createNet(W, H, 'foton', rngFrom('b')), [i, j] = net.links[0];
  const p = veinPoint(net.nodes[i], net.nodes[j], 0, 0.5);
  assert.equal(onVein(net, p), false);
  net.nodes[i].lit = net.nodes[j].lit = true;
  assert.equal(onVein(net, p), true);
  assert.equal(hasGift(net, net.nodes[i].id), true);
  assert.equal(hasGift(net, net.nodes[4].id), false);
});
test('el Blackout apaga un nodo solo si nadie purifica, y nunca tras despertar la red', () => {
  const net = createNet(W, H, 'foton', rngFrom('c')), far = { x: -5000, y: 0 };
  net.nodes[0].lit = true;
  assert.equal(chooseAttack(net, far, () => 0), null, 'el primer nodo está a salvo');
  net.nodes[1].lit = true;
  const t = chooseAttack(net, far, () => 0)!; t.attackedBy = 'z';
  assert.equal(chooseAttack(net, far, () => 0), null, 'de a uno hasta el sexto nodo');
  assert.equal(chooseAttack(net, net.nodes[0], () => 0)?.id === net.nodes[0].id, false);
  assert.equal(resolveAttack(net, 'z', true), null); assert.equal(litCount(net), 2);
  t.attackedBy = 'z2'; assert.equal(resolveAttack(net, 'z2', false), t); assert.equal(litCount(net), 1);
  net.awakened = true; assert.equal(chooseAttack(net, far, () => 0), null);
});
test('el azar sembrado es repetible y siempre se devuelve el original', () => {
  const original = Math.random;
  const a = withSeed('x', () => [Math.random(), Math.random()]);
  assert.deepEqual(withSeed('x', () => [Math.random(), Math.random()]), a);
  assert.notDeepEqual(withSeed('y', () => [Math.random(), Math.random()]), a);
  assert.throws(() => withSeed('x', () => { throw new Error('boom'); }));
  assert.equal(Math.random, original);
});
test('45 días sin repetir pareja y nunca la misma regla seguida, también en cambio de año y mes', () => {
  const days = Array.from({ length: 45 }, (_, i) => dailyFor(dayKey(new Date(2026, 11, 24 + i))));
  assert.equal(days[0].number, 1); assert.equal(days[44].number, 45);
  assert.equal(new Set(days.map(d => d.guardian + d.rule.id)).size, 45);
  for (let i = 1; i < 45; i++) assert.notEqual(days[i].rule.id, days[i - 1].rule.id);
  assert.equal(new Set(days.slice(0, 5).map(d => d.rule.id)).size, DAILY_RULES.length);
});
const result = (score: number, day = '2026-12-24'): DailyResult =>
  ({ day, number: 1, guardian: 'HYDRO', rule: 'hambre', score, room: 4, done: false, grades: ['S', 'A', 'C'], streak: 9, seconds: 100 });
test('se conserva la mejor marca y se cuentan los intentos', () => {
  let { log } = recordDaily(parseDailyLog(null), result(500));
  const worse = recordDaily(log, result(200)); log = worse.log;
  assert.equal(worse.best, false); assert.equal(log.best['2026-12-24'].score, 500); assert.equal(log.tries['2026-12-24'], 2);
  assert.deepEqual(parseDailyLog(JSON.stringify(log)), log);
  assert.deepEqual(parseDailyLog('{"best":{"a":1,"2026-12-24":{}}}'), { best: {}, tries: {} });
});
test('el texto para compartir marca dónde caíste', () => {
  const row = shareText(result(1234)).split('\n')[2];
  assert.equal([...row].length, DAILY_ROOMS); assert.equal(row, '🟨🟪⬜🟥⬛⬛⬛⬛⬛⬛');
});
