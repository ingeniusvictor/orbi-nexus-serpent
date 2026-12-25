/** RV-19 — Aprender jugando: una frase cada vez, cuando hace falta, y desaparece al hacerlo. */
export type CoachFacts = {
  mode: string; touch: boolean; travelled: number; foes: number; nearest: number; abilityReady: boolean; abilityUses: number;
  kills: number; cercos: number; body: number; room: number; lit: number; /** mundos en la arena y si estás dentro de uno */ worlds: number; bridges: number; picks: number; offer: boolean; nodeAttacked: boolean; eaten: number;
};
export type Lesson = { id: string; mode: string; text: string; keys?: string; when: (f: CoachFacts) => boolean; done: (f: CoachFacts) => boolean };
const always = () => true;
export const LESSONS: Lesson[] = [
  { id: 'a_move', mode: 'nexus_assault', text: 'Apoya el pulgar donde quieras y arrastra', keys: 'Muévete con el mouse o con WASD', when: always, done: f => f.travelled > 260 },
  { id: 'a_shoot', mode: 'nexus_assault', text: 'Tu serpiente dispara sola. Acércate y no dejes de moverte', when: f => f.foes > 0, done: f => f.kills >= 1 },
  { id: 'a_pulse', mode: 'nexus_assault', text: 'Te rodean: toca el rayo', keys: 'Te rodean: pulsa Espacio', when: f => f.abilityReady && f.foes > 0 && f.nearest < 260, done: f => f.abilityUses >= 1 },
  { id: 'a_ring', mode: 'nexus_assault', text: 'Encierra a un enemigo con tu cuerpo: el Cerco lo aplasta', when: f => f.room >= 2 && f.body >= 16 && f.foes > 0, done: f => f.cercos >= 1 },
  { id: 'v_move', mode: 'demo', text: 'Apoya el pulgar donde quieras y arrastra', keys: 'Muévete con el mouse o con WASD', when: always, done: f => f.travelled > 260 },
  { id: 'v_eat', mode: 'demo', text: 'Come luz para crecer', when: always, done: f => f.eaten >= 3 },
  { id: 'v_node', mode: 'demo', text: 'Sigue la flecha y enróscate en un nodo para encenderlo', when: always, done: f => f.lit >= 1 },
  { id: 'v_guard', mode: 'demo', text: 'Atacan un nodo tuyo: vuelve a defenderlo', when: f => f.nodeAttacked, done: f => f.kills >= 1 },
  { id: 's_move', mode: 'infinite', text: 'Apoya el pulgar donde quieras y arrastra', keys: 'Muévete con el mouse o con WASD', when: always, done: f => f.travelled > 260 },
  { id: 's_pick', mode: 'infinite', text: 'Toca una ofrenda para quedártela', when: f => f.offer, done: f => f.picks >= 1 },
  { id: 's_crash', mode: 'infinite', text: 'Crúzate delante: si choca contra tu cuerpo, estalla', when: f => f.nearest < 520, done: f => f.kills >= 1 },
  { id: 's_world', mode: 'infinite', text: 'Cada rival deja su mundo. Junta los nueve en la arena', when: f => f.worlds >= 1, done: f => f.worlds >= 3 },
  { id: 'v_bridge', mode: 'demo', text: 'Pasa rápido de un mundo a otro: sus reglas se mezclan', when: f => f.lit >= 2, done: f => f.bridges >= 1 },
  { id: 'f_turn', mode: 'vital_flow', text: 'Desliza el dedo hacia donde quieres girar', keys: 'Gira con las flechas o con WASD', when: always, done: f => f.eaten >= 1 },
  { id: 'f_portal', mode: 'vital_flow', text: 'Sigue comiendo: cuando llenes la barra se abre un portal', when: always, done: f => f.eaten >= 5 }
];
export const LESSON_SECONDS = 11;
/** Lección que toca mostrar. `skipped` son las que ya se mostraron lo suficiente en esta partida. */
export function nextLesson(f: CoachFacts, learned: readonly string[], skipped: readonly string[]): Lesson | null {
  return LESSONS.find(l => l.mode === f.mode && !learned.includes(l.id) && !skipped.includes(l.id) && !l.done(f) && l.when(f)) ?? null;
}
export const learnedNow = (f: CoachFacts, learned: readonly string[]) => LESSONS.filter(l => l.mode === f.mode && !learned.includes(l.id) && l.done(f)).map(l => l.id);
export function parseLearned(raw: string | null): string[] {
  try { const v = JSON.parse(raw ?? '[]'); return Array.isArray(v) ? v.filter(x => LESSONS.some(l => l.id === x)) : []; } catch { return []; }
}
