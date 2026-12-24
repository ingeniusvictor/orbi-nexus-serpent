/** RV-15 — Festín: devorar rivales debilitados y encadenar rachas.
 * Recupera el gesto original de la viborita (comer) dentro del combate, con riesgo: hay que acercar la cabeza.
 */
export const WEAK_RATIO = 0.35, ELITE_WEAK_RATIO = 0.18;
/** Frames en que los núcleos respetan a la presa para que el jugador pueda alcanzarla. */
export const FEAST_WINDOW = 200;
export type Prey = {
  health: number; maxHealth?: number; isBoss?: boolean; isElite?: boolean; archetype?: string; type?: string;
  spawnPortalTimer?: number; weakFrames?: number;
};
export function isPrey(e: Prey): boolean {
  if (!(e.health > 0) || e.isBoss || e.archetype === 'rest_beacon' || e.type === 'REST_BEACON') return false;
  if ((e.spawnPortalTimer ?? 0) > 0) return false;
  return e.health <= Math.max(1, (e.maxHealth ?? e.health * 4) * (e.isElite ? ELITE_WEAK_RATIO : WEAK_RATIO));
}
/** Los núcleos apuntan primero a rivales sanos; una presa vuelve a ser blanco cuando vence su ventana. */
export function shootable<T extends Prey>(enemies: readonly T[]): T[] {
  return enemies.filter(e => !isPrey(e) || (e.weakFrames ?? 0) > FEAST_WINDOW);
}
export type Feast = { streak: number; timer: number; best: number; devoured: number };
export const createFeast = (): Feast => ({ streak: 0, timer: 0, best: 0, devoured: 0 });
export const streakWindow = (streak: number): number => Math.max(150, 300 - streak * 6);
export function feed(f: Feast, kind: 'kill' | 'devour' | 'graze'): Feast {
  const streak = kind === 'graze' ? f.streak : f.streak + (kind === 'devour' ? 2 : 1);
  return {
    streak, best: Math.max(f.best, streak), devoured: f.devoured + (kind === 'devour' ? 1 : 0),
    timer: kind === 'graze' ? Math.min(streakWindow(streak), f.timer + 45) : streakWindow(streak)
  };
}
export function tickFeast(f: Feast, dt: number): Feast {
  if (f.streak === 0) return f;
  const timer = f.timer - dt;
  return timer > 0 ? { ...f, timer } : { ...f, streak: 0, timer: 0 };
}
/** Recibir un golpe no borra la racha: la parte por la mitad. */
export const breakFeast = (f: Feast): Feast => ({ ...f, streak: Math.floor(f.streak / 2) });
export const feastMultiplier = (streak: number): number => 1 + Math.min(2, Math.floor(streak / 5) * 0.5);
export const feastTitle = (streak: number): string =>
  streak >= 40 ? 'LEYENDA' : streak >= 25 ? 'VORÁGINE' : streak >= 15 ? 'BANQUETE' : streak >= 8 ? 'FESTÍN' : 'RACHA';
