/** RV-15 — Embestida de jefe: aviso → carga → aturdimiento (ventana de castigo). */
export type Rush = { phase: 'idle' | 'aim' | 'rush' | 'stunned'; timer: number; x: number; y: number; hit: boolean };
export const RUSH = { every: 400, aim: 62, rush: 34, stunned: 105, speed: 15 } as const;
export const createRush = (): Rush => ({ phase: 'idle', timer: RUSH.every, x: 1, y: 0, hit: false });
export function tickRush(r: Rush, toX: number, toY: number, dt: number, enraged: boolean): Rush {
  const timer = r.timer - dt * (enraged && r.phase === 'idle' ? 1.5 : 1);
  if (timer > 0) {
    // Durante el primer tercio del aviso todavía corrige la puntería; después queda fijada.
    if (r.phase === 'aim' && timer > RUSH.aim * 0.62) {
      const d = Math.hypot(toX, toY) || 1;
      return { ...r, timer, x: toX / d, y: toY / d };
    }
    return { ...r, timer };
  }
  if (r.phase === 'idle') { const d = Math.hypot(toX, toY) || 1; return { phase: 'aim', timer: RUSH.aim, x: toX / d, y: toY / d, hit: false }; }
  if (r.phase === 'aim') return { ...r, phase: 'rush', timer: RUSH.rush };
  if (r.phase === 'rush') return { ...r, phase: 'stunned', timer: RUSH.stunned };
  return { ...createRush(), x: r.x, y: r.y };
}
