/** RV-23 — Una sala: quién está, qué fase va y qué se le manda a cada uno. No sabe si corre en Vercel, en Cloudflare o en una prueba. */
import { ENERGY_ORDER } from '../gameplay/render/serpent/materials';
import { ARENA, COUNT_SECONDS, createDuel, MAX_PLAYERS, PROTOCOL, ranking, SNAP_EVERY, STEP, stepDuel, type Duel, type Input } from './duel';
import { cleanName } from './names';
export type Conn = { send: (text: string) => void; close: (why?: string) => void };
export type Seat = { id: number; token: string; name: string; energy: string; bot: boolean; conn: Conn | null; away: number; wins: number; ack: number; queue: Map<number, Input>; starved: number; last: Input; burst: number };
export type Phase = 'lobby' | 'count' | 'play' | 'end';
export type SeatView = { id: number; name: string; energy: string; bot: boolean; on: boolean; wins: number };
export type ServerMessage =
  | { t: 'room'; v: number; code: string; you: number; host: number; phase: Phase; bots: number; seats: SeatView[] } | { t: 'start'; k: number; order: number[] } | { t: 'snap'; k: number; left: number; gold: 0 | 1; phase: Phase; me: [number, number]; p: number[][]; tr?: [number, 0 | 1, number[]][]; li?: number[]; ev?: (string | number)[][] }
  | { t: 'end'; rank: { id: number; score: number; falls: number }[]; draw: boolean } | { t: 'err'; why: 'llena' | 'no-existe' | 'version' | 'mal' | 'otra' } | { t: 'pong'; n: number };
const LOBBY_WAIT = 12, PLAY_WAIT = 14, IDLE = 240, flip = (k: number) => k > 0.5 ? 1 : 0;
export class Room {
  seats: Seat[] = []; phase: Phase = 'lobby'; bots = 0; duel: Duel | null = null; count = 0; idle = 0; tick = 0; private nextId = 1; private events: (string | number)[][] = []; private needFull = new Set<number>();
  constructor(readonly code: string, private readonly rng: () => number = Math.random) {}
  get people(): Seat[] { return this.seats.filter(s => !s.bot); }
  get empty(): boolean { return this.people.length === 0; }
  get host(): number { return (this.people.find(s => s.conn) ?? this.people[0])?.id ?? 0; }
  /** Entra alguien, o vuelve con su mismo pase y recupera su lugar. */
  join(conn: Conn, o: { name?: unknown; energy?: unknown; token?: unknown }): Seat | null {
    const token = typeof o.token === 'string' && /^[\w-]{8,40}$/.test(o.token) ? o.token : ''; if (!token) { this.tell(conn, { t: 'err', why: 'mal' }); return null; }
    let seat = this.people.find(s => s.token === token);
    if (seat) { const old = seat.conn; seat.conn = conn; seat.away = 0; if (old && old !== conn) old.close('relevo'); }
    else {
      if (this.phase === 'play' || this.phase === 'count' || this.people.length >= MAX_PLAYERS) { this.tell(conn, { t: 'err', why: 'llena' }); return null; }
      seat = { id: this.nextId++, token, name: this.freeName(cleanName(o.name)), energy: this.freeEnergy(o.energy), bot: false, conn, away: 0, wins: 0, ack: 0, queue: new Map(), starved: 0, last: { a: 0, b: false }, burst: 0 }; this.seats.push(seat); this.fitBots();
    }
    this.idle = 0; this.announce(); if (this.duel) { this.needFull.add(seat.id); this.tell(conn, { t: 'start', k: this.duel.tick, order: this.duel.riders.map(r => r.id) }); } return seat;
  }
  private freeName(name: string): string { let n = name, k = 2; while (this.seats.some(s => s.name === n)) n = `${name.slice(0, 10)} ${k++}`; return n; }
  /** Dos serpientes con la misma energía no se distinguirían: la segunda toma la que siga libre. */
  private freeEnergy(want: unknown, own = 0): string { const used = new Set(this.seats.filter(s => s.id !== own).map(s => s.energy)), i = Math.max(0, ENERGY_ORDER.indexOf(String(want).toLowerCase() as never)); for (let k = 0; k < 9; k++) { const e = ENERGY_ORDER[(i + k) % 9]; if (!used.has(e)) return e; } return 'foton'; }
  private fitBots(): void {
    const room = MAX_PLAYERS - this.people.length, want = Math.min(this.bots, room), have = this.seats.filter(s => s.bot); if (have.length > want) { const out = new Set(have.slice(want)); this.seats = this.seats.filter(s => !out.has(s)); }
    for (let k = have.length; k < want; k++) this.seats.push({ id: this.nextId++, token: '', name: this.freeName(['Umbra', 'Pulsar', 'Vacío'][k]), energy: this.freeEnergy(['magne', 'quantum', 'termo'][k]), bot: true, conn: null, away: 0, wins: 0, ack: 0, queue: new Map(), starved: 0, last: { a: 0, b: false }, burst: 0 });
  }
  leave(seat: Seat, conn: Conn, forGood = false): void { if (seat.conn !== conn) return; seat.conn = null; if (forGood) this.remove(seat); this.announce(); }
  private remove(seat: Seat): void { this.seats = this.seats.filter(s => s !== seat); if (this.duel) { this.duel.riders = this.duel.riders.filter(r => r.id !== seat.id); if (this.duel.riders.length < 2) this.finish(); } this.fitBotsIfIdle(); }
  private fitBotsIfIdle(): void { if (this.phase === 'lobby' || this.phase === 'end') this.fitBots(); }
  receive(seat: Seat, raw: string): void {
    if (raw.length > 1200 || ++seat.burst > 45) return; let m: any; try { m = JSON.parse(raw); } catch { return; } if (!m || typeof m !== 'object') return; const boss = seat.id === this.host, calm = this.phase === 'lobby' || this.phase === 'end';
    if (m.t === 'in' && Number.isInteger(m.s) && Array.isArray(m.a)) { m.a.slice(0, 12).forEach((v: unknown, k: number) => { const n = Number(v), id = m.s + k; if (!Number.isFinite(n) || id <= seat.ack || id > seat.ack + 60) return; const boost = n > 5000; seat.queue.set(id, { a: (boost ? n - 10000 : n) / 1000, b: boost }); }); return; }
    if (m.t === 'ping') { if (seat.conn) this.tell(seat.conn, { t: 'pong', n: Number(m.n) || 0 }); return; }
    this.idle = 0; if (m.t === 'energy' && calm) { seat.energy = this.freeEnergy(m.e, seat.id); this.announce(); }
    else if (m.t === 'bots' && boss && calm) { this.bots = Math.max(0, Math.min(3, Math.floor(Number(m.n)) || 0)); this.fitBots(); this.announce(); }
    else if (m.t === 'go' && boss && calm && this.seats.length >= 2) this.start();
    else if (m.t === 'bye' && seat.conn) this.leave(seat, seat.conn, true);
  }
  private start(): void {
    this.phase = 'count'; this.count = COUNT_SECONDS; this.duel = createDuel(this.seats.map(s => ({ id: s.id, energy: s.energy, bot: s.bot })), this.rng); this.events = [];
    for (const s of this.seats) { s.ack = 0; s.queue.clear(); s.starved = 0; s.last = { a: this.duel.riders.find(r => r.id === s.id)!.a, b: false }; } this.announce(); this.all({ t: 'start', k: 0, order: this.duel.riders.map(r => r.id) }); this.people.forEach(s => this.needFull.add(s.id));
  }
  private finish(): void {
    if (!this.duel || this.phase === 'end') return; this.phase = 'end'; this.idle = 0; const r = ranking(this.duel), draw = r.length > 1 && r[0].score === r[1].score && r[0].falls === r[1].falls; if (!draw && r[0]) { const w = this.seats.find(s => s.id === r[0].id); if (w) w.wins++; }
    this.all({ t: 'end', rank: r.map(q => ({ id: q.id, score: q.score, falls: q.falls })), draw }); this.duel = null; this.announce();
  }
  /** Un paso de 1/30 s. Quien aloja la sala lo llama con su propio reloj. */
  step(): void {
    this.tick++; this.idle += STEP; for (const s of this.seats) { s.burst = Math.max(0, s.burst - 1.5); if (s.bot || s.conn) continue; s.away += STEP; if (s.away > (this.phase === 'play' || this.phase === 'count' ? PLAY_WAIT : LOBBY_WAIT)) { this.remove(s); this.announce(); } }
    const d = this.duel; if (!d) return;
    // Cada serpiente gasta una orden por paso. Si no llegó, repite la anterior y la que llegue tarde se descarta: así nadie frena a los demás.
    for (const s of this.people) { const next = s.queue.get(++s.ack); s.queue.delete(s.ack); if (next) s.last = next; else if (s.conn) s.starved++; const r = d.riders.find(q => q.id === s.id); if (r) r.input = s.last; }
    if (this.phase === 'count') { this.count -= STEP; if (this.count <= 0) this.phase = 'play'; }
    else { for (const e of stepDuel(d)) this.events.push(e.type === 'crash' ? ['c', e.who, e.by, e.x, e.y] : e.type === 'light' ? ['l', e.who, e.x, e.y] : ['b', e.who]); }
    if (this.tick % SNAP_EVERY === 0 || d.over) this.snapshot(d); if (d.over) this.finish();
  }
  private snapshot(d: Duel): void {
    const p = d.riders.map(r => [r.id, Math.round(r.x * 10) / 10, Math.round(r.y * 10) / 10, Math.round(r.a * 1000) / 1000, Math.round(r.fuel * 10) / 10, Math.round(r.dead * 100) / 100, Math.round(r.shield * 100) / 100, r.score, r.len, flip(Number(r.boosting))]);
    const tr = d.riders.filter(r => r.wiped || r.fresh.length).map(r => [r.id, r.wiped ? 1 : 0, r.fresh.flatMap(q => [Math.round(q.x), Math.round(q.y)])] as [number, 0 | 1, number[]]), li = d.lights.flatMap(l => [l.id, l.x, l.y]);
    const base = { t: 'snap' as const, k: d.tick, left: Math.ceil(this.phase === 'count' ? this.count : d.left), gold: (d.gold ? 1 : 0) as 0 | 1, phase: this.phase, p, ...(this.events.length ? { ev: this.events } : {}) };
    for (const s of this.people) { if (!s.conn) continue; const full = this.needFull.delete(s.id); this.tell(s.conn, { ...base, me: [s.ack, s.starved ? -s.starved : s.queue.size], ...(full ? { tr: d.riders.map(r => [r.id, 1, r.trail.flatMap(q => [Math.round(q.x), Math.round(q.y)])]) as [number, 0 | 1, number[]][] } : tr.length ? { tr } : {}), ...(full || d.lightsChanged ? { li } : {}) }); s.starved = 0; }
    for (const r of d.riders) { r.fresh = []; r.wiped = false; } d.lightsChanged = false; this.events = [];
  }
  announce(): void { const seats = this.seats.map(s => ({ id: s.id, name: s.name, energy: s.energy, bot: s.bot, on: s.bot || Boolean(s.conn), wins: s.wins })); for (const s of this.people) if (s.conn) this.tell(s.conn, { t: 'room', v: PROTOCOL, code: this.code, you: s.id, host: this.host, phase: this.phase, bots: this.bots, seats }); }
  private all(m: ServerMessage): void { for (const s of this.people) if (s.conn) this.tell(s.conn, m); }
  private tell(c: Conn, m: ServerMessage): void { try { c.send(JSON.stringify(m)); } catch { /* ya se fue: lo limpia su cierre */ } }
  get stale(): boolean { return this.empty || (this.phase !== 'play' && this.phase !== 'count' && this.idle > IDLE); }
}
export { ARENA };
