import test from 'node:test';
import assert from 'node:assert/strict';
import { breakFeast, createFeast, feastMultiplier, FEAST_WINDOW, feed, isPrey, shootable, tickFeast } from './feast';
import { classifyFormation, createFormationState, tickFormation } from './assault/formations';
import { hatch, HATCHLING_LIFE, MAX_HATCHLINGS, updateHatchlings, type Hatchling } from './assault/hatchlings';
import { createRush, RUSH, tickRush } from './assault/bossRush';
import { isPortalRoom, placeHole, pull, snapHeading, universeActive } from './multiverse';
import { MEMORIES, parseCodex, unlockMemory, emptyCodex } from './codex';

test('presa: comunes al 35 %, élites al 18 %, nunca jefes, santuarios ni portales', () => {
  assert.equal(isPrey({ health: 35, maxHealth: 100 }), true);
  assert.equal(isPrey({ health: 36, maxHealth: 100 }), false);
  assert.equal(isPrey({ health: 30, maxHealth: 100, isElite: true }), false);
  assert.equal(isPrey({ health: 1, maxHealth: 100, isBoss: true }), false);
  assert.equal(isPrey({ health: 1, maxHealth: 100, archetype: 'rest_beacon' }), false);
  assert.equal(isPrey({ health: 1, maxHealth: 100, spawnPortalTimer: 5 }), false);
  assert.equal(isPrey({ health: 0, maxHealth: 100 }), false);
});
test('una presa ignorada vuelve a ser blanco: la sala siempre se puede terminar', () => {
  const prey = { health: 5, maxHealth: 100, weakFrames: 0 };
  assert.equal(shootable([prey]).length, 0);
  prey.weakFrames = FEAST_WINDOW + 1;
  assert.equal(shootable([prey]).length, 1);
});
test('la racha crece, caduca y un golpe la parte por la mitad', () => {
  let f = createFeast();
  for (let i = 0; i < 6; i++) f = feed(f, 'devour');
  assert.deepEqual([f.streak, f.best, f.devoured], [12, 12, 6]);
  assert.equal(breakFeast(f).streak, 6);
  assert.equal(feed(f, 'graze').streak, 12);
  assert.equal(feastMultiplier(12), 2);
  assert.equal(feastMultiplier(9999), 3);
  for (let i = 0; i < 400; i++) f = tickFeast(f, 1);
  assert.deepEqual([f.streak, f.best], [0, 12]);
});
const ring = (n: number, r: number, turns: number) => Array.from({ length: n }, (_, i) => ({ x: Math.cos(i / n * turns * 2 * Math.PI) * r, y: Math.sin(i / n * turns * 2 * Math.PI) * r }));
test('las posturas se reconocen y exigen sostenerse', () => {
  const line = Array.from({ length: 24 }, (_, i) => ({ x: -i * 14, y: 0 }));
  assert.equal(classifyFormation(line[0], line), 'lanza');
  assert.equal(classifyFormation(ring(30, 45, 1.6)[0], ring(30, 45, 1.6)), 'espiral');
  assert.equal(classifyFormation(ring(30, 150, 0.5)[0], ring(30, 150, 0.5)), 'arco');
  assert.equal(classifyFormation(line[0], line.slice(0, 5)), 'libre');
  assert.equal(classifyFormation({ x: NaN, y: 0 }, line), 'libre');
  let s = createFormationState();
  for (let i = 0; i < 10; i++) s = tickFormation(s, 'lanza', 1);
  assert.equal(s.active, 'libre');
  for (let i = 0; i < 10; i++) s = tickFormation(s, 'lanza', 1);
  assert.equal(s.active, 'lanza');
});
test('las crías tienen cupo, muerden y se despiden', () => {
  let list: Hatchling[] = [];
  for (let i = 0; i < 9; i++) list = hatch(list, 0, 0, 'foton');
  assert.equal(list.length, MAX_HATCHLINGS);
  let bites = 0;
  const foe = { id: 'a', x: 120, y: 0, radius: 12, health: 10 };
  for (let i = 0; i < 240; i++) list = updateHatchlings(list, { x: 0, y: 0 }, [foe], 1, i / 60, () => { bites++; });
  assert.ok(bites > 3);
  for (let i = 0; i < HATCHLING_LIFE; i++) list = updateHatchlings(list, { x: 0, y: 0 }, [], 1, i / 60, () => {});
  assert.equal(list.length, 0);
});
test('la embestida avisa, fija el rumbo, carga y deja aturdido al jefe', () => {
  let r = createRush(); const seen: string[] = [];
  let aimX = 0;
  for (let i = 0; i < RUSH.every + RUSH.aim + RUSH.rush + RUSH.stunned + 5; i++) {
    r = tickRush(r, r.phase === 'aim' && r.timer < 20 ? -1 : 1, 0, 1, false);
    if (seen[seen.length - 1] !== r.phase) seen.push(r.phase);
    if (r.phase === 'rush') aimX = r.x;
  }
  assert.deepEqual(seen, ['idle', 'aim', 'rush', 'stunned', 'idle']);
  assert.equal(aimX, 1, 'moverse al final del aviso permite esquivar');
});
test('multiverso: nada antes de vencer la sala 25', () => {
  for (let r = 1; r < 25; r++) assert.equal(isPortalRoom(r), false);
  assert.deepEqual([25, 26, 30, 35].map(isPortalRoom), [true, false, true, true]);
  assert.equal(universeActive(25, 'eco'), null);
  assert.equal(universeActive(26, 'eco')?.id, 'eco');
  assert.equal(universeActive(26, undefined), null);
  assert.equal(snapHeading(0.6), 0);
  assert.equal(snapHeading(1.2), Math.PI / 2);
});
test('el agujero nace lejos del jugador y solo atrae dentro de su alcance', () => {
  for (const p of [{ x: 300, y: 300 }, { x: 2533, y: 1425 }, { x: 4800, y: 2600 }]) {
    const h = placeHole(p, 5067, 2850);
    assert.ok(Math.hypot(h.x - p.x, h.y - p.y) > h.radius * 5);
    assert.ok(h.x > 0 && h.x < 5067 && h.y > 0 && h.y < 2850);
  }
  const h = { x: 0, y: 0, radius: 46, reach: 620 };
  assert.deepEqual(pull(h, 700, 0, 3), { x: 0, y: 0, inside: false });
  assert.ok(pull(h, 200, 0, 3).x < 0);
  assert.equal(pull(h, 10, 0, 3).inside, true);
});
test('el códice sobrevive a datos dañados y no repite memorias', () => {
  assert.equal(MEMORIES.length, 9);
  assert.deepEqual(parseCodex('{{'), emptyCodex());
  assert.deepEqual(parseCodex('{"memories":[3,3,"x",44,1],"universes":["eco","zzz"],"bestRoom":-4,"devoured":7.9}'),
    { ...emptyCodex(), memories: [1, 3], universes: ['eco'], devoured: 7 });
  const a = unlockMemory(emptyCodex(), 2);
  assert.equal(a.fresh?.title, MEMORIES[1].title);
  assert.equal(unlockMemory(a.codex, 2).fresh, null);
  assert.deepEqual(unlockMemory(a.codex, 6).codex.memories, [1, 2, 3, 4, 5, 6]);
});
