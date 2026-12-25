import type { GameMode } from '../../types';
/** RV-19 — Lo que el jugador lee de cada modo. Sin jerga: qué haces y por qué quieres hacerlo. */
export type PlayMode = Extract<GameMode, 'demo' | 'infinite' | 'nexus_assault' | 'vital_flow'>;
export type ModeInfo = { id: PlayMode; name: string; art: string; line: string; goal: string; color: string; focus: string; /** encuadre en las franjas anchas del selector */ strip: string };
const base = import.meta.env.BASE_URL;
export const MODES: ModeInfo[] = [
  { id: 'nexus_assault', name: 'Nexus Assault', art: `${base}assets/shell/assault.webp`, line: 'Dispara y combate sala a sala. Cada núcleo te acerca a GAIA.', goal: 'Derrota a todos para avanzar', color: '#ff5a3c', focus: '50% 40%', strip: '50% 20%' },
  { id: 'demo', name: 'Red Vital', art: `${base}assets/shell/red-vital.webp`, line: 'Enciende nueve nodos, defiéndelos y despierta a GAIA.', goal: 'Rodea un nodo para encenderlo', color: '#2ff0b0', focus: '50% 30%', strip: '50% 17%' },
  { id: 'infinite', name: 'Supervivencia', art: `${base}assets/shell/supervivencia.webp`, line: 'Haz que tus rivales choquen contra ti. ¿Cuánto aguantas?', goal: 'Aguanta todo lo que puedas', color: '#c46bff', focus: '50% 48%', strip: '50% 51%' },
  { id: 'vital_flow', name: 'Vital Flow', art: `${base}assets/shell/vital-flow.webp`, line: 'La viborita que cruza portales: nueve mundos, cada uno con su regla.', goal: 'Come, abre el portal y crúzalo', color: '#b9e34a', focus: '50% 55%', strip: '50% 52%' }
];
export const modeOf = (id: string) => MODES.find(m => m.id === id) ?? MODES[0];
