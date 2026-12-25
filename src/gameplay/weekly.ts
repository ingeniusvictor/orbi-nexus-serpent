/** RV-21 — Ruptura de la semana: dos mundos a la vez en Vital Flow. La fecha decide, así que es igual para todos y no necesita servidor. */
import { WORLD_IDS, type WorldId } from './vital/sim';
export const WEEKLY_KEY = 'orbi_weekly_v1';
export type Weekly = { week: string; number: number; one: WorldId; two: WorldId };
const DAY = 86400000, FIRST = Date.UTC(2026, 11, 21); // lunes
/** Parejas que se estorban o se ven igual quedan fuera. */
const BAD: [WorldId, WorldId][] = [['neon', 'cristal'], ['retro', 'cosmos'], ['tinta', 'neon']];
export const PAIRS: [WorldId, WorldId][] = WORLD_IDS.flatMap((a, i) => WORLD_IDS.slice(i + 1).map(b => [a, b] as [WorldId, WorldId])).filter(([a, b]) => !BAD.some(([x, y]) => (x === a && y === b) || (x === b && y === a)));
export function weeklyFor(d: Date): Weekly {
  const day = Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()), n = Math.floor((day - FIRST) / (7 * DAY)), monday = new Date(FIRST + n * 7 * DAY);
  const m = PAIRS.length, [one, two] = PAIRS[((n * 14 + 3) % m + m) % m]; return { week: monday.toISOString().slice(0, 10), number: n + 1, one, two };
}
export type WeeklyLog = Record<string, { best: number; tries: number }>;
export function parseWeekly(raw: string | null): WeeklyLog {
  const out: WeeklyLog = {}; try { const v = JSON.parse(raw ?? '{}'); for (const k of Object.keys(v ?? {}).filter(x => /^\d{4}-\d\d-\d\d$/.test(x)).sort().slice(-12)) out[k] = { best: Math.max(0, Math.floor(Number(v[k]?.best)) || 0), tries: Math.max(0, Math.floor(Number(v[k]?.tries)) || 0) }; } catch { /* dañado */ } return out;
}
