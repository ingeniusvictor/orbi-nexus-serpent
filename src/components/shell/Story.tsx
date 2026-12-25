import { useEffect, useRef, useState } from 'react';
import { createField, plant, stepField } from '../../gameplay/worldField';
import { drawField, drawForm } from '../../gameplay/render/worldField';
import { drawSerpent } from '../../gameplay/render/serpent/drawSerpent';
import { serpentAnatomy } from '../../gameplay/render/serpent/anatomy';
import { energyMaterial, ENERGY_ORDER, GAIA_MATERIAL } from '../../gameplay/render/serpent/materials';
import { WORLD_IDS } from '../../gameplay/vital/sim';

/** Escenas cortas dibujadas con el mismo motor de la partida. Un toque avanza; siempre se pueden saltar. */
export function Story({ kind, lines, element, onEnd }: { kind: 'start' | 'gaia'; lines: string[]; element: string; onEnd: () => void }) {
  const [i, setI] = useState(0), ref = useRef<HTMLCanvasElement>(null), at = useRef(0); at.current = i;
  const next = () => (i + 1 < lines.length ? setI(i + 1) : onEnd());
  useEffect(() => {
    const cv = ref.current, g = cv?.getContext('2d'); if (!cv || !g) return; const f = createField(); let s = 11, id = 0, last = performance.now(), t = 0, put = 0, dark = 0; const rng = () => (s = s * 16807 % 2147483647) / 2147483647;
    const tall = cv.clientHeight > cv.clientWidth, spots = WORLD_IDS.map((_, k) => { const a = k / 8 * Math.PI * 2 - 1.2; return k === 8 ? [0, 0] : tall ? [Math.cos(a) * 250, Math.sin(a) * 430] : [Math.cos(a) * 640, Math.sin(a) * 250]; }), order = [...WORLD_IDS].reverse();
    const tick = (now: number) => {
      id = requestAnimationFrame(tick); const dt = Math.min(0.05, (now - last) / 1000); last = now; t += dt; const w = cv.clientWidth, h = cv.clientHeight, d = Math.min(2, devicePixelRatio || 1); if (cv.width !== Math.round(w * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); }
      const step = kind === 'gaia' ? 1 : at.current, want = step === 0 ? 1 : 9; if (put < want && t > put * (step === 0 ? 1 : 0.28)) { const [x, y] = put === 0 ? [0, 0] : spots[put - 1]; if (put === 0 || kind === 'gaia' || step > 0) { plant(f, order[put], x, y, { r: put ? 190 : 230, rng }); put++; } }
      dark += ((kind === 'start' && step === 2 ? 1 : 0) - dark) * dt * 2.2; for (const p of f.patches) p.color = 1 - dark * 0.95; stepField(f, dt, []);
      g.setTransform(d, 0, 0, d, w * d / 2, h * d * 0.42); const z = (tall ? w / 760 : h / 760) * (1.15 - Math.min(0.2, t * 0.012)); g.fillStyle = '#04050f'; g.fillRect(-w, -h, w * 2, h * 2); g.scale(z, z); g.rotate(Math.sin(t * 0.1) * 0.03); drawField(g, f, t, false);
      const small = step === 0, n = small ? 9 : 34, R = small ? 105 : tall ? 200 : 260, pts = Array.from({ length: n }, (_, k) => { const a = t * (small ? 0.9 : 0.6) - k * (small ? 0.24 : 0.085); return { x: Math.cos(a) * R, y: Math.sin(a * (small ? 1 : 2)) * R * (small ? 0.8 : 0.5) }; }), ang = Math.atan2(pts[0].y - pts[1].y, pts[0].x - pts[1].x), own = energyMaterial(element);
      g.globalAlpha = 1 - dark * 0.7;
      if (small) drawForm(g, 'retro', { points: pts, angle: ang, halfWidth: 17, material: own, stage: 1, cores: [], time: t, low: true });
      else { const a = serpentAnatomy(kind === 'gaia' ? 9 : 7), gaia = kind === 'gaia'; drawSerpent(g, { points: pts, angle: ang, material: gaia ? GAIA_MATERIAL : own, head: gaia ? 'gaia' : 'guardian', halfWidth: a.halfWidth * 1.25, headLength: a.headLength * 1.25, fins: a.fins, strands: a.strands, glow: 1.4, tail: a.tail, time: t, cores: Array.from({ length: 8 }, (_, k) => ({ t: 0.14 + 0.09 * k, material: gaia ? energyMaterial(ENERGY_ORDER[k]) : own, scale: 0.8 })) }); }
      g.globalAlpha = 1;
    };
    id = requestAnimationFrame(tick); return () => cancelAnimationFrame(id);
  }, [kind, element]);
  return (
    <div className="shell story" role="dialog" aria-label={kind === 'gaia' ? 'GAIA' : 'Prólogo'} onClick={next}>
      <canvas ref={ref} aria-hidden="true" /><p key={i} aria-live="polite">{lines[i]}</p>
      <div className="story-foot"><span aria-hidden="true">{lines.map((_, k) => <i key={k} data-on={k <= i} />)}</span><button className="ghost" onClick={e => { e.stopPropagation(); onEnd(); }}>{i + 1 < lines.length ? 'Saltar' : 'Jugar'}</button></div>
    </div>
  );
}
