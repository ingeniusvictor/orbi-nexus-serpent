/** RV-21 — Récords por modo y dificultad. Lo ganado antes de separar cuenta en Normal, que era la única. */
import type { DifficultyId } from './difficulty';
export const RECORDS_KEY = 'orbi_records_v1';
export type RecordMode = 'nexus_assault' | 'demo' | 'infinite' | 'vital_flow';
/** `mark` es la marca propia del modo: sala, nodos, segundos o mundos. */
export type Rec = { score: number; mark: number };
export type Records = Partial<Record<RecordMode, Partial<Record<DifficultyId, Rec>>>>;
const MODES: RecordMode[] = ['nexus_assault', 'demo', 'infinite', 'vital_flow'], LEVELS: DifficultyId[] = ['facil', 'normal', 'dificil'];
const num = (v: unknown) => Math.min(1e9, Math.max(0, Math.floor(Number(v)) || 0));
export function parseRecords(raw: string | null, legacy: Partial<Record<RecordMode, Rec>> = {}): Records {
  const out: Records = {};
  if (raw === null) { for (const m of MODES) if (legacy[m] && (legacy[m]!.score > 0 || legacy[m]!.mark > 0)) out[m] = { normal: { score: num(legacy[m]!.score), mark: num(legacy[m]!.mark) } }; return out; }
  try { const v = JSON.parse(raw); for (const m of MODES) for (const l of LEVELS) { const r = v?.[m]?.[l]; if (r && typeof r === 'object') (out[m] ??= {})[l] = { score: num(r.score), mark: num(r.mark) }; } } catch { /* dañado: se empieza de nuevo */ }
  return out;
}
export function noteRecord(r: Records, mode: RecordMode, level: DifficultyId, now: Rec): { score: boolean; mark: boolean } {
  const old = r[mode]?.[level] ?? { score: 0, mark: 0 }, score = now.score > old.score, mark = now.mark > old.mark;
  (r[mode] ??= {})[level] = { score: Math.max(old.score, num(now.score)), mark: Math.max(old.mark, num(now.mark)) }; return { score, mark };
}
const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
/** Una línea para el selector y el hangar. */
export function recordText(r: Records, mode: RecordMode, level: DifficultyId): string {
  const b = r[mode]?.[level]; if (!b || (!b.score && !b.mark)) return '';
  const pts = `${b.score.toLocaleString('es-CL')} puntos`; return mode === 'nexus_assault' ? `sala ${b.mark}, ${pts}` : mode === 'infinite' ? `${clock(b.mark)}, ${pts}` : pts;
}
