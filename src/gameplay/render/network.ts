/** RV-16 — Dibujo de la Red Vital: nodos de energía y corrientes vivas entre ellos. */
import { litCount, NODE_REACH, veinControl, veinPoint, GIFTS, type VitalNet, type VitalNode } from '../redVital';
import { css, energyMaterial, GAIA_MATERIAL } from './serpent/materials';
import { partsFor } from './serpent/drawSerpent';

type Ctx = CanvasRenderingContext2D;
type View = { centerX: number; centerY: number; width: number; height: number };
const tone = (n: VitalNode, a = 1) => css(energyMaterial(n.id).rim, a);
const inView = (x: number, y: number, v: View, pad: number) => Math.abs(x - v.centerX) < v.width / 2 + pad && Math.abs(y - v.centerY) < v.height / 2 + pad;

export function drawNetwork(ctx: Ctx, net: VitalNet, v: View, time: number, head: { x: number; y: number }, low: boolean): void {
  ctx.save(); ctx.lineCap = 'round';
  net.links.forEach(([i, j], k) => {
    const a = net.nodes[i], b = net.nodes[j], c = veinControl(a, b, k);
    const pad = 80;
    if (Math.max(a.x, b.x, c.x) < v.centerX - v.width / 2 - pad || Math.min(a.x, b.x, c.x) > v.centerX + v.width / 2 + pad ||
      Math.max(a.y, b.y, c.y) < v.centerY - v.height / 2 - pad || Math.min(a.y, b.y, c.y) > v.centerY + v.height / 2 + pad) return;
    const path = () => { ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.quadraticCurveTo(c.x, c.y, b.x, b.y); };
    if (!(a.lit && b.lit)) {
      ctx.setLineDash([3, 22]); ctx.strokeStyle = 'rgba(150,176,205,0.30)'; ctx.lineWidth = 4; path(); ctx.stroke(); ctx.setLineDash([]);
      return;
    }
    const g = ctx.createLinearGradient(a.x, a.y, b.x, b.y);
    const A = net.awakened ? css(GAIA_MATERIAL.rim) : tone(a), B = net.awakened ? css(energyMaterial('foton').rim) : tone(b);
    g.addColorStop(0, A); g.addColorStop(1, B); ctx.strokeStyle = g;
    ctx.globalCompositeOperation = 'lighter';
    for (const [w, a] of low ? [[36, 0.12]] : [[78, 0.05], [44, 0.08], [18, 0.16]]) {
      ctx.globalAlpha = a; ctx.lineWidth = w; path(); ctx.stroke();
    }
    ctx.globalAlpha = 0.72; ctx.lineWidth = 4.5; path(); ctx.stroke();
    // La corriente fluye: trazos largos que viajan de un nodo al otro.
    ctx.globalAlpha = 0.9; ctx.lineWidth = 9; ctx.setLineDash([46, 150]); ctx.lineDashOffset = -time * 190; path(); ctx.stroke(); ctx.setLineDash([]);
    if (!low) for (let s = 0; s < 5; s++) {
      const q = veinPoint(a, b, k, (time * 0.12 + s / 5 + k * 0.07) % 1);
      ctx.globalAlpha = 0.95; ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(q.x, q.y + Math.sin(time * 3 + s * 2) * 9, 3.2, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  });
  for (const n of net.nodes) if (inView(n.x, n.y, v, NODE_REACH + 60)) drawNode(ctx, n, time, Math.hypot(head.x - n.x, head.y - n.y), net.awakened);
  ctx.restore();
}

function drawNode(ctx: Ctx, n: VitalNode, time: number, near: number, awakened: boolean): void {
  const lit = n.lit, core = partsFor(energyMaterial(n.id)).core, breathe = 1 + Math.sin(time * 1.7 + n.x) * 0.04;
  ctx.save(); ctx.translate(n.x, n.y);
  if (lit) {
    const r = 150 * breathe, g = ctx.createRadialGradient(0, 0, 10, 0, 0, r);
    g.addColorStop(0, tone(n, 0.5)); g.addColorStop(0.35, tone(n, 0.16)); g.addColorStop(1, tone(n, 0));
    ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
    ctx.globalCompositeOperation = 'source-over';
  } else {
    ctx.fillStyle = 'rgba(4,9,18,0.72)'; ctx.beginPath(); ctx.arc(0, 0, 62, 0, Math.PI * 2); ctx.fill();
  }
  // Nueve pétalos: la unión de las nueve está escrita en cada nodo.
  const spin = time * (lit ? 0.24 : 0.05);
  ctx.strokeStyle = lit ? tone(n, 0.95) : 'rgba(136,158,184,0.55)'; ctx.fillStyle = lit ? tone(n, 0.2) : 'rgba(80,98,122,0.16)'; ctx.lineWidth = lit ? 2.4 : 1.6;
  for (let i = 0; i < 9; i++) {
    ctx.save(); ctx.rotate(spin + (i / 9) * Math.PI * 2);
    ctx.beginPath(); ctx.moveTo(44, 0); ctx.quadraticCurveTo(58, -13, 76, 0); ctx.quadraticCurveTo(58, 13, 44, 0); ctx.fill(); ctx.stroke(); ctx.restore();
  }
  ctx.beginPath(); ctx.arc(0, 0, 40, 0, Math.PI * 2); ctx.stroke();
  const s = (lit ? 108 : 74) * breathe;
  ctx.globalAlpha = lit ? 1 : 0.3 + n.charge * 0.7; ctx.drawImage(core, -s / 2, -s / 2, s, s); ctx.globalAlpha = 1;
  if (!lit && near < 520) {
    ctx.setLineDash([12, 14]); ctx.lineDashOffset = -time * 24; ctx.strokeStyle = tone(n, near < NODE_REACH ? 0.8 : 0.35); ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, 0, NODE_REACH, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
  }
  if (!lit && n.charge > 0.01) {
    ctx.strokeStyle = 'rgba(4,9,18,0.8)'; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(0, 0, 92, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = tone(n); ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(0, 0, 92, -Math.PI / 2, -Math.PI / 2 + n.charge * Math.PI * 2); ctx.stroke();
  }
  if (n.flash > 0) {
    const k = 1 - n.flash; ctx.globalAlpha = n.flash; ctx.strokeStyle = tone(n); ctx.lineWidth = 14 * n.flash + 1;
    ctx.beginPath(); ctx.arc(0, 0, 60 + k * 420, 0, Math.PI * 2); ctx.stroke(); ctx.globalAlpha = 1;
  }
  if (n.attackedBy && !awakened) {
    const p = 0.5 + Math.sin(time * 9) * 0.5; ctx.strokeStyle = `rgba(255,70,100,${0.45 + p * 0.5})`; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(0, 0, 100 + p * 8, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.restore();
}

/** Brújula al borde: el nodo apagado más cercano y todo nodo bajo ataque. */
export function drawNodeCompass(ctx: Ctx, net: VitalNet, v: View, zoom: number, w: number, h: number, head: { x: number; y: number }, time: number): void {
  const dark = net.nodes.filter(n => !n.lit).sort((a, b) => Math.hypot(a.x - head.x, a.y - head.y) - Math.hypot(b.x - head.x, b.y - head.y))[0];
  const list = [...net.nodes.filter(n => n.attackedBy), ...(dark ? [dark] : [])];
  for (const n of list) {
    if (inView(n.x, n.y, v, -40)) continue;
    const dx = n.x - v.centerX, dy = n.y - v.centerY, d = Math.hypot(dx, dy) || 1;
    // Marco libre de paneles: la brújula nunca queda bajo el HUD ni sobre las nueve luces.
    const mx = w > 1000 ? 240 : 90, top = h > 560 ? 200 : 84, bottom = h > 560 ? 150 : 84;
    const k = Math.min((w / 2 - mx) / (Math.abs(dx) || 1), (h / 2 - (dy < 0 ? top : bottom)) / (Math.abs(dy) || 1), zoom);
    const x = w / 2 + dx * k, y = h / 2 + dy * k, a = Math.atan2(dy, dx), hot = Boolean(n.attackedBy);
    ctx.save(); ctx.translate(x, y); ctx.globalAlpha = hot ? 0.75 + Math.sin(time * 9) * 0.25 : 0.95;
    const core = partsFor(energyMaterial(n.id)).core; ctx.drawImage(core, -19, -19, 38, 38);
    ctx.rotate(a); ctx.fillStyle = hot ? '#ff5470' : tone(n); ctx.beginPath(); ctx.moveTo(35, 0); ctx.lineTo(21, -9); ctx.lineTo(21, 9); ctx.fill();
    ctx.rotate(-a); ctx.font = '600 13px "Exo 2", sans-serif'; ctx.textAlign = 'center'; ctx.shadowColor = '#000'; ctx.shadowBlur = 5; ctx.fillStyle = hot ? '#ffb3c0' : '#e8f6ff';
    ctx.fillText(hot ? 'ATAQUE' : `${Math.round((d - NODE_REACH) / 40)} m`, 0, 36); ctx.restore();
  }
}

/** Nueve luces: el progreso completo de la red de un vistazo, y el regalo recién obtenido. */
export function drawNetworkHud(ctx: Ctx, net: VitalNet, w: number, h: number, time: number): void {
  const small = h < 560, gap = small ? 22 : 30, size = small ? 24 : 34, y = h - (small ? 22 : 40), n = litCount(net);
  ctx.save(); ctx.textAlign = 'center'; ctx.shadowColor = 'rgba(0,0,0,0.9)'; ctx.shadowBlur = 6;
  net.nodes.forEach((node, i) => {
    const x = w / 2 + (i - 4) * gap;
    ctx.globalAlpha = node.attackedBy ? 0.55 + Math.sin(time * 9) * 0.45 : 1;
    if (node.lit) ctx.drawImage(partsFor(energyMaterial(node.id)).core, x - size / 2, y - size / 2, size, size);
    else { ctx.strokeStyle = tone(node, 0.65); ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, size * 0.2, 0, Math.PI * 2); ctx.stroke(); }
  });
  ctx.globalAlpha = 1;
  if (net.giftTimer > 0 && net.lastGift) {
    const g = GIFTS[net.lastGift], slim = w < 560, tx = slim ? 16 : w / 2; if (slim) ctx.textAlign = 'left'; // en teléfono, a la izquierda: a la derecha está el Pulso
    ctx.globalAlpha = Math.min(1, net.giftTimer);
    ctx.font = `italic 900 ${small ? 17 : 24}px "Exo 2", sans-serif`; ctx.fillStyle = css(energyMaterial(net.lastGift).rim);
    ctx.fillText(net.awakened ? 'LA RED DESPIERTA' : `NODO ${g.name} · ${n} DE 9`, tx, y - (small ? 42 : 58));
    ctx.font = `500 ${small ? 13 : 16}px "Exo 2", sans-serif`; ctx.fillStyle = '#eaf6ff';
    ctx.fillText(net.awakened ? slim ? 'Los nueve regalos quedan contigo' : 'Las nueve energías son GAIA. Los nueve regalos quedan contigo.' : g.gift, tx, y - (small ? 24 : 34));
  } else if (net.riding > 0.4) {
    ctx.globalAlpha = net.riding; ctx.font = '700 15px "Exo 2", sans-serif'; ctx.fillStyle = '#c4fbff'; ctx.fillText('CORRIENTE VITAL · +35 % velocidad', w / 2, y - (small ? 24 : 34));
  }
  ctx.restore();
}
