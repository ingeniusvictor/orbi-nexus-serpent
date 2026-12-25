/**
 * RV-16 — Red Vital: nueve nodos, uno por energía. Encenderlos teje corrientes entre ellos y despierta a GAIA,
 * que es la unión de las nueve. Reglas puras: sin React, sin canvas y sin azar propio.
 */
import { ENERGY_ORDER, type EnergyId } from './render/serpent/materials';

export type Point = { x: number; y: number };
export type VitalNode = Point & { id: EnergyId; charge: number; lit: boolean; flash: number; attackedBy: string | null };
export type VitalNet = {
  nodes: VitalNode[]; links: [number, number][]; awakened: boolean; awakenAt: number;
  riding: number; lastGift: EnergyId | null; giftTimer: number; rode: boolean; attackTimer: number;
};

export const NODE_REACH = 170;
export const VEIN_REACH = 48;
export const VEIN_SPEED = 1.35;
/** Con la red despierta, GAIA recibe del Centinela algo más de la mitad del daño. */
export const GAIA_GUARD = 0.6;

export const GIFTS: Record<EnergyId, { name: string; gift: string }> = {
  foton: { name: 'FOTON', gift: 'Las esencias dan 25 % más puntos' },
  hydro: { name: 'HYDRO', gift: 'Recuperas energía poco a poco' },
  aero: { name: 'AERO', gift: 'Te mueves 12 % más rápido' },
  termo: { name: 'TERMO', gift: 'Tu pulso purifica 50 % más' },
  magne: { name: 'MAGNE', gift: 'Atraes las esencias cercanas' },
  aton: { name: 'ATON', gift: 'El combo dura casi el doble' },
  kinetrix: { name: 'KINETRIX', gift: 'Tu pulso se recarga 30 % antes' },
  h2nova: { name: 'H2NOVA', gift: 'Los fragmentos te dañan 35 % menos' },
  quantum: { name: 'QUANTUM', gift: 'Los orbes Blackout te quitan la mitad' }
};

/** El nodo de tu guardián nace cerca: el primer logro llega pronto y enseña la regla. */
export function createNet(width: number, height: number, own: string, rng: () => number): VitalNet {
  const first = (ENERGY_ORDER as readonly string[]).includes(own) ? own as EnergyId : ENERGY_ORDER[0];
  const start = ENERGY_ORDER.indexOf(first), cx = width / 2, cy = height / 2, turn = rng() * Math.PI * 2;
  const nodes = ENERGY_ORDER.map((_, i): VitalNode => {
    const a = turn + ((i + (rng() - 0.5) * 0.35) / 9) * Math.PI * 2;
    const r = i % 2 ? 0.8 : 0.58;
    const near = i === 0 ? { x: cx + Math.cos(a) * 480, y: cy + Math.sin(a) * 480 } : null;
    return {
      id: ENERGY_ORDER[(start + i) % 9], charge: 0, lit: false, flash: 0, attackedBy: null,
      x: near?.x ?? cx + Math.cos(a) * (cx - 260) * r, y: near?.y ?? cy + Math.sin(a) * (cy - 260) * r
    };
  });
  const links: [number, number][] = nodes.map((_, i) => [i, (i + 1) % 9] as [number, number]);
  links.push([0, 2], [2, 4], [4, 6], [6, 0]);
  return { nodes, links, awakened: false, awakenAt: 0, riding: 0, lastGift: null, giftTimer: 0, rode: false, attackTimer: 0 };
}

export const litCount = (net: VitalNet | null | undefined): number => net ? net.nodes.reduce((n, x) => n + (x.lit ? 1 : 0), 0) : 0;
export const hasGift = (net: VitalNet | null | undefined, id: EnergyId): boolean =>
  Boolean(net && (net.awakened || net.nodes.some(n => n.id === id && n.lit)));

/** Punto de control de cada corriente: siempre el mismo, para que la ruta se pueda aprender. */
export function veinControl(a: Point, b: Point, i: number): Point {
  const dx = b.x - a.x, dy = b.y - a.y, bend = (i % 2 ? 1 : -1) * 0.12;
  return { x: (a.x + b.x) / 2 - dy * bend, y: (a.y + b.y) / 2 + dx * bend };
}
export function veinPoint(a: Point, b: Point, i: number, t: number): Point {
  const c = veinControl(a, b, i), m = 1 - t;
  return { x: m * m * a.x + 2 * m * t * c.x + t * t * b.x, y: m * m * a.y + 2 * m * t * c.y + t * t * b.y };
}
export function onVein(net: VitalNet, p: Point): boolean {
  return net.links.some(([i, j], k) => {
    const a = net.nodes[i], b = net.nodes[j];
    if (!a.lit || !b.lit) return false;
    for (let s = 0, prev: Point = a; s < 16; s++) {
      const q = veinPoint(a, b, k, (s + 1) / 16), dx = q.x - prev.x, dy = q.y - prev.y;
      const u = Math.max(0, Math.min(1, ((p.x - prev.x) * dx + (p.y - prev.y) * dy) / (dx * dx + dy * dy || 1)));
      if (Math.hypot(p.x - prev.x - dx * u, p.y - prev.y - dy * u) < VEIN_REACH) return true;
      prev = q;
    }
    return false;
  });
}

/** Segundos para encender un nodo. Enroscar el cuerpo a su alrededor acelera; cada nodo encendido pide un poco más. */
export const chargeSeconds = (coils: number, lit: number): number =>
  (4.5 + lit * 0.8) / (1 + Math.min(16, Math.max(0, coils)) * 0.12);

/** Avanza la red. Devuelve el nodo recién encendido, si hubo uno. */
export function tickNet(net: VitalNet, head: Point, body: readonly Point[], dt: number): VitalNode | null {
  const sec = dt / 60, lit = litCount(net);
  let fresh: VitalNode | null = null;
  net.giftTimer = Math.max(0, net.giftTimer - sec);
  for (const n of net.nodes) {
    n.flash = Math.max(0, n.flash - sec * 0.8);
    if (n.lit) continue;
    if (Math.hypot(head.x - n.x, head.y - n.y) < NODE_REACH) {
      const coils = body.filter(s => Math.hypot(s.x - n.x, s.y - n.y) < NODE_REACH).length;
      n.charge = Math.min(1, n.charge + sec / chargeSeconds(coils, lit));
      if (n.charge >= 1 && !fresh) { n.lit = true; n.flash = 1; net.lastGift = n.id; net.giftTimer = 5; fresh = n; }
    } else n.charge = Math.max(0, n.charge - sec * 0.06);
  }
  const riding = onVein(net, head);
  net.riding += ((riding ? 1 : 0) - net.riding) * Math.min(1, dt * 0.09);
  return fresh;
}

/** El Blackout ataca lo que ya iluminaste, nunca el nodo donde estás ni antes del segundo. */
export const nextAttackIn = (lit: number): number => Math.max(24, 40 - lit * 2);
export function chooseAttack(net: VitalNet, head: Point, rng: () => number): VitalNode | null {
  const lit = litCount(net), under = net.nodes.filter(n => n.attackedBy).length;
  if (net.awakened || lit < 2 || under >= (lit >= 6 ? 2 : 1)) return null;
  const open = net.nodes.filter(n => n.lit && !n.attackedBy && Math.hypot(n.x - head.x, n.y - head.y) > 420);
  return open.length ? open[Math.floor(rng() * open.length) % open.length] : null;
}
/** Cierra un ataque. Si nadie purificó la zona, el nodo se apaga y hay que volver. */
export function resolveAttack(net: VitalNet, zoneId: string, purified: boolean): VitalNode | null {
  const n = net.nodes.find(x => x.attackedBy === zoneId);
  if (!n) return null;
  n.attackedBy = null;
  if (purified || net.awakened) { n.flash = 1; return null; }
  n.lit = false; n.charge = 0;
  return n;
}
