import test from 'node:test';
import assert from 'node:assert/strict';
import { createFrameErrorReporter, recoverCanvasContext } from './frameGuard';
import { offscreenMarkers, shakeOffset, tileStar } from './viewSpace';

const view = { centerX: 3000, centerY: 1400, width: 1600, height: 900 };

test('recupera el contexto con reset() cuando existe', () => {
  let resets = 0;
  const mode = recoverCanvasContext({ width: 800 }, { reset: () => { resets++; }, setTransform: () => {} });
  assert.equal(mode, 'reset');
  assert.equal(resets, 1);
});

test('en navegadores antiguos reasigna el ancho y la matriz', () => {
  let assigned = 0; let matrix: number[] = [];
  const canvas = { get width() { return 800; }, set width(_v: number) { assigned++; } };
  assert.equal(recoverCanvasContext(canvas, { setTransform: (...m) => { matrix = m; } }), 'resize');
  assert.equal(assigned, 1);
  assert.deepEqual(matrix, [1, 0, 0, 1, 0, 0]);
});

test('no inunda la consola con el mismo error, pero sí avisa de uno distinto', () => {
  let t = 0; let logs = 0;
  const report = createFrameErrorReporter(() => { logs++; }, () => t, 5000);
  for (let i = 0; i < 300; i++) { t += 16; report('dibujo', new Error('radio negativo')); }
  assert.equal(logs, 1);
  report('dibujo', new Error('otro'));
  assert.equal(logs, 2);
  t += 6000; report('dibujo', new Error('radio negativo'));
  assert.equal(logs, 3);
});

test('las estrellas cubren la vista en cualquier punto del mundo, también en la mitad derecha', () => {
  for (const centerX of [0, 1425, 2533, 5066]) {
    const v = { ...view, centerX };
    let inside = 0;
    for (let i = 0; i < 180; i++) {
      const star = { x: (i * 997) % 5066, y: (i * 613) % 2850 };
      for (const p of tileStar(star, v, 0.14, 1700, 1100)) {
        assert.ok(p.x >= centerX - 800 && p.x < centerX + 800 && p.y >= 950 && p.y < 1850);
        inside++;
      }
    }
    assert.ok(inside > 80, `solo ${inside} estrellas en x=${centerX}`);
  }
});

test('avisa de hostiles fuera de pantalla, no de los visibles, con el jefe primero', () => {
  const marks = offscreenMarkers([
    { x: 3100, y: 1400 }, { x: 4200, y: 1400 }, { x: 3000, y: -400, isBoss: true }, { x: NaN, y: 0 }
  ], view, 1, 1600, 900);
  assert.equal(marks.length, 2);
  assert.equal(marks[0].boss, true);
  assert.ok(marks[0].y < 450);
  assert.ok(marks[1].x > 800);
  assert.equal(offscreenMarkers(Array.from({ length: 30 }, (_, i) => ({ x: 9000 + i, y: 0 })), view, 1, 1600, 900).length, 6);
});

test('la sacudida es acotada, termina y respeta movimiento reducido', () => {
  const s = shakeOffset(24, 50, 3, false);
  assert.ok(Math.hypot(s.x, s.y) <= 17);
  assert.deepEqual(shakeOffset(0, 10, 3, false), { x: 0, y: 0 });
  assert.deepEqual(shakeOffset(24, 10, 3, true), { x: 0, y: 0 });
});
