/**
 * RV-24 — Camino a GAIA: un solo avance para todo el juego. Suma en los cuatro modos y en el duelo.
 * Treinta niveles en diez tramos, uno por energía; cada tramo regala título, estela y aura.
 * Los premios son apariencia: no cambian daño, vida, tamaño ni velocidad, y no se compran.
 */
import { rngFrom } from './daily';
import { ENERGY_ORDER } from './render/serpent/materials';
export const PATH_KEY = 'orbi_camino_v1', TOP_LEVEL = 30, ALL_BONUS = 100;
export const LEGS = [...ENERGY_ORDER, 'gaia'] as const;
export type Leg = (typeof LEGS)[number];
export type RewardKind = 'title' | 'trail' | 'aura';
export type Reward = { level: number; kind: RewardKind; leg: Leg; name: string };
export const LEG_NAMES: Record<string, string> = { foton: 'Foton', hydro: 'Hydro', aero: 'Aero', termo: 'Termo', magne: 'Magne', aton: 'Aton', kinetrix: 'Kinetrix', h2nova: 'H2Nova', quantum: 'Quantum', gaia: 'GAIA' };
const TITLES = ['Cría', 'Proto Orbe', 'Proto Serpiente', 'Serpiente Joven', 'Ascendente', 'Guardiana', 'Élite', 'Nexus Serpent', 'Viajera del Multiverso', 'GAIA'];
const KINDS: RewardKind[] = ['title', 'trail', 'aura'];
export const REWARDS: readonly Reward[] = Array.from({ length: TOP_LEVEL }, (_, i) => { const leg = Math.floor(i / 3), kind = KINDS[i % 3], id = LEGS[leg]; return { level: i + 1, kind, leg: id, name: kind === 'title' ? TITLES[leg] : `${kind === 'trail' ? 'Estela' : 'Aura'} ${LEG_NAMES[id]}` }; });
/** Lo que falta entre un nivel y el siguiente: crece parejo, sin muros. */
export const need = (level: number): number => 32 + 24 * level;
export const totalFor = (level: number): number => { let n = 0; for (let k = 1; k < level; k++) n += need(k); return n; };
export function levelOf(xp: number): { level: number; have: number; need: number; top: boolean } { let level = 1, left = Math.max(0, Math.floor(xp)); while (level < TOP_LEVEL && left >= need(level)) left -= need(level++); return { level, have: level >= TOP_LEVEL ? need(level) : left, need: need(level), top: level >= TOP_LEVEL }; }
export const rewardsAt = (level: number): Reward[] => REWARDS.filter(r => r.level <= level);
export const nextReward = (level: number): Reward | null => REWARDS.find(r => r.level === level + 1) ?? null;

export type Mode = 'nexus_assault' | 'demo' | 'infinite' | 'vital_flow';
/** Lo que se hizo en una partida. Todo sube; nada baja. */
export type Run = { mode: Mode; seconds: number; kills: number; rooms: number; rifts: number; loops: number; grades: number; nodes: number; planted: number; eaten: number; worlds: number; stage: number; won: number };
export const emptyRun = (mode: Mode): Run => ({ mode, seconds: 0, kills: 0, rooms: 0, rifts: 0, loops: 0, grades: 0, nodes: 0, planted: 0, eaten: 0, worlds: 0, stage: 1, won: 0 });
/** Experiencia de una partida: tiempo jugado más lo logrado. Estar quieto casi no suma. */
export function runXp(r: Run): number {
  if (r.seconds < 8) return 0;
  const feats = r.mode === 'nexus_assault' ? r.rooms * 7 + r.rifts * 22 + r.kills * 0.5 : r.mode === 'demo' ? r.nodes * 11 + r.won * 120 : r.mode === 'infinite' ? r.kills * 5 + r.planted * 3 : r.eaten * 1.4 + Math.max(0, r.worlds - 1) * 14;
  return Math.round(10 + Math.min(r.seconds, 900) / 60 * 8 + Math.min(feats, 420));
}
export const duelXp = (d: { crashes: number; won: boolean }): number => 35 + Math.min(20, d.crashes) * 4 + (d.won ? 25 : 0);

export type Metric = 'runs' | 'kills' | 'rooms' | 'rifts' | 'loops' | 'nodes' | 'planted' | 'eaten' | 'worlds' | 'survive' | 'stage' | 'daily' | 'duels';
export type Mission = { id: string; mode: Mode | 'any' | 'daily' | 'duel'; metric: Metric; need: number; xp: number; text: string; /** en una sola partida, no sumando el día */ once?: boolean };
/** Cortas y posibles para quien recién empieza. La primera de cada día es siempre de Assault, el modo principal. */
export const MISSIONS: readonly Mission[] = [
  { id: 'kills', mode: 'nexus_assault', metric: 'kills', need: 40, xp: 70, text: 'Vence a 40 rivales' },
  { id: 'rooms', mode: 'nexus_assault', metric: 'rooms', need: 8, xp: 70, text: 'Supera 8 salas' },
  { id: 'rift', mode: 'nexus_assault', metric: 'rifts', need: 1, xp: 80, text: 'Gana una Fisura' },
  { id: 'loops', mode: 'nexus_assault', metric: 'loops', need: 3, xp: 80, text: 'Aplasta rivales con 3 Cercos' },
  { id: 'stage', mode: 'nexus_assault', metric: 'stage', need: 4, xp: 70, text: 'Evoluciona hasta E4', once: true },
  { id: 'nodes', mode: 'demo', metric: 'nodes', need: 4, xp: 70, text: 'Enciende 4 nodos' },
  { id: 'nodes1', mode: 'demo', metric: 'nodes', need: 5, xp: 90, text: 'Enciende 5 nodos en una partida', once: true },
  { id: 'eat', mode: 'vital_flow', metric: 'eaten', need: 40, xp: 70, text: 'Come 40 bocados' },
  { id: 'worlds', mode: 'vital_flow', metric: 'worlds', need: 3, xp: 80, text: 'Visita 3 mundos en un viaje', once: true },
  { id: 'crash', mode: 'infinite', metric: 'kills', need: 6, xp: 70, text: 'Haz chocar a 6 rivales' },
  { id: 'plant', mode: 'infinite', metric: 'planted', need: 8, xp: 80, text: 'Deja 8 mundos en la arena' },
  { id: 'live', mode: 'infinite', metric: 'survive', need: 120, xp: 80, text: 'Aguanta 2 minutos seguidos', once: true },
  { id: 'daily', mode: 'daily', metric: 'daily', need: 1, xp: 80, text: 'Juega el desafío de hoy' },
  { id: 'duel', mode: 'duel', metric: 'duels', need: 1, xp: 80, text: 'Juega un duelo en línea' },
  { id: 'runs', mode: 'any', metric: 'runs', need: 3, xp: 60, text: 'Juega 3 partidas de lo que quieras' }
];
/** Las de un día, iguales para todos. Tres modos distintos; el duelo solo si hay servidor. */
export function missionsFor(day: string, online: boolean): Mission[] {
  const rng = rngFrom('camino ' + day), pick = (l: Mission[]) => l[Math.floor(rng() * l.length)], first = pick(MISSIONS.filter(m => m.mode === 'nexus_assault')), second = pick(MISSIONS.filter(m => ['demo', 'vital_flow', 'infinite'].includes(m.mode)));
  const spare = rng(), rest = MISSIONS.filter(m => !['nexus_assault', second.mode, 'duel'].includes(m.mode)); let third = rest[Math.floor(spare * rest.length)]; if (online && rng() < 0.3) third = MISSIONS.find(m => m.id === 'duel')!; return [first, second, third];
}
export type Wear = { title: Leg; trail: Leg | null; aura: Leg | null };
export type Path = { xp: number; day: string; got: Record<string, number>; paid: string[]; all: boolean; wear: Wear; /** último nivel que el jugador ya vio */ shown: number };
export const createPath = (): Path => ({ xp: 0, day: '', got: {}, paid: [], all: false, wear: { title: 'foton', trail: null, aura: null }, shown: 1 });
const whole = (v: unknown, top = 1e7) => Math.min(top, Math.max(0, Math.floor(Number(v)) || 0)), isLeg = (v: unknown): v is Leg => (LEGS as readonly unknown[]).includes(v);
export const owns = (p: Path, kind: RewardKind, leg: Leg): boolean => REWARDS.some(r => r.kind === kind && r.leg === leg && r.level <= levelOf(p.xp).level);
export function parsePath(raw: string | null, before: { plays: number; goals: number; rifts: number } = { plays: 0, goals: 0, rifts: 0 }): Path {
  const p = createPath();
  // Quien ya jugaba no parte de cero: se le reconoce lo hecho, con tope en los primeros niveles.
  if (raw === null) { p.xp = Math.min(900, whole(before.plays) * 30 + whole(before.goals) * 20 + whole(before.rifts) * 25); if (p.xp) { const l = levelOf(p.xp).level; p.shown = l; fit(p); } return p; }
  try { const v = JSON.parse(raw); p.xp = whole(v?.xp); p.day = /^\d{4}-\d\d-\d\d$/.test(v?.day) ? v.day : ''; for (const [k, n] of Object.entries(v?.got ?? {})) if (MISSIONS.some(m => m.id === k)) p.got[k] = whole(n); p.paid = Array.isArray(v?.paid) ? v.paid.filter((x: unknown) => MISSIONS.some(m => m.id === x)) : []; p.all = v?.all === true; p.shown = Math.max(1, Math.min(TOP_LEVEL, whole(v?.shown))); const w = v?.wear ?? {}; if (isLeg(w.title) && owns(p, 'title', w.title)) p.wear.title = w.title; if (isLeg(w.trail) && owns(p, 'trail', w.trail)) p.wear.trail = w.trail; if (isLeg(w.aura) && owns(p, 'aura', w.aura)) p.wear.aura = w.aura; } catch { /* dañado: se empieza de nuevo */ }
  return p;
}
/** El primer premio de cada tipo se pone solo: se ve en la partida siguiente sin tener que buscarlo. */
function fit(p: Path, from = 0): void { const top = levelOf(p.xp).level; for (const r of REWARDS) { if (r.level > top || r.level <= from) continue; if (r.kind === 'title') p.wear.title = r.leg; else p.wear[r.kind] ??= r.leg; } }
export function openDay(p: Path, day: string): Path { if (p.day !== day) { p.day = day; p.got = {}; p.paid = []; p.all = false; } return p; }
const MET: Record<Metric, (r: Run) => number> = { runs: r => (r.seconds >= 20 ? 1 : 0), kills: r => r.kills, rooms: r => Math.max(0, r.rooms), rifts: r => r.rifts, loops: r => r.loops, nodes: r => r.nodes, planted: r => r.planted, eaten: r => r.eaten, worlds: r => r.worlds, survive: r => r.seconds, stage: r => r.stage, daily: () => 0, duels: () => 0 };
/** Cuánto lleva una misión contando la partida en curso. `paid` es lo que esa partida ya había sumado. */
export function progress(p: Path, m: Mission, run: Run | null, paid: Run | null = null): number {
  const got = p.got[m.id] ?? 0; if (!run || (m.mode !== 'any' && m.mode !== run.mode)) return got; const now = MET[m.metric](run); return m.once ? Math.max(got, now) : got + Math.max(0, now - (paid ? MET[m.metric](paid) : 0));
}
export type Gain = { xp: number; from: number; to: number; before: number; after: number; missions: { text: string; xp: number }[]; all: boolean; rewards: Reward[] };
function settle(p: Path, base: number, list: Mission[]): Gain {
  const before = p.xp, from = levelOf(before).level, missions: Gain['missions'] = []; let sum = base;
  for (const m of list) if (!p.paid.includes(m.id) && (p.got[m.id] ?? 0) >= m.need) { p.paid.push(m.id); missions.push({ text: m.text, xp: m.xp }); sum += m.xp; }
  const all = !p.all && list.length > 0 && list.every(m => p.paid.includes(m.id)); if (all) { p.all = true; sum += ALL_BONUS; }
  p.xp += Math.round(sum); const to = levelOf(p.xp).level; if (to > from) fit(p, from); return { xp: p.xp - before, from, to, before, after: p.xp, missions, all, rewards: REWARDS.filter(r => r.level > from && r.level <= to) };
}
/** Cierra una partida. Si se revive y se vuelve a cerrar, solo suma la diferencia. */
export function finish(p: Path, list: Mission[], run: Run, paid: Run | null = null): Gain {
  for (const m of list) p.got[m.id] = progress(p, m, run, paid); return settle(p, Math.max(0, runXp(run) - (paid ? runXp(paid) : 0)), list);
}
export function finishOnline(p: Path, list: Mission[], d: { crashes: number; won: boolean }): Gain { for (const m of list) if (m.metric === 'duels' || m.metric === 'runs') p.got[m.id] = (p.got[m.id] ?? 0) + 1; return settle(p, duelXp(d), list); }
export function finishDaily(p: Path, list: Mission[]): void { for (const m of list) if (m.metric === 'daily') p.got[m.id] = 1; }
export function wear(p: Path, kind: RewardKind, leg: Leg): boolean { if (!owns(p, kind, leg)) return false; if (kind === 'title') p.wear.title = leg; else p.wear[kind] = p.wear[kind] === leg ? null : leg; return true; }
export const titleOf = (p: Path): string => TITLES[LEGS.indexOf(p.wear.title)];
