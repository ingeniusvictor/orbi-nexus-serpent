/** RV-23 — El edificio de salas: crea, busca, hace avanzar y cierra. Lo comparten todos los servidores. */
import { PROTOCOL, STEP } from './duel';
import { isCode } from './names';
import { Room, type Conn, type Seat } from './room';
const MAX_ROOMS = 60;
export class Lobby {
  rooms = new Map<string, Room>(); private carry = 0; private last = 0; private timer: ReturnType<typeof setInterval> | null = null;
  constructor(private readonly rng: () => number = Math.random, private readonly clock: () => number = () => performance.now()) {}
  /** Una conexión nueva. Devuelve qué hacer con lo que mande y con su cierre. */
  open(conn: Conn): { message: (raw: string) => void; close: () => void } {
    let room: Room | null = null, seat: Seat | null = null; const no = (why: string) => { try { conn.send(JSON.stringify({ t: 'err', why })); conn.close(why); } catch { /* ya cerró */ } };
    return {
      message: raw => {
        if (seat && room) { room.receive(seat, raw); return; } if (raw.length > 400) return; let m: any; try { m = JSON.parse(raw); } catch { no('mal'); return; }
        if (m?.t === 'ping') { conn.send(JSON.stringify({ t: 'pong', n: Number(m.n) || 0 })); return; } if (m?.t !== 'hi' || !isCode(m.code)) { no('mal'); return; } if (m.v !== PROTOCOL) { no('version'); return; }
        let r = this.rooms.get(m.code); if (!r) { if (!m.create) { no('no-existe'); return; } if (this.rooms.size >= MAX_ROOMS) { no('llena'); return; } r = new Room(m.code, this.rng); this.rooms.set(m.code, r); } else if (m.create && !r.people.some(s => s.token === m.token)) { no('otra'); return; }
        const s = r.join(conn, m); if (!s) { conn.close('llena'); return; } room = r; seat = s; this.run();
      },
      close: () => { if (room && seat) room.leave(seat, conn); }
    };
  }
  /** Avanza lo que corresponda al tiempo real, sin perseguir pausas largas. */
  advance(seconds: number): void { this.carry = Math.min(0.25, this.carry + seconds); while (this.carry >= STEP) { this.carry -= STEP; for (const [code, r] of this.rooms) { r.step(); if (r.stale) { for (const s of r.people) s.conn?.close('inactiva'); this.rooms.delete(code); } } } }
  private run(): void { if (this.timer) return; this.last = this.clock(); this.timer = setInterval(() => { const now = this.clock(); this.advance((now - this.last) / 1000); this.last = now; if (!this.rooms.size && this.timer) { clearInterval(this.timer); this.timer = null; } }, 1000 / 60); }
}
