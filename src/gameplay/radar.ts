/** RV-20 — Qué muestra el radar. Reglas puras: el dibujo vive en components/shell/Radar.tsx. */
import { css, energyMaterial } from './render/serpent/materials';
import type { Rift } from './assault/rifts';
import type { Director } from './survival';
import { WORLDS } from './vital/sim';
import { reach, type Field } from './worldField';
export type Dot = { x: number; y: number; c: string; r: number; k?: 'foe' | 'boss' | 'goal' | 'zone'; blink?: boolean };
export const RADAR_RANGE = { nexus_assault: 1250, demo: 2100, infinite: 1500 } as Record<string, number>;
/** Lo que importa en cada modo: rivales, jefes y objetivos. */
export function radarDots(core: any, mode: string): Dot[] {
  const d: Dot[] = [];
  // RV-21: los mundos sueltos se ven como manchas de su color; `r` va en unidades de la arena.
  if (mode === 'infinite' || mode === 'demo') for (const p of (core.field as Field | undefined)?.patches ?? []) if (!p.fade) d.push({ x: p.x, y: p.y, c: WORLDS[p.world].color, r: reach(p), k: 'zone' });
  const rift = mode === 'nexus_assault' ? core.rift as Rift | null | undefined : null;
  if (rift) { for (const f of rift.foes) d.push({ x: f.x, y: f.y, c: f.mark === 'prey' ? '#5dff9b' : '#ff6b6b', r: 3, k: 'foe' }); for (const t of rift.things) d.push({ x: t.x, y: t.y, c: t.kind === 'black' || t.kind === 'shard' ? '#ff2f6d' : '#ffe04d', r: 3.6, k: 'goal' }); for (const c of rift.chicks) if (!c.follow) d.push({ x: c.x, y: c.y, c: '#ffffff', r: 2.8, k: 'goal' }); if (rift.id === 'magma') d.push({ x: rift.goalIsle.x, y: rift.goalIsle.y, c: '#8df4ff', r: 5, k: 'goal', blink: true }); }
  if (mode === 'nexus_assault') { for (const p of (core.field as Field | undefined)?.patches ?? []) if (!p.fade) d.push({ x: p.x, y: p.y, c: WORLDS[p.world].color, r: reach(p), k: 'zone' }); for (const e of core.assaultRun?.enemies ?? []) if (e.health > 0) d.push(e.archetype === 'rest_beacon' ? { x: e.x, y: e.y, c: '#6dffc4', r: 4, k: 'goal' } : { x: e.x, y: e.y, c: e.isBoss ? '#ff2f6d' : e.isElite ? '#ffb13d' : '#ff6b6b', r: e.isBoss ? 5.5 : e.isElite ? 3.8 : 2.8, k: e.isBoss ? 'boss' : 'foe' }); for (const p of core.assaultRun?.pickups ?? []) d.push({ x: p.x, y: p.y, c: '#ffe04d', r: 2.6, k: 'goal' }); }
  if (mode === 'infinite') { for (const q of core.survival?.antiSerpents ?? []) if (q.alive) d.push({ x: q.x, y: q.y, c: q.isAlpha ? '#ff2f6d' : '#ff6b6b', r: q.isAlpha ? 5.5 : 3, k: q.isAlpha ? 'boss' : 'foe' }); const dir = core.survival?.director as Director | undefined; for (const o of dir?.offer?.items ?? []) d.push({ x: o.x, y: o.y, c: '#ffe04d', r: 4, k: 'goal', blink: true }); if (dir?.golden) d.push({ x: dir.golden.x, y: dir.golden.y, c: '#fff1a0', r: 4.6, k: 'goal', blink: true }); }
  if (mode === 'demo') { for (const n of core.vitalNet?.nodes ?? []) d.push({ x: n.x, y: n.y, c: n.attackedBy ? '#ff2f6d' : n.lit ? css(energyMaterial(n.id).rim) : '#dfe8f7', r: n.lit ? 4 : 3.4, k: 'goal', blink: Boolean(n.attackedBy) }); for (const z of core.corruptionZones ?? []) if (z.active !== false) d.push({ x: z.x, y: z.y, c: '#c46bff', r: 3.4, k: 'foe' }); if (core.sentinel && !core.sentinel.defeated) d.push({ x: core.sentinel.x, y: core.sentinel.y, c: '#ff2f6d', r: 5.5, k: 'boss', blink: true }); }
  return d.filter(q => Number.isFinite(q.x) && Number.isFinite(q.y));
}
