/** RV-15 — Multiverso (salas 26+). Cada partida jugada encendió un universo; cada universo impone su ley.
 * Regla del creador: nada de esto aparece antes de vencer al jefe de la sala 25.
 */
export type UniverseId = 'memoria' | 'singularidad' | 'eco';
export type Universe = { id: UniverseId; name: string; law: string; gift: string; color: string };
export const FIRST_PORTAL_ROOM = 25, UNIVERSE_SPAN = 5;
export const UNIVERSES: Record<UniverseId, Universe> = {
  memoria: { id: 'memoria', name: 'UNIVERSO MEMORIA', law: 'Solo giras en cuatro direcciones, como en la primera viborita.', gift: 'Devorar cura el triple.', color: '#b7d36a' },
  singularidad: { id: 'singularidad', name: 'UNIVERSO SINGULARIDAD', law: 'Un agujero negro atrae todo lo que se acerca, también a ti.', gift: 'Los Blackout que caen en él cuentan para tu racha.', color: '#a66bff' },
  eco: { id: 'eco', name: 'UNIVERSO ECO', law: 'Los Blackout son un 25% más veloces.', gift: 'Tu yo de hace dos segundos pelea a tu lado.', color: '#6fe7ff' }
};
export const isPortalRoom = (room: number): boolean => room >= FIRST_PORTAL_ROOM && room % UNIVERSE_SPAN === 0;
export const universeActive = (room: number, id: UniverseId | undefined): Universe | null =>
  room > FIRST_PORTAL_ROOM && id ? UNIVERSES[id] ?? null : null;
/** Memoria: ajusta el rumbo a la cruceta clásica. */
export const snapHeading = (angle: number): number => Math.round(angle / (Math.PI / 2)) * (Math.PI / 2);
export type Hole = { x: number; y: number; radius: number; reach: number };
export function placeHole(player: { x: number; y: number }, w: number, h: number): Hole {
  // Hacia el centro del mundo, nunca encima del jugador.
  const a = Math.atan2(h / 2 - player.y, w / 2 - player.x);
  return { x: player.x + Math.cos(a) * 460, y: player.y + Math.sin(a) * 300, radius: 46, reach: 620 };
}
export function pull(hole: Hole, x: number, y: number, strength: number): { x: number; y: number; inside: boolean } {
  const dx = hole.x - x, dy = hole.y - y, d = Math.hypot(dx, dy) || 1;
  if (d > hole.reach) return { x: 0, y: 0, inside: false };
  const f = strength * Math.pow(1 - d / hole.reach, 1.6);
  return { x: (dx / d) * f, y: (dy / d) * f, inside: d < hole.radius };
}
