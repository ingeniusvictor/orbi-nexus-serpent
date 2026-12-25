/** AS-R2: independent targeting from each mounted core; pure and deterministic. */
export interface AssaultTargetPoint { x: number; y: number; health: number; spawnPortalTimer?: number; isElite?: boolean; isBoss?: boolean }
export interface AssaultTargetOrigin { x: number; y: number }
export function selectNearestAssaultTarget<T extends AssaultTargetPoint>(
  origin: AssaultTargetOrigin,
  enemies: readonly T[],
  range: number,
): T | null {
  if (!Number.isFinite(origin.x) || !Number.isFinite(origin.y) ||
      !Number.isFinite(range) || range <= 0) return null;
  let candidate: T | null = null;
  let bestSquare = range * range;
  for (const enemy of enemies) {
    if (!Number.isFinite(enemy.x) || !Number.isFinite(enemy.y) ||
        !Number.isFinite(enemy.health) || enemy.health <= 0 ||
        (enemy.spawnPortalTimer ?? 0) > 0) continue;
    const dx = origin.x - enemy.x;
    const dy = origin.y - enemy.y;
    const square = dx * dx + dy * dy;
    if (square < bestSquare) {
      bestSquare = square;
      candidate = enemy;
    }
  }
  return candidate;
}

/**
 * RV-17 — Punto de encuentro entre un disparo y un blanco en movimiento.
 * `skill` 0 apunta a donde está; 1 anticipa por completo. Sube con el tiempo de sala: un rival que gira a tu ritmo no la alarga sin fin.
 */
export function interceptPoint(
  origin: AssaultTargetOrigin, target: AssaultTargetOrigin, velocity: AssaultTargetOrigin, speed: number, skill: number
): AssaultTargetOrigin {
  const vx = velocity.x * skill, vy = velocity.y * skill;
  if (!(speed > 0) || !Number.isFinite(vx) || !Number.isFinite(vy)) return { x: target.x, y: target.y };
  const dx = target.x - origin.x, dy = target.y - origin.y;
  const a = vx * vx + vy * vy - speed * speed, b = 2 * (dx * vx + dy * vy), c = dx * dx + dy * dy, disc = b * b - 4 * a * c;
  if (a >= -1e-6 || disc < 0) return { x: target.x, y: target.y };
  const t = Math.min(90, (-b - Math.sqrt(disc)) / (2 * a));
  return t > 0 ? { x: target.x + vx * t, y: target.y + vy * t } : { x: target.x, y: target.y };
}
export const aimSkill = (roomSeconds: number): number => Math.max(0, Math.min(1, (roomSeconds - 10) / 20));
