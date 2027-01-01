import { useEffect, useRef } from 'react';
import type { GuardianId } from '../types';
import { serpentAnatomy } from '../gameplay/render/serpent/anatomy';
import { drawSerpent, partsFor } from '../gameplay/render/serpent/drawSerpent';
import { energyMaterial, ENERGY_ORDER, GAIA_MATERIAL } from '../gameplay/render/serpent/materials';
import { drawForm, floorOf } from '../gameplay/render/worldField';
import { WORLD_IDS, type WorldId } from '../gameplay/vital/sim';
import { drawAura, signOf, Wake } from '../gameplay/render/wear';
import type { Leg } from '../gameplay/path';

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

export function GuardianSerpentCanvas({ guardianId, className, form = null }: { guardianId: GuardianId; className?: string; form?: string | null }) {
  const ref = useLiveCanvas(() => {
    const material = energyMaterial(guardianId), a = serpentAnatomy(8), N = 40;
    return (ctx, w, h, t) => {
      const z = Math.min(w / 560, h / 215);
      // Lazo en S que respira; la cabeza queda a la derecha, mirando al frente.
      const points = Array.from({ length: N }, (_, i) => {
        const k = i / (N - 1), x = 178 - k * 390 + Math.sin(k * 5 + t * 0.7) * 10;
        return { x: x * z + w / 2, y: (Math.sin(k * 7.6 - t * 1.1) * (24 + 40 * Math.sin(Math.min(1, k * 1.15) * Math.PI)) ) * z + h / 2 };
      });
      const n = points[3], shape = form === 'multiverso' ? WORLD_IDS[Math.floor(t / 2.4) % 9] : form as WorldId | null;
      if (shape && drawForm(ctx, shape, { points, angle: Math.atan2(points[0].y - n.y, points[0].x - n.x) * 0.7, halfWidth: a.halfWidth * z * 1.15, material, stage: 8, cores: ENERGY_ORDER.filter(e => e !== material.id).slice(0, 7).map(energyMaterial), time: t, low: false })) return;
      drawSerpent(ctx, {
        points, angle: Math.atan2(points[0].y - n.y, points[0].x - n.x) * 0.7, material, head: 'guardian',
        halfWidth: a.halfWidth * z, headLength: a.headLength * z, fins: a.fins, strands: 2, glow: 1.1, tail: a.tail, time: t,
        cores: Array.from({ length: 8 }, (_, i) => ({ t: 0.15 + 0.08 * i, material, scale: 0.8 }))
      });
    };
  }, guardianId + form);
  return <canvas ref={ref} className={className} role="img" aria-label={'Serpiente energética ' + guardianId} />;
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

/** Un mundo en miniatura, con su forma nadando encima si ya se ganó. */
export function WorldDisc({ world, lit, snake, element }: { world: WorldId; lit: boolean; snake?: boolean; element?: string }) {
  const ref = useLiveCanvas(() => (ctx, w, h, t) => {
    const z = Math.min(w, h); ctx.save(); ctx.translate(w / 2, h / 2); ctx.globalAlpha = lit ? 1 : 0.32; if (!lit && 'filter' in ctx) ctx.filter = 'grayscale(1)'; ctx.drawImage(floorOf(world), -z / 2, -z / 2, z, z); if ('filter' in ctx) ctx.filter = 'none'; ctx.globalAlpha = 1;
    if (snake) { const k = z / 250, points = Array.from({ length: 26 }, (_, i) => { const a = t * 0.8 - i * 0.16; return { x: Math.cos(a) * 62 * k, y: Math.sin(a) * 46 * k }; }); drawForm(ctx, world, { points, angle: Math.atan2(points[0].y - points[2].y, points[0].x - points[2].x), halfWidth: 12.5 * k, material: energyMaterial(element ?? 'foton'), stage: 4, cores: ['hydro', 'termo', 'aton'].map(energyMaterial), time: t, low: true }); }
    ctx.restore();
  }, world + lit + snake + element);
  return <canvas ref={ref} aria-hidden="true" />;
}

/** Tu serpiente nadando con lo que lleva puesto: el mismo dibujo de la partida. */
export function WearPreview({ guardian, trail, aura }: { guardian: string; trail: Leg | null; aura: Leg | null }) {
  const ref = useLiveCanvas(() => {
    const a = serpentAnatomy(6), m = energyMaterial(guardian), wake = new Wake(); let last = 0;
    return (ctx, w, h, t) => {
      const z = Math.min(w / 420, h / 190), at = (u: number) => ({ x: Math.cos(u) * 148, y: Math.sin(u * 2) * 44 }), points = Array.from({ length: 24 }, (_, i) => at(t * 0.95 - i * 0.075)), tail = points[points.length - 1]; ctx.save(); ctx.translate(w / 2, h / 2); ctx.scale(z, z);
      wake.step(trail, tail, Math.min(0.05, last ? t - last : 0), true); last = t; wake.draw(ctx, trail); drawAura(ctx, aura, points[0].x, points[0].y, a.halfWidth, t);
      drawSerpent(ctx, { points, angle: Math.atan2(points[0].y - points[1].y, points[0].x - points[1].x), material: m, head: 'guardian', halfWidth: a.halfWidth, headLength: a.headLength, fins: a.fins, strands: 1, glow: 1, tail: a.tail, time: t, cores: Array.from({ length: 6 }, (_, i) => ({ t: 0.16 + 0.11 * i, material: m, scale: 0.8 })) }); ctx.restore();
    };
  }, guardian + trail + aura);
  return <canvas ref={ref} role="img" aria-label="Tu serpiente con lo que lleva puesto" />;
}
/** Muestra quieta de una estela o un aura. */
export function WearSign({ leg, kind, size = 44 }: { leg: Leg; kind: 'trail' | 'aura'; size?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current, g = c?.getContext('2d'); if (!c || !g) return; c.width = c.height = size * 2; const s = size * 2; g.clearRect(0, 0, s, s);
    if (kind === 'aura') { g.save(); g.translate(s / 2, s / 2); g.scale(s / 92, s / 92); drawAura(g, leg, 0, 0, 5.5, 0.4); g.restore(); return; }
    for (let i = 0; i < 4; i++) { const k = i / 3, z = s * (0.34 - k * 0.07), x = s * (0.74 - k * 0.52), y = s * (0.3 + k * 0.42 + (i % 2 ? -0.1 : 0.06)); g.globalAlpha = 1 - k * 0.62; g.drawImage(signOf(leg, leg === 'gaia' ? ENERGY_ORDER[i * 2] : leg), x - z, y - z, z * 2, z * 2); }
  }, [leg, kind, size]);
  return <canvas ref={ref} style={{ width: size, height: size }} aria-hidden="true" />;
}
