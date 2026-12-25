import test from 'node:test';
import assert from 'node:assert/strict';
import { addLantern, choosePortals, inLight, LANTERN_REACH, linkPairs, MAX_LANTERNS, MAX_REFLECTED, reflectFoes, universeActive, UNIVERSES, type Lantern } from './multiverse';
import { UNIVERSE_MEMORIES, parseCodex } from './codex';
import { dragStick, phoneMode, phoneZoom, swipeDirection, type Stick } from '../platform/phone';
import { rngFrom } from './daily';
import { placeOffer } from './survival';

test('cada universo tiene ley, regalo y memoria, y los nuevos tampoco existen antes de la sala 26', () => {
  assert.equal(Object.keys(UNIVERSES).length, 5);
  assert.deepEqual(Object.keys(UNIVERSE_MEMORIES).sort(), Object.keys(UNIVERSES).sort());
  for (const id of ['penumbra', 'espejo'] as const) { assert.equal(universeActive(25, id), null); assert.equal(universeActive(26, id)?.id, id); }
  assert.deepEqual(parseCodex('{"universes":["espejo","penumbra"]}').universes, ['espejo', 'penumbra']);
});
test('los portales ofrecen tres distintos, sin repetir el actual y con preferencia por lo no visitado', () => {
  let fresh = 0;
  for (let i = 0; i < 200; i++) {
    const p = choosePortals('eco', ['memoria', 'singularidad', 'eco'], rngFrom('p' + i));
    assert.equal(new Set(p).size, 3); assert.ok(!p.includes('eco')); fresh += Number(p.includes('penumbra')) + Number(p.includes('espejo'));
  }
  assert.ok(fresh > 340);
});
test('los faroles tienen tope y su luz tiene borde', () => {
  let l: Lantern[] = []; for (let i = 0; i < 20; i++) l = addLantern(l, i * 1000, 0);
  assert.equal(l.length, MAX_LANTERNS); assert.equal(inLight(l, 19000 + LANTERN_REACH - 1, 0), true); assert.equal(inLight(l, 500, 0), false);
});
const foe = (id: string, o = {}) => ({ id, x: 100, y: 200, vx: 1, vy: 2, health: 50, maxHealth: 50, parts: { a: 1 }, ...o });
test('el espejo duplica una sola vez, nunca jefes ni santuarios, y con tope', () => {
  const first = reflectFoes([foe('a'), foe('jefe', { isBoss: true }), foe('santuario', { archetype: 'rest_beacon' })], 1000, 600);
  assert.equal(first.foes.length, 4); assert.deepEqual([first.foes[3].x, first.foes[3].y], [900, 400]);
  assert.notEqual(first.foes[0].parts, first.foes[3].parts);
  assert.equal(reflectFoes(first.foes, 1000, 600).pairs.length, 0);
  assert.equal(reflectFoes(Array.from({ length: 20 }, (_, i) => foe('x' + i)), 1000, 600).foes.length, MAX_REFLECTED);
});
test('herir a uno hiere a los dos, y si uno cae arrastra al otro: la sala siempre termina', () => {
  const { pairs } = reflectFoes([foe('a')], 1000, 600); pairs[0].a.health = 20;
  let r = linkPairs(pairs); assert.equal(pairs[0].b.health, 20); assert.equal(r.fall.length, 0);
  pairs[0].b.health = 0; r = linkPairs(r.alive); assert.deepEqual(r.fall, [pairs[0].a]); assert.equal(r.alive.length, 0);
});
test('teléfono: orientación, cámara y controles', () => {
  assert.equal(phoneMode(390, 844), 'portrait'); assert.equal(phoneMode(844, 390), 'landscape');
  assert.equal(phoneMode(1600, 900), 'none'); assert.equal(phoneMode(820, 1180), 'none');
  assert.equal(phoneZoom(1600, 900), 1); assert.ok(390 / phoneZoom(390, 844) >= 555);
  const s: Stick = { active: true, startX: 100, startY: 100, curX: 100, curY: 100, angle: 0 };
  assert.equal(dragStick(s, 104, 100), null); assert.equal(dragStick(s, 300, 100), 0);
  assert.ok(Math.hypot(300 - s.startX, 100 - s.startY) <= 38.01, 'la base sigue al dedo');
  assert.ok(Math.abs(dragStick(s, 240, 100)! - Math.PI) < 1e-9, 'media vuelta con un gesto corto');
  const w: Stick = { active: true, startX: 0, startY: 0, curX: 0, curY: 0, angle: 0 };
  assert.equal(swipeDirection(w, 10, 4), null); assert.deepEqual(swipeDirection(w, 20, 4), { x: 1, y: 0 }); assert.deepEqual(swipeDirection(w, 22, -30), { x: 0, y: -1 });
});
test('en un teléfono horizontal las tres ofrendas caben en la franja visible y siguen separadas', () => {
  for (let i = 0; i < 24; i++) {
    const it = placeOffer(['foton', 'hydro', 'aero'], { x: 1500, y: 1200, angle: i * Math.PI / 12 }, 3000, 2400, 260, 150);
    for (const o of it) assert.ok(Math.abs(o.y - 1200) <= 150.01);
    for (let a = 0; a < 3; a++) for (let b = a + 1; b < 3; b++) assert.ok(Math.hypot(it[a].x - it[b].x, it[a].y - it[b].y) > 110, `ángulo ${i}`);
  }
});
