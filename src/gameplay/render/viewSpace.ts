/** RV-13 — funciones puras de encuadre: estrellas con paralaje, avisos fuera de pantalla y sacudida. */
export type Vec = { x: number; y: number };
export type View = { centerX: number; centerY: number; width: number; height: number };

const mod = (n: number, m: number) => ((n % m) + m) % m;

/**
 * Posiciones de mundo de una estrella repetida en mosaico, para que el cielo cubra
 * siempre la vista. `depth` 0 = pegada a la cámara (infinita), 1 = fija al mundo.
 * El mosaico no depende del zoom: las estrellas no saltan cuando la cámara se acerca.
 */
export function tileStar(star: Vec, view: View, depth: number, tileW: number, tileH: number): Vec[] {
  const left = view.centerX - view.width / 2;
  const top = view.centerY - view.height / 2;
  const ox = star.x + view.centerX * (1 - depth);
  const oy = star.y + view.centerY * (1 - depth);
  const out: Vec[] = [];
  for (let x = left + mod(ox - left, tileW); x < left + view.width; x += tileW) {
    for (let y = top + mod(oy - top, tileH); y < top + view.height; y += tileH) out.push({ x, y });
  }
  return out;
}

export type EdgeMarker = { x: number; y: number; angle: number; distance: number; boss: boolean };

/**
 * Flechas hacia hostiles vivos que no se ven. Se colocan sobre una elipse interior,
 * lejos de los paneles del HUD, y se limitan a los más cercanos.
 */
export function offscreenMarkers<T extends Vec & { radius?: number; isBoss?: boolean }>(
  targets: readonly T[], view: View, zoom: number, viewW: number, viewH: number, max = 6
): EdgeMarker[] {
  const found: EdgeMarker[] = [];
  for (const target of targets) {
    if (!Number.isFinite(target.x) || !Number.isFinite(target.y)) continue;
    const dx = target.x - view.centerX;
    const dy = target.y - view.centerY;
    const r = target.radius ?? 0;
    if (Math.abs(dx) - r <= view.width / 2 && Math.abs(dy) - r <= view.height / 2) continue;
    const angle = Math.atan2(dy * zoom, dx * zoom);
    found.push({
      x: viewW / 2 + Math.cos(angle) * viewW * 0.33,
      y: viewH / 2 + Math.sin(angle) * viewH * 0.33,
      angle, distance: Math.hypot(dx, dy), boss: target.isBoss === true
    });
  }
  return found
    .sort((a, b) => Number(b.boss) - Number(a.boss) || a.distance - b.distance)
    .slice(0, max);
}

/** Desplazamiento de sacudida en píxeles; se apaga de forma gradual. */
export function shakeOffset(time: number, intensity: number, phase: number, reducedMotion: boolean): Vec {
  if (reducedMotion || !(time > 0) || !(intensity > 0)) return { x: 0, y: 0 };
  const amount = Math.min(12, intensity) * Math.min(1, time / 8);
  return { x: Math.sin(phase * 1.7) * amount, y: Math.cos(phase * 2.3) * amount };
}
