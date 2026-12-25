/** RV-20 — Dificultad: una sola elección que vale para los cuatro modos. Normal es el juego tal como estaba. */
export type DifficultyId = 'facil' | 'normal' | 'dificil';
export type Difficulty = {
  id: DifficultyId; name: string; text: string;
  /** daño recibido · vida y rapidez de rivales · puntos · velocidad de la viborita · obstáculos · margen antes de chocar (s) */
  taken: number; foeHealth: number; foeSpeed: number; score: number; pace: number; hazards: number; patience: number;
};
export const DIFFICULTIES: readonly Difficulty[] = [
  { id: 'facil', name: 'Fácil', text: 'Para conocer el juego: recibes la mitad de daño y todo va más lento.', taken: 0.5, foeHealth: 0.8, foeSpeed: 0.88, score: 0.7, pace: 0.8, hazards: 0.6, patience: 0.34 },
  { id: 'normal', name: 'Normal', text: 'El reto pensado para la mayoría.', taken: 1, foeHealth: 1, foeSpeed: 1, score: 1, pace: 1, hazards: 1, patience: 0.2 },
  { id: 'dificil', name: 'Difícil', text: 'Rivales más duros y rápidos. Ganas 50 % más de puntos.', taken: 1.4, foeHealth: 1.25, foeSpeed: 1.12, score: 1.5, pace: 1.22, hazards: 1.45, patience: 0.1 }
];
export const DIFFICULTY_KEY = 'orbi_difficulty';
export const difficultyOf = (id: string | null | undefined): Difficulty => DIFFICULTIES.find(d => d.id === id) ?? DIFFICULTIES[1];
