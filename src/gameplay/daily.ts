/** RV-16 — Desafío diario: mismo guardián, misma regla, mismas salas para todos durante un día. */
import { ENERGY_ORDER } from './render/serpent/materials';

export const DAILY_KEY = 'orbi_daily_v1';
export const DAILY_ROOMS = 10;
const FIRST_DAY = Date.UTC(2026, 11, 24);

export type DailyRuleId = 'hambre' | 'cristal' | 'gigante' | 'vertigo' | 'duelo';
export type DailyRule = {
  id: DailyRuleId; name: string; text: string;
  shot: number; taken: number; devourHeal: number; speed: number; foeSpeed: number; body: number; loop: number; bossRush: boolean; stun: number;
};
const base = { shot: 1, taken: 1, devourHeal: 1, speed: 1, foeSpeed: 1, body: 0, loop: 1, bossRush: false, stun: 1 };
export const DAILY_RULES: readonly DailyRule[] = [
  { ...base, id: 'hambre', name: 'Hambre', text: 'Tus disparos hacen 25 % menos daño. Devorar cura el triple.', shot: 0.75, devourHeal: 3 },
  { ...base, id: 'cristal', name: 'Cristal', text: 'Haces 50 % más de daño. También recibes 50 % más.', shot: 1.5, taken: 1.5 },
  { ...base, id: 'gigante', name: 'Gigante', text: 'Empiezas con el cuerpo largo. El Cerco hace el triple de daño.', body: 20, loop: 3 },
  { ...base, id: 'vertigo', name: 'Vértigo', text: 'Todo se mueve más rápido, tú también.', speed: 1.15, foeSpeed: 1.2 },
  { ...base, id: 'duelo', name: 'Duelo', text: 'Los jefes embisten desde el inicio y quedan aturdidos el doble.', bossRush: true, stun: 2 }
];

export type Daily = { day: string; number: number; guardian: string; rule: DailyRule };
export type DailyResult = {
  day: string; number: number; guardian: string; rule: DailyRuleId;
  score: number; room: number; done: boolean; grades: string[]; streak: number; seconds: number;
};
export type DailyLog = { best: Record<string, DailyResult>; tries: Record<string, number> };

/** Generador determinista (mulberry32) a partir de un texto. */
export function rngFrom(text: string): () => number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  let s = h >>> 0;
  return () => {
    s = (s + 0x6D2B79F5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
/** Ejecuta un tramo síncrono con azar sembrado y siempre devuelve el azar normal, incluso si falla. */
export function withSeed<T>(seed: string, run: () => T): T {
  const original = Math.random;
  Math.random = rngFrom(seed);
  try { return run(); } finally { Math.random = original; }
}

export const dayKey = (d: Date): string =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export function dailyFor(day: string): Daily {
  const [y, m, d] = day.split('-').map(Number);
  const n = Math.round((Date.UTC(y, m - 1, d) - FIRST_DAY) / 86400000);
  const mod = (a: number, b: number) => ((a % b) + b) % b;
  // 5 reglas y 9 guardianes no comparten divisores: 45 días sin repetir pareja y nunca la misma regla dos días seguidos.
  return { day, number: n + 1, guardian: ENERGY_ORDER[mod(n * 4 + 1, 9)].toUpperCase(), rule: DAILY_RULES[mod(n * 2, 5)] };
}

export function parseDailyLog(raw: string | null): DailyLog {
  const empty: DailyLog = { best: {}, tries: {} };
  try {
    const v = JSON.parse(raw ?? '');
    if (!v || typeof v !== 'object') return empty;
    for (const [k, r] of Object.entries((v as any).best ?? {}) as [string, any][]) {
      if (/^\d{4}-\d\d-\d\d$/.test(k) && r && Number.isFinite(r.score) && Number.isFinite(r.room) && Array.isArray(r.grades)) empty.best[k] = r;
    }
    for (const [k, n] of Object.entries((v as any).tries ?? {})) if (Number.isFinite(n)) empty.tries[k] = Math.max(0, Math.floor(n as number));
    return empty;
  } catch { return empty; }
}
export const isBetter = (a: DailyResult, b: DailyResult | undefined): boolean => !b || a.score > b.score;
export function recordDaily(log: DailyLog, r: DailyResult): { log: DailyLog; best: boolean } {
  const best = isBetter(r, log.best[r.day]);
  const merged = { ...log.best, ...(best ? { [r.day]: r } : {}) };
  const keep = Object.keys(merged).sort().slice(-60);
  return {
    best,
    log: { best: Object.fromEntries(keep.map(k => [k, merged[k]])), tries: { ...log.tries, [r.day]: (log.tries[r.day] ?? 0) + 1 } }
  };
}

const SQUARE: Record<string, string> = { S: '🟨', A: '🟪', B: '🟦', C: '⬜' };
/** Resultado para compartir: cuenta la partida sin revelar las salas. */
export function shareText(r: DailyResult): string {
  const rule = DAILY_RULES.find(x => x.id === r.rule)?.name ?? '';
  const row = Array.from({ length: DAILY_ROOMS }, (_, i) => r.grades[i] ? SQUARE[r.grades[i]] ?? '⬜' : i === r.grades.length && !r.done ? '🟥' : '⬛').join('');
  return [`ORBI Nexus Serpent · Desafío ${r.number}`, `${rule} · ${r.guardian[0]}${r.guardian.slice(1).toLowerCase()}`, row,
    `${r.score.toLocaleString('es-CL')} puntos · racha ${r.streak}`].join('\n');
}
