/** RV-15 — Códice: historia que se recupera jugando y marcas personales. Todo local, sin compras ni esperas. */
import type { UniverseId } from './multiverse';
export type Memory = { title: string; text: string };
export const PROLOGUE = 'Antes de la Red Vital hubo una pantalla pequeña y una línea que comía puntos de luz. Alguien jugó. Perdió. Y volvió a empezar. Cada partida encendió un universo; cada derrota dejó uno a oscuras.';
export const MEMORIES: readonly Memory[] = [
  { title: 'La primera línea', text: 'Fuiste unos pocos cuadros de luz sobre una pantalla verde. No sabías morir: solo volver a empezar.' },
  { title: 'El hambre', text: 'Cada punto que comías guardaba un recuerdo de quien sostenía el teléfono. Por eso crecías.' },
  { title: 'El borde', text: 'Chocaste mil veces contra el mismo muro. Al otro lado había más pantallas, y en cada una, otra serpiente.' },
  { title: 'Blackout', text: 'Cuando un universo se apaga, su serpiente no muere. Se queda a oscuras y olvida su nombre. A eso llamamos Blackout.' },
  { title: 'Devorar es recordar', text: 'No las destruyes. Al devorarlas, su luz vuelve a la Red dentro de ti. Por un instante recuerdan quiénes fueron.' },
  { title: 'Las crías', text: 'Al cerrar el círculo, la luz liberada busca forma. Nacen pequeñas, te siguen y pelean como si te conocieran. Te conocen.' },
  { title: 'Nueve llamas', text: 'Sol, agua, viento, calor, imán, átomo, impulso, hidrógeno y azar. Nueve energías, nueve maneras de seguir jugando.' },
  { title: 'El Nexus', text: 'Todas las partidas terminan en el mismo lugar. El Nexus es la memoria de todas ellas, y alguien quiere apagarla.' },
  { title: 'GAIA', text: 'Nueve energías en un solo cuerpo. No eres la serpiente más fuerte: eres todas las que alguna vez alguien no quiso soltar.' }
];
export const UNIVERSE_MEMORIES: Record<UniverseId, Memory> = {
  memoria: { title: 'Universo Memoria', text: 'Aquí la luz todavía es cuadrada. Es el universo más antiguo y el único que nunca se apagó del todo.' },
  singularidad: { title: 'Universo Singularidad', text: 'Demasiadas derrotas en el mismo punto. El espacio se cansó y cayó sobre sí mismo.' },
  eco: { title: 'Universo Eco', text: 'Aquí el tiempo llega tarde. La serpiente que fuiste hace un instante aún no sabe que sigues viva.' },
  penumbra: { title: 'Universo Penumbra', text: 'Se apagó tan despacio que nadie lo notó. Quienes quedan se guían por el calor de los que cayeron antes.' },
  espejo: { title: 'Universo Espejo', text: 'Toda partida perdida aquí se repitió al otro lado. Nadie sabe cuál de las dos serpientes fue la primera.' }
};
export type Codex = { version: 1; memories: number[]; universes: UniverseId[]; devoured: number; bestStreak: number; bestRoom: number; gaia: number };
export const emptyCodex = (): Codex => ({ version: 1, memories: [], universes: [], devoured: 0, bestStreak: 0, bestRoom: 0, gaia: 0 });
export const CODEX_KEY = 'orbi_codex_v1';
const count = (v: unknown): number => (typeof v === 'number' && Number.isFinite(v) && v > 0 ? Math.floor(v) : 0);
/** Lee un guardado sin confiar en él: lo dañado se descarta y el resto se conserva. */
export function parseCodex(raw: string | null): Codex {
  const base = emptyCodex();
  if (!raw) return base;
  try {
    const d = JSON.parse(raw) as Partial<Codex> | null;
    if (!d || typeof d !== 'object') return base;
    return {
      version: 1,
      memories: [...new Set((Array.isArray(d.memories) ? d.memories : []).filter(n => Number.isInteger(n) && n >= 1 && n <= 9))].sort((a, b) => a - b),
      universes: [...new Set((Array.isArray(d.universes) ? d.universes : []).filter(u => u in UNIVERSE_MEMORIES))],
      devoured: count(d.devoured), bestStreak: count(d.bestStreak), bestRoom: count(d.bestRoom), gaia: count(d.gaia)
    };
  } catch { return base; }
}
/** Alcanzar una etapa recupera también las anteriores: la evolución puede saltar varias de golpe. */
export function unlockMemory(c: Codex, stage: number): { codex: Codex; fresh: Memory | null } {
  if (!(stage >= 1 && stage <= 9)) return { codex: c, fresh: null };
  const missing = Array.from({ length: Math.floor(stage) }, (_, i) => i + 1).filter(n => !c.memories.includes(n));
  if (!missing.length) return { codex: c, fresh: null };
  return {
    codex: { ...c, memories: [...c.memories, ...missing].sort((a, b) => a - b) },
    fresh: MEMORIES[missing[missing.length - 1] - 1]
  };
}
