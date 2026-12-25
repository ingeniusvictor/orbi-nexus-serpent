/** RV-18 — Todo lo que depende de jugar en un teléfono, en un solo lugar. */
export type PhoneMode = 'portrait' | 'landscape' | 'none';
export const phoneMode = (w: number, h: number): PhoneMode => (w < h ? (w < 620 ? 'portrait' : 'none') : h < 500 ? 'landscape' : 'none');
/** Aleja la cámara en pantallas chicas: siempre se ven al menos ~560 unidades del mundo en el lado corto. */
export const phoneZoom = (w: number, h: number): number => Math.max(0.5, Math.min(1, Math.min(w, h) / 560));

export type Stick = { active: boolean; startX: number; startY: number; curX: number; curY: number; angle: number };
/** La base sigue al dedo: girar en redondo responde al instante y el pulgar nunca se queda sin espacio. */
export function dragStick(s: Stick, x: number, y: number, reach = 38): number | null {
  s.curX = x; s.curY = y;
  const dx = x - s.startX, dy = y - s.startY, d = Math.hypot(dx, dy);
  if (d <= 8) return null;
  if (d > reach) { s.startX = x - (dx / d) * reach; s.startY = y - (dy / d) * reach; }
  return (s.angle = Math.atan2(dy, dx));
}
/** Deslizar en cruz, como la viborita: cada 16 px de gesto claro es un giro. */
export function swipeDirection(s: Stick, x: number, y: number): { x: number; y: number } | null {
  const dx = x - s.startX, dy = y - s.startY;
  s.curX = x; s.curY = y;
  if (Math.max(Math.abs(dx), Math.abs(dy)) < 16) return null;
  s.startX = x; s.startY = y;
  return Math.abs(dx) > Math.abs(dy) ? { x: Math.sign(dx), y: 0 } : { x: 0, y: Math.sign(dy) };
}

class Haptics {
  enabled = true;
  private last = 0;
  play(pattern: number | number[], gap = 60): void {
    if (!this.enabled || typeof navigator === 'undefined' || !navigator.vibrate) return;
    const now = Date.now(); if (now - this.last < gap) return; this.last = now;
    try { navigator.vibrate(pattern); } catch { /* el juego sigue sin vibración */ }
  }
  bite(): void { this.play(14); }
  hurt(): void { this.play(45); }
  crash(): void { this.play([22, 30, 40]); }
  join(): void { this.play([12, 40, 12, 40, 26]); }
}
export const haptics = new Haptics();

/** Evita que la pantalla se apague durante la partida. Devuelve cómo soltarla. */
export function keepAwake(): () => void {
  let lock: { release: () => Promise<void> } | null = null, done = false;
  const wake = (navigator as unknown as { wakeLock?: { request: (t: 'screen') => Promise<{ release: () => Promise<void> }> } }).wakeLock;
  wake?.request('screen').then(l => { if (done) void l.release(); else lock = l; }).catch(() => {});
  return () => { done = true; void lock?.release().catch(() => {}); };
}
export const canFullscreen = (): boolean =>
  typeof document !== 'undefined' && document.fullscreenEnabled === true && !window.matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches;
export async function toggleFullscreen(): Promise<void> {
  try { if (document.fullscreenElement) await document.exitFullscreen(); else await document.documentElement.requestFullscreen({ navigationUI: 'hide' }); } catch { /* el navegador no lo permite */ }
}
