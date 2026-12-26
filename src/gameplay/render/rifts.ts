/** RV-22 — Dibujo de las Fisuras de Assault. Usa el arte de cada mundo; aquí solo se pintan las piezas de cada forma de jugar. */
import { createVital, WORLDS, type WorldId } from '../vital/sim';
import { ART } from '../vital/worlds';
import { at, css, disc, glow, hash, poly, shade, TAU, type Ctx, type RGB } from '../vital/worlds/kit';
import { INK_CELL, RIFT_FAREWELL, type Rift, type Thing } from '../assault/rifts';
import { drawSerpent } from './serpent/drawSerpent';
import { blackoutMaterial, ENERGY_ORDER, energyMaterial, hexToRgb, type SerpentMaterial } from './serpent/materials';
import { drawForm, hasForm } from './worldField';

const M = 560, RED = '#ff3d5a', GREEN = '#5dff9b';
let ground: { key: string; c: HTMLCanvasElement; k: number } | null = null;
/** El suelo se pinta una vez por visita. Se puede preparar antes de entrar para que no haya tirón. */
export function riftGround(r: Pick<Rift, 'id' | 'box'>): HTMLCanvasElement {
  const { w, h } = r.box, key = r.id + w; if (ground?.key === key) return ground.c;
  const k = Math.min(1.25, Math.sqrt(5.6e6 / ((w + M * 2) * (h + M * 2)))), c = document.createElement('canvas'); c.width = Math.ceil((w + M * 2) * k); c.height = Math.ceil((h + M * 2) * k);
  const g = c.getContext('2d', { alpha: false })!, v = createVital({ cols: w / 40, rows: h / 40, left: 0, top: 0, world: r.id, rng: () => 0.5 }); v.obstacles = []; v.foods = []; v.jellies = []; v.portals = []; v.currents = []; v.hole = null;
  g.scale(k, k); g.translate(M, M); let n = 7; ART[r.id].bake(g, { l: 0, t: 0, w, h, m: M }, v, () => hash(n++ * 1.618 + r.id.length * 13)); ground = { key, c, k }; return c;
}
export const freeRift = (): void => { ground = null; ink = null; };
let ink: { r: Rift; version: number; c: HTMLCanvasElement } | null = null;
/** Mancha del territorio: círculos que se funden, repintada solo cuando cambia. */
function inkLayer(r: Rift, color: string, wet: string): HTMLCanvasElement {
  const S = 12; if (!ink || ink.r !== r) { const c = document.createElement('canvas'); c.width = r.cols * S; c.height = r.rows * S; ink = { r, version: -1, c }; } if (ink.version === r.version) return ink.c;
  const g = ink.c.getContext('2d')!; g.clearRect(0, 0, ink.c.width, ink.c.height); ink.version = r.version; const dots = (list: (i: number) => boolean, R: number, fill: string) => { g.fillStyle = fill; g.beginPath(); for (let i = 0; i < r.own.length; i++) if (list(i)) { const x = (i % r.cols + 0.5) * S, y = (Math.floor(i / r.cols) + 0.5) * S, q = S * R * (1 + (hash(i) - 0.5) * 0.16); g.moveTo(x + q, y); g.arc(x, y, q, 0, TAU); } g.fill(); };
  dots(i => r.own[i] === 1, 0.92, shade(color, -0.35)); dots(i => r.own[i] === 1, 0.78, color); const t = new Set(r.trail); if (t.size) dots(i => t.has(i), 0.5, wet); return ink.c;
}
export function star(ctx: Ctx, x: number, y: number, R: number, a: number, fill: string, line: string): void { at(ctx, x, y, a, () => { poly(ctx, Array.from({ length: 10 }, (_, i) => { const q = i % 2 ? R * 0.46 : R, z = i / 10 * TAU - Math.PI / 2; return [Math.cos(z) * q, Math.sin(z) * q] as const; })); ctx.lineJoin = 'round'; ctx.lineWidth = 5; ctx.strokeStyle = line; ctx.stroke(); ctx.fillStyle = fill; ctx.fill(); }); }
export function label(ctx: Ctx, text: string, x: number, y: number, size: number, fill = '#fff', edge = 'rgba(5,4,16,.85)'): void { ctx.font = `italic 900 ${size}px "Exo 2", sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = size * 0.26; ctx.strokeStyle = edge; ctx.strokeText(text, x, y); ctx.fillStyle = fill; ctx.fillText(text, x, y); }
export function trail(ctx: Ctx, pts: readonly { x: number; y: number }[], color: string, w: number, low: boolean): void {
  if (pts.length < 2) return; ctx.save(); ctx.lineCap = ctx.lineJoin = 'round'; for (const [k, a, c] of (low ? [[1, 0.9, color], [0.35, 1, '#fff']] : [[3.2, 0.16, color], [1.6, 0.42, color], [0.8, 1, color], [0.3, 1, '#fff']]) as [number, number, string][]) { ctx.globalAlpha = a; ctx.strokeStyle = c; ctx.lineWidth = w * k; ctx.beginPath(); pts.forEach((q, i) => (i && Math.hypot(q.x - pts[i - 1].x, q.y - pts[i - 1].y) < 90 ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y))); ctx.stroke(); } ctx.restore();
}
export type RiftView = { time: number; low: boolean; mat: SerpentMaterial; head: { x: number; y: number } };
/** Cuánto está abierta la Fisura: crece al entrar y se cierra al salir. */
const open = (r: Rift): number => { const a = Math.min(1, r.time / 0.75), b = r.done ? Math.max(0, 1 - Math.max(0, r.bye - (RIFT_FAREWELL - 0.5)) / 0.5) : 1; return Math.min(1 - (1 - a) ** 3, b); };
/** Suelo y piezas. Va debajo de la serpiente del jugador. */
export function drawRift(ctx: Ctx, r: Rift, o: RiftView): void {
  const { box: b } = r, { time, low } = o, W = WORLDS[r.id], rgb = hexToRgb(W.color) as RGB, k = open(r), R = k * Math.hypot(b.w, b.h) * 1.25, c = riftGround(r);
  ctx.save(); if (k < 1) { ctx.beginPath(); for (let i = 0; i <= 60; i++) { const a = i / 60 * TAU, q = R * (1 + Math.sin(a * 5 + time * 3) * 0.03 + Math.sin(a * 11) * 0.02); if (i) ctx.lineTo(o.head.x + Math.cos(a) * q, o.head.y + Math.sin(a) * q); else ctx.moveTo(o.head.x + q, o.head.y); } ctx.clip(); }
  ctx.fillStyle = shade(W.color, -0.9); ctx.fillRect(b.x - 2400, b.y - 2000, b.w + 4800, b.h + 4000); ctx.drawImage(c, b.x - M, b.y - M, b.w + M * 2, b.h + M * 2);
  for (const [x, y, w, h, x2, y2] of [[b.x - M, b.y - M, 260, b.h + M * 2, 1, 0], [b.x + b.w + M - 260, b.y - M, 260, b.h + M * 2, -1, 0], [b.x - M, b.y - M, b.w + M * 2, 260, 0, 1], [b.x - M, b.y + b.h + M - 260, b.w + M * 2, 260, 0, -1]]) { const g = ctx.createLinearGradient(x2 < 0 ? x + w : x, y2 < 0 ? y + h : y, x2 > 0 ? x + w : x, y2 > 0 ? y + h : y); g.addColorStop(0, shade(W.color, -0.9)); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(x, y, w, h); }
  PARTS[r.id](ctx, r, o, rgb); foes(ctx, r, o); ctx.restore();
  if (k < 1) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (const [w, a] of [[60, 0.25], [20, 0.7], [6, 1]]) { ctx.strokeStyle = css(rgb, a); ctx.lineWidth = w; disc(ctx, o.head.x, o.head.y, R); ctx.stroke(); } ctx.restore(); }
}
function foes(ctx: Ctx, r: Rift, o: RiftView): void {
  const { time, low } = o;
  for (const f of r.foes) {
    if (f.wake > 0) { const k = Math.min(1, f.wake / 0.7), z = 26 + k * 40; ctx.save(); ctx.globalAlpha = 1 - k * 0.6; ctx.strokeStyle = RED; ctx.lineWidth = 5; ctx.setLineDash([14, 10]); ctx.lineDashOffset = -time * 60; disc(ctx, f.x, f.y, z); ctx.stroke(); ctx.restore(); continue; }
    if (r.id === 'neon') trail(ctx, f.trail, '#ff3d8f', 11, low);
    // En Tinta todas son negras: a las rivales las delata un aro rojo.
    const danger = f.mark === 'danger' || r.id === 'tinta', prey = f.mark === 'prey'; if (prey || danger) { ctx.save(); ctx.strokeStyle = prey ? GREEN : RED; ctx.lineWidth = danger ? 5 : 4; ctx.globalAlpha = 0.95; if (danger) { ctx.setLineDash([12, 8]); ctx.lineDashOffset = -time * 40; } disc(ctx, f.x, f.y, f.r * 1.5 + 7 + Math.sin(time * 5 + f.id) * 2); ctx.stroke(); ctx.restore(); }
    const w = f.r * 0.62, mat = blackoutMaterial(prey ? '#46d98a' : r.id === 'neon' ? '#ff3d8f' : '#ff4d5e'), pts = f.line; ctx.save(); if (f.stun > 0) ctx.globalAlpha = 0.6;
    if (!(hasForm(r.id) && drawForm(ctx, r.id, { points: pts, angle: f.a, halfWidth: w, material: mat, stage: 1, cores: [], time: time + f.id, low, alpha: ctx.globalAlpha }))) drawSerpent(ctx, { points: pts, angle: f.a, material: mat, head: 'young', halfWidth: w, headLength: w * 5.2, fins: 0.7, glow: 0.8, tail: 0.8, time: time + f.id, low });
    ctx.restore(); if (f.stun > 0) for (let i = 0; i < 3; i++) star(ctx, f.x + Math.cos(time * 5 + i * 2.1) * 26, f.y - 24 + Math.sin(time * 5 + i * 2.1) * 9, 7, 0, '#ffe04d', '#3a2500');
  }
}
type Part = (ctx: Ctx, r: Rift, o: RiftView, rgb: RGB) => void;
const orb = (ctx: Ctx, t: Thing, rgb: RGB, time: number) => { const z = t.r * (1 + Math.sin(time * 4 + t.id) * 0.07); glow(ctx, t.x, t.y, z * 2.6, rgb, 0.7); const g = ctx.createRadialGradient(t.x - z * 0.3, t.y - z * 0.4, z * 0.1, t.x, t.y, z); g.addColorStop(0, '#fff'); g.addColorStop(0.35, css(rgb)); g.addColorStop(1, css([rgb[0] * 0.45, rgb[1] * 0.45, rgb[2] * 0.45])); disc(ctx, t.x, t.y, z, g); };
const PARTS: Record<WorldId, Part> = {
  retro(ctx, r, { time }) { // comida de píxeles, como en la primera pantalla
    const bits = ['...##...', '..#..#..', '.######.', '########', '##.#####', '########', '.######.', '..####..'], u = 6; for (const t of r.things) { const j = Math.floor(time * 4) % 2 ? 0 : -3; for (const [c, d] of [['#8b9c43', 4], ['#1d2a12', 0]] as const) { ctx.fillStyle = c; bits.forEach((row, y) => { for (let x = 0; x < 8; x++) if (row[x] === '#') ctx.fillRect(t.x + (x - 4) * u + d, t.y + (y - 4) * u + d + j, u - 0.8, u - 0.8); }); } }
  },
  neon(ctx, r, { mat, low }) { trail(ctx, r.mine, css(mat.accent), 12, low); },
  anime(ctx, r, { time, low }, rgb) {
    const g = r.things.find(t => t.kind === 'gate'); if (g) { const z = g.r * (1 + Math.sin(time * 3) * 0.04); glow(ctx, g.x, g.y, z * 2.6, rgb, g.on ? 0.95 : 0.45); disc(ctx, g.x, g.y, z, '#3a0f2b'); at(ctx, g.x, g.y, time * 1.7, () => { ctx.lineCap = 'round'; for (let i = 0; i < 9; i++) { ctx.strokeStyle = i % 3 ? '#ff7eb6' : '#fff'; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(0, 0, z, i * TAU / 9, i * TAU / 9 + 0.46); ctx.stroke(); } }); star(ctx, g.x, g.y, 24, Math.sin(time * 2) * 0.2, g.on ? '#fff3a8' : '#c98aa8', '#5a1138'); }
    for (const c of r.chicks) { const m = energyMaterial(ENERGY_ORDER[c.id % 9]); if (!c.follow) { ctx.save(); ctx.strokeStyle = '#fff'; ctx.globalAlpha = 0.55 + Math.sin(time * 5 + c.id) * 0.3; ctx.lineWidth = 3; disc(ctx, c.x, c.y, 24); ctx.stroke(); ctx.restore(); } drawSerpent(ctx, { points: c.line, angle: c.a, material: m, head: 'baby', halfWidth: 6.4, headLength: 33, fins: 0.5, glow: 1, tail: 0.7, time: time * 1.4 + c.id, low }); }
  },
  oceano(ctx, r, { time, low }) { if (low) return; const b = r.box, a = Math.atan2(r.push.y, r.push.x); ctx.save(); ctx.strokeStyle = 'rgba(220,250,255,.22)'; ctx.lineWidth = 3; ctx.lineCap = 'round'; for (let i = 0; i < 16; i++) { const z = (time * 0.22 + hash(i)) % 1, x = b.x + hash(i * 3) * b.w + Math.cos(a) * (z - 0.5) * 260, y = b.y + hash(i * 7) * b.h + Math.sin(a) * (z - 0.5) * 260; ctx.globalAlpha = Math.sin(z * Math.PI); at(ctx, x, y, a, () => { ctx.beginPath(); ctx.moveTo(-34, 0); ctx.quadraticCurveTo(-10, -9, 12, 0); ctx.quadraticCurveTo(24, 5, 38, 0); ctx.stroke(); }); } ctx.restore(); },
  magma(ctx, r, { time, low }) {
    const b = r.box, calm = Math.max(2.5, 3.9 - r.phase * 0.14), g = r.goalIsle, up = r.flood > calm, k = up ? 1 : Math.max(0, (r.flood / calm - 0.45) / 0.55), left = Math.max(0, 1 - r.flood / calm);
    for (const t of r.things) if (t.kind === 'ember') { orb(ctx, t, [255, 170, 40], time); label(ctx, '+1', t.x, t.y - 36, 20, '#ffe08a'); }
    ctx.save(); ctx.beginPath(); ctx.rect(b.x, b.y, b.w, b.h); ctx.moveTo(g.x + g.r, g.y); ctx.arc(g.x, g.y, g.r, 0, TAU, true); ctx.clip('evenodd'); const fire = ctx.createRadialGradient(g.x, g.y, g.r, g.x, g.y, 760); fire.addColorStop(0, '#fff0a0'); fire.addColorStop(0.12, '#ff9d2e'); fire.addColorStop(1, '#c9200c'); ctx.globalAlpha = up ? 0.94 : k * (0.36 + Math.sin(time * 16) * 0.08); ctx.fillStyle = fire; ctx.fillRect(b.x, b.y, b.w, b.h);
    if (up && !low) for (let i = 0; i < 46; i++) { const x = b.x + hash(i) * b.w, y = b.y + hash(i * 5) * b.h, z = (time * 1.6 + hash(i * 9)) % 1; ctx.globalAlpha = 1 - z; disc(ctx, x, y - z * 40, 8 + hash(i * 2) * 20 * z, '#ffe08a'); } ctx.restore();
    ctx.save(); const rock = ctx.createRadialGradient(g.x, g.y, 10, g.x, g.y, g.r); rock.addColorStop(0, 'rgba(120,235,255,.42)'); rock.addColorStop(1, 'rgba(70,190,255,.2)'); disc(ctx, g.x, g.y, g.r, rock); ctx.lineCap = 'round'; ctx.lineWidth = 9; ctx.strokeStyle = 'rgba(8,20,40,.6)'; disc(ctx, g.x, g.y, g.r); ctx.stroke(); ctx.strokeStyle = left < 0.35 ? '#fff' : '#8df4ff'; ctx.beginPath(); ctx.arc(g.x, g.y, g.r, -Math.PI / 2, -Math.PI / 2 + TAU * left); ctx.stroke(); ctx.restore();
  },
  cristal(ctx, r, { time }, rgb) {
    const p = r.things.filter(t => t.kind === 'plate'), lit = p.filter(t => t.on); if (lit.length > 1) trail(ctx, p.filter(t => t.on), '#ffffff', 7, true); ctx.save(); ctx.setLineDash([6, 16]); ctx.lineDashOffset = -time * 40; ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.beginPath(); p.forEach((t, i) => (i ? ctx.lineTo(t.x, t.y) : ctx.moveTo(t.x, t.y))); ctx.stroke(); ctx.restore();
    p.forEach((t, i) => { const hex = (z: number) => Array.from({ length: 6 }, (_, j) => [Math.cos(j * TAU / 6) * z, Math.sin(j * TAU / 6) * z] as const); if (t.on) glow(ctx, t.x, t.y, 92, [255, 240, 150], 0.9); at(ctx, t.x, t.y, time * 0.5 + i, () => { ctx.lineJoin = 'round'; poly(ctx, hex(t.r)); ctx.fillStyle = t.on ? 'rgba(255,240,150,.85)' : 'rgba(8,30,60,.55)'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = t.on ? '#fff' : css(rgb); ctx.stroke(); poly(ctx, hex(t.r * 0.5)); ctx.lineWidth = 3; ctx.stroke(); }); });
    for (const t of r.things) if (t.kind === 'shard') { glow(ctx, t.x, t.y, 60, [255, 70, 110], 0.6); at(ctx, t.x, t.y, time * 2.4 + t.id, () => { poly(ctx, [[0, -t.r * 1.35], [t.r * 0.62, 0], [0, t.r * 1.35], [-t.r * 0.62, 0]]); ctx.fillStyle = '#ffd3de'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = RED; ctx.stroke(); poly(ctx, [[0, -t.r * 1.35], [t.r * 0.62, 0], [0, 0]]); ctx.fillStyle = 'rgba(255,61,90,.45)'; ctx.fill(); }); }
  },
  cosmos(ctx, r, { time }) {
    if (r.loopT > 0 && r.loop.length > 2) { ctx.save(); ctx.globalAlpha = r.loopT / 0.7; ctx.beginPath(); r.loop.forEach((q, i) => (i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y))); ctx.closePath(); ctx.fillStyle = 'rgba(255,240,170,.35)'; ctx.fill(); ctx.lineWidth = 8; ctx.lineJoin = 'round'; ctx.strokeStyle = '#fff'; ctx.stroke(); ctx.restore(); }
    for (const t of r.things) if (t.kind === 'star') { glow(ctx, t.x, t.y, 58, [255, 214, 90], 0.75); star(ctx, t.x, t.y, t.r * (1.15 + Math.sin(time * 4 + t.id) * 0.1), time * 0.6 + t.id, '#ffe04d', '#6a3d00'); } else { glow(ctx, t.x, t.y, 66, [255, 40, 90], 0.55); disc(ctx, t.x, t.y, t.r, '#07030f'); at(ctx, t.x, t.y, -time * 2, () => { ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.strokeStyle = RED; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(0, 0, t.r + 3, i * TAU / 3, i * TAU / 3 + 1.4); ctx.stroke(); } }); ctx.strokeStyle = RED; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(t.x - 9, t.y - 9); ctx.lineTo(t.x + 9, t.y + 9); ctx.moveTo(t.x + 9, t.y - 9); ctx.lineTo(t.x - 9, t.y + 9); ctx.stroke(); }
  },
  bloques(ctx, r, { time }) {
    for (const t of r.things) { orb(ctx, t, [255, 214, 60], time); label(ctx, '+' + t.n, t.x, t.y + 1, 23); }
    ctx.save(); ctx.beginPath(); ctx.rect(r.box.x, r.box.y, r.box.w, r.box.h); ctx.clip();
    for (const k of r.blocks) { const hot = k.n > r.force, hue = hot ? '#8a5a62' : ['#6fce4a', '#4ab8ff', '#ffb13d', '#ff7a45', '#d95bff'][Math.min(4, Math.floor((k.n - 1) / 3))], j = k.hit > 0 ? Math.sin(time * 90) * 4 : 0; at(ctx, k.x + j, k.y, 0, () => { ctx.fillStyle = shade(hue, -0.45); ctx.beginPath(); ctx.roundRect(0, 7, k.w, k.h, 9); ctx.fill(); ctx.fillStyle = hue; ctx.beginPath(); ctx.roundRect(0, 0, k.w, k.h - 4, 9); ctx.fill(); ctx.fillStyle = shade(hue, 0.35); ctx.fillRect(8, 5, k.w - 16, 6); for (let i = 0; i < 4; i++) { ctx.fillStyle = shade(hue, -0.16); ctx.fillRect(10 + i * 27, k.h - 22, 14, 10); } label(ctx, String(k.n), k.w / 2, k.h / 2 - 1, 34); }); } ctx.restore();
  },
  tinta(ctx, r, { mat }) { const c = css(mat.accent), b = r.box; ctx.save(); ctx.imageSmoothingEnabled = true; ctx.globalAlpha = 0.86; ctx.drawImage(inkLayer(r, c.startsWith('rgba') ? hex(mat.accent) : c, shade(hex(mat.accent), -0.28)), b.x, b.y, r.cols * INK_CELL, r.rows * INK_CELL); ctx.restore(); }
};
const hex = (c: readonly number[]) => '#' + c.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
/** Lo que va por encima de la serpiente: la fuerza que te queda. */
export function drawRiftOver(ctx: Ctx, r: Rift, o: RiftView): void { if (r.id === 'bloques' && !r.done) label(ctx, String(r.force), o.head.x, o.head.y - 44, 34, r.force ? '#ffe04d' : '#ff8494'); }
/** Qué buscar cuando no se ve en pantalla. */
export function riftTargets(r: Rift, head: { x: number; y: number }): { x: number; y: number }[] {
  const near = <T extends { x: number; y: number }>(l: T[]) => [...l].sort((a, b) => Math.hypot(a.x - head.x, a.y - head.y) - Math.hypot(b.x - head.x, b.y - head.y)).slice(0, 1);
  if (r.id === 'retro') return r.things; if (r.id === 'magma') return [r.goalIsle]; if (r.id === 'neon') return near(r.foes); if (r.id === 'cristal') return near(r.things.filter(t => t.kind === 'plate'));
  if (r.id === 'anime') { const n = r.chicks.filter(c => c.follow).length; return n >= 3 || !r.chicks.some(c => !c.follow) ? r.things : near(r.chicks.filter(c => !c.follow)); }
  if (r.id === 'oceano') return near(r.foes.filter(f => f.mark === 'prey')); if (r.id === 'cosmos') return near(r.things.filter(t => t.kind === 'star')); if (r.id === 'bloques') return r.force < 5 ? near(r.things) : []; return [];
}
export function drawRiftArrows(ctx: Ctx, r: Rift, head: { x: number; y: number }, cam: { centerX: number; centerY: number; zoom: number; viewW: number; viewH: number }, pad: { top: number; side: number; bottom: number }): void {
  if (r.done || r.prep > 0) return; const c = WORLDS[r.id].color;
  for (const t of riftTargets(r, head)) { const x = (t.x - cam.centerX) * cam.zoom + cam.viewW / 2, y = (t.y - cam.centerY) * cam.zoom + cam.viewH / 2; if (x > 10 && x < cam.viewW - 10 && y > 10 && y < cam.viewH - 10) continue; const px = Math.max(pad.side, Math.min(cam.viewW - pad.side, x)), py = Math.max(pad.top, Math.min(cam.viewH - pad.bottom, y)); at(ctx, px, py, Math.atan2(y - py, x - px), () => { ctx.lineJoin = 'round'; poly(ctx, [[22, 0], [-10, -15], [-3, 0], [-10, 15]]); ctx.lineWidth = 7; ctx.strokeStyle = 'rgba(5,4,16,.85)'; ctx.stroke(); ctx.fillStyle = c; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = '#fff'; ctx.stroke(); }); }
}
