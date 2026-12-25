import { useEffect, useRef } from 'react';
const dir = `${import.meta.env.BASE_URL}assets/shell/`;
/** Capas de la portada: cielo con el portal, vórtice que gira y la serpiente delante. Medidas en fracción de la imagen. */
const SETS = {
  v: { w: 960, h: 2080, hole: { x: 0.5, y: 0.442, d: 0.73 } },
  h: { w: 2080, h: 960, hole: { x: 0.69, y: 0.359, d: 0.625 } }
};
const HUES = ['#ffd21f', '#3d8bff', '#9ff3ff', '#ff5a2c', '#ff3f8f', '#a6ff3d', '#ff8a1f', '#2fffa0', '#b65cff'];

function Sparks({ x, y }: { x: number; y: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current, ctx = cv?.getContext('2d');
    if (!cv || !ctx || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const seed = (i: number) => ({ a: i * 2.399, r: (i * 0.618) % 1, s: 0.05 + ((i * 7) % 10) / 90, c: HUES[i % 9], z: 0.8 + ((i * 5) % 7) / 4 });
    const P = Array.from({ length: 46 }, (_, i) => seed(i));
    let id = 0, last = 0;
    const tick = (now: number) => {
      id = requestAnimationFrame(tick);
      if (now - last < 30) return; // 30 cuadros bastan y cuidan la batería
      const dt = Math.min(0.06, (now - last) / 1000); last = now;
      const w = cv.clientWidth, h = cv.clientHeight; if (!w) return;
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
      ctx.clearRect(0, 0, w, h); ctx.globalCompositeOperation = 'lighter';
      for (const p of P) {
        p.r += p.s * dt * (0.5 + p.r); if (p.r > 1) p.r = 0.02;
        const a = p.a + p.r * 2.2, R = p.r * Math.max(w, h) * 0.75, k = Math.min(1, p.r * 5) * (1 - p.r);
        const px = x * w + Math.cos(a) * R, py = y * h + Math.sin(a) * R;
        ctx.globalAlpha = k * 0.9; ctx.strokeStyle = p.c; ctx.lineWidth = p.z * (0.6 + p.r); ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px - Math.cos(a) * (4 + R * 0.05), py - Math.sin(a) * (4 + R * 0.05)); ctx.stroke();
      }
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [x, y]);
  return <canvas ref={ref} className="cover-sparks" />;
}

export function Cover({ wide }: { wide: boolean }) {
  const k = wide ? 'h' : 'v', s = SETS[k];
  return (
    <div className="cover" aria-hidden="true">
      <div className="cover-frame" data-wide={wide} style={{ aspectRatio: `${s.w} / ${s.h}`, ['--ar' as string]: s.w / s.h }}>
        <img className="cover-vortex" src={`${dir}vortice.webp`} alt="" style={{ width: `${s.hole.d * 100 * (wide ? s.h / s.w : 1)}%`, left: `${s.hole.x * 100}%`, top: `${s.hole.y * 100}%` }} />
        <img className="cover-layer" src={`${dir}portada-${k}-fondo.webp`} alt="" />
        <Sparks x={s.hole.x} y={s.hole.y} />
        <img className="cover-layer cover-serpent" src={`${dir}portada-${k}-serpiente.webp`} alt="" />
      </div>
      <div className="cover-shade" data-wide={wide} />
    </div>
  );
}

/** Logotipo de la familia ORBI: cromo y oro, con el aro que cruza la O. */
export function Logo() {
  return (
    <h1 className="logo" aria-label="ORBI Nexus Serpent">
      <span className="logo-top"><svg className="logo-ring back" viewBox="0 0 200 90" aria-hidden="true"><ellipse cx="62" cy="46" rx="60" ry="21" transform="rotate(-13 62 46)" /></svg><span className="logo-orbi">ORBI</span><svg className="logo-ring" viewBox="0 0 200 90" aria-hidden="true"><path d="M2 46 A60 21 0 0 0 112 56" transform="rotate(-13 62 46)" /></svg></span>
      <span className="logo-nexus">NEXUS</span>
      <span className="logo-serpent">SERPENT</span>
    </h1>
  );
}
