/** RV-14 — materiales. Colores tomados del arte de referencia del creador. */
export type RGB = readonly [number, number, number];
export type SerpentMaterial = {
  id: string; kind: 'energy' | 'blackout' | 'gaia';
  /** interior oscuro, cuerpo, borde luminoso, punto más caliente, cresta/aletas, ojos */
  deep: RGB; body: RGB; rim: RGB; hot: RGB; accent: RGB; eye: RGB;
};
export const hexToRgb = (hex: string): RGB => {
  const n = parseInt(hex.replace('#', '').slice(0, 6), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
export const css = (c: RGB, a = 1): string => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
const e = (id: string, deep: string, body: string, rim: string, hot: string, accent: string, eye: string): SerpentMaterial =>
  ({ id, kind: 'energy', deep: hexToRgb(deep), body: hexToRgb(body), rim: hexToRgb(rim), hot: hexToRgb(hot), accent: hexToRgb(accent), eye: hexToRgb(eye) });

export const ENERGY_ORDER = ['foton', 'hydro', 'aero', 'termo', 'magne', 'aton', 'kinetrix', 'h2nova', 'quantum'] as const;
export type EnergyId = (typeof ENERGY_ORDER)[number];
export const ENERGY_MATERIALS: Record<EnergyId, SerpentMaterial> = {
  foton: e('foton', '#3a1d02', '#c97a0c', '#ffd672', '#fff3c4', '#ffb833', '#ffffff'),
  hydro: e('hydro', '#04163f', '#1159c9', '#6fc4ff', '#dff5ff', '#3aa0ff', '#e8fbff'),
  aero: e('aero', '#0a2d38', '#4a9fb0', '#c4fbff', '#ffffff', '#a4eef2', '#ffffff'),
  termo: e('termo', '#360503', '#c22310', '#ff8a5c', '#ffe0a8', '#ff4a26', '#fff1b8'),
  magne: e('magne', '#1a0a4a', '#5b37d6', '#b9a2ff', '#f0e8ff', '#8a63ff', '#ffffff'),
  aton: e('aton', '#1c3003', '#6fae12', '#d4ff6a', '#fbffd2', '#a6ee2e', '#ffffff'),
  kinetrix: e('kinetrix', '#351400', '#c4530a', '#ffb878', '#fff0dc', '#ff8226', '#d8f6ff'),
  h2nova: e('h2nova', '#02302a', '#0f9d7c', '#8dffd8', '#eafff8', '#3fe8b4', '#ffffff'),
  quantum: e('quantum', '#33073e', '#a92bc4', '#ff9df6', '#ffeafd', '#ea5cf0', '#ffffff')
};
export const GAIA_MATERIAL: SerpentMaterial = {
  id: 'gaia', kind: 'gaia', deep: hexToRgb('#03252f'), body: hexToRgb('#0f8f9c'), rim: hexToRgb('#7ff2df'),
  hot: hexToRgb('#eafff6'), accent: hexToRgb('#f2b93c'), eye: hexToRgb('#ffd76a')
};
export function energyMaterial(id: string): SerpentMaterial {
  const key = id.toLowerCase() === 'terra' ? 'termo' : id.toLowerCase();
  return ENERGY_MATERIALS[key as EnergyId] ?? ENERGY_MATERIALS.foton;
}
const blackoutCache = new Map<string, SerpentMaterial>();
/** Anti-serpiente Blackout: placas negras con grietas del color de su energía invertida. */
export function blackoutMaterial(crack: string, eye = '#ff2d3d'): SerpentMaterial {
  const key = crack + eye;
  let m = blackoutCache.get(key);
  if (!m) {
    const c = hexToRgb(crack);
    // Los colores muy oscuros se aclaran para que la grieta se lea sobre negro.
    const lum = Math.max(c[0], c[1], c[2]);
    const k = lum < 200 ? 200 / Math.max(1, lum) : 1;
    const bright: RGB = [Math.min(255, c[0] * k), Math.min(255, c[1] * k), Math.min(255, c[2] * k)];
    m = {
      id: 'blackout-' + key, kind: 'blackout', deep: [8, 7, 13], body: [58, 54, 80], rim: [158, 148, 196],
      hot: bright, accent: [66, 61, 92], eye: hexToRgb(eye)
    };
    blackoutCache.set(key, m);
  }
  return m;
}
