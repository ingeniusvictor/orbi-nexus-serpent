import { useEffect, useRef, type MutableRefObject } from 'react';
import { RADAR_RANGE, radarDots } from '../../gameplay/radar';
/** Radar de esquina: tú al centro. Lo lejano se pega al borde como una brújula. No recibe toques. */
export function Radar({ core, mode, color }: { core: MutableRefObject<any>; mode: string; color: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current, g = cv?.getContext('2d'); if (!cv || !g) return;
    const S = 92, res = Math.min(3, window.devicePixelRatio || 1), R = S / 2 - 5; cv.width = cv.height = S * res; let id = 0, last = 0;
    const tick = (now: number) => {
      id = requestAnimationFrame(tick); if (now - last < 66) return; last = now; // 15 por segundo bastan
      const c = core.current, p = c?.player; if (!p) return; const k = R / (RADAR_RANGE[mode] ?? 1400);
      g.setTransform(res, 0, 0, res, S / 2 * res, S / 2 * res); g.clearRect(-S, -S, S * 2, S * 2);
      g.beginPath(); g.arc(0, 0, R + 3, 0, 7); g.fillStyle = 'rgba(4,8,20,.58)'; g.fill(); g.lineWidth = 1.6; g.strokeStyle = 'rgba(255,255,255,.42)'; g.stroke(); g.beginPath(); g.arc(0, 0, R * 0.5, 0, 7); g.lineWidth = 1; g.strokeStyle = 'rgba(255,255,255,.14)'; g.stroke();
      for (const d of radarDots(c, mode)) {
        if (d.k === 'zone') { g.save(); g.beginPath(); g.arc(0, 0, R + 1, 0, 7); g.clip(); g.globalAlpha = 0.5; g.fillStyle = d.c; g.beginPath(); g.arc((d.x - p.x) * k, (d.y - p.y) * k, Math.max(3, d.r * k), 0, 7); g.fill(); g.restore(); continue; }
        let x = (d.x - p.x) * k, y = (d.y - p.y) * k; const m = Math.hypot(x, y), far = m > R - 3; if (far) { x *= (R - 3) / m; y *= (R - 3) / m; if (d.k === 'foe' && m > R * 2.2) continue; }
        g.globalAlpha = d.blink && Math.floor(now / 220) % 2 ? 0.35 : far && d.k === 'foe' ? 0.6 : 1; g.fillStyle = d.c; g.beginPath(); if (d.k === 'goal') { const r = d.r * 1.15; g.moveTo(x, y - r); g.lineTo(x + r, y); g.lineTo(x, y + r); g.lineTo(x - r, y); g.closePath(); } else g.arc(x, y, far ? d.r * 0.85 : d.r, 0, 7); g.fill(); if (d.k === 'boss') { g.strokeStyle = '#fff'; g.lineWidth = 1.4; g.stroke(); }
      }
      g.globalAlpha = 1; g.save(); g.rotate(p.angle ?? 0); g.fillStyle = color; g.strokeStyle = '#fff'; g.lineWidth = 1.4; g.lineJoin = 'round'; g.beginPath(); g.moveTo(7, 0); g.lineTo(-5, -4.6); g.lineTo(-2.5, 0); g.lineTo(-5, 4.6); g.closePath(); g.fill(); g.stroke(); g.restore();
    };
    id = requestAnimationFrame(tick); return () => cancelAnimationFrame(id);
  }, [core, mode, color]);
  return <canvas ref={ref} className="radar" role="img" aria-label="Radar" />;
}
