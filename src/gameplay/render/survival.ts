/** RV-17 — Dibujo de ofrendas, serpiente de oro y reliquias de Supervivencia. */
import { OFFER_LIFE, RELICS, type Director } from '../survival';
import { css, energyMaterial, ENERGY_ORDER } from './serpent/materials';
import { drawSerpent, partsFor } from './serpent/drawSerpent';
type Ctx = CanvasRenderingContext2D;

export function drawDirector(ctx: Ctx, d: Director, time: number, low: boolean): void {
  if (d.offer) {
    const left = d.offer.life / OFFER_LIFE;
    for (const it of d.offer.items) {
      const m = energyMaterial(it.id), lvl = d.relics[it.id] ?? 0, bob = Math.sin(time * 2 + it.x) * 5, r = RELICS[it.id];
      ctx.save(); ctx.translate(it.x, it.y + bob);
      const g = ctx.createRadialGradient(0, 0, 8, 0, 0, 105);
      g.addColorStop(0, css(m.rim, 0.45)); g.addColorStop(1, css(m.rim, 0));
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 105, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(4,9,18,0.66)'; ctx.beginPath(); ctx.arc(0, 0, 44, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.16)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(0, 0, 48, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = css(m.rim); ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(0, 0, 48, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * left); ctx.stroke();
      ctx.drawImage(partsFor(m).core, -34, -34, 68, 68);
      ctx.textAlign = 'center'; ctx.shadowColor = '#000'; ctx.shadowBlur = 6;
      ctx.font = '800 21px "Space Grotesk", Inter, sans-serif'; ctx.fillStyle = css(m.rim); ctx.fillText(r.name + (lvl ? ' ' + 'I'.repeat(lvl + 1) : ''), 0, 78);
      ctx.font = '500 16px Inter, sans-serif'; ctx.fillStyle = '#eef8ff'; ctx.fillText(r.text, 0, 99);
      ctx.restore();
    }
  }
  const g = d.golden;
  if (g && g.trail.length > 4) {
    ctx.save(); ctx.globalAlpha = g.life < 3 ? 0.45 + Math.abs(Math.sin(time * 8)) * 0.55 : 1;
    const halo = ctx.createRadialGradient(g.x, g.y, 10, g.x, g.y, 130); halo.addColorStop(0, 'rgba(255,220,120,0.5)'); halo.addColorStop(1, 'rgba(255,200,80,0)');
    ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(g.x, g.y, 130, 0, Math.PI * 2); ctx.fill();
    drawSerpent(ctx, { points: g.trail, angle: g.angle, material: energyMaterial('foton'), head: 'guardian', halfWidth: 11, headLength: 58, fins: 1.5, strands: 2, glow: 1.5, tail: 1, time, low });
    ctx.fillStyle = '#fff6cf';
    for (let i = 0; i < 7; i++) {
      const p = g.trail[Math.min(g.trail.length - 1, i * 3)], a = time * 2 + i * 2.1, s = 2.2 + Math.sin(time * 5 + i) * 1.6;
      ctx.beginPath(); ctx.arc(p.x + Math.cos(a) * 24, p.y + Math.sin(a) * 24, Math.max(0.6, s), 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }
}
/** Fuera de pantalla: hacia dónde está la serpiente de oro. */
export function drawGoldenCompass(ctx: Ctx, d: Director, cx: number, cy: number, zoom: number, w: number, h: number, time: number): void {
  const g = d.golden; if (!g) return;
  const dx = g.x - cx, dy = g.y - cy;
  if (Math.abs(dx) * zoom < w / 2 - 30 && Math.abs(dy) * zoom < h / 2 - 30) return;
  const mx = w > 1000 ? 230 : 86, my = h > 560 ? 190 : 80, k = Math.min((w / 2 - mx) / (Math.abs(dx) || 1), (h / 2 - my) / (Math.abs(dy) || 1)), a = Math.atan2(dy, dx);
  ctx.save(); ctx.translate(w / 2 + dx * k, h / 2 + dy * k);
  ctx.fillStyle = '#ffd766'; ctx.shadowColor = '#ffb32e'; ctx.shadowBlur = 14 + Math.sin(time * 6) * 6;
  ctx.save(); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(26, 0); ctx.lineTo(4, -13); ctx.lineTo(9, 0); ctx.lineTo(4, 13); ctx.fill(); ctx.restore();
  ctx.shadowColor = '#000'; ctx.shadowBlur = 5; ctx.font = '700 14px Inter, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#ffe9ad'; ctx.fillText(`ORO ${Math.ceil(g.life)} s`, 0, 32);
  ctx.restore();
}
/** Tus reliquias, con su nivel. La coraza muestra si está lista. */
export function drawRelics(ctx: Ctx, d: Director, w: number, h: number, time: number): void {
  const own = ENERGY_ORDER.filter(id => d.relics[id]); if (!own.length) return;
  const small = h < 560, size = small ? 26 : 38, gap = size + 8, y = h - (small ? 24 : 36), x0 = w / 2 - ((own.length - 1) * gap) / 2;
  ctx.save();
  own.forEach((id, i) => {
    const x = x0 + i * gap, waiting = id === 'h2nova' && d.shieldWait > 0;
    ctx.globalAlpha = waiting ? 0.35 : 1; ctx.drawImage(partsFor(energyMaterial(id)).core, x - size / 2, y - size / 2, size, size); ctx.globalAlpha = 1;
    if (id === 'h2nova' && !waiting) { ctx.strokeStyle = `rgba(255,225,190,${0.6 + Math.sin(time * 4) * 0.3})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, size * 0.52, 0, Math.PI * 2); ctx.stroke(); }
    for (let k = 0; k < d.relics[id]!; k++) { ctx.fillStyle = css(energyMaterial(id).rim); ctx.fillRect(x - (d.relics[id]! - 1) * 4 + k * 8 - 2.5, y + size / 2 + 2, 5, 3); }
  });
  ctx.restore();
}
/** Aviso previo de los poderes de las anti-energías nuevas. */
export function drawCast(ctx: Ctx, x: number, y: number, color: string, left: number, total: number, reach: number): void {
  const k = 1 - left / total;
  ctx.save(); ctx.strokeStyle = color; ctx.globalAlpha = 0.35 + k * 0.6; ctx.lineWidth = 2 + k * 3;
  ctx.setLineDash([12, 9]); ctx.beginPath(); ctx.arc(x, y, reach, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
  ctx.beginPath(); ctx.arc(x, y, Math.max(1, reach * k), 0, Math.PI * 2); ctx.stroke(); ctx.restore();
}
