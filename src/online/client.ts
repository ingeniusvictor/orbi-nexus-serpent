/**
 * RV-23 — El lado del teléfono: conecta, se adelanta con tu propia serpiente y suaviza a las demás.
 * Tu serpiente responde al instante; cuando llega la verdad del servidor, se rehace el camino desde ahí y el error se borra sin saltos.
 */
import { ARENA, move, STEP, type Input, type Mover, type Pt, PROTOCOL } from './duel';
import type { Phase, SeatView, ServerMessage } from './room';
export type Wire = { send: (t: string) => void; close: () => void };
export type Dial = (on: { open: () => void; message: (t: string) => void; close: () => void }) => Wire;
export type Status = 'conectando' | 'sala' | 'reconectando' | 'cerrada';
export type Other = { id: number; x: number; y: number; a: number; dead: boolean; shield: boolean; boosting: boolean; score: number; trail: Pt[] };
type Snap = { k: number; at: Map<number, { x: number; y: number; a: number; dead: number; shield: number; boost: boolean }> };
export type DuelNote = { type: 'crash' | 'light' | 'back'; who: number; by: number; x: number; y: number };
const DELAY = 3, wrap = (d: number) => { d %= Math.PI * 2; return d > Math.PI ? d - Math.PI * 2 : d < -Math.PI ? d + Math.PI * 2 : d; };
export class DuelClient {
  status: Status = 'conectando'; error: string | null = null; code = ''; you = 0; host = 0; phase: Phase = 'lobby'; bots = 0; seats: SeatView[] = []; left = 0; gold = false; ping = 0; pings: number[] = [];
  rank: { id: number; score: number; falls: number }[] = []; draw = false; scores = new Map<number, number>(); lights: { id: number; x: number; y: number }[] = []; notes: DuelNote[] = []; corrections = 0;
  me: Mover = { x: ARENA.w / 2, y: ARENA.h / 2, a: 0, fuel: 60, dead: 0, shield: 0 }; len = 24; boosting = false;
  private prev: Pt = { x: 0, y: 0 }; private off: Pt = { x: 0, y: 0 }; private seq = 0; private sent = 0; private hist = new Map<number, Input>(); private carry = 0; private pace = 1; private out: { s: number; a: number[] } | null = null; private path: Pt[] = []; private fresh = true;
  private snaps: Snap[] = []; private clock = -1e9; private trails = new Map<number, Pt[]>(); private late: { k: number; id: number; wipe: boolean; pts: Pt[] }[] = []; private time = 0; private wire: Wire | null = null; private spare: Wire | null = null; private born = 0; private tries = 0; private retry = 0; private hi: Record<string, unknown> = {}; private nextPing = 0; private create = false; private bye = false; entered = false; private seated = false;
  onChange: () => void = () => {};
  constructor(private readonly dial: Dial, private readonly now: () => number = () => performance.now() / 1000) {}
  enter(o: { code: string; create: boolean; name: string; energy: string; token: string }): void { this.code = o.code; this.create = o.create; this.hi = { t: 'hi', v: PROTOCOL, code: o.code, name: o.name, energy: o.energy, token: o.token }; this.connect(); }
  private connect(): void {
    const born = this.now(); let w: Wire; const mine = () => this.wire === w || this.spare === w;
    w = this.dial({
      open: () => { if (!mine()) return; w.send(JSON.stringify({ ...this.hi, create: this.create && !this.entered })); },
      message: t => { if (!mine()) return; let m: ServerMessage; try { m = JSON.parse(t); } catch { return; } if (this.spare === w) { if (m.t !== 'room') { if (m.t === 'err') { this.spare = null; w.close(); this.born = this.now() - 90; } return; } const old = this.wire; this.wire = w; this.spare = null; this.born = born; old?.close(); } this.take(m); },
      close: () => { if (this.spare === w) { this.spare = null; return; } if (this.wire !== w) return; this.wire = null; this.seated = false; if (this.bye || this.error) { this.status = 'cerrada'; this.onChange(); return; } this.again(); }
    }); if (this.wire) this.spare = w; else { this.wire = w; this.born = born; }
  }
  private again(): void { if (this.tries >= 8) { this.error = this.entered ? 'perdida' : 'sin-conexion'; this.status = 'cerrada'; this.onChange(); return; } this.status = this.entered ? 'reconectando' : 'conectando'; this.tries++; this.retry = this.now() + Math.min(2.5, 0.25 * 1.5 ** this.tries); this.onChange(); }
  private put(o: unknown): void { if (!this.seated) return; try { this.wire?.send(JSON.stringify(o)); } catch { /* el cierre avisa */ } }
  setBots(n: number): void { this.put({ t: 'bots', n }); } setEnergy(e: string): void { this.hi.energy = e; this.put({ t: 'energy', e }); } go(): void { this.put({ t: 'go' }); }
  leave(): void { this.bye = true; this.put({ t: 'bye' }); this.wire?.close(); this.spare?.close(); this.wire = this.spare = null; this.status = 'cerrada'; }
  private take(m: ServerMessage): void {
    if (m.t === 'err') { // Con más de un servidor encendido, la sala puede estar en el de al lado: se vuelve a tocar la puerta.
      if (m.why === 'no-existe' && this.tries < 6) { const w = this.wire; this.wire = null; this.seated = false; w?.close(); this.again(); return; } this.error = m.why === 'no-existe' && this.entered ? 'perdida' : m.why; this.wire?.close(); this.status = 'cerrada'; this.onChange(); return; }
    if (m.t === 'pong') { const p = this.now() * 1000 - m.n; this.pings.push(p); if (this.pings.length > 60) this.pings.shift(); const near = this.pings.slice(-7).sort((a, b) => a - b); this.ping = near[near.length >> 1]; /* la mediana: un tropiezo suelto no asusta */ return; }
    if (m.t === 'room') { this.you = m.you; this.host = m.host; this.phase = m.phase; this.bots = m.bots; this.seats = m.seats; this.status = 'sala'; this.entered = this.seated = true; this.tries = 0; this.onChange(); return; }
    if (m.t === 'start') { this.reset(); this.onChange(); return; }
    if (m.t === 'end') { this.phase = 'end'; this.rank = m.rank; this.draw = m.draw; this.onChange(); return; }
    if (this.phase === 'end') return; // la partida ya cerró: una foto atrasada no la reabre
    this.snap(m);
  }
  private reset(): void { this.seq = this.sent = 0; this.hist.clear(); this.snaps = []; this.trails.clear(); this.late = []; this.lights = []; this.notes = []; this.rank = []; this.out = null; this.path = []; this.off = { x: 0, y: 0 }; this.clock = -1e9; this.fresh = true; this.carry = 0; this.corrections = 0; this.scores.clear(); }
  private snap(m: Extract<ServerMessage, { t: 'snap' }>): void {
    const was = this.phase; this.phase = m.phase; this.left = m.left; this.gold = m.gold === 1; const s: Snap = { k: m.k, at: new Map() };
    for (const [id, x, y, a, fuel, dead, shield, score, len, boost] of m.p) { this.scores.set(id, score); s.at.set(id, { x, y, a, dead, shield, boost: boost === 1 }); if (id === this.you) { this.len = len; this.settle({ x, y, a, fuel, dead, shield }, m.me[0], m.me[1], m.phase); } }
    const c = m.k * STEP - this.now(); this.clock = this.clock < -1e8 ? c : c > this.clock ? this.clock + (c - this.clock) * 0.35 : this.clock + (c - this.clock) * 0.03; this.snaps.push(s); if (this.snaps.length > 24) this.snaps.shift();
    for (const [id, wipe, flat] of m.tr ?? []) { const pts: Pt[] = []; for (let i = 0; i < flat.length; i += 2) pts.push({ x: flat[i], y: flat[i + 1] }); if (id === this.you) this.lay(id, wipe === 1, pts); else this.late.push({ k: m.k, id, wipe: wipe === 1, pts }); }
    if (m.li) { this.lights = []; for (let i = 0; i < m.li.length; i += 3) this.lights.push({ id: m.li[i], x: m.li[i + 1], y: m.li[i + 2] }); }
    for (const e of m.ev ?? []) { const [t, who, ...r] = e as [string, ...number[]]; this.notes.push(t === 'c' ? { type: 'crash', who, by: r[0], x: r[1], y: r[2] } : t === 'l' ? { type: 'light', who, by: -1, x: r[0], y: r[1] } : { type: 'back', who, by: -1, x: 0, y: 0 }); }
    if (was !== this.phase) this.onChange();
  }
  private lay(id: number, wipe: boolean, pts: Pt[]): void { const t = wipe ? [] : this.trails.get(id) ?? []; t.push(...pts); const max = id === this.you ? this.len : 64; if (t.length > max) t.splice(0, t.length - max); this.trails.set(id, t); }
  /** Llega la verdad: se parte de ella y se repiten las órdenes que el servidor aún no había leído. */
  private settle(real: Mover, ack: number, wait: number, phase: Phase): void {
    for (const k of this.hist.keys()) if (k <= ack) this.hist.delete(k); const seen = { x: this.me.x + this.off.x, y: this.me.y + this.off.y }, wasDead = this.me.dead > 0, m = { ...real }; this.path = [{ x: m.x, y: m.y }];
    if (phase === 'play') for (let k = ack + 1; k <= this.seq; k++) { const i = this.hist.get(k); if (i) { move(m, i); this.path.push({ x: m.x, y: m.y }); } }
    const jump = this.fresh || wasDead !== m.dead > 0, dx = seen.x - m.x, dy = seen.y - m.y, d = Math.hypot(dx, dy); this.me = m; if (jump || d > 220) { this.off = { x: 0, y: 0 }; this.prev = { x: m.x, y: m.y }; this.fresh = false; } else { if (d > 6) this.corrections++; this.prev = { x: this.prev.x + (m.x - seen.x + this.off.x), y: this.prev.y + (m.y - seen.y + this.off.y) }; this.off = { x: dx, y: dy }; }
    // Siempre un par de órdenes de adelanto: ni tan pocas que falten, ni tantas que se note.
    if (wait < 0 || this.seq <= ack) { const need = Math.min(12, Math.max(ack - this.seq, 0) + 2); for (let k = 0; k < need; k++) this.tickOnce(this.last); this.pace = 1; } else this.pace = wait > 6 ? 0.9 : wait > 4 ? 0.97 : wait < 2 ? 1.05 : 1;
  }
  private last: Input = { a: 0, b: false };
  private tickOnce(i: Input): void {
    const q = { a: Math.round(wrap(i.a) * 1000) / 1000, b: i.b }; this.seq++; this.hist.set(this.seq, q); if (this.hist.size > 90) this.hist.delete(this.seq - 90); const v = Math.round(q.a * 1000) + (q.b ? 10000 : 0); if (this.out) this.out.a.push(v); else this.out = { s: this.seq, a: [v] };
    this.prev = { x: this.me.x, y: this.me.y }; if (this.phase === 'play') { this.boosting = move(this.me, q); this.path.push({ x: this.me.x, y: this.me.y }); if (this.path.length > 60) this.path.shift(); } if (this.out.a.length >= 2) { this.put({ t: 'in', ...this.out }); this.sent = this.seq; this.out = null; }
  }
  /** Un cuadro de pantalla. */
  frame(want: Input): void {
    const now = this.now(), dt = Math.min(0.2, Math.max(0, now - (this.time || now))); this.time = now; if (this.retry && now >= this.retry) { this.retry = 0; if (!this.wire && !this.error && !this.bye) this.connect(); }
    if (this.seated && now > this.nextPing) { this.nextPing = now + 1.5; this.put({ t: 'ping', n: Math.round(now * 1000) }); }
    // El servicio corta las conexiones a los cinco minutos: se cambia por una nueva entre partidas, sin que se note.
    if (this.wire && !this.spare && (this.phase === 'lobby' || this.phase === 'end') && now - this.born > 150 && this.entered) this.connect();
    if (this.phase !== 'play' && this.phase !== 'count') return; this.last = want; this.carry += dt * this.pace; let n = 0; while (this.carry >= STEP && n++ < 8) { this.carry -= STEP; this.tickOnce(want); } if (n >= 8) this.carry = 0;
    const k = Math.exp(-dt * 11); this.off.x *= k; this.off.y *= k; const at = this.renderTick(); while (this.late.length && this.late[0].k <= at + 1) { const l = this.late.shift()!; this.lay(l.id, l.wipe, l.pts); }
  }
  private renderTick(): number { return (this.now() + this.clock) / STEP - DELAY; }
  /** Dónde dibujar tu serpiente ahora mismo. */
  mine(): { x: number; y: number; a: number; trail: Pt[] } { const k = Math.min(1, this.carry / STEP), x = this.prev.x + (this.me.x - this.prev.x) * k + this.off.x, y = this.prev.y + (this.me.y - this.prev.y) * k + this.off.y, base = this.trails.get(this.you) ?? []; return { x, y, a: this.me.a, trail: this.me.dead > 0 ? [] : [...base, ...this.path.slice(0, -2).filter((_, i) => i % 2 === 0), { x, y }] }; }
  others(): Other[] {
    const t = this.renderTick(), S = this.snaps, out: Other[] = []; if (!S.length) return out; let i = S.length - 1; while (i > 0 && S[i].k > t) i--; const a = S[i], b = S[Math.min(S.length - 1, i + 1)], span = b.k - a.k, z = span > 0 ? Math.max(0, Math.min(1, (t - a.k) / span)) : 0, beyond = span > 0 ? 0 : Math.max(0, Math.min(4, t - a.k));
    for (const [id, q] of a.at) { if (id === this.you) continue; const n = b.at.get(id) ?? q, same = Math.hypot(n.x - q.x, n.y - q.y) < 140, ang = q.a + wrap(n.a - q.a) * z, x = same ? q.x + (n.x - q.x) * z : q.x, y = same ? q.y + (n.y - q.y) * z : q.y, v = beyond * STEP * 262, dead = q.dead > 0; out.push({ id, x: x + Math.cos(ang) * v, y: y + Math.sin(ang) * v, a: ang, dead, shield: q.shield > 0, boosting: q.boost, score: this.scores.get(id) ?? 0, trail: dead ? [] : this.trails.get(id) ?? [] }); } return out;
  }
  get averagePing(): number { return this.pings.length ? Math.round([...this.pings].sort((a, b) => a - b)[Math.floor(this.pings.length / 2)]) : 0; }
}
