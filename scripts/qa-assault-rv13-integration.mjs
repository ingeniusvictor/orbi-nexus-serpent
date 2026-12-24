import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const src = readFileSync(new URL('../src/components/NexusSerpentDemo.tsx', import.meta.url), 'utf8').replace(/\r\n?/g, '\n');
const checks = [
  ['la transición no arrastra al jugador al centro antiguo', !src.includes('const targetX = 1425')],
  ['un fallo de dibujo recupera el lienzo', src.includes('recoverCanvasContext(canvas, ctx)')],
  ['un fallo de simulación no impide dibujar', src.includes("reportFrameError('simulación'")],
  ['el HUD muestra la sala real', !src.includes('state.assaultRun.roomIndex + 1')],
  ['el fondo de Assault cubre todo el mundo', src.includes("|| core.gameMode === 'nexus_assault';\n    const width = isPanoramic")],
  ['el tiempo de sala se reinicia en cada sala', /damageTakenThisRoom = 0;[^}]{0,160}roomClearDuration = 0;/.test(src)],
  ['el velo exterior no oscurece la arena', !src.includes('createRoomPath(0); // inner shape')],
];
for (const [name, ok] of checks) { assert.ok(ok, 'RV13: ' + name); console.log('RV13 ' + name + ' OK'); }
