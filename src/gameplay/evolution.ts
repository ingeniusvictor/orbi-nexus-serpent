/** RV-14 — fuente única de la evolución E1 → E8 → GAIA para los cuatro modos.
 * Nexus Assault: la etapa ES el número de energías reunidas (1–9); con las nueve nace GAIA.
 * Resto de modos: la etapa sube con lo recolectado y GAIA llega después de E8.
 */
export type EvolutionMode = 'red_vital' | 'survival_nexus' | 'nexus_assault' | 'vital_flow';
const REQUIRED: Record<EvolutionMode, readonly number[]> = {
  red_vital: [0, 3, 8, 16, 28, 44, 64, 90, 120],
  survival_nexus: [0, 3, 10, 22, 40, 64, 94, 130, 165],
  nexus_assault: [1, 2, 3, 4, 5, 6, 7, 8, 9],
  vital_flow: [0, 4, 10, 20, 36, 58, 86, 120, 150]
};
const NAMES = ['Cría', 'Proto Orbe', 'Proto Serpiente', 'Serpiente Joven', 'Ascendente', 'Guardiana', 'Élite', 'Nexus Serpent', 'Unión de las nueve energías'];
export type Evolution = {
  stage: number; isGaia: boolean; label: string; shortLabel: string;
  value: number; nextRequired: number; nextLabel: string; progress: number; isMax: boolean;
};
export const stageCode = (stage: number): string => (stage >= 9 ? 'GAIA' : `E${stage}`);
export function resolveEvolution(mode: EvolutionMode, rawValue: number): Evolution {
  const table = REQUIRED[mode], value = Number.isFinite(rawValue) ? Math.max(0, rawValue) : 0;
  let index = 0;
  for (let i = 0; i < table.length; i++) if (value >= table[i]) index = i;
  const stage = index + 1, isMax = index === table.length - 1;
  const nextRequired = isMax ? table[index] : table[index + 1];
  return {
    stage, isGaia: stage === 9, isMax, value, nextRequired,
    label: `${stageCode(stage)} — ${NAMES[index]}`, shortLabel: stageCode(stage),
    nextLabel: isMax ? '' : stageCode(stage + 1),
    progress: isMax ? 1 : Math.max(0, Math.min(1, (value - table[index]) / (nextRequired - table[index])))
  };
}
type EvolutionState = {
  gameMode: string; timeElapsed?: number;
  player: { pickupEvolutionEnergy?: number };
  vitalFlow?: { pickupsCollected: number } | null;
  assaultRun?: { modules?: readonly { element: string }[]; gaiaSeals?: readonly string[] } | null;
};
export function evolutionOf(core: EvolutionState): Evolution {
  if (core.gameMode === 'nexus_assault') {
    const known = new Set([
      ...(core.assaultRun?.modules ?? []).map(m => (m.element === 'terra' ? 'termo' : m.element)),
      ...(core.assaultRun?.gaiaSeals ?? [])
    ]);
    known.delete('gaia');
    return resolveEvolution('nexus_assault', known.size);
  }
  if (core.gameMode === 'vital_flow') return resolveEvolution('vital_flow', core.vitalFlow?.pickupsCollected ?? 0);
  const picked = core.player.pickupEvolutionEnergy ?? 0;
  if (core.gameMode === 'infinite') return resolveEvolution('survival_nexus', picked + Math.floor((core.timeElapsed ?? 0) / 15));
  return resolveEvolution('red_vital', picked);
}
