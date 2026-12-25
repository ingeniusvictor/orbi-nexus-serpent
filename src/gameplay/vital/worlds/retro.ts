import { headCell } from '../sim';
import { CELL, coreAt, frameOf, hash, toWorld, type Ctx, type WorldArt } from './kit';
const D = '#1d2a12', M = '#8b9c43', U = CELL / 8;
/** Mapas de bits de 8 × 8, como en las primeras pantallas. */
const BIT: Record<string, string[]> = {
  body: ['........', '.######.', '.######.', '.##..##.', '.##..##.', '.######.', '.######.', '........'], core: ['........', '.######.', '.#....#.', '.#.##.#.', '.#.##.#.', '.#....#.', '.######.', '........'],
  head: ['.######.', '######..', '#..####.', '#.#####.', '#######.', '######..', '#######.', '.######.'], tail: ['........', '........', '..#####.', '.######.', '.######.', '..#####.', '........', '........'],
  food: ['....##..', '...#....', '..####..', '.######.', '.#.####.', '.######.', '..####..', '........'], rare: ['...##...', '...##...', '########', '.######.', '..####..', '.######.', '.##..##.', '........'], brick: ['########', '#..#...#', '#..#...#', '########', '#....#.#', '#....#.#', '########', '........']
};
function bit(ctx: Ctx, id: string, x: number, y: number, rot = 0, flip = false): void {
  ctx.save(); ctx.translate(x, y); if (rot) ctx.rotate(rot); if (flip) ctx.scale(1, -1);
  BIT[id].forEach((row, j) => { for (let i = 0; i < 8; i++) if (row[i] === '#') ctx.fillRect(-CELL / 2 + i * U, -CELL / 2 + j * U, U - 0.7, U - 0.7); }); ctx.restore();
}
export const retro: WorldArt = {
  bake(ctx, f) {
    ctx.fillStyle = '#2a3417'; ctx.fillRect(f.l - f.m, f.t - f.m, f.w + f.m * 2, f.h + f.m * 2); ctx.fillStyle = 'rgba(0,0,0,.16)'; for (let y = f.t - f.m; y < f.t + f.h + f.m; y += 10) ctx.fillRect(f.l - f.m, y, f.w + f.m * 2, 4);
    ctx.fillStyle = '#151c0b'; ctx.beginPath(); ctx.roundRect(f.l - 26, f.t - 26, f.w + 52, f.h + 52, 26); ctx.fill(); ctx.fillStyle = '#b3c45c'; ctx.fillRect(f.l - 10, f.t - 10, f.w + 20, f.h + 20);
    const g = ctx.createLinearGradient(f.l, f.t, f.l + f.w, f.t + f.h); g.addColorStop(0, '#c0d067'); g.addColorStop(1, '#a3b54c'); ctx.fillStyle = g; ctx.fillRect(f.l, f.t, f.w, f.h);
    ctx.fillStyle = 'rgba(60,80,20,.09)'; for (let x = 0; x < f.w; x += U) ctx.fillRect(f.l + x, f.t, 0.8, f.h); for (let y = 0; y < f.h; y += U) ctx.fillRect(f.l, f.t + y, f.w, 0.8);
    // borde punteado: se puede cruzar
    ctx.fillStyle = D; for (let x = 0; x < f.w; x += U * 4) { ctx.fillRect(f.l + x, f.t - U, U * 2, U - 0.7); ctx.fillRect(f.l + x, f.t + f.h, U * 2, U - 0.7); } for (let y = 0; y < f.h; y += U * 4) { ctx.fillRect(f.l - U, f.t + y, U - 0.7, U * 2); ctx.fillRect(f.l + f.w, f.t + y, U - 0.7, U * 2); }
  },
  draw(ctx, s) {
    const { v, time } = s, blink = Math.floor(time * 4) % 4 > 0, rot = (dx: number, dy: number) => Math.atan2(dy, dx);
    const paint = () => {
      for (const o of v.obstacles) { const p = toWorld(v, o.x, o.y); bit(ctx, 'brick', p.x, p.y); }
      for (const q of v.foods) if (blink) { const p = toWorld(v, q.x, q.y); bit(ctx, q.rare ? 'rare' : 'food', p.x, p.y); }
      const h = headCell(v), cells = v.step > 0.5 ? [h, ...v.body.slice(0, v.grow > 0 ? undefined : -1)] : v.body, n = cells.length, cores = coreAt(s, n);
      cells.forEach((c, i) => { const p = toWorld(v, c.x, c.y); if (!i) { bit(ctx, 'head', p.x, p.y, rot(v.dir.x, v.dir.y), v.dir.x < 0); return; } if (i === n - 1) { const b = cells[i - 1]; let dx = b.x - c.x, dy = b.y - c.y; if (Math.abs(dx) > 1) dx = -Math.sign(dx); if (Math.abs(dy) > 1) dy = -Math.sign(dy); bit(ctx, 'tail', p.x, p.y, rot(dx, dy)); return; } bit(ctx, cores.has(i) ? 'core' : 'body', p.x, p.y); });
    };
    ctx.save(); ctx.translate(3, 4); ctx.fillStyle = M; paint(); ctx.restore(); ctx.fillStyle = v.hurt > 0 && blink ? M : D; paint(); void frameOf; void hash;
  }
};
