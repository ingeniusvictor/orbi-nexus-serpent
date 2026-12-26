/** RV-23 — Dibujo del duelo en línea. Es la Fisura Neón a lo grande: mismo suelo, mismas serpientes, tu estela y la de ellos. */
import { ARENA, type Pt } from '../../online/duel';
import type { DuelClient, DuelNote, Other } from '../../online/client';
import { css, glow, TAU, type Ctx } from '../vital/worlds/kit';
import { energyMaterial } from './serpent/materials';
import { label, riftGround, star, trail } from './rifts';
import { drawForm } from './worldField';
const BOX = { x: 0, y: 0, w: ARENA.w, h: ARENA.h }, M = 560;
type Spark = { x: number; y: number; vx: number; vy: number; t: number; c: string }; type Pop = { x: number; y: number; t: number; text: string; c: string };
export class DuelStage {
  private sparks: Spark[] = []; private pops: Pop[] = []; private rings: { x: number; y: number; t: number; c: string }[] = []; private cam: Pt | null = null; /** centro de lo que se ve */ at: Pt = { x: 0, y: 0 }; shake = 0;
  warm(): void { riftGround({ id: 'neon', box: BOX }); }
  /** Celebra lo que pasó. No decide nada. */
  note(n: DuelNote, c: DuelClient): void {
    const tint = (id: number) => css(energyMaterial(c.seats.find(s => s.id === id)?.energy ?? 'foton').accent);
    if (n.type === 'light') { this.burst(n.x, n.y, '#fff3a8', 7); return; } if (n.type !== 'crash') return;
    this.burst(n.x, n.y, tint(n.who), 34); this.rings.push({ x: n.x, y: n.y, t: 0, c: tint(n.who) }); if (n.by >= 0) this.pops.push({ x: n.x, y: n.y - 30, t: 0, text: n.by === c.you ? '¡CHOCÓ! +1' : n.who === c.you ? 'CHOCASTE' : `+1 ${c.seats.find(s => s.id === n.by)?.name ?? ''}`, c: n.by === c.you ? '#ffe04d' : n.who === c.you ? '#ff8494' : '#ffffff' });
    if (n.who === c.you || n.by === c.you) this.shake = 1;
  }
  private burst(x: number, y: number, c: string, n: number): void { for (let i = 0; i < n && this.sparks.length < 160; i++) { const a = Math.random() * TAU, v = 60 + Math.random() * 300; this.sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, c }); } }
  draw(ctx: Ctx, c: DuelClient, w: number, h: number, zoom: number, time: number, dt: number, low: boolean): void {
    const mine = c.mine(), dead = c.me.dead > 0, k = dead ? 0.05 : 0.35; this.cam ??= { x: mine.x, y: mine.y }; const jump = Math.hypot(mine.x - this.cam.x, mine.y - this.cam.y); if (jump > 500) this.cam = { x: mine.x, y: mine.y }; const e = 1 - (1 - k) ** (dt * 60); this.cam.x += (mine.x - this.cam.x) * e; this.cam.y += (mine.y - this.cam.y) * e; this.shake = Math.max(0, this.shake - dt * 3.2);
    // Cerca del borde la cámara se queda dentro: la pantalla muestra arena, no vacío.
    const hold = (v: number, size: number, view: number) => { const m = view / 2 - Math.min(150, view * 0.2); return m * 2 >= size ? size / 2 : Math.max(m, Math.min(size - m, v)); }, cx = hold(this.cam.x, ARENA.w, w / zoom), cy = hold(this.cam.y, ARENA.h, h / zoom); this.at = { x: cx, y: cy };
    const sx = Math.sin(time * 71) * this.shake * 7, sy = Math.cos(time * 83) * this.shake * 7; ctx.save(); ctx.fillStyle = '#080312'; ctx.fillRect(0, 0, w, h); ctx.translate(w / 2 + sx, h / 2 + sy); ctx.scale(zoom, zoom); ctx.translate(-cx, -cy); ctx.drawImage(riftGround({ id: 'neon', box: BOX }), -M, -M, ARENA.w + M * 2, ARENA.h + M * 2);
    for (const l of c.lights) { const z = 1 + Math.sin(time * 5 + l.id) * 0.14; glow(ctx, l.x, l.y, 34, [255, 240, 150], 0.7); star(ctx, l.x, l.y, 9 * z, time + l.id, '#fff9d0', '#7a5a00'); }
    const others = c.others(), lead = Math.max(0, ...c.scores.values());
    for (const o of others) if (!o.dead) trail(ctx, [...o.trail, o], css(energyMaterial(this.energy(c, o.id)).accent), 13, low);
    if (!dead && mine.trail.length > 1) { ctx.save(); ctx.globalAlpha = 0.72; trail(ctx, mine.trail, css(energyMaterial(this.energy(c, c.you)).accent), 8, true); ctx.restore(); }
    for (const o of others) if (!o.dead) this.rider(ctx, c, o, time, low, lead); if (!dead) this.rider(ctx, c, { id: c.you, x: mine.x, y: mine.y, a: mine.a, dead: false, shield: c.me.shield > 0, boosting: c.boosting, score: c.scores.get(c.you) ?? 0, trail: mine.trail }, time, low, lead);
    for (const r of this.rings) { r.t += dt * 1.7; ctx.globalAlpha = Math.max(0, 1 - r.t); ctx.strokeStyle = r.c; ctx.lineWidth = 12 * (1 - r.t) + 1; ctx.beginPath(); ctx.arc(r.x, r.y, 20 + r.t * 150, 0, TAU); ctx.stroke(); } this.rings = this.rings.filter(r => r.t < 1);
    for (const s of this.sparks) { s.t += dt * 1.6; s.x += s.vx * dt; s.y += s.vy * dt; s.vx *= 0.96; s.vy *= 0.96; ctx.globalAlpha = Math.max(0, 1 - s.t); ctx.fillStyle = s.c; ctx.beginPath(); ctx.arc(s.x, s.y, 5 * (1 - s.t) + 1, 0, TAU); ctx.fill(); } this.sparks = this.sparks.filter(s => s.t < 1);
    for (const p of this.pops) { p.t += dt * 0.8; ctx.globalAlpha = Math.min(1, 2 - p.t * 2); label(ctx, p.text, p.x, p.y - p.t * 40, 32, p.c); } this.pops = this.pops.filter(p => p.t < 1); ctx.globalAlpha = 1; ctx.restore();
    this.arrows(ctx, c, others, w, h, zoom);
  }
  private energy(c: DuelClient, id: number): string { return c.seats.find(s => s.id === id)?.energy ?? 'foton'; }
  private rider(ctx: Ctx, c: DuelClient, o: Other, time: number, low: boolean, lead: number): void {
    const mat = energyMaterial(this.energy(c, o.id)), pts: Pt[] = [{ x: o.x, y: o.y }]; let len = 0; for (let i = o.trail.length - 1; i >= 0 && len < 210; i--) { const q = o.trail[i], p = pts[pts.length - 1], d = Math.hypot(q.x - p.x, q.y - p.y); if (d < 5) continue; if (d > 90) break; len += d; pts.push(q); }
    while (pts.length < 4) { const p = pts[pts.length - 1]; pts.push({ x: p.x - Math.cos(o.a) * 12, y: p.y - Math.sin(o.a) * 12 }); }
    if (o.boosting) glow(ctx, o.x, o.y, 74, mat.rim, 0.8); ctx.save(); if (o.shield) ctx.globalAlpha = 0.55 + Math.sin(time * 18) * 0.25; drawForm(ctx, 'neon', { points: pts, angle: o.a, halfWidth: 10.5, material: mat, stage: 3, cores: [], time, low, alpha: ctx.globalAlpha }); ctx.restore();
    if (o.shield) { ctx.save(); ctx.strokeStyle = '#fff'; ctx.globalAlpha = 0.8; ctx.lineWidth = 3; ctx.setLineDash([10, 7]); ctx.lineDashOffset = -time * 50; ctx.beginPath(); ctx.arc(o.x, o.y, 30, 0, TAU); ctx.stroke(); ctx.restore(); }
    const s = c.seats.find(q => q.id === o.id); if (s) { label(ctx, s.name, o.x, o.y - 42, 19, o.id === c.you ? '#ffe9a0' : '#ffffff'); if (o.score > 0 && o.score === lead) star(ctx, o.x, o.y - 66, 10, Math.sin(time * 2) * 0.2, '#ffd21f', '#5a3b00'); }
  }
  private arrows(ctx: Ctx, c: DuelClient, others: Other[], w: number, h: number, zoom: number): void {
    for (const o of others) { if (o.dead) continue; const x = (o.x - this.at.x) * zoom + w / 2, y = (o.y - this.at.y) * zoom + h / 2; if (x > 0 && x < w && y > 0 && y < h) continue; const px = Math.max(26, Math.min(w - 26, x)), py = Math.max(w < h ? 150 : 90, Math.min(h - 34, y)); ctx.save(); ctx.translate(px, py); ctx.rotate(Math.atan2(y - py, x - px)); ctx.beginPath(); ctx.moveTo(17, 0); ctx.lineTo(-9, -12); ctx.lineTo(-3, 0); ctx.lineTo(-9, 12); ctx.closePath(); ctx.lineWidth = 5; ctx.lineJoin = 'round'; ctx.strokeStyle = 'rgba(5,4,16,.85)'; ctx.stroke(); ctx.fillStyle = css(energyMaterial(this.energy(c, o.id)).rim); ctx.fill(); ctx.restore(); }
  }
}
