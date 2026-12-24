/** RV-15 — Crías de luz: nacen cuando el Cerco purga rivales y pelean junto a la serpiente. */
import { TrailChain } from '../render/serpent/anatomy';
export const MAX_HATCHLINGS = 3, HATCHLING_LIFE = 60 * 16;
export type Hatchling = { id: number; x: number; y: number; vx: number; vy: number; life: number; bite: number; element: string; chain: TrailChain };
let serial = 0;
export function hatch(list: Hatchling[], x: number, y: number, element: string): Hatchling[] {
  if (list.length >= MAX_HATCHLINGS) {
    // Con el nido lleno, la más cansada recupera toda su vida.
    const weakest = list.reduce((a, b) => (a.life < b.life ? a : b));
    weakest.life = HATCHLING_LIFE;
    return list;
  }
  return [...list, { id: ++serial, x, y, vx: 0, vy: 0, life: HATCHLING_LIFE, bite: 0, element, chain: new TrailChain(9, 6.5) }];
}
type Target = { id: string; x: number; y: number; radius: number; health: number };
export function updateHatchlings<T extends Target>(
  list: Hatchling[], home: { x: number; y: number }, targets: readonly T[], dt: number, time: number,
  onBite: (h: Hatchling, target: T) => void
): Hatchling[] {
  list.forEach((h, i) => {
    h.life -= dt; h.bite = Math.max(0, h.bite - dt);
    let goal: { x: number; y: number } | undefined, prey: T | undefined, best = 560;
    for (const t of targets) {
      if (!(t.health > 0)) continue;
      const d = Math.hypot(t.x - h.x, t.y - h.y) + i * 40;
      if (d < best && Math.hypot(t.x - home.x, t.y - home.y) < 760) { best = d; prey = t; goal = t; }
    }
    if (!goal) {
      const a = time * 1.6 + (i * Math.PI * 2) / Math.max(1, list.length);
      goal = { x: home.x + Math.cos(a) * 95, y: home.y + Math.sin(a) * 95 };
    }
    const dx = goal.x - h.x, dy = goal.y - h.y, d = Math.hypot(dx, dy) || 1;
    const speed = prey ? 6.4 : Math.min(8, d * 0.09);
    // Tras morder toma distancia y vuelve a entrar.
    const sign = prey && h.bite > 14 ? -0.7 : 1, k = Math.min(1, 0.13 * dt);
    h.vx += ((dx / d) * speed * sign - h.vx) * k; h.vy += ((dy / d) * speed * sign - h.vy) * k;
    h.x += h.vx * dt; h.y += h.vy * dt;
    if (prey && h.bite <= 0 && Math.hypot(prey.x - h.x, prey.y - h.y) < prey.radius + 14) { h.bite = 34; onBite(h, prey); }
    h.chain.update(h.x, h.y, time);
  });
  return list.filter(h => h.life > 0);
}
