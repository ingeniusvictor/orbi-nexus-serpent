/** RV-21 — Quién es cada jefe: nombre, frase y lo que hay que saber para vencerlo. */
export type BossId = { name: string; line: string; tips: [string, string, string]; color: string };
const BOSSES: Record<string, BossId> = {
  blackout_elite_core: { name: 'Umbra', line: 'La primera que se apagó', tips: ['Rodéala: su abanico deja huecos', 'Atraviesa el anillo por donde falta', 'Último aliento: busca el hueco'], color: '#ff4b5c' },
  crimson_pulsar_core: { name: 'Pulsar Carmesí', line: 'Late, y todo a su lado arde', tips: ['Gira con sus chorros, no contra ellos', 'Aléjate cuando crece el anillo', 'Último aliento: busca el hueco'], color: '#ff5a3c' },
  void_serpent_fragment: { name: 'Vacío', line: 'Se comió su propio universo', tips: ['No te quedes en su camino', 'Te atrae: nada en contra', 'Último aliento: busca el hueco'], color: '#c98bff' }
};
const TITLES = ['', 'Renacida', 'Hambrienta', 'Sin Nombre', 'Eterna'];
/** A partir de la segunda vuelta, los jefes vuelven con otro título: se reconocen y se temen. */
export function bossIdentity(type: string, room: number): BossId {
  const b = BOSSES[type] ?? BOSSES.blackout_elite_core, t = room <= 15 ? '' : TITLES[1 + Math.floor((room - 20) / 5) % 4] ?? ''; return { ...b, name: t ? `${b.name} ${t}` : b.name };
}
export const LAST_BREATH = 0.22, BREATH_EVERY = 2.6, BREATH_WARN = 0.8, BREATH_SHOTS = 20, BREATH_GAP = 5;
/** Anillo del último aliento: siempre deja un hueco ancho, y el hueco avisa antes. */
export const breathAngles = (gap: number): number[] => Array.from({ length: BREATH_SHOTS }, (_, i) => i).filter(i => ((i - gap) % BREATH_SHOTS + BREATH_SHOTS) % BREATH_SHOTS >= BREATH_GAP).map(i => (i / BREATH_SHOTS) * Math.PI * 2);
export const gapCenter = (gap: number): number => ((gap + (BREATH_GAP - 1) / 2) / BREATH_SHOTS) * Math.PI * 2;
