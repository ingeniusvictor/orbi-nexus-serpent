/** RV-21 — Atlas del Multiverso: une los cuatro modos. Cada mundo tiene tres metas y regala su forma.
 * Las formas son solo apariencia: nunca cambian tamaño, daño ni velocidad, y no se compran. */
import { WORLD_IDS, type WorldId } from './vital/sim';
export const ATLAS_KEY = 'orbi_atlas_v1', FORM_KEY = 'orbi_form';
export type GoalId = 'eat' | 'plant' | 'light';
export const GOALS: { id: GoalId; need: number; mode: 'vital_flow' | 'infinite' | 'demo'; text: string }[] = [
  { id: 'eat', need: 20, mode: 'vital_flow', text: 'Come 20 bocados en este mundo' },
  { id: 'plant', need: 3, mode: 'infinite', text: 'Haz estallar 3 rivales que lo traigan' },
  { id: 'light', need: 2, mode: 'demo', text: 'Enciéndelo 2 veces en la red' }
];
export type WorldLog = Record<GoalId, number>;
export type Atlas = { worlds: Record<WorldId, WorldLog>; unions: number; doubles: number; /** Fisuras ganadas en Assault */ rifts: number };
export const FORM_NAMES: Record<WorldId | 'multiverso', string> = { bloques: 'Cubos', anime: 'Anime', oceano: 'Burbujas', cosmos: 'Constelación', magma: 'Lava', cristal: 'Gemas', tinta: 'Pincel', neon: 'Neón', retro: 'Píxeles', multiverso: 'Multiverso' };
export type FormId = keyof typeof FORM_NAMES;
const empty = (): WorldLog => ({ eat: 0, plant: 0, light: 0 });
export const createAtlas = (): Atlas => ({ worlds: Object.fromEntries(WORLD_IDS.map(w => [w, empty()])) as Record<WorldId, WorldLog>, unions: 0, doubles: 0, rifts: 0 });
const whole = (v: unknown) => Math.min(1e6, Math.max(0, Math.floor(Number(v)) || 0));
export function parseAtlas(raw: string | null): Atlas {
  const a = createAtlas();
  try { const v = JSON.parse(raw ?? '{}'); for (const w of WORLD_IDS) for (const g of GOALS) a.worlds[w][g.id] = whole(v?.worlds?.[w]?.[g.id]); a.unions = whole(v?.unions); a.doubles = whole(v?.doubles); a.rifts = whole(v?.rifts); } catch { /* registro dañado: se empieza de nuevo */ }
  return a;
}
export const goalDone = (l: WorldLog, g: { id: GoalId; need: number }): boolean => l[g.id] >= g.need;
export const doneIn = (a: Atlas, w: WorldId): number => GOALS.filter(g => goalDone(a.worlds[w], g)).length;
export const seen = (a: Atlas, w: WorldId): boolean => GOALS.some(g => a.worlds[w][g.id] > 0);
export const mastered = (a: Atlas): WorldId[] => WORLD_IDS.filter(w => doneIn(a, w) === GOALS.length);
export const formsOf = (a: Atlas): FormId[] => { const m: FormId[] = mastered(a); return m.length === WORLD_IDS.length ? [...m, 'multiverso'] : m; };
/** Suma avance. Dice si se cumplió una meta y si con eso se ganó una forma. */
export function advance(a: Atlas, w: WorldId, g: GoalId, n = 1): { goal: boolean; form: FormId | null } {
  const spec = GOALS.find(x => x.id === g)!, before = goalDone(a.worlds[w], spec), had = formsOf(a).length; a.worlds[w][g] += n;
  const goal = !before && goalDone(a.worlds[w], spec), all = formsOf(a); return { goal, form: goal && all.length > had ? (all.includes('multiverso') ? 'multiverso' : w) : null };
}
/** Forma que toca dibujar: la elegida, si de verdad está ganada. «Multiverso» cambia de mundo cada siete segundos. */
export const shownForm = (a: Atlas, picked: string | null, time: number): WorldId | null => {
  if (!picked || !(formsOf(a) as string[]).includes(picked)) return null;
  return picked === 'multiverso' ? WORLD_IDS[Math.floor(time / 7) % WORLD_IDS.length] : picked as WorldId;
};
