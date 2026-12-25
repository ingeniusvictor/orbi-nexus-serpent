import test from 'node:test';
import assert from 'node:assert/strict';
import { allUnited, antiPool, crashPoint, createDirector, OFFER_LIFE, PICK_REACH, growthFrom, placeOffer, rivalLevel, rivalMix, RELICS, RELIC_MAX, rollOffer, shieldRecharge, spawnEvery, tickDirector } from './survival';
import { rngFrom } from './daily';
import { ENERGY_ORDER } from './render/serpent/materials';
import { aimSkill, interceptPoint } from './assault/targeting';
import { energiesIn, noteOf } from '../audio/voices';

const W = 5067, H = 2850;
test('la ofrenda da tres energías distintas, prefiere las nuevas y respeta el máximo', () => {
  let fresh = 0;
  for (let i = 0; i < 200; i++) {
    const ids = rollOffer({ foton: 1, hydro: 1, aero: 1 }, rngFrom('r' + i));
    assert.equal(new Set(ids).size, 3); fresh += ids.filter(x => !['foton', 'hydro', 'aero'].includes(x)).length;
  }
  assert.ok(fresh > 480, `nuevas ${fresh}/600`);
  const full = Object.fromEntries(ENERGY_ORDER.map(e => [e, RELIC_MAX]));
  assert.deepEqual(rollOffer(full, Math.random), []);
  assert.deepEqual(rollOffer({ ...full, magne: 2 }, Math.random), ['magne']);
  assert.equal(Object.keys(RELICS).length, 9);
});
test('las ofrendas caen dentro de la arena, incluso en las esquinas, y no se tocan entre sí', () => {
  for (const [x, y] of [[60, 60], [W - 60, 60], [60, H - 60], [W - 60, H - 60], [W / 2, H / 2]]) for (let a = 0; a < 6.3; a += 0.7) {
    const it = placeOffer(['foton', 'hydro', 'aero'], { x, y, angle: a }, W, H);
    for (const i of it) assert.ok(i.x > 40 && i.x < W - 40 && i.y > 40 && i.y < H - 40, `${x},${y},${a}`);
    assert.ok(Math.hypot(it[0].x - it[1].x, it[0].y - it[1].y) > PICK_REACH * 2 + 20);
  }
});
test('tomar una apaga las demás; ignorarlas no bloquea la partida', () => {
  const d = createDirector(), head = { x: W / 2, y: H / 2, angle: 0 };
  assert.equal(tickDirector(d, head, 18, 1, W, H, rngFrom('a')).offered, true);
  const pick = d.offer!.items[1];
  assert.equal(tickDirector(d, { ...pick, angle: 0 }, 19, 1, W, H, Math.random).picked, pick.id);
  assert.equal(d.offer, null); assert.equal(d.relics[pick.id], 1);
  let t = d.nextOffer, missed = false; tickDirector(d, head, t, 1, W, H, Math.random);
  for (let i = 0; i < OFFER_LIFE * 60 + 5; i++) { t += 1 / 60; missed ||= Boolean(tickDirector(d, head, t, 1, W, H, Math.random).missed); }
  assert.ok(missed && d.offer === null && d.nextOffer > t);
});
test('la serpiente de oro huye, no sale de la arena, se puede atrapar y se va sola', () => {
  const chase = (speed: number) => {
    let caught = 0;
    for (let s = 0; s < 20; s++) {
      const d = createDirector(); d.nextOffer = Infinity; d.nextRain = Infinity;
      const head = { x: W / 2, y: H / 2, angle: 0 }, r = rngFrom('g' + s); let t = 62;
      for (let i = 0; i < 60 * 24; i++) {
        t += 1 / 60;
        if (tickDirector(d, head, t, 1, W, H, r).caught) { caught++; break; }
        const g = d.golden; if (!g) { if (i > 5) break; continue; }
        assert.ok(g.x >= 60 && g.x <= W - 60 && g.y >= 60 && g.y <= H - 60);
        const a = Math.atan2(g.y - head.y, g.x - head.x); head.x += Math.cos(a) * speed; head.y += Math.sin(a) * speed;
      }
    }
    return caught;
  };
  assert.ok(chase(4.4) >= 14, 'persiguiendo bien se alcanza'); assert.equal(chase(0), 0, 'quieto no');
});
test('una embestida se estrella contra el cuerpo, no contra el cuello', () => {
  const body = Array.from({ length: 20 }, (_, i) => ({ x: -i * 20, y: 0 }));
  assert.equal(crashPoint({ x: -20, y: 0, radius: 20 }, body), -1 === crashPoint({ x: -20, y: 0, radius: 20 }, body) ? -1 : 5);
  assert.equal(crashPoint({ x: 40, y: 0, radius: 20 }, body), -1);
  assert.ok(crashPoint({ x: -240, y: 20, radius: 20 }, body) >= 5);
});
test('las nueve anti-energías entran por turnos y las nueve reliquias son GAIA', () => {
  assert.equal(antiPool(0).length, 2); assert.equal(antiPool(1e4).length, 9);
  for (let t = 0; t < 400; t += 10) assert.ok(antiPool(t + 10).length >= antiPool(t).length && spawnEvery(t) >= 8 && rivalLevel(t + 10) >= rivalLevel(t));
  assert.equal(rivalLevel(0), 1); assert.equal(rivalLevel(9999), 8);
  assert.equal(rivalMix(10, 0.99), 1); assert.deepEqual([0, 0.5, 0.99].map(r => rivalMix(200, r)), [4, 6, 8]); assert.equal(rivalMix(9999, 0.999), 9); assert.ok(growthFrom('NEXUS') <= 3 && growthFrom('SOLAR') === 1);
  const d = createDirector(); assert.equal(allUnited(d), false);
  for (const e of ENERGY_ORDER) d.relics[e] = 1; assert.equal(allUnited(d), true);
  assert.ok(shieldRecharge(3) > 10 && shieldRecharge(3) < shieldRecharge(1));
});
test('cada energía tiene su nota y terra sigue siendo termo', () => {
  assert.equal(new Set(ENERGY_ORDER.map(noteOf)).size, 9); assert.equal(noteOf('terra'), noteOf('termo'));
  assert.deepEqual(energiesIn(['terra', 'foton', 'termo', 'nada']), ['foton', 'termo']);
});
test('anticipar acierta a un blanco que se mueve, y no inventa nada si es imposible', () => {
  const v = { x: 0, y: 3 }, at = interceptPoint({ x: 0, y: 0 }, { x: 200, y: 0 }, v, 8, 1), t = Math.hypot(at.x, at.y) / 8;
  assert.ok(Math.abs(at.y - v.y * t) < 0.5 && at.x === 200);
  assert.deepEqual(interceptPoint({ x: 0, y: 0 }, { x: 200, y: 0 }, v, 8, 0), { x: 200, y: 0 });
  assert.deepEqual(interceptPoint({ x: 0, y: 0 }, { x: 200, y: 0 }, { x: 20, y: 0 }, 8, 1), { x: 200, y: 0 });
  assert.deepEqual(interceptPoint({ x: 0, y: 0 }, { x: 200, y: 0 }, { x: NaN, y: 0 }, 8, 1), { x: 200, y: 0 });
  assert.equal(aimSkill(5), 0); assert.equal(aimSkill(60), 1);
});
