/** RV-15 — Multiverso (salas 26+). Cada partida jugada encendió un universo; cada universo impone su ley.
 * Regla del creador: nada de esto aparece antes de vencer al jefe de la sala 25.
 */
export type UniverseId = 'memoria' | 'singularidad' | 'eco' | 'penumbra' | 'espejo';
export type Universe = { id: UniverseId; name: string; law: string; gift: string; color: string };
export const FIRST_PORTAL_ROOM = 25, UNIVERSE_SPAN = 5;
export const UNIVERSES: Record<UniverseId, Universe> = {
  memoria: { id: 'memoria', name: 'UNIVERSO MEMORIA', law: 'Solo giras en cuatro direcciones, como en la primera viborita.', gift: 'Devorar cura el triple.', color: '#b7d36a' },
  singularidad: { id: 'singularidad', name: 'UNIVERSO SINGULARIDAD', law: 'Un agujero negro atrae todo lo que se acerca, también a ti.', gift: 'Los Blackout que caen en él cuentan para tu racha.', color: '#a66bff' },
  eco: { id: 'eco', name: 'UNIVERSO ECO', law: 'Los Blackout son un 25% más veloces.', gift: 'Tu yo de hace dos segundos pelea a tu lado.', color: '#6fe7ff' },
  penumbra: { id: 'penumbra', name: 'UNIVERSO PENUMBRA', law: 'No hay más luz que la tuya: solo ves lo que alumbra tu cuerpo.', gift: 'Cada caída deja un farol, y en su luz haces 40% más de daño.', color: '#ffc46b' },
  espejo: { id: 'espejo', name: 'UNIVERSO ESPEJO', law: 'Cada Blackout trae su reflejo: son el doble.', gift: 'Herir a uno hiere a los dos.', color: '#ff9fe0' }
};
/** Tres portales por jefe: nunca el universo donde ya estás, y primero los que faltan por visitar. */
export function choosePortals(current: UniverseId | undefined, visited: readonly UniverseId[], rng: () => number): UniverseId[] {
  return (Object.keys(UNIVERSES) as UniverseId[]).filter(id => id !== current)
    .map(id => ({ id, w: rng() + (visited.includes(id) ? 0 : 0.6) })).sort((a, b) => b.w - a.w).slice(0, 3).map(p => p.id);
}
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

/** Penumbra: un farol por caída, con tope para que la oscuridad nunca desaparezca del todo. */
export type Lantern = { x: number; y: number; age: number };
export const LANTERN_REACH = 210, MAX_LANTERNS = 9, LANTERN_POWER = 1.4;
export const addLantern = (list: readonly Lantern[], x: number, y: number): Lantern[] => [...list, { x, y, age: 0 }].slice(-MAX_LANTERNS);
export const inLight = (list: readonly Lantern[], x: number, y: number): boolean => list.some(l => Math.hypot(l.x - x, l.y - y) < LANTERN_REACH);

/** Espejo: parejas de rivales que comparten la vida. */
type Foe = { id: string; x: number; y: number; vx?: number; vy?: number; health: number; maxHealth: number; isBoss?: boolean; archetype?: string; twinned?: boolean };
export type Pair<T extends Foe = Foe> = { a: T; b: T };
export const MAX_REFLECTED = 22;
export function reflectFoes<T extends Foe>(foes: T[], width: number, height: number): { foes: T[]; pairs: Pair<T>[] } {
  const pairs: Pair<T>[] = [], extra: T[] = [];
  for (const foe of foes) {
    if (foe.twinned || foe.isBoss || foe.archetype === 'rest_beacon' || !(foe.health > 0) || foes.length + extra.length >= MAX_REFLECTED) continue;
    const twin: T = { ...foe, id: foe.id + '_reflejo', x: width - foe.x, y: height - foe.y, vx: -(foe.vx ?? 0), vy: -(foe.vy ?? 0) };
    // Las partes internas no se comparten: cada cuerpo se mueve por su cuenta.
    for (const k of Object.keys(twin) as (keyof T)[]) if (twin[k] && typeof twin[k] === 'object') twin[k] = structuredClone(twin[k]);
    foe.twinned = twin.twinned = true;
    extra.push(twin); pairs.push({ a: foe, b: twin });
  }
  return { foes: extra.length ? [...foes, ...extra] : foes, pairs };
}
/** Iguala la vida de cada pareja y entrega a quién arrastra la caída de su reflejo. */
export function linkPairs<T extends Foe>(pairs: Pair<T>[]): { alive: Pair<T>[]; fall: T[] } {
  const alive: Pair<T>[] = [], fall: T[] = [];
  for (const p of pairs) {
    const da = !(p.a.health > 0), db = !(p.b.health > 0);
    if (da && db) continue;
    if (da) fall.push(p.b); else if (db) fall.push(p.a);
    else { const h = Math.min(p.a.health, p.b.health); p.a.health = p.b.health = h; alive.push(p); }
  }
  return { alive, fall };
}

/** RV-21 — Costura: la sala se parte en dos universos y una serpiente larga puede estar en ambos. */
export const PORTAL_DOUBLE = 'costura_', SEAM_SPIN = 0.055, SEAM_SEWN = 1.5, SEAM_FAR = 0.35, SEAM_BOSS = 0.25, SEAM_PRIZE = 2, SEWN_MIN = 3;
export type Seam = { x: number; y: number; a: number };
type Pos = { x: number; y: number };
/** La costura pasa por el centro de la sala y gira despacio: siempre se alcanza y nunca se queda quieta. */
export const seamAt = (cx: number, cy: number, room: number, seconds: number): Seam => ({ x: cx, y: cy, a: room * 1.9 + seconds * SEAM_SPIN });
/** Distancia con signo: positiva en el primer universo, negativa en el segundo. */
export const seamSide = (s: Seam, p: Pos): number => (p.x - s.x) * -Math.sin(s.a) + (p.y - s.y) * Math.cos(s.a);
export const isSewn = (s: Seam, head: Pos, body: readonly Pos[]): boolean => {
  let plus = seamSide(s, head) >= 0 ? 1 : 0, minus = 1 - plus; for (const q of body) if (seamSide(s, q) >= 0) plus++; else minus++; return Math.min(plus, minus) >= SEWN_MIN;
};
export const seamMirror = (s: Seam, p: Pos): Pos => { const d = seamSide(s, p); return { x: p.x + 2 * d * Math.sin(s.a), y: p.y - 2 * d * Math.cos(s.a) }; };
/** Cuánto daño entra: cosida la serpiente, todo y más; si no, lo del otro lado casi no se alcanza. */
export function seamDamage(s: Seam, head: Pos, sewn: boolean, foe: Pos, boss: boolean): number {
  if (sewn) return SEAM_SEWN; if (boss) return SEAM_BOSS; return seamSide(s, head) * seamSide(s, foe) >= 0 ? 1 : SEAM_FAR;
}
export const seamLaw = (s: Seam, p: Pos, one: UniverseId, two: UniverseId): UniverseId => (seamSide(s, p) >= 0 ? one : two);
/** El tercer portal une dos universos. */
export function doublePortal(current: UniverseId | undefined, offered: readonly UniverseId[], rng: () => number): [UniverseId, UniverseId] {
  const pool = (Object.keys(UNIVERSES) as UniverseId[]).map(id => ({ id, k: rng() + (offered.includes(id) ? 0.7 : 0) + (id === current ? 0.3 : 0) })).sort((a, b) => a.k - b.k); return [pool[0].id, pool[1].id];
}
