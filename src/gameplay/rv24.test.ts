import test from 'node:test';
import assert from 'node:assert/strict';
import { ALL_BONUS, createPath, duelXp, emptyRun, finish, finishDaily, finishOnline, LEGS, levelOf, MISSIONS, missionsFor, need, nextReward, openDay, owns, parsePath, progress, REWARDS, runXp, titleOf, TOP_LEVEL, totalFor, wear, type Mode, type Run } from './path';
import { FIRST_GUARD, FIRST_RIFTS, isRiftRoom, RIFT_FIRST_ROOM } from './assault/rifts';
const days = Array.from({ length: 400 }, (_, i) => new Date(Date.UTC(2027, 0, 1 + i)).toISOString().slice(0, 10));
const run = (mode: Mode, o: Partial<Run> = {}): Run => ({ ...emptyRun(mode), seconds: 200, ...o });
/** Partidas típicas de alguien que juega normal. */
const TYPICAL: Run[] = [run('nexus_assault', { seconds: 280, kills: 62, rooms: 6, rifts: 2, loops: 2, stage: 5 }), run('demo', { seconds: 260, nodes: 5, stage: 4 }), run('infinite', { seconds: 170, kills: 9, planted: 12, stage: 5 }), run('vital_flow', { seconds: 190, eaten: 48, worlds: 3, stage: 5 })];

test('los niveles crecen parejo y el tope no se pasa', () => {
  let last = 0; for (let l = 1; l < TOP_LEVEL; l++) { assert.ok(need(l) > last); last = need(l); assert.equal(levelOf(totalFor(l)).level, l); assert.equal(levelOf(totalFor(l + 1) - 1).level, l); }
  assert.equal(levelOf(1e9).level, TOP_LEVEL); assert.ok(levelOf(1e9).top); assert.equal(levelOf(-5).level, 1); assert.equal(nextReward(TOP_LEVEL), null);
});
test('hay un premio por nivel: título, estela y aura por cada energía y GAIA al final', () => {
  assert.equal(REWARDS.length, TOP_LEVEL); assert.deepEqual(REWARDS.map(r => r.level), Array.from({ length: TOP_LEVEL }, (_, i) => i + 1)); assert.equal(new Set(REWARDS.map(r => r.kind + r.leg)).size, TOP_LEVEL);
  for (const leg of LEGS) assert.equal(REWARDS.filter(r => r.leg === leg).length, 3); assert.equal(REWARDS[29].name, 'Aura GAIA'); assert.equal(REWARDS[16].name, 'Estela Aton');
});
test('la primera partida que llega a la Fisura ya sube de nivel y estrena estela', () => {
  const p = openDay(createPath(), days[0]), g = finish(p, [], run('nexus_assault', { seconds: 85, kills: 14, rooms: 2, rifts: 1, stage: 3 })); assert.equal(g.from, 1); assert.ok(g.to >= 2, String(g.xp)); assert.equal(p.wear.trail, 'foton'); assert.equal(titleOf(p), 'Cría');
});
test('los cuatro modos y el duelo pagan parecido', () => {
  const xs = TYPICAL.map(runXp); for (const x of xs) assert.ok(x >= 75 && x <= 190, xs.join()); assert.ok(duelXp({ crashes: 4, won: true }) >= 60 && duelXp({ crashes: 999, won: true }) <= 150);
  assert.equal(runXp(run('demo', { seconds: 4, nodes: 9 })), 0); assert.ok(runXp(run('infinite', { seconds: 5e5, kills: 1e6 })) <= 560); assert.ok(runXp(run('vital_flow', { seconds: 900 })) < 140, 'estar quieto casi no suma');
});
test('misiones: tres al día, distintas, de tres modos, y todas salen alguna vez', () => {
  const seen = new Set<string>(); for (const online of [true, false]) for (const d of days) { const m = missionsFor(d, online); assert.equal(m.length, 3); assert.equal(new Set(m.map(x => x.id)).size, 3); assert.equal(new Set(m.map(x => x.mode)).size, 3); assert.equal(m[0].mode, 'nexus_assault'); if (!online) assert.ok(!m.some(x => x.mode === 'duel')); assert.deepEqual(m, missionsFor(d, online)); m.forEach(x => seen.add(x.id)); }
  assert.deepEqual([...seen].sort(), MISSIONS.map(m => m.id).sort());
  for (const m of MISSIONS) assert.ok(m.text.length < 42 && m.xp >= 50);
});
test('las misiones se cumplen sumando el día, o de una vez cuando lo dicen', () => {
  const kills = MISSIONS.find(m => m.id === 'kills')!, stage = MISSIONS.find(m => m.id === 'stage')!, any = MISSIONS.find(m => m.id === 'runs')!, list = [kills, stage, any], p = openDay(createPath(), days[0]);
  let g = finish(p, list, run('nexus_assault', { kills: 25, stage: 3 })); assert.equal(g.missions.length, 0); g = finish(p, list, run('demo', { stage: 9 })); assert.equal(g.missions.length, 0, 'otro modo no cuenta'); g = finish(p, list, run('nexus_assault', { kills: 20, stage: 4 })); assert.equal(g.missions.length, 3); assert.ok(g.all);
  assert.equal(g.xp, runXp(run('nexus_assault', { kills: 20, stage: 4 })) + 70 + 70 + 60 + ALL_BONUS); g = finish(p, list, run('nexus_assault', { kills: 90, stage: 8 })); assert.equal(g.missions.length, 0, 'se pagan una sola vez'); assert.ok(!g.all);
  openDay(p, days[1]); assert.deepEqual(p.paid, []); assert.equal(progress(p, kills, null), 0);
});
test('revivir y volver a caer no cobra dos veces', () => {
  const kills = MISSIONS.find(m => m.id === 'kills')!, runs = MISSIONS.find(m => m.id === 'runs')!, a = run('nexus_assault', { kills: 30, rooms: 4 }), b = run('nexus_assault', { seconds: 320, kills: 38, rooms: 5 }), p = openDay(createPath(), days[0]); finish(p, [kills, runs], a); finish(p, [kills, runs], b, a);
  assert.equal(p.xp, runXp(b)); assert.equal(p.got.kills, 38); assert.equal(p.got.runs, 1); assert.equal(progress(p, kills, run('nexus_assault', { kills: 39 }), b), 39);
});
test('desafío y duelo cumplen sus misiones', () => {
  const daily = MISSIONS.find(m => m.id === 'daily')!, duel = MISSIONS.find(m => m.id === 'duel')!, p = openDay(createPath(), days[0]); finishDaily(p, [daily]); assert.equal(finish(p, [daily], run('nexus_assault')).missions.length, 1); assert.equal(finishOnline(p, [duel], { crashes: 2, won: false }).missions.length, 1);
});
test('solo se usa lo ganado y los datos dañados se reparan', () => {
  const p = createPath(); assert.ok(!wear(p, 'aura', 'gaia')); assert.equal(p.wear.aura, null); p.xp = totalFor(TOP_LEVEL); assert.ok(wear(p, 'aura', 'gaia')); assert.ok(wear(p, 'title', 'gaia')); assert.equal(titleOf(p), 'GAIA'); assert.ok(wear(p, 'aura', 'gaia')); assert.equal(p.wear.aura, null, 'otro toque lo quita');
  const back = parsePath(JSON.stringify({ ...p, wear: { title: 'gaia', trail: 'aton', aura: 'hydro' } })); assert.deepEqual(back.wear, { title: 'gaia', trail: 'aton', aura: 'hydro' });
  const cheat = parsePath(JSON.stringify({ xp: 10, wear: { title: 'gaia', trail: 'gaia', aura: 'gaia' } })); assert.deepEqual(cheat.wear, { title: 'foton', trail: null, aura: null });
  for (const bad of ['', '{', 'null', '[]', '7', '{"xp":"x","got":5,"paid":9,"wear":3}', '{"xp":-4,"got":{"nada":3},"paid":["nada"]}']) { const q = parsePath(bad); assert.equal(q.xp, 0); assert.deepEqual(q.paid, []); assert.deepEqual(q.got, {}); assert.equal(owns(q, 'title', 'foton'), true); }
});
test('quien ya jugaba parte con lo suyo reconocido, sin regalarle el camino', () => {
  assert.equal(parsePath(null).xp, 0); const some = parsePath(null, { plays: 10, goals: 6, rifts: 4 }), lots = parsePath(null, { plays: 900, goals: 27, rifts: 200 }); assert.ok(levelOf(some.xp).level >= 4); assert.ok(levelOf(lots.xp).level <= 8); assert.ok(some.wear.trail); assert.equal(lots.shown, levelOf(lots.xp).level);
});
test('el camino completo toma semanas de juego normal, no meses ni una tarde', () => {
  const p = createPath(); let d = 0; while (levelOf(p.xp).level < TOP_LEVEL) { openDay(p, days[d]); const list = missionsFor(days[d], true); for (const r of [TYPICAL[0], TYPICAL[1 + (d % 3)]]) finish(p, list, r); if (d % 3 === 0) finishOnline(p, list, { crashes: 3, won: false }); d++; } console.log('días con dos o tres partidas diarias:', d); assert.ok(d >= 14 && d <= 45, String(d));
});
test('la primera Fisura de alguien nuevo es fácil de entender', () => { assert.deepEqual(FIRST_RIFTS, ['retro', 'anime']); assert.ok(isRiftRoom(RIFT_FIRST_ROOM)); assert.equal(FIRST_GUARD, 0.5); });
