/** RV-14 — dibuja cualquier serpiente del juego: guardianes, GAIA, Blackout y jefes. Solo presentación. */
import { buildSpine, widthAt, type SpinePoint } from './anatomy';
import { bakeBody, bakeCore, bakeFin, bakeGlow, bakeHead, bakeTail, BODY_L, BODY_W, HEAD_S, type HeadVariant, type Sprite } from './bake';
import { css, type SerpentMaterial } from './materials';

type Parts = { body: Sprite; fin: Sprite; tail: Sprite; glow: Sprite; core: Sprite; heads: Map<HeadVariant, Sprite> };
const cache = new Map<string, Parts>();
export function partsFor(m: SerpentMaterial): Parts {
  let p = cache.get(m.id);
  if (!p) {
    p = {
      body: bakeBody(m), fin: bakeFin(m), tail: bakeTail(m),
      glow: bakeGlow(m.kind === 'blackout' ? m.hot : m.accent), core: bakeCore(m), heads: new Map()
    };
    cache.set(m.id, p);
  }
  return p;
}
export function headFor(m: SerpentMaterial, v: HeadVariant): Sprite {
  const p = partsFor(m);
  let h = p.heads.get(v);
  if (!h) { h = bakeHead(m, v); p.heads.set(v, h); }
  return h;
}

export type SerpentCore = { index?: number; t?: number; material: SerpentMaterial; scale?: number };
export type SerpentDraw = {
  points: readonly { x: number; y: number }[];
  angle: number;
  material: SerpentMaterial;
  head: HeadVariant;
  halfWidth: number;
  headLength: number;
  fins?: number; strands?: number; glow?: number; tail?: number;
  cores?: readonly SerpentCore[];
  time: number;
  low?: boolean;
  shadow?: boolean;
  /** 0–1: destello blanco al recibir daño. */
  hit?: number;
  strandColors?: readonly string[];
  twin?: boolean;
};

export function drawSerpent(ctx: CanvasRenderingContext2D, o: SerpentDraw): void {
  const W = o.halfWidth, low = o.low === true;
  // Las criaturas pequeñas necesitan menos franjas; a su tamaño no se nota.
  const step = Math.max(low ? 4.5 : W < 12 ? 3.8 : 3, W * (low ? 0.42 : 0.28));
  const spine = buildSpine(o.points, step);
  if (spine.length < 3 || !(W > 0)) return;
  const parts = partsFor(o.material), n = spine.length, total = spine[n - 1].s;
  const M = ctx.getTransform();
  const base = ctx.globalAlpha;
  const place = (x: number, y: number, a: number, sx = 1, sy = 1) => {
    const c = Math.cos(a), s = Math.sin(a);
    ctx.setTransform(
      (M.a * c + M.c * s) * sx, (M.b * c + M.d * s) * sx, (M.c * c - M.a * s) * sy, (M.d * c - M.b * s) * sy,
      M.a * x + M.c * y + M.e, M.b * x + M.d * y + M.f);
  };
  const width = (i: number) => W * widthAt(spine[i].s / total);
  ctx.save();

  if (o.shadow && !low) {
    // Sombra sobre el suelo: separa a la serpiente del escenario.
    ctx.globalAlpha = base * 0.42; ctx.strokeStyle = '#000308'; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (const [k, from, to] of [[1.9, 0, 0.62], [1.0, 0.6, 1]] as const) {
      ctx.lineWidth = W * k; ctx.beginPath();
      for (let i = Math.floor(from * (n - 1)); i <= to * (n - 1); i += 2) ctx.lineTo(spine[i].x + W * 0.5, spine[i].y + W * 1.15);
      ctx.stroke();
    }
  }

  // Resplandor aditivo por debajo.
  const glow = o.glow ?? 0.7;
  if (glow > 0) {
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = base * glow * (o.material.kind === 'blackout' ? 0.30 : 0.24);
    const every = Math.max(2, Math.round((W * (low ? 2.2 : 1.3)) / step));
    for (let i = 0; i < n; i += every) {
      const r = width(i) * 3.2 + W * 0.6;
      ctx.drawImage(parts.glow, spine[i].x - r, spine[i].y - r, r * 2, r * 2);
    }
    ctx.globalCompositeOperation = 'source-over';
  }
  ctx.globalAlpha = base;

  // Cola.
  const end = spine[n - 1], tl = W * 4.6 * (o.tail ?? 1), sway = Math.sin(o.time * 3.4) * 0.16;
  place(end.x, end.y, end.angle + sway);
  ctx.drawImage(parts.tail, -tl * 0.97, -tl * 0.4, tl, tl * 0.8);

  // Aletas pares, de la cola al cuello, detrás del tronco.
  const fins = o.fins ?? 0;
  if (fins > 0) {
    const gap = Math.max(3, Math.round(W * 2.35 / step));
    for (let i = n - Math.round(gap * 0.7); i > gap * 0.9; i -= gap) {
      const q = spine[i], w = width(i), size = (0.55 + 0.75 * Math.sin(Math.PI * Math.min(1, q.s / total * 1.12 + 0.1))) * W * fins;
      if (size < 2) continue;
      const beat = Math.sin(o.time * 4 - i * 0.12) * 0.10;
      for (const s of [1, -1]) {
        place(q.x, q.y, q.angle + s * beat, 1, s);
        ctx.drawImage(parts.fin, -size * 2.0, w * 0.5, size * 2.2, size * 1.65);
      }
    }
  }

  const strands = low ? Math.min(1, o.strands ?? 0) : o.strands ?? 0;
  if (strands) drawStrands(ctx, M, spine, width, o, strands, false, base);

  // Tronco: franjas de textura iluminada a lo largo de la curva.
  ctx.globalAlpha = base;
  const texPer = (BODY_W / 2) / W * (o.material.kind === 'gaia' ? 0.9 : 0.62), sw = Math.max(1.5, step * texPer * 1.35);
  for (let i = n - 1; i >= 0; i--) {
    const q = spine[i], w = width(i);
    let u = (q.s * texPer) % BODY_L;
    if (u > BODY_L - sw) u = Math.max(0, BODY_L - sw);
    place(q.x, q.y, q.angle, -1, 1);
    ctx.drawImage(parts.body, u, 0, sw, BODY_W, -step * 0.68, -w, step * 1.36, w * 2);
  }

  // Pulso de energía que viaja de la cabeza a la cola.
  if (!low && o.material.kind !== 'blackout') {
    ctx.globalCompositeOperation = 'lighter';
    for (let k = 0; k < 2; k++) {
      const turn = o.time * 0.32 + k * 0.5; // un reloj apenas negativo en el primer cuadro no debe salirse del cuerpo
      const i = Math.min(n - 1, Math.floor((turn - Math.floor(turn)) * (n - 1))) || 0, r = width(i) * 1.7;
      ctx.setTransform(M); ctx.globalAlpha = base * 0.5;
      ctx.drawImage(parts.glow, spine[i].x - r, spine[i].y - r, r * 2, r * 2);
    }
    ctx.globalCompositeOperation = 'source-over';
  }

  // Núcleos dentro del cuerpo, con aro que lo rodea.
  ctx.globalAlpha = base;
  if (o.cores) for (const core of o.cores) {
    const seg = core.index !== undefined ? o.points[Math.max(0, Math.min(o.points.length - 1, core.index))] : undefined;
    let i = Math.round((core.t ?? 0) * (n - 1));
    if (seg) { let best = 1e9; for (let k = 0; k < n; k += 2) { const d = (spine[k].x - seg.x) ** 2 + (spine[k].y - seg.y) ** 2; if (d < best) { best = d; i = k; } } }
    const q = spine[Math.max(0, Math.min(n - 1, i))], w = Math.max(W * 0.62, width(Math.max(0, Math.min(n - 1, i)))) * (core.scale ?? 1);
    const pulse = 1 + Math.sin(o.time * 4 + i) * 0.05, r = w * 1.62 * pulse;
    ctx.setTransform(M);
    ctx.drawImage(partsFor(core.material).core, q.x - r, q.y - r, r * 2, r * 2);
    place(q.x, q.y, q.angle);
    ctx.strokeStyle = css(core.material.rim, 0.95); ctx.lineWidth = Math.max(1, w * 0.13);
    ctx.beginPath(); ctx.ellipse(0, 0, w * 0.42, w * 1.22, 0, 0, Math.PI * 2); ctx.stroke();
  }

  if (strands) drawStrands(ctx, M, spine, width, o, strands, true, base);

  // Cabeza: el sprite deja margen para cuernos; 0.6 es la escala con que se horneó.
  ctx.globalAlpha = base;
  const box = o.headLength / 0.6, head = headFor(o.material, o.head), h0 = spine[0];
  const heads = o.twin ? [-0.42, 0.42] : [0];
  for (const off of heads) {
    const a = o.angle + off, k = o.twin ? 0.8 : 1;
    place(h0.x + Math.cos(a) * o.headLength * 0.12, h0.y + Math.sin(a) * o.headLength * 0.12, a);
    ctx.drawImage(head, -box * k * 0.53, -box * k * 0.5, box * k, box * k);
    if (o.hit) {
      ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = base * Math.min(1, o.hit);
      ctx.drawImage(head, -box * k * 0.53, -box * k * 0.5, box * k, box * k);
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = base;
    }
  }
  ctx.restore();
}

/** Filamentos que se enroscan: la mitad pasa por detrás del cuerpo y la otra por delante. */
function drawStrands(ctx: CanvasRenderingContext2D, M: DOMMatrix, spine: SpinePoint[], width: (i: number) => number,
  o: SerpentDraw, count: number, front: boolean, base: number): void {
  ctx.save(); ctx.setTransform(M);
  ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
  const W = o.halfWidth, wave = W * 8.5;
  for (let k = 0; k < count; k++) {
    ctx.strokeStyle = o.strandColors?.[k] ?? css(k % 2 ? o.material.hot : o.material.rim);
    const path = new Path2D(); let pen = false;
    for (let i = 2; i < spine.length; i++) {
      const q = spine[i], ph = q.s / wave * Math.PI * 2 - o.time * 2.2 + k * (Math.PI * 2 / count);
      if ((Math.cos(ph) > 0) !== front) { pen = false; continue; }
      const off = Math.sin(ph) * width(i) * (1.42 + k * 0.16), a = q.angle + Math.PI / 2;
      const x = q.x + Math.cos(a) * off, y = q.y + Math.sin(a) * off;
      if (pen) path.lineTo(x, y); else { path.moveTo(x, y); pen = true; }
    }
    ctx.globalAlpha = base * 0.22; ctx.lineWidth = W * 0.42; ctx.stroke(path);
    ctx.globalAlpha = base * 0.9; ctx.lineWidth = Math.max(0.9, W * 0.1); ctx.stroke(path);
  }
  ctx.restore();
}

export { HEAD_S };
