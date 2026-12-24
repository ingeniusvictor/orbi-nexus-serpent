/** RV-15 — Posturas: la forma del cuerpo es una decisión de combate. */
export type FormationId = 'libre' | 'lanza' | 'arco' | 'espiral';
export type Formation = { id: FormationId; name: string; hint: string; damage: number; cadence: number; range: number };
export const FORMATIONS: Record<FormationId, Formation> = {
  libre: { id: 'libre', name: 'LIBRE', hint: '', damage: 1, cadence: 1, range: 1 },
  lanza: { id: 'lanza', name: 'LANZA', hint: '+20% daño · +20% alcance', damage: 1.2, cadence: 1, range: 1.2 },
  arco: { id: 'arco', name: 'ARCO', hint: '+15% cadencia · +5% daño', damage: 1.05, cadence: 1.15, range: 1 },
  espiral: { id: 'espiral', name: 'ESPIRAL', hint: '+35% cadencia · −15% alcance', damage: 1, cadence: 1.35, range: 0.85 }
};
type P = { x: number; y: number };
export function classifyFormation(head: P, segments: readonly P[]): FormationId {
  if (segments.length < 9) return 'libre';
  let length = 0, prev = head;
  for (const s of segments) { length += Math.hypot(s.x - prev.x, s.y - prev.y); prev = s; }
  if (!(length > 90) || !Number.isFinite(length)) return 'libre';
  const tail = segments[segments.length - 1];
  const straight = Math.hypot(head.x - tail.x, head.y - tail.y) / length;
  let cx = head.x, cy = head.y;
  for (const s of segments) { cx += s.x; cy += s.y; }
  cx /= segments.length + 1; cy /= segments.length + 1;
  let r2 = (head.x - cx) ** 2 + (head.y - cy) ** 2;
  for (const s of segments) r2 += (s.x - cx) ** 2 + (s.y - cy) ** 2;
  const spread = Math.sqrt(r2 / (segments.length + 1)) / length;
  if (straight > 0.93) return 'lanza';
  if (spread < 0.165) return 'espiral';
  if (straight < 0.8) return 'arco';
  return 'libre';
}
export type FormationState = { active: FormationId; candidate: FormationId; held: number };
export const createFormationState = (): FormationState => ({ active: 'libre', candidate: 'libre', held: 0 });
/** Exige sostener la forma un instante para que el bono no parpadee. */
export function tickFormation(s: FormationState, seen: FormationId, dt: number): FormationState {
  if (seen === s.active) return { active: s.active, candidate: seen, held: 0 };
  const held = seen === s.candidate ? s.held + dt : 0;
  return held >= 16 ? { active: seen, candidate: seen, held: 0 } : { active: s.active, candidate: seen, held };
}
