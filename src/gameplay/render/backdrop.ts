/** RV-14 — escenarios horneados y repetibles: suelo tecnológico del Nexus y nebulosa profunda. */
type Ctx = CanvasRenderingContext2D;
export type SceneMode = 'demo' | 'infinite' | 'nexus_assault' | 'vital_flow';
const TILE = 1024, NEB = 512;
const rng = (seed: number) => () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

function bakeFloor(primary: string, secondary: string, seed: number): HTMLCanvasElement {
  const c = document.createElement('canvas'); c.width = c.height = TILE;
  const g = c.getContext('2d')!, r = rng(seed);
  g.fillStyle = '#05080f'; g.fillRect(0, 0, TILE, TILE);
  // Placas de tamaño irregular sobre retícula de 64: bisel claro arriba, sombra abajo.
  const N = 16, U = TILE / N, used = new Uint8Array(N * N);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    if (used[y * N + x]) continue;
    let w = 1 + Math.floor(r() * 3), h = 1 + Math.floor(r() * 2);
    w = Math.min(w, N - x); h = Math.min(h, N - y);
    for (let k = 1; k < w; k++) if (used[y * N + x + k]) { w = k; break; }
    for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) used[(y + j) * N + x + k] = 1;
    const px = x * U + 2, py = y * U + 2, pw = w * U - 4, ph = h * U - 4, cut = 9, t = r();
    const L = 13 + t * 9;
    const gr = g.createLinearGradient(px, py, px + pw * 0.4, py + ph);
    gr.addColorStop(0, `rgb(${L + 6},${L + 13},${L + 27})`); gr.addColorStop(1, `rgb(${L * 0.55},${L * 0.75},${L * 1.4})`);
    g.beginPath(); g.moveTo(px + cut, py); g.lineTo(px + pw, py); g.lineTo(px + pw, py + ph - cut); g.lineTo(px + pw - cut, py + ph); g.lineTo(px, py + ph); g.lineTo(px, py + cut); g.closePath();
    g.fillStyle = gr; g.fill();
    g.strokeStyle = 'rgba(140,175,220,0.13)'; g.lineWidth = 1.2;
    g.beginPath(); g.moveTo(px, py + ph); g.lineTo(px, py + cut); g.lineTo(px + cut, py); g.lineTo(px + pw, py); g.stroke();
    if (t > 0.72 && pw > 80) {
      g.strokeStyle = 'rgba(0,0,0,0.45)'; g.lineWidth = 2;
      for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(px + 16 + k * 9, py + ph * 0.3); g.lineTo(px + 16 + k * 9, py + ph * 0.7); g.stroke(); }
    }
  }
  // Circuitos: trazos ortogonales y a 45°, repetidos en los bordes para que el mosaico no se note.
  const wrap = (draw: () => void) => { for (const ox of [-TILE, 0, TILE]) for (const oy of [-TILE, 0, TILE]) { g.save(); g.translate(ox, oy); draw(); g.restore(); } };
  const DIR = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];
  g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; g.lineJoin = 'round';
  for (let i = 0; i < 17; i++) {
    const color = i % 3 === 0 ? secondary : primary;
    let x = Math.floor(r() * N) * U, y = Math.floor(r() * N) * U, d = Math.floor(r() * 4) * 2;
    const p = new Path2D(); p.moveTo(x, y);
    const sx = x, sy = y;
    for (let k = 0; k < 3 + Math.floor(r() * 4); k++) {
      const len = U * (1 + Math.floor(r() * 3)) * (d % 2 ? 0.5 : 1);
      x += DIR[d][0] * len; y += DIR[d][1] * len; p.lineTo(x, y);
      d = (d + (r() < 0.5 ? 1 : 7)) % 8;
    }
    wrap(() => {
      g.strokeStyle = color;
      g.globalAlpha = 0.025; g.lineWidth = 13; g.stroke(p);
      g.globalAlpha = 0.05; g.lineWidth = 5; g.stroke(p);
      g.globalAlpha = 0.17; g.lineWidth = 1.5; g.stroke(p);
      g.fillStyle = color; g.globalAlpha = 0.24;
      for (const [cx, cy] of [[sx, sy], [x, y]]) { g.beginPath(); g.arc(cx, cy, 3.6, 0, Math.PI * 2); g.fill(); }
    });
  }
  return c;
}

function bakeNebula(a: number[], b: number[], seed: number): HTMLCanvasElement {
  const c = document.createElement('canvas'); c.width = c.height = NEB;
  const g = c.getContext('2d')!, img = g.createImageData(NEB, NEB), D = img.data, r = rng(seed);
  const table = Float32Array.from({ length: 4096 }, () => r());
  const noise = (x: number, y: number, per: number, o: number) => {
    const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy;
    const at = (i: number, j: number) => table[((((i % per) + per) % per) * 73 + (((j % per) + per) % per) * 179 + o * 977) & 4095];
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    return (at(ix, iy) * (1 - u) + at(ix + 1, iy) * u) * (1 - v) + (at(ix, iy + 1) * (1 - u) + at(ix + 1, iy + 1) * u) * v;
  };
  const fbm = (x: number, y: number, o: number) => { let s = 0, k = 0.5, p = 4; for (let i = 0; i < 5; i++) { s += noise(x * p, y * p, p, o + i) * k; k *= 0.52; p *= 2; } return s; };
  for (let y = 0; y < NEB; y++) for (let x = 0; x < NEB; x++) {
    const u = x / NEB, v = y / NEB;
    const w = fbm(u, v, 1), n = fbm(u + w * 0.35, v + w * 0.25, 7), m = fbm(u + 0.4, v + w * 0.3, 15);
    const cloud = Math.pow(Math.max(0, n - 0.36) * 2.1, 1.7), hue = Math.max(0, Math.min(1, (m - 0.38) * 4));
    const ridge = Math.pow(Math.max(0, 1 - Math.abs(n - 0.55) * 11), 2) * 0.35;
    const i = (y * NEB + x) * 4;
    for (let k = 0; k < 3; k++) D[i + k] = Math.min(255, [3, 6, 15][k] + (a[k] * (1 - hue) + b[k] * hue) * (cloud + ridge * cloud));
    D[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  return c;
}

const PALETTE: Record<SceneMode, { a: number[]; b: number[]; seed: number }> = {
  demo: { a: [22, 92, 128], b: [148, 84, 24], seed: 11 },
  infinite: { a: [78, 30, 140], b: [130, 22, 58], seed: 23 },
  nexus_assault: { a: [30, 48, 120], b: [96, 30, 120], seed: 37 },
  vital_flow: { a: [12, 92, 108], b: [22, 112, 66], seed: 53 }
};
const floors = new Map<string, HTMLCanvasElement>(), nebulas = new Map<string, HTMLCanvasElement>();
const patterns = new WeakMap<Ctx, Map<HTMLCanvasElement, CanvasPattern>>();
const patternOf = (ctx: Ctx, c: HTMLCanvasElement) => {
  let m = patterns.get(ctx); if (!m) { m = new Map(); patterns.set(ctx, m); }
  let p = m.get(c); if (!p) { p = ctx.createPattern(c, 'repeat')!; m.set(c, p); }
  return p;
};
export function warmScene(mode: SceneMode): void {
  if (!nebulas.has(mode)) { const p = PALETTE[mode]; nebulas.set(mode, bakeNebula(p.a, p.b, p.seed)); }
  if (mode === 'nexus_assault' && !floors.has(mode)) floors.set(mode, bakeFloor('#2fe0e8', '#a25bff', 5));
}
export type SceneView = { centerX: number; centerY: number; width: number; height: number };
export function drawNebula(ctx: Ctx, mode: SceneMode, v: SceneView, dim = 1): void {
  warmScene(mode);
  const s = 3.4, depth = 0.22, ox = v.centerX * (1 - depth), oy = v.centerY * (1 - depth);
  ctx.save();
  ctx.globalAlpha = dim; ctx.fillStyle = patternOf(ctx, nebulas.get(mode)!);
  ctx.translate(ox, oy); ctx.scale(s, s);
  ctx.fillRect((v.centerX - v.width / 2 - ox) / s - 8, (v.centerY - v.height / 2 - oy) / s - 8, v.width / s + 16, v.height / s + 16);
  ctx.restore();
}
/** Suelo fijo al mundo, recortado a la arena, con plataforma central y un foco que acompaña al jugador. */
export function drawNexusFloor(ctx: Ctx, v: SceneView, W: number, H: number, light: { x: number; y: number; color: string }, time: number, low: boolean): void {
  warmScene('nexus_assault');
  const x0 = Math.max(0, v.centerX - v.width / 2 - 20), y0 = Math.max(0, v.centerY - v.height / 2 - 20);
  const x1 = Math.min(W, v.centerX + v.width / 2 + 20), y1 = Math.min(H, v.centerY + v.height / 2 + 20);
  if (x1 <= x0 || y1 <= y0) return;
  ctx.save();
  ctx.fillStyle = patternOf(ctx, floors.get('nexus_assault')!); ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
  if (!low) {
    ctx.globalCompositeOperation = 'lighter';
    const lg = ctx.createRadialGradient(light.x, light.y, 10, light.x, light.y, 520);
    lg.addColorStop(0, light.color); lg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = 0.17; ctx.fillStyle = lg; ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
  }
  const cx = W / 2, cy = H / 2;
  if (Math.abs(cx - v.centerX) < v.width / 2 + 420 && Math.abs(cy - v.centerY) < v.height / 2 + 420) {
    ctx.globalCompositeOperation = 'source-over'; ctx.lineJoin = 'round';
    [[380, 0.55, 3], [300, 0.35, 1.5], [170, 0.7, 3], [70, 0.9, 2.5]].forEach(([r, a, w], i) => {
      ctx.beginPath();
      for (let k = 0; k <= 8; k++) { const t = (k / 8) * Math.PI * 2 + Math.PI / 8; ctx.lineTo(cx + Math.cos(t) * r, cy + Math.sin(t) * r); }
      ctx.globalAlpha = i === 0 ? 0.55 : 0.35; if (i < 3) { ctx.fillStyle = i % 2 ? '#0a1220' : '#0d1728'; ctx.fill(); }
      ctx.globalAlpha = a * (0.32 + 0.14 * Math.sin(time * 1.5 + i)); ctx.strokeStyle = '#3fe6ee'; ctx.lineWidth = w; ctx.stroke();
    });
  }
  ctx.restore();
}
