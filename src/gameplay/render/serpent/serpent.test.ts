import test from 'node:test';
import assert from 'node:assert/strict';
import { evolutionOf, resolveEvolution } from '../../evolution';
import { buildSpine, serpentAnatomy, TrailChain, widthAt } from './anatomy';
import { blackoutMaterial, energyMaterial, ENERGY_ORDER } from './materials';

const assault = (elements: string[], gaiaSeals: string[] = []) => evolutionOf({
  gameMode: 'nexus_assault', player: {}, assaultRun: { modules: elements.map(element => ({ element })), gaiaSeals }
});

test('Assault: cada energía nueva sube una etapa y las nueve despiertan a GAIA', () => {
  ENERGY_ORDER.forEach((_, i) => {
    const evo = assault(ENERGY_ORDER.slice(0, i + 1));
    assert.equal(evo.stage, i + 1);
    assert.equal(evo.isGaia, i === 8);
  });
});
test('Assault: repetir un núcleo no evoluciona y un sello sí cuenta', () => {
  assert.equal(assault(['foton', 'foton', 'foton']).stage, 1);
  assert.equal(assault(['foton'], ['hydro']).stage, 2);
  assert.equal(assault(ENERGY_ORDER.slice(0, 8), ['quantum']).isGaia, true);
  assert.equal(assault(['termo', 'terra']).stage, 1);
});
test('todos los modos empiezan en E1 y terminan en GAIA pasando por E8', () => {
  for (const mode of ['red_vital', 'survival_nexus', 'nexus_assault', 'vital_flow'] as const) {
    assert.equal(resolveEvolution(mode, 0).stage, 1);
    const seen = new Set(Array.from({ length: 400 }, (_, v) => resolveEvolution(mode, v).stage));
    assert.deepEqual([...seen], [1, 2, 3, 4, 5, 6, 7, 8, 9]);
    assert.equal(resolveEvolution(mode, 9999).label.startsWith('GAIA'), true);
  }
});
test('la anatomía depende solo de la etapa y crece siempre', () => {
  assert.equal(serpentAnatomy.length, 1);
  for (let s = 2; s <= 9; s++) {
    assert.ok(serpentAnatomy(s).halfWidth > serpentAnatomy(s - 1).halfWidth);
    assert.ok(serpentAnatomy(s).headLength > serpentAnatomy(s - 1).headLength);
  }
  assert.equal(serpentAnatomy(NaN).stage, 1);
  assert.equal(serpentAnatomy(99).stage, 9);
});
test('la columna es continua, ignora puntos corruptos y afila la cola', () => {
  const pts = Array.from({ length: 30 }, (_, i) => ({ x: -i * 14, y: Math.sin(i) * 12 }));
  const spine = buildSpine([...pts.slice(0, 9), { x: NaN, y: 3 }, ...pts.slice(9)], 4);
  assert.ok(spine.length > 90);
  for (let i = 1; i < spine.length; i++) assert.ok(Math.hypot(spine[i].x - spine[i - 1].x, spine[i].y - spine[i - 1].y) <= 4.01);
  assert.equal(buildSpine([{ x: 1, y: 1 }], 4).length, 0);
  assert.equal(buildSpine([{ x: 1, y: 1 }, { x: 1, y: 1 }], 4).length, 1);
  assert.ok(widthAt(1) < 0.15 && widthAt(0.3) === 1);
});
test('la cadena de un Blackout sigue a su cabeza sin estirarse', () => {
  const c = new TrailChain(9, 10);
  for (let i = 0; i < 200; i++) c.update(i * 3, Math.sin(i / 9) * 60, i / 60, 0);
  for (let i = 1; i < c.points.length; i++) assert.ok(Math.hypot(c.points[i].x - c.points[i - 1].x, c.points[i].y - c.points[i - 1].y) <= 10.01);
  c.update(4000, 4000, 1); // teletransporte: se rearma junto a la cabeza
  assert.ok(Math.hypot(c.points[8].x - 4000, c.points[8].y - 4000) < 81);
});
test('colores: Terra es Termo y las grietas oscuras se aclaran', () => {
  assert.equal(energyMaterial('TERRA').id, 'termo');
  assert.equal(energyMaterial('Foton').id, 'foton');
  assert.ok(Math.max(...blackoutMaterial('#6B3A1F').hot) >= 199);
});
