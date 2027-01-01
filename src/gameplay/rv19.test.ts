import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { LESSONS, learnedNow, nextLesson, parseLearned, type CoachFacts } from './coach';
import { plain, say } from '../components/shell/voice';
const f = (o: Partial<CoachFacts>): CoachFacts => ({ mode: 'nexus_assault', touch: true, travelled: 0, foes: 0, nearest: Infinity, abilityReady: true, abilityUses: 0, worlds: 0, bridges: 0, kills: 0, cercos: 0, body: 10, room: 1, lit: 0, picks: 0, offer: false, nodeAttacked: false, eaten: 0, ...o });
test('las ayudas salen de a una, en orden, y solo cuando hacen falta', () => {
  assert.equal(nextLesson(f({}), [], [])?.id, 'a_move');
  assert.equal(nextLesson(f({ travelled: 400 }), ['a_move'], [])?.id, undefined, 'sin rivales no se habla de disparar');
  assert.equal(nextLesson(f({ travelled: 400, foes: 3 }), ['a_move'], [])?.id, 'a_shoot');
  assert.equal(nextLesson(f({ travelled: 400, foes: 3, kills: 2, nearest: 900 }), ['a_move', 'a_shoot'], []), null);
  assert.equal(nextLesson(f({ travelled: 400, foes: 3, kills: 2, nearest: 200 }), ['a_move', 'a_shoot'], [])?.id, 'a_pulse');
  assert.equal(nextLesson(f({ foes: 3, kills: 2, nearest: 200, room: 2, body: 20 }), ['a_move', 'a_shoot', 'a_pulse'], [])?.id, 'a_ring');
});
test('lo aprendido no vuelve y lo ignorado se calla en esa partida', () => {
  assert.deepEqual(learnedNow(f({ travelled: 300, kills: 1 }), []), ['a_move', 'a_shoot']);
  assert.equal(nextLesson(f({}), [], ['a_move']), null);
  assert.deepEqual(parseLearned('["a_move","inventada"]'), ['a_move']); assert.deepEqual(parseLearned('roto'), []);
  for (const l of LESSONS) assert.ok(l.text.length <= 62 && (l.keys ?? '').length <= 62, l.id);
});
test('el juego habla claro: sin avisos técnicos ni inglés', () => {
  assert.equal(say('RENDIMIENTO ADAPTADO: CALIDAD MÍNIMA'), null);
  assert.equal(say('NEXUS SANCTUARY'), 'Santuario'); assert.equal(say('EVOLUCIÓN ENERGÉTICA: E4'), '¡Evolucionaste a E4!');
  assert.equal(say('MEMORIA RECUPERADA · LA PRIMERA LÍNEA'), 'Nueva memoria: La primera línea'); assert.equal(say('GAIA'), 'GAIA');
  assert.equal(plain('RECONEXIÓN: +17 HP (20%)'), '+17 VIDA'); assert.equal(plain('SALA 2 ESTABILIZADA'), '');
  assert.equal(plain('45 TAIL STRIKE'), '45 COLETAZO'); assert.equal(plain('+12 HP'), '+12 VIDA');
});
test('ninguna pantalla del jugador conserva aspecto de laboratorio', () => {
  const shell = ['Home', 'Hangar', 'EndScreen', 'InGame', 'Cover'].map(n => readFileSync(new URL(`../components/shell/${n}.tsx`, import.meta.url), 'utf8')).join('');
  const main = readFileSync(new URL('../components/NexusSerpentDemo.tsx', import.meta.url), 'utf8');
  for (const s of ['Demo Candidate', 'Demo Lab', 'MÓDULO DE ENTRENAMIENTO', 'Sincronizando', 'PRÓXIMAMENTE', 'PROTOCOLO JUGABLE', 'Roguelite experimental']) assert.ok(!shell.includes(s) && !main.includes(s), s);
  assert.ok(shell.includes('Victor Marcel León Pacheco') && shell.includes('© 2026 ORBI Ecosystem SpA'));
});
test('la app Android conserva paquete, versión y permisos mínimos', () => {
  const man = readFileSync(new URL('../../android/AndroidManifest.template.xml', import.meta.url), 'utf8');
  assert.ok(man.includes('package="com.orbiecosystem.nexusserpent"') && man.includes('android:targetSdkVersion="36"'));
  assert.deepEqual([...man.matchAll(/uses-permission android:name="([^"]+)"/g)].map(m => m[1]), ['android.permission.VIBRATE', 'android.permission.INTERNET'], 'vibrar y el duelo en línea; nada más');
  const v = JSON.parse(readFileSync(new URL('../../version.json', import.meta.url), 'utf8')); assert.ok(Number.isInteger(v.code) && v.code >= 1);
});
import { cardInfo } from '../components/shell/cardText';
test('las cartas se leen rápido y conservan los números', () => {
  const c = cardInfo({ id: 'upg_foton', title: 'MEJORAR NÚCLEO FOTON', description: 'Potencia tus ráfagas de luz Foton. +1 Nivel, +18% daño, +4% rango, cooldown reducido.' });
  assert.equal(c.title, 'Foton más fuerte'); assert.match(c.text, /^Sube de nivel: \+18\u00a0% daño, \+4\u00a0% rango, recarga más rápida\.$/);
  assert.equal(cardInfo({ id: 'stat_heal', title: '', description: 'Restaura de inmediato +45 HP a tu núcleo Orbi.' }).text, 'Recuperas 45 de vida ahora.');
  assert.equal(cardInfo({ id: 'add_quantum', title: 'AÑADIR NÚCLEO QUANTUM', description: '' }).title, 'Núcleo Quantum');
});
