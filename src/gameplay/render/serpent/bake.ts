/** RV-14 — horneado procedural de materiales.
 * Cada pieza se ilumina píxel a píxel una sola vez (normales, borde fresnel, vetas y brillo) y después
 * se dibuja como imagen: aspecto de volumen con el costo de unos cuantos drawImage.
 */
import { css, type RGB, type SerpentMaterial } from './materials';

export type Sprite = HTMLCanvasElement;
export const BODY_W = 80;
export const BODY_L = 384;
export const HEAD_S = 288;

const clamp = (n: number, a = 0, b = 1) => (n < a ? a : n > b ? b : n);
const smooth = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const hash = (x: number, y: number) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };

function make(w: number, h: number): { c: Sprite; g: CanvasRenderingContext2D } {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return { c, g: c.getContext('2d', { willReadFrequently: true })! };
}

/** Distancia al borde de celdas (Worley), periódica en x. Devuelve 0 en la grieta. */
function cellEdge(x: number, y: number, period: number): number {
  const ix = Math.floor(x), iy = Math.floor(y);
  let d1 = 9, d2 = 9;
  for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
    const cx = ix + i, cy = iy + j, wx = ((cx % period) + period) % period;
    const dx = cx + hash(wx, cy) - x, dy = cy + hash(wx + 31, cy + 17) - y;
    const d = Math.sqrt(dx * dx + dy * dy);
    if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) d2 = d;
  }
  return d2 - d1;
}

/** Franja de cuerpo vista desde arriba: x = a lo largo, y = sección transversal. */
export function bakeBody(m: SerpentMaterial): Sprite {
  const { c, g } = make(BODY_L, BODY_W);
  const img = g.createImageData(BODY_L, BODY_W);
  const D = img.data, half = BODY_W / 2;
  const { deep, body, rim, hot, accent } = m;
  for (let y = 0; y < BODY_W; y++) {
    const v = (y + 0.5 - half) / (half - 1), av = Math.abs(v);
    if (av >= 1) continue;
    const nz = Math.sqrt(1 - v * v), fres = 1 - nz, arc = Math.asin(v);
    const edge = smooth(0, 0.05, 1 - av);
    for (let x = 0; x < BODY_L; x++) {
      let r = 0, gr = 0, b = 0;
      const add = (col: RGB, k: number) => { r += col[0] * k; gr += col[1] * k; b += col[2] * k; };
      if (m.kind === 'energy') {
        // Tubo translúcido con costillas curvas, venas doradas y núcleo de luz.
        const ph = ((x / 32 + v * v * 0.42) % 1 + 1) % 1;
        const rib = Math.exp(-Math.pow(Math.min(ph, 1 - ph) * 11, 2));
        const swell = Math.sin(ph * Math.PI);
        const vein = 1 - smooth(0.0, 0.13, cellEdge(x / 32, arc * 1.7 + 4, 12));
        add(deep, 0.85 + 0.3 * swell);
        add(body, 0.10 + 0.24 * swell * nz + 0.80 * Math.pow(fres, 0.9));
        add(rim, 1.05 * Math.pow(fres, 1.7) + rib * (0.16 + 0.34 * nz) + 0.30 * Math.exp(-Math.pow((v + 0.42) * 6, 2)) * swell);
        add(hot, vein * 0.42 * nz * nz + 0.34 * Math.exp(-Math.pow(v * 9, 2)) + 0.5 * Math.pow(fres, 4));
      } else if (m.kind === 'gaia') {
        // Escamas en rombo, lomo turquesa y flancos de placas doradas.
        const flank = smooth(0.66, 0.74, av);
        const ty = arc * 3.6, row = Math.floor(ty), sx = x / 24 + (((row % 2) + 2) % 2) * 0.5;
        const fx = sx - Math.floor(sx), fy = ty - row;
        const dm = Math.abs(fx - 0.5) + Math.abs(fy - 0.5);
        const lit = clamp(0.35 + 0.8 * (1 - fx) * (1 - dm * 0.7));
        const line = smooth(0.42, 0.5, Math.max(Math.abs(fx - 0.5), Math.abs(fy - 0.5)));
        const tone = 0.5 + 0.5 * Math.sin((x / BODY_L) * Math.PI * 4);
        const k = 1 - flank;
        add(deep, k * 0.7);
        add(body, k * lit * (0.75 + 0.35 * tone) * (0.5 + 0.6 * nz));
        add([40, 210, 120], k * lit * 0.18 * (1 - tone));
        add(rim, k * (0.36 * Math.pow(lit, 4) * nz + line * 0.22));
        const pl = (x / 24) % 1, plate = 0.45 + 0.55 * (1 - pl);
        add([112, 66, 10], flank * 0.7); add(accent, flank * plate * 0.75);
        add([255, 240, 190], flank * smooth(0.12, 0, pl) * 0.55 + Math.pow(fres, 5) * 0.35);
        add(hot, 0.16 * Math.exp(-Math.pow(v * 10, 2)));
      } else {
        // Placas facetadas superpuestas; la luz sale por las grietas.
        const ph = (((x / 48 - av * 0.55) % 1) + 1) % 1;
        const facet = Math.floor((v + 1) * 2.5), fl = 0.4 + 0.6 * hash(facet, Math.floor(x / 48 - av * 0.55) % 8 + 3);
        const crackCell = cellEdge(x / 48, arc * 1.5 + 9, 8);
        const crack = 1 - smooth(0.015, 0.085, crackCell);
        const halo = 1 - smooth(0.0, 0.32, crackCell);
        const seam = smooth(0.90, 1, ph);
        add(deep, 1);
        add(body, (0.15 + 0.85 * (1 - ph)) * fl * (0.35 + 0.65 * nz) * 1.15);
        add(rim, smooth(0.10, 0, ph) * 0.75 * nz + 0.55 * Math.pow(fres, 2.4));
        r *= 1 - seam * 0.85; gr *= 1 - seam * 0.85; b *= 1 - seam * 0.85;
        add(hot, crack * 0.95 + halo * 0.16 + seam * 0.18 + 0.4 * Math.pow(fres, 5));
        add([255, 255, 255], crack * crack * 0.25);
      }
      const o = (y * BODY_L + x) * 4;
      D[o] = r; D[o + 1] = gr; D[o + 2] = b; D[o + 3] = edge * 255;
    }
  }
  g.putImageData(img, 0, 0);
  return c;
}

type Shape = (p: Path2D) => void;
type LayerOpts = { base: RGB; mid: RGB; light: RGB; round: number; relief?: number; rim?: number; alpha?: number; facet?: boolean; scale?: number };

function boxBlur(src: Float32Array, S: number, r: number): Float32Array<ArrayBufferLike> {
  let a: Float32Array<ArrayBufferLike> = src, out: Float32Array<ArrayBufferLike> = new Float32Array(S * S);
  const n = 2 * r + 1;
  for (let pass = 0; pass < 4; pass++) {
    const horizontal = pass % 2 === 0;
    for (let i = 0; i < S; i++) {
      let sum = 0;
      const at = (k: number) => (k < 0 || k >= S ? 0 : horizontal ? a[i * S + k] : a[k * S + i]);
      for (let k = -r; k <= r; k++) sum += at(k);
      for (let k = 0; k < S; k++) {
        out[horizontal ? i * S + k : k * S + i] = sum / n;
        sum += at(k + r + 1) - at(k - r);
      }
    }
    const t = a === src ? new Float32Array(S * S) : a;
    a = out; out = t;
  }
  return a;
}

/** Convierte una silueta plana en una pieza con volumen: domo suavizado → normales → luz + borde fresnel. */
function shade(target: CanvasRenderingContext2D, S: number, shape: Shape, o: LayerOpts): void {
  const { c, g } = make(S, S);
  g.setTransform(S * 0.6, 0, 0, S * 0.6, S * 0.53, S / 2);
  const p = new Path2D(); shape(p);
  g.fillStyle = '#fff'; g.fill(p);
  const img = g.getImageData(0, 0, S, S), D = img.data;
  const mask = new Float32Array(S * S);
  for (let i = 0; i < mask.length; i++) mask[i] = D[i * 4 + 3] / 255;
  const blur = boxBlur(mask, S, Math.max(1, Math.round(o.round * S)));
  const relief = (o.relief ?? 1) * S * o.round * 2.2;
  for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
    const i = y * S + x;
    if (mask[i] <= 0) { D[i * 4 + 3] = 0; continue; }
    let nx = -(blur[i + 1] - blur[i - 1]) * relief, ny = -(blur[i + S] - blur[i - S]) * relief;
    if (o.facet) {
      const ang = Math.round(Math.atan2(ny, nx) / (Math.PI / 4)) * (Math.PI / 4), mag = Math.round(Math.hypot(nx, ny) * 2.2) / 2.2;
      nx = Math.cos(ang) * mag; ny = Math.sin(ang) * mag;
    }
    const inv = 1 / Math.sqrt(nx * nx + ny * ny + 1);
    const nz = inv; nx *= inv; ny *= inv;
    const diff = clamp(nx * 0.42 - ny * 0.18 + nz * 0.86);
    const lit = Math.pow(diff, 1.9);
    const spec = Math.pow(clamp(nx * 0.24 - ny * 0.12 + nz * 0.97), 26);
    const fr = Math.pow(1 - nz, 1.4) * (o.rim ?? 1);
    let tex = 1;
    if (o.scale) {
      const row = Math.floor(y / S * o.scale), sx = x / S * o.scale + (row % 2) * 0.5;
      const fx = sx - Math.floor(sx), fy = y / S * o.scale - row;
      tex = 0.72 + 0.42 * (1 - Math.abs(fx - 0.45)) * (1 - Math.abs(fy - 0.5));
    }
    for (let k = 0; k < 3; k++) {
      D[i * 4 + k] = clamp((o.base[k] * (1 - lit * 0.6) + o.mid[k] * lit * tex + o.light[k] * (fr * 1.15 + spec * 0.5)) / 255) * 255;
    }
    D[i * 4 + 3] = mask[i] * 255 * (o.alpha ?? 1);
  }
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.putImageData(img, 0, 0);
  target.drawImage(c, 0, 0);
}

const poly = (pts: number[][]): Shape => p => {
  pts.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y)));
  p.closePath();
};
/** Curva cerrada suave a partir de medio contorno superior, reflejado. */
const mirrored = (pts: number[][]): Shape => p => {
  const all = [...pts, ...pts.slice().reverse().filter(q => q[1] !== 0).map(([x, y]) => [x, -y])];
  const mid = (a: number[], b: number[]) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const m0 = mid(all[all.length - 1], all[0]);
  p.moveTo(m0[0], m0[1]);
  all.forEach((q, i) => { const m = mid(q, all[(i + 1) % all.length]); p.quadraticCurveTo(q[0], q[1], m[0], m[1]); });
  p.closePath();
};
/** Cuerno curvo: base gruesa, punta fina. side = ±1. */
const horn = (side: number, x0: number, y0: number, cx: number, cy: number, x1: number, y1: number, w: number): Shape => p => {
  p.moveTo(x0 + w * 0.6, side * (y0 - w));
  p.quadraticCurveTo(cx, side * (cy - w * 0.7), x1, side * y1);
  p.quadraticCurveTo(cx - w * 0.3, side * (cy + w), x0 - w * 0.6, side * (y0 + w));
  p.closePath();
};

export type HeadVariant = 'baby' | 'young' | 'guardian' | 'gaia' | 'blackout' | 'armored' | 'spitter' | 'boss';

/** Cabeza de dragón-serpiente vista desde arriba, mirando a +x. Longitud de hocico a nuca ≈ 1. */
export function bakeHead(m: SerpentMaterial, variant: HeadVariant): Sprite {
  const S = HEAD_S, { c, g } = make(S, S);
  const dark = m.kind === 'blackout', gaia = m.kind === 'gaia';
  const acc = { base: gaia ? [96, 54, 6] as RGB : dark ? [16, 14, 24] as RGB : m.deep, mid: m.accent, light: gaia ? [255, 240, 190] as RGB : m.rim };
  const skin = { base: m.deep, mid: dark ? mix(m.deep, m.body, 0.75) : gaia ? m.body : mix(m.body, m.rim, 0.12), light: dark ? [92, 86, 118] as RGB : m.rim };
  const hornC = { base: mix(acc.base, acc.mid, 0.25), mid: mix(acc.mid, acc.light, dark ? 0.12 : 0.45), light: acc.light };
  const big = variant === 'guardian' || variant === 'gaia' || variant === 'boss';
  const none = variant === 'baby';
  const f = dark;
  for (const s of [1, -1]) {
    // Cresta lateral: láminas barridas hacia atrás.
    const n = none ? 1 : big ? 5 : variant === 'armored' ? 3 : 3;
    for (let i = 0; i < n; i++) {
      const k = i / Math.max(1, n - 1), len = (none ? 0.17 : big ? 0.42 : 0.32) * (1 - Math.abs(k - 0.35) * 0.55);
      const bx = 0.02 - k * 0.32, by = 0.225 - k * 0.055, a = 2.45 + k * 0.42;
      const tx = bx + Math.cos(a) * len, ty = by + Math.sin(a) * len;
      shade(g, S, poly([[bx + 0.09, s * (by - 0.02)], [(bx + tx) / 2 + 0.035, s * ((by + ty) / 2 + 0.04)], [tx, s * ty], [(bx + tx) / 2 - 0.02, s * ((by + ty) / 2 - 0.035)], [bx - 0.05, s * (by - 0.05)]]),
        { ...acc, round: 0.014, relief: 1.3, facet: f, rim: 1.1 });
    }
  }
  // Mandíbula, un poco más ancha y oscura que el cráneo.
  shade(g, S, mirrored([[0.47, 0.04], [0.40, 0.125], [0.20, 0.175], [0.02, 0.265], [-0.20, 0.235], [-0.46, 0.165], [-0.52, 0.0]]),
    { base: m.deep, mid: mix(m.deep, m.body, 0.6), light: m.rim, round: 0.03, facet: f, rim: dark ? 0.9 : 1.2 });
  if (variant === 'spitter' || variant === 'boss') {
    // Boca encendida.
    const gl = g.createRadialGradient(S * 0.8, S / 2, 1, S * 0.8, S / 2, S * 0.1);
    gl.addColorStop(0, css([255, 255, 255])); gl.addColorStop(0.35, css(m.hot)); gl.addColorStop(1, css(m.hot, 0));
    g.fillStyle = gl; g.fillRect(0, 0, S, S);
  }
  // Cráneo y hocico.
  shade(g, S, mirrored([[0.50, 0.0], [0.47, 0.075], [0.36, 0.10], [0.22, 0.105], [0.06, 0.205], [-0.14, 0.20], [-0.40, 0.135], [-0.50, 0.0]]),
    { ...skin, round: 0.05, relief: 1.15, facet: f, rim: 1.15, scale: gaia ? 34 : undefined });
  // Cuernos principales, por encima de la nuca.
  if (!none) for (const s of [1, -1]) {
    const L = big ? 1 : variant === 'young' ? 0.66 : 0.8;
    if (big) shade(g, S, horn(s, 0.0, 0.17, -0.16, 0.36, -0.34, 0.47, 0.032), { ...hornC, round: 0.014, relief: 1.4, facet: f, rim: 1 });
    shade(g, S, horn(s, -0.08, 0.10, -0.12 - 0.30 * L, 0.20, -0.14 - 0.62 * L, 0.10 + 0.17 * L, 0.044),
      { ...hornC, round: 0.018, relief: 1.4, facet: f, rim: 1 });
  }
  // Líneas de energía bajo la piel.
  g.save(); g.setTransform(S * 0.6, 0, 0, S * 0.6, S * 0.53, S / 2);
  g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; g.lineJoin = 'round';
  for (const [w, al] of [[0.03, 0.16], [0.009, dark ? 0.95 : 0.8]] as const) {
    g.strokeStyle = css(m.hot, gaia ? al * 0.5 : al); g.lineWidth = w;
    for (const s of [1, -1]) {
      const p = new Path2D();
      p.moveTo(0.44, s * 0.018); p.quadraticCurveTo(0.28, s * 0.075, 0.20, s * 0.085);
      p.moveTo(0.02, s * 0.17); p.lineTo(-0.10, s * 0.10); p.lineTo(-0.24, s * 0.12); p.lineTo(-0.44, s * 0.06);
      p.moveTo(-0.10, s * 0.10); p.lineTo(-0.18, s * 0.03);
      if (dark) { p.moveTo(0.30, s * 0.10); p.lineTo(0.22, s * 0.05); p.lineTo(0.12, s * 0.07); p.moveTo(-0.24, s * 0.12); p.lineTo(-0.30, s * 0.19); }
      g.stroke(p);
    }
  }
  g.restore();
  // Arcos de las cejas.
  for (const s of [1, -1]) {
    shade(g, S, poly([[0.24, s * 0.075], [0.10, s * 0.185], [-0.14, s * 0.235], [-0.30, s * 0.20], [-0.10, s * 0.145], [0.08, s * 0.105]]),
      { ...acc, round: 0.02, relief: 1.2, facet: f, rim: 1.3 });
    if (variant === 'armored') shade(g, S, poly([[0.34, s * 0.05], [0.24, s * 0.16], [0.05, s * 0.27], [0.0, s * 0.2], [0.18, s * 0.08]]), { ...acc, round: 0.02, facet: true });
  }
  // Quilla central: placas encadenadas del hocico a la nuca.
  const plates = none ? 2 : 4;
  for (let i = 0; i < plates; i++) {
    const x = 0.36 - i * (0.72 / plates), w = 0.034 + i * 0.012, l = 0.62 / plates;
    shade(g, S, poly([[x, 0], [x - l * 0.35, w], [x - l * 1.15, 0], [x - l * 0.35, -w]]), { ...acc, round: 0.014, relief: 1.2, facet: f, rim: 1.2 });
  }
  g.setTransform(S * 0.6, 0, 0, S * 0.6, S * 0.53, S / 2);
  for (const s of [1, -1]) {
    // Fosas nasales.
    g.fillStyle = css(m.deep, 0.9);
    g.beginPath(); g.ellipse(0.42, s * 0.043, 0.02, 0.009, s * 0.5, 0, Math.PI * 2); g.fill();
    // Ojos: halo, iris y pupila de luz.
    g.save(); g.translate(0.13, s * 0.138); g.rotate(s * -0.42); g.scale(1.45, 1.45);
    // Cuenca oscura: separa la luz del ojo del metal de la ceja.
    g.fillStyle = css(mix(m.deep, [0, 0, 0], 0.45), 0.92);
    g.beginPath(); g.moveTo(0.092, 0); g.quadraticCurveTo(0, 0.062, -0.09, 0.012); g.quadraticCurveTo(0, -0.058, 0.092, 0); g.fill();
    const eg = g.createRadialGradient(0, 0, 0.005, 0, 0, 0.13);
    const tint = m.kind === 'energy' ? m.rim : m.eye;
    eg.addColorStop(0, css(tint, 0.95)); eg.addColorStop(0.35, css(tint, 0.35)); eg.addColorStop(1, css(tint, 0));
    g.globalCompositeOperation = 'lighter'; g.fillStyle = eg; g.fillRect(-0.14, -0.14, 0.28, 0.28);
    g.globalCompositeOperation = 'source-over';
    g.fillStyle = css(m.eye);
    g.beginPath(); g.moveTo(0.068, 0); g.quadraticCurveTo(0, 0.036, -0.062, 0.006); g.quadraticCurveTo(0, -0.034, 0.068, 0); g.fill();
    g.fillStyle = dark ? 'rgba(255,240,235,0.95)' : gaia ? 'rgba(60,24,0,0.9)' : 'rgba(255,255,255,0.95)';
    g.beginPath(); g.ellipse(0.008, 0.002, gaia ? 0.008 : 0.024, gaia ? 0.022 : 0.010, 0, 0, Math.PI * 2); g.fill();
    g.restore();
  }
  return c;
}

const mix = (a: RGB, b: RGB, k: number): RGB => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];

/** Aleta: membrana con radios, nace en (0,0) y barre hacia -x, +y. Ocupa 128×96. */
export function bakeFin(m: SerpentMaterial): Sprite {
  const { c, g } = make(128, 96);
  const dark = m.kind === 'blackout';
  const edge = m.kind === 'gaia' ? ([255, 226, 140] as RGB) : m.rim;
  g.translate(118, 4);
  const p = new Path2D('M 0 0 C -14 16 -46 40 -114 58 C -92 42 -84 32 -80 24 C -68 26 -62 16 -62 3 Z');
  const gr = g.createLinearGradient(0, 0, -96, 74);
  gr.addColorStop(0, css(m.accent, dark ? 1 : 0.95)); gr.addColorStop(0.55, css(m.accent, dark ? 0.98 : 0.6)); gr.addColorStop(1, css(edge, dark ? 0.95 : 0.35));
  g.fillStyle = gr; g.fill(p);
  g.save(); g.clip(p);
  g.lineCap = 'round';
  for (let i = 0; i < 6; i++) {
    g.strokeStyle = css(dark ? m.deep : edge, dark ? 0.8 : 0.55); g.lineWidth = 2;
    g.beginPath(); g.moveTo(-4 - i * 9, 1); g.quadraticCurveTo(-30 - i * 8, 20 - i * 2, -110 + i * 7, 57 - i * 8); g.stroke();
  }
  g.restore();
  g.strokeStyle = css(dark ? m.rim : edge, 0.95); g.lineWidth = 2.4; g.lineJoin = 'round'; g.stroke(p);
  if (dark) { g.strokeStyle = css(m.hot, 0.8); g.lineWidth = 1.4; g.beginPath(); g.moveTo(-6, 5); g.quadraticCurveTo(-46, 34, -106, 55); g.stroke(); }
  return c;
}

/** Cola: tres láminas en llama. Nace en el borde derecho y apunta a -x. 160×128. */
export function bakeTail(m: SerpentMaterial): Sprite {
  const { c, g } = make(160, 128);
  const dark = m.kind === 'blackout';
  const edge = m.kind === 'gaia' ? ([255, 226, 140] as RGB) : m.rim;
  g.translate(156, 64);
  const blade = (sy: number, len: number, w: number) => {
    const p = new Path2D(`M 2 ${-4 * sy} C -30 ${-w * sy} -${len * 0.6} ${-w * 1.1 * sy} -${len} ${-w * 1.7 * sy} C -${len * 0.7} ${-w * 0.4 * sy} -${len * 0.4} ${2 * sy} 2 ${4 * sy} Z`);
    const gr = g.createLinearGradient(0, 0, -len, 0);
    gr.addColorStop(0, css(m.accent, 1)); gr.addColorStop(0.7, css(m.accent, dark ? 1 : 0.7)); gr.addColorStop(1, css(edge, dark ? 1 : 0.25));
    g.fillStyle = gr; g.fill(p); g.strokeStyle = css(edge, 0.9); g.lineWidth = 2; g.stroke(p);
  };
  blade(1, 104, 24); blade(-1, 104, 24);
  const p = new Path2D('M 4 -9 C -50 -20 -96 -8 -152 0 C -96 8 -50 20 4 9 Z');
  const gr = g.createLinearGradient(0, 0, -150, 0);
  gr.addColorStop(0, css(m.body, 1)); gr.addColorStop(0.5, css(m.accent, 0.95)); gr.addColorStop(1, css(edge, dark ? 1 : 0.4));
  g.fillStyle = gr; g.fill(p); g.strokeStyle = css(edge, 1); g.lineWidth = 2.2; g.stroke(p);
  g.strokeStyle = css(m.hot, 0.8); g.lineWidth = 2; g.beginPath(); g.moveTo(0, 0); g.lineTo(-120, 0); g.stroke();
  return c;
}

/** Halo aditivo suave. */
export function bakeGlow(color: RGB): Sprite {
  const { c, g } = make(128, 128);
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, css(color, 0.75)); gr.addColorStop(0.3, css(color, 0.32)); gr.addColorStop(0.65, css(color, 0.08)); gr.addColorStop(1, css(color, 0));
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  return c;
}

/** Núcleo de energía: esfera de cristal con luz interior, visible dentro del cuerpo. */
export function bakeCore(m: SerpentMaterial): Sprite {
  const S = 128, { c, g } = make(S, S), h = S / 2;
  const halo = g.createRadialGradient(h, h, 0, h, h, h);
  halo.addColorStop(0, css(m.hot, 1)); halo.addColorStop(0.24, css(m.rim, 0.95)); halo.addColorStop(0.5, css(m.accent, 0.42)); halo.addColorStop(1, css(m.accent, 0));
  g.fillStyle = halo; g.fillRect(0, 0, S, S);
  const R = h * 0.54;
  const ball = g.createRadialGradient(h, h, R * 0.1, h, h, R);
  ball.addColorStop(0, css([255, 255, 255])); ball.addColorStop(0.3, css(m.hot)); ball.addColorStop(0.62, css(m.accent)); ball.addColorStop(0.9, css(m.deep, 0.9)); ball.addColorStop(1, css(m.rim));
  g.fillStyle = ball; g.beginPath(); g.arc(h, h, R, 0, Math.PI * 2); g.fill();
  g.strokeStyle = css(m.rim, 1); g.lineWidth = 3; g.stroke();
  g.fillStyle = 'rgba(255,255,255,0.75)'; g.beginPath(); g.ellipse(h - R * 0.36, h - R * 0.44, R * 0.24, R * 0.13, -0.6, 0, Math.PI * 2); g.fill();
  return c;
}
