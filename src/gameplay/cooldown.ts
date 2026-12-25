/** Segundos que se muestran al jugador. Llega a 0 en cuanto la habilidad está lista, a cualquier ritmo de cuadros. */
export const cooldownSeconds = (ticks: number): number => (ticks > 0 ? Math.ceil(ticks / 60 - 1e-6) : 0);
