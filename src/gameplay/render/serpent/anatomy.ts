/** RV-14 — anatomía única de las serpientes ORBI.
 * Regla del creador: la misma serpiente mide lo mismo en los cuatro modos; cambian las reglas, no el cuerpo.
 * E1–E8 son las etapas; la novena es GAIA, unión de las nueve energías.
 */
export const GAIA_STAGE = 9;
export type SerpentAnatomy = {
  stage: number; halfWidth: number; headLength: number; tier: 0 | 1 | 2 | 3;
  fins: number; strands: number; glow: number; cores: number; tail: number;
};
const HALF_WIDTH = [8.5, 9.6, 10.7, 11.8, 12.9, 14, 15, 16, 17.5];

export function serpentAnatomy(rawStage: number): SerpentAnatomy {
  const stage = Math.max(1, Math.min(GAIA_STAGE, Math.round(Number.isFinite(rawStage) ? rawStage : 1)));
  const k = (stage - 1) / (GAIA_STAGE - 1);
  return {
    stage,
    halfWidth: HALF_WIDTH[stage - 1],
    headLength: HALF_WIDTH[stage - 1] * 5.4,
    tier: stage >= GAIA_STAGE ? 3 : stage >= 6 ? 2 : stage >= 3 ? 1 : 0,
    fins: stage < 2 ? 0 : 0.35 + k * 0.65,
    strands: stage < 4 ? 0 : stage < 7 ? 1 : stage < GAIA_STAGE ? 2 : 3,
    glow: 0.5 + k * 0.5,
    cores: Math.min(GAIA_STAGE, stage),
    tail: 0.6 + k * 0.4
  };
}

/** Grosor relativo a lo largo del cuerpo: cuello fino, tronco lleno y cola afilada. */
export function widthAt(t: number): number {
  if (t <= 0) return 0.8;
  if (t < 0.12) return 0.8 + (t / 0.12) * 0.2;
  if (t < 0.5) return 1;
  const k = Math.min(1, (t - 0.5) / 0.5);
  return Math.max(0.1, 1 - 0.9 * Math.pow(k, 1.35));
}

export type SpinePoint = { x: number; y: number; angle: number; s: number };

/** Curva Catmull-Rom remuestreada a paso constante. `points` va de la cabeza a la cola. */
export function buildSpine(points: readonly { x: number; y: number }[], step: number, maxPoints = 420): SpinePoint[] {
  const p = points.filter(q => q && Number.isFinite(q.x) && Number.isFinite(q.y));
  if (p.length < 2) return [];
  const dense: { x: number; y: number }[] = [];
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
    const n = Math.max(2, Math.min(10, Math.ceil(Math.hypot(c.x - b.x, c.y - b.y) / step) + 1));
    for (let j = 0; j < n; j++) {
      const t = j / n, t2 = t * t, t3 = t2 * t;
      const f = (k: 'x' | 'y') => 0.5 * (2 * b[k] + (c[k] - a[k]) * t
        + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3);
      dense.push({ x: f('x'), y: f('y') });
    }
  }
  dense.push(p[p.length - 1]);
  const out: SpinePoint[] = [{ x: dense[0].x, y: dense[0].y, angle: 0, s: 0 }];
  let carry = 0, total = 0;
  for (let i = 1; i < dense.length && out.length < maxPoints; i++) {
    let ax = dense[i - 1].x, ay = dense[i - 1].y;
    let len = Math.hypot(dense[i].x - ax, dense[i].y - ay);
    while (carry + len >= step && len > 0 && out.length < maxPoints) {
      const k = (step - carry) / len;
      ax += (dense[i].x - ax) * k; ay += (dense[i].y - ay) * k;
      len = Math.hypot(dense[i].x - ax, dense[i].y - ay);
      carry = 0; total += step;
      out.push({ x: ax, y: ay, angle: 0, s: total });
    }
    carry += len;
  }
  for (let i = 0; i < out.length; i++) {
    const a = out[Math.max(0, i - 1)], b = out[Math.min(out.length - 1, i + 1)];
    // Apunta hacia la cabeza.
    out[i].angle = Math.atan2(a.y - b.y, a.x - b.x);
  }
  return out;
}

/** Cadena visual para criaturas cuyo juego solo guarda la cabeza. No interviene en golpes ni IA. */
export class TrailChain {
  points: { x: number; y: number }[] = [];
  heading = 0;
  constructor(readonly count: number, readonly gap: number) {}
  update(x: number, y: number, phase: number, aim?: number): void {
    if (this.points.length === 0 || Math.hypot(this.points[0].x - x, this.points[0].y - y) > this.gap * this.count) {
      const a = aim ?? 0;
      this.heading = a;
      this.points = Array.from({ length: this.count }, (_, i) => ({
        x: x - Math.cos(a) * i * this.gap, y: y - Math.sin(a) * i * this.gap
      }));
    }
    const pts = this.points;
    pts[0].x = x; pts[0].y = y;
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i];
      const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1;
      if (d > this.gap) { b.x = a.x + dx / d * this.gap; b.y = a.y + dy / d * this.gap; }
    }
    const back = pts[Math.min(2, pts.length - 1)];
    const body = Math.atan2(y - back.y, x - back.x);
    let target = body;
    if (aim !== undefined) {
      let d = aim - body;
      while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2;
      target = body + Math.max(-0.9, Math.min(0.9, d));
    }
    let turn = target - this.heading;
    while (turn > Math.PI) turn -= Math.PI * 2; while (turn < -Math.PI) turn += Math.PI * 2;
    this.heading += turn * 0.18;
    this.phase = phase;
  }
  phase = 0;
  /** Puntos con ondulación de reptar, nula en la cabeza. */
  slither(amplitude: number): { x: number; y: number }[] {
    const pts = this.points;
    return pts.map((p, i) => {
      if (i === 0) return p;
      const a = pts[i - 1];
      const ang = Math.atan2(a.y - p.y, a.x - p.x) + Math.PI / 2;
      const k = Math.sin(this.phase * 3.2 - i * 0.75) * amplitude * Math.min(1, i / 3);
      return { x: p.x + Math.cos(ang) * k, y: p.y + Math.sin(ang) * k };
    });
  }
}
