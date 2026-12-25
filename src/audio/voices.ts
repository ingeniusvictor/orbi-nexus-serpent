/** RV-17 — Las nueve energías comparten una escala: juntas forman un acorde, nunca ruido. */
import { ENERGY_ORDER, type EnergyId } from '../gameplay/render/serpent/materials';
const NOTES: Record<EnergyId, number> = {
  foton: 440, hydro: 329.63, aero: 587.33, termo: 146.83, magne: 220, aton: 261.63, kinetrix: 392, h2nova: 293.66, quantum: 493.88
};
export const noteOf = (id: string): number => NOTES[(id === 'terra' ? 'termo' : id) as EnergyId] ?? NOTES.foton;
export const energiesIn = (ids: Iterable<string>): EnergyId[] => { const has = new Set([...ids].map(i => (i === 'terra' ? 'termo' : i))); return ENERGY_ORDER.filter(e => has.has(e)); };
