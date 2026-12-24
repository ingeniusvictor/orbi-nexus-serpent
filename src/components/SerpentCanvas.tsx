import { useEffect, useRef } from 'react';
import type { GuardianId } from '../types';
import { serpentAnatomy, TrailChain } from '../gameplay/render/serpent/anatomy';
import { drawSerpent, partsFor } from '../gameplay/render/serpent/drawSerpent';
import { blackoutMaterial, energyMaterial, ENERGY_ORDER, GAIA_MATERIAL } from '../gameplay/render/serpent/materials';
import { drawNebula } from '../gameplay/render/backdrop';

/** RV-14 — vistas vivas con el mismo motor de la partida: lo que se elige es lo que se juega. */
type Painter = (ctx: CanvasRenderingContext2D, w: number, h: number, t: number) => void;

function useLiveCanvas(paint: () => Painter, key: string) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current, ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const painter = paint();
    const still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    let id = 0, frame = 0;
    const tick = (now: number) => {
      const w = canvas.clientWidth, h = canvas.clientHeight, dpr = Math.min(2, window.devicePixelRatio || 1);
      if (w > 0 && h > 0) {
        const W = Math.round(w * dpr), H = Math.round(h * dpr);
        if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, w, h);
        painter(ctx, w, h, now / 1000);
        frame++;
      }
      if (!still || frame < 3) id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
    // La clave resume todo lo que cambia el dibujo.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return ref;
}

export function GuardianSerpentCanvas({ guardianId, className }: { guardianId: GuardianId; className?: string }) {
  const ref = useLiveCanvas(() => {
    const material = energyMaterial(guardianId), a = serpentAnatomy(8), N = 40;
    return (ctx, w, h, t) => {
      const z = Math.min(w / 560, h / 215);
      // Lazo en S que respira; la cabeza queda a la derecha, mirando al frente.
      const points = Array.from({ length: N }, (_, i) => {
        const k = i / (N - 1), x = 178 - k * 390 + Math.sin(k * 5 + t * 0.7) * 10;
        return { x: x * z + w / 2, y: (Math.sin(k * 7.6 - t * 1.1) * (24 + 40 * Math.sin(Math.min(1, k * 1.15) * Math.PI)) ) * z + h / 2 };
      });
      const n = points[3];
      drawSerpent(ctx, {
        points, angle: Math.atan2(points[0].y - n.y, points[0].x - n.x) * 0.7, material, head: 'guardian',
        halfWidth: a.halfWidth * z, headLength: a.headLength * z, fins: a.fins, strands: 2, glow: 1.1, tail: a.tail, time: t,
        cores: Array.from({ length: 8 }, (_, i) => ({ t: 0.15 + 0.08 * i, material, scale: 0.8 }))
      });
    };
  }, guardianId);
  return <canvas ref={ref} className={className} role="img" aria-label={'Serpiente energética ' + guardianId} />;
}

/** Portada: GAIA y las serpientes de energía nadan en la Red Vital mientras los Blackout acechan. */
export function MenuSerpents() {
  const ref = useLiveCanvas(() => {
    const make = (n: number, gap: number) => new TrailChain(n, gap);
    const actors = [
      { material: GAIA_MATERIAL, chain: make(34, 15), a: serpentAnatomy(9), gaia: true, p: (t: number, w: number, h: number) => [w * (0.12 + 0.10 * Math.sin(t * 0.42)), h * (0.19 + 0.13 * Math.sin(t * 0.61))], z: 1.15 },
      { material: energyMaterial('foton'), chain: make(26, 14), a: serpentAnatomy(7), gaia: false, p: (t: number, w: number, h: number) => [w * (0.86 + 0.12 * Math.sin(t * 0.33 + 2)), h * (0.90 + 0.07 * Math.sin(t * 0.7 + 1))], z: 1 },
      { material: energyMaterial('hydro'), chain: make(24, 14), a: serpentAnatomy(6), gaia: false, p: (t: number, w: number, h: number) => [w * (0.15 + 0.13 * Math.sin(t * 0.36 + 4)), h * (0.90 + 0.07 * Math.sin(t * 0.8))], z: 0.95 },
      { material: blackoutMaterial('#a855f7'), chain: make(24, 15), a: serpentAnatomy(8), gaia: false, dark: true, p: (t: number, w: number, h: number) => [w * (0.88 + 0.10 * Math.sin(t * 0.40 + 1)), h * (0.19 + 0.13 * Math.sin(t * 0.55 + 3))], z: 1.1 }
    ];
    return (ctx, w, h, t) => {
      ctx.save(); ctx.translate(-t * 26, 0);
      drawNebula(ctx, 'demo', { centerX: w / 2 + t * 26, centerY: h / 2, width: w, height: h });
      ctx.restore();
      const k = Math.max(0.45, Math.min(1.15, w / 1500, h / 800));
      ctx.globalAlpha = w < 1100 || h < 700 ? 0.45 : 1;
      for (const s of actors) {
        const [x, y] = s.p(t + 40, w, h);
        s.chain.update(x, y, t);
        drawSerpent(ctx, {
          points: s.chain.points, angle: s.chain.heading, material: s.material,
          head: s.gaia ? 'gaia' : s.dark ? 'boss' : 'guardian', halfWidth: s.a.halfWidth * s.z * k, headLength: s.a.headLength * s.z * k,
          fins: s.a.fins, strands: s.dark ? 0 : s.a.strands, glow: 1, tail: s.a.tail, time: t,
          cores: s.dark ? [] : Array.from({ length: s.a.cores }, (_, i) => ({ t: 0.14 + (0.68 * (i + 0.5)) / s.a.cores, material: s.gaia ? energyMaterial(ENERGY_ORDER[i]) : s.material, scale: 0.72 }))
        });
      }
      ctx.globalAlpha = 1;
    };
  }, 'menu');
  return <canvas ref={ref} className="absolute inset-0 w-full h-full pointer-events-none" aria-hidden="true" />;
}

/** Núcleo elemental para cartas y listas. */
export function EnergyCoreIcon({ element, size = 56 }: { element: string; size?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current, ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    canvas.width = canvas.height = size * 2;
    ctx.drawImage(partsFor(element === 'gaia' ? GAIA_MATERIAL : energyMaterial(element)).core, 0, 0, size * 2, size * 2);
  }, [element, size]);
  return <canvas ref={ref} style={{ width: size, height: size }} aria-hidden="true" />;
}
