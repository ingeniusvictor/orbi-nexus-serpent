// server/duelo.ts
import http from "node:http";
import { WebSocketServer } from "ws";

// src/online/duel.ts
var STEP = 1 / 30;
var SNAP_EVERY = 2;
var ARENA = { w: 1800, h: 1200 };
var MAX_PLAYERS = 4;
var MATCH_SECONDS = 90;
var GOLD_SECONDS = 20;
var COUNT_SECONDS = 3.4;
var PROTOCOL = 1;
var SPEED = 262;
var BOOST = 1.6;
var TURN = 4.9;
var GAP = 16;
var TRAIL_START = 24;
var TRAIL_MAX = 64;
var REACH = 14;
var LIGHTS = 16;
var RESPAWN = 1.5;
var SHIELD = 1.7;
var PAD = 20;
var TAU = Math.PI * 2;
var clamp = (v, a, b) => Math.max(a, Math.min(b, v));
var dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
var angleGap = (from, to) => {
  let d = (to - from) % TAU;
  if (d > Math.PI) d -= TAU;
  if (d < -Math.PI) d += TAU;
  return d;
};
function move(m, i) {
  if (m.dead > 0) return false;
  const boosting = i.b && m.fuel > 0;
  m.fuel = clamp(m.fuel + (boosting ? -46 : 7) * STEP, 0, 100);
  m.a += clamp(angleGap(m.a, i.a), -TURN * STEP, TURN * STEP);
  if (m.a > Math.PI) m.a -= TAU;
  if (m.a < -Math.PI) m.a += TAU;
  const v = SPEED * (boosting ? BOOST : 1) * STEP;
  m.x = clamp(m.x + Math.cos(m.a) * v, PAD, ARENA.w - PAD);
  m.y = clamp(m.y + Math.sin(m.a) * v, PAD, ARENA.h - PAD);
  return boosting;
}
function createDuel(list, rng = Math.random) {
  const d = { tick: 0, left: MATCH_SECONDS, gold: false, over: false, riders: [], lights: [], next: 1, rng, lightsChanged: true }, n = list.length;
  list.forEach((p, k) => {
    const a = k / n * TAU + 0.6, x = ARENA.w / 2 + Math.cos(a) * 470, y = ARENA.h / 2 + Math.sin(a) * 330, look = a + Math.PI / 2;
    d.riders.push({ ...p, x, y, a: angleGap(0, look), fuel: 60, dead: 0, shield: SHIELD, score: 0, falls: 0, len: TRAIL_START, trail: [{ x, y }], input: { a: look, b: false }, fresh: [{ x, y }], wiped: true, think: 0, boosting: false });
  });
  while (d.lights.length < LIGHTS) addLight(d);
  return d;
}
function addLight(d, at) {
  d.lights.push({ id: d.next++, x: Math.round(at ? clamp(at.x, 40, ARENA.w - 40) : 60 + d.rng() * (ARENA.w - 120)), y: Math.round(at ? clamp(at.y, 40, ARENA.h - 40) : 60 + d.rng() * (ARENA.h - 120)) });
  d.lightsChanged = true;
}
var toSegment = (p, a, b) => {
  const vx = b.x - a.x, vy = b.y - a.y, l = vx * vx + vy * vy, t = l ? clamp(((p.x - a.x) * vx + (p.y - a.y) * vy) / l, 0, 1) : 0;
  return Math.hypot(p.x - a.x - vx * t, p.y - a.y - vy * t);
};
var toTrail = (p, r) => {
  let best = 1e9;
  const t = r.trail;
  for (let i = 1; i <= t.length; i++) {
    const z = toSegment(p, t[i - 1], i === t.length ? r : t[i]);
    if (z < best) best = z;
  }
  return best;
};
function rebirth(d, r) {
  let best = { x: ARENA.w / 2, y: ARENA.h / 2 }, top = -1;
  for (let k = 0; k < 24; k++) {
    const q = { x: 140 + d.rng() * (ARENA.w - 280), y: 140 + d.rng() * (ARENA.h - 280) }, z = Math.min(...d.riders.filter((o) => o !== r && o.dead <= 0).map((o) => Math.min(dist(q, o), toTrail(q, o) * 1.5)), 900);
    if (z > top) {
      top = z;
      best = q;
    }
  }
  r.x = best.x;
  r.y = best.y;
  r.a = Math.atan2(ARENA.h / 2 - r.y, ARENA.w / 2 - r.x);
  r.input = { a: r.a, b: false };
  r.dead = 0;
  r.shield = SHIELD;
  r.fuel = Math.max(45, r.fuel);
  r.len = TRAIL_START;
  r.trail = [{ x: r.x, y: r.y }];
  r.fresh = [...r.trail];
  r.wiped = true;
}
function stepDuel(d) {
  const ev = [];
  if (d.over) return ev;
  d.tick++;
  d.left = Math.max(0, d.left - STEP);
  for (const r of d.riders) {
    if (r.dead > 0) {
      r.dead -= STEP;
      if (r.dead <= 0) {
        rebirth(d, r);
        ev.push({ type: "back", who: r.id });
      }
      continue;
    }
    if (r.bot) think(d, r);
    r.shield = Math.max(0, r.shield - STEP);
    r.boosting = move(r, r.input);
    const last = r.trail[r.trail.length - 1];
    if (dist(last, r) >= GAP) {
      const q = { x: Math.round(r.x), y: Math.round(r.y) };
      r.trail.push(q);
      r.fresh.push(q);
      if (r.trail.length > r.len) r.trail.splice(0, r.trail.length - r.len);
      for (let i = r.trail.length - 7; i > 0; i--) if (toSegment(r, r.trail[i - 1], r.trail[i]) < 9) {
        r.trail.splice(0, i);
        r.fresh = r.trail.map((p) => ({ ...p }));
        r.wiped = true;
        break;
      }
    }
    for (const l of d.lights) if (dist(l, r) < 30) {
      r.len = Math.min(TRAIL_MAX, r.len + 3);
      r.fuel = Math.min(100, r.fuel + 14);
      ev.push({ type: "light", who: r.id, x: l.x, y: l.y });
      l.id = -1;
    }
    if (d.lights.some((l) => l.id < 0)) {
      d.lights = d.lights.filter((l) => l.id >= 0);
      d.lightsChanged = true;
      while (d.lights.length < LIGHTS) addLight(d);
    }
  }
  const alive = d.riders.filter((r) => r.dead <= 0 && r.shield <= 0), fall = [];
  for (const r of alive) {
    let by;
    for (const o of alive) {
      if (o === r) continue;
      if (dist(o, r) < REACH * 1.5) {
        by = null;
        break;
      }
      if (toTrail(r, o) < REACH) by ??= o;
    }
    if (by !== void 0) fall.push([r, by]);
  }
  for (const [r, by] of fall) {
    r.dead = RESPAWN;
    r.falls++;
    r.boosting = false;
    if (by) {
      by.score++;
      by.len = Math.min(TRAIL_MAX, by.len + 6);
      by.fuel = Math.min(100, by.fuel + 25);
    }
    ev.push({ type: "crash", who: r.id, by: by?.id ?? -1, x: Math.round(r.x), y: Math.round(r.y) });
    for (let k = 4; k < r.trail.length && d.lights.length < LIGHTS + 14; k += 7) addLight(d, r.trail[k]);
    r.trail = [];
    r.fresh = [];
    r.wiped = true;
  }
  if (d.left <= 0) {
    const [a, b] = ranking(d);
    if (!d.gold && b && a.score === b.score) {
      d.gold = true;
      d.left = GOLD_SECONDS;
    } else d.over = true;
  } else if (d.gold) {
    const [a, b] = ranking(d);
    if (a.score !== b?.score) d.over = true;
  }
  return ev;
}
var ranking = (d) => [...d.riders].sort((a, b) => b.score - a.score || a.falls - b.falls || a.id - b.id);
function think(d, r) {
  r.think -= STEP;
  if (r.think > 0) return;
  r.think = 0.1 + d.rng() * 0.2;
  const foes = d.riders.filter((o) => o !== r && o.dead <= 0);
  const near = [...foes].sort((a, b) => dist(a, r) - dist(b, r))[0], light = [...d.lights].sort((a, b) => dist(a, r) - dist(b, r))[0], hunt = near && (r.id + d.tick / 240 | 0) % 3 !== 0;
  const goal = hunt ? { x: near.x + Math.cos(near.a) * 170, y: near.y + Math.sin(near.a) * 170 } : light ?? { x: ARENA.w / 2, y: ARENA.h / 2 }, go = Math.atan2(goal.y - r.y, goal.x - r.x);
  const clear = (a) => [40, 80, 120].every((z) => {
    const q = { x: r.x + Math.cos(a) * z, y: r.y + Math.sin(a) * z };
    return q.x > 30 && q.x < ARENA.w - 30 && q.y > 30 && q.y < ARENA.h - 30 && !foes.some((o) => toTrail(q, o) < 26);
  });
  r.input = { a: [0, 0.6, -0.6, 1.2, -1.2, 1.9, -1.9, 2.6, -2.6].map((k) => go + k).find(clear) ?? go, b: hunt === true && dist(near, r) < 330 && r.fuel > 35 && d.rng() < 0.5 };
}

// src/online/names.ts
var LETTERS = "BCDFGHJKLMNPQRSTVWXZ23456789";
var CODE_LENGTH = 4;
var isCode = (c) => typeof c === "string" && c.length === CODE_LENGTH && [...c].every((l) => LETTERS.includes(l));
var BAD = ["puta", "puto", "mierda", "weon", "hueon", "aweon", "culiao", "culia", "conchetu", "maraco", "maricon", "zorra", "pico", "verga", "pendej", "nazi", "hitler", "fuck", "shit", "bitch", "nigg", "fag", "cunt", "dick", "porn", "sexo", "pene", "violad"];
var flat = (s) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/0/g, "o").replace(/1/g, "i").replace(/3/g, "e").replace(/4/g, "a").replace(/5/g, "s").replace(/[^a-z]/g, "");
function cleanName(raw) {
  const s = String(raw ?? "").normalize("NFC").replace(/[^\p{L}\p{N} ._-]/gu, "").replace(/\s+/g, " ").trim().slice(0, 12).trim();
  return !s || BAD.some((b) => flat(s).includes(b)) ? "Serpiente" : s;
}

// src/gameplay/render/serpent/materials.ts
var hexToRgb = (hex) => {
  const n = parseInt(hex.replace("#", "").slice(0, 6), 16);
  return [n >> 16 & 255, n >> 8 & 255, n & 255];
};
var e = (id, deep, body, rim, hot, accent, eye) => ({ id, kind: "energy", deep: hexToRgb(deep), body: hexToRgb(body), rim: hexToRgb(rim), hot: hexToRgb(hot), accent: hexToRgb(accent), eye: hexToRgb(eye) });
var ENERGY_ORDER = ["foton", "hydro", "aero", "termo", "magne", "aton", "kinetrix", "h2nova", "quantum"];
var ENERGY_MATERIALS = {
  foton: e("foton", "#3a1d02", "#c97a0c", "#ffd672", "#fff3c4", "#ffb833", "#ffffff"),
  hydro: e("hydro", "#04163f", "#1159c9", "#6fc4ff", "#dff5ff", "#3aa0ff", "#e8fbff"),
  aero: e("aero", "#0a2d38", "#4a9fb0", "#c4fbff", "#ffffff", "#a4eef2", "#ffffff"),
  termo: e("termo", "#360503", "#c22310", "#ff8a5c", "#ffe0a8", "#ff4a26", "#fff1b8"),
  magne: e("magne", "#1a0a4a", "#5b37d6", "#b9a2ff", "#f0e8ff", "#8a63ff", "#ffffff"),
  aton: e("aton", "#1c3003", "#6fae12", "#d4ff6a", "#fbffd2", "#a6ee2e", "#ffffff"),
  kinetrix: e("kinetrix", "#351400", "#c4530a", "#ffb878", "#fff0dc", "#ff8226", "#d8f6ff"),
  h2nova: e("h2nova", "#02302a", "#0f9d7c", "#8dffd8", "#eafff8", "#3fe8b4", "#ffffff"),
  quantum: e("quantum", "#33073e", "#a92bc4", "#ff9df6", "#ffeafd", "#ea5cf0", "#ffffff")
};
var GAIA_MATERIAL = {
  id: "gaia",
  kind: "gaia",
  deep: hexToRgb("#03252f"),
  body: hexToRgb("#0f8f9c"),
  rim: hexToRgb("#7ff2df"),
  hot: hexToRgb("#eafff6"),
  accent: hexToRgb("#f2b93c"),
  eye: hexToRgb("#ffd76a")
};

// src/online/room.ts
var LOBBY_WAIT = 12;
var PLAY_WAIT = 14;
var IDLE = 240;
var flip = (k) => k > 0.5 ? 1 : 0;
var Room = class {
  constructor(code, rng = Math.random) {
    this.code = code;
    this.rng = rng;
    this.seats = [];
    this.phase = "lobby";
    this.bots = 0;
    this.duel = null;
    this.count = 0;
    this.idle = 0;
    this.tick = 0;
    this.nextId = 1;
    this.events = [];
    this.needFull = /* @__PURE__ */ new Set();
  }
  get people() {
    return this.seats.filter((s) => !s.bot);
  }
  get empty() {
    return this.people.length === 0;
  }
  get host() {
    return (this.people.find((s) => s.conn) ?? this.people[0])?.id ?? 0;
  }
  /** Entra alguien, o vuelve con su mismo pase y recupera su lugar. */
  join(conn, o) {
    const token = typeof o.token === "string" && /^[\w-]{8,40}$/.test(o.token) ? o.token : "";
    if (!token) {
      this.tell(conn, { t: "err", why: "mal" });
      return null;
    }
    let seat = this.people.find((s) => s.token === token);
    if (seat) {
      const old = seat.conn;
      seat.conn = conn;
      seat.away = 0;
      if (old && old !== conn) old.close("relevo");
    } else {
      if (this.phase === "play" || this.phase === "count" || this.people.length >= MAX_PLAYERS) {
        this.tell(conn, { t: "err", why: "llena" });
        return null;
      }
      seat = { id: this.nextId++, token, name: this.freeName(cleanName(o.name)), energy: this.freeEnergy(o.energy), bot: false, conn, away: 0, wins: 0, ack: 0, queue: /* @__PURE__ */ new Map(), starved: 0, last: { a: 0, b: false }, burst: 0 };
      this.seats.push(seat);
      this.fitBots();
    }
    this.idle = 0;
    this.announce();
    if (this.duel) {
      this.needFull.add(seat.id);
      this.tell(conn, { t: "start", k: this.duel.tick, order: this.duel.riders.map((r) => r.id) });
    }
    return seat;
  }
  freeName(name) {
    let n = name, k = 2;
    while (this.seats.some((s) => s.name === n)) n = `${name.slice(0, 10)} ${k++}`;
    return n;
  }
  /** Dos serpientes con la misma energía no se distinguirían: la segunda toma la que siga libre. */
  freeEnergy(want, own = 0) {
    const used = new Set(this.seats.filter((s) => s.id !== own).map((s) => s.energy)), i = Math.max(0, ENERGY_ORDER.indexOf(String(want).toLowerCase()));
    for (let k = 0; k < 9; k++) {
      const e2 = ENERGY_ORDER[(i + k) % 9];
      if (!used.has(e2)) return e2;
    }
    return "foton";
  }
  fitBots() {
    const room = MAX_PLAYERS - this.people.length, want = Math.min(this.bots, room), have = this.seats.filter((s) => s.bot);
    if (have.length > want) {
      const out = new Set(have.slice(want));
      this.seats = this.seats.filter((s) => !out.has(s));
    }
    for (let k = have.length; k < want; k++) this.seats.push({ id: this.nextId++, token: "", name: this.freeName(["Umbra", "Pulsar", "Vac\xEDo"][k]), energy: this.freeEnergy(["magne", "quantum", "termo"][k]), bot: true, conn: null, away: 0, wins: 0, ack: 0, queue: /* @__PURE__ */ new Map(), starved: 0, last: { a: 0, b: false }, burst: 0 });
  }
  leave(seat, conn, forGood = false) {
    if (seat.conn !== conn) return;
    seat.conn = null;
    if (forGood) this.remove(seat);
    this.announce();
  }
  remove(seat) {
    this.seats = this.seats.filter((s) => s !== seat);
    if (this.duel) {
      this.duel.riders = this.duel.riders.filter((r) => r.id !== seat.id);
      if (this.duel.riders.length < 2) this.finish();
    }
    this.fitBotsIfIdle();
  }
  fitBotsIfIdle() {
    if (this.phase === "lobby" || this.phase === "end") this.fitBots();
  }
  receive(seat, raw) {
    if (raw.length > 1200 || ++seat.burst > 45) return;
    let m;
    try {
      m = JSON.parse(raw);
    } catch {
      return;
    }
    if (!m || typeof m !== "object") return;
    const boss = seat.id === this.host, calm = this.phase === "lobby" || this.phase === "end";
    if (m.t === "in" && Number.isInteger(m.s) && Array.isArray(m.a)) {
      m.a.slice(0, 12).forEach((v, k) => {
        const n = Number(v), id = m.s + k;
        if (!Number.isFinite(n) || id <= seat.ack || id > seat.ack + 60) return;
        const boost = n > 5e3;
        seat.queue.set(id, { a: (boost ? n - 1e4 : n) / 1e3, b: boost });
      });
      return;
    }
    if (m.t === "ping") {
      if (seat.conn) this.tell(seat.conn, { t: "pong", n: Number(m.n) || 0 });
      return;
    }
    this.idle = 0;
    if (m.t === "energy" && calm) {
      seat.energy = this.freeEnergy(m.e, seat.id);
      this.announce();
    } else if (m.t === "bots" && boss && calm) {
      this.bots = Math.max(0, Math.min(3, Math.floor(Number(m.n)) || 0));
      this.fitBots();
      this.announce();
    } else if (m.t === "go" && boss && calm && this.seats.length >= 2) this.start();
    else if (m.t === "bye" && seat.conn) this.leave(seat, seat.conn, true);
  }
  start() {
    this.phase = "count";
    this.count = COUNT_SECONDS;
    this.duel = createDuel(this.seats.map((s) => ({ id: s.id, energy: s.energy, bot: s.bot })), this.rng);
    this.events = [];
    for (const s of this.seats) {
      s.ack = 0;
      s.queue.clear();
      s.starved = 0;
      s.last = { a: this.duel.riders.find((r) => r.id === s.id).a, b: false };
    }
    this.announce();
    this.all({ t: "start", k: 0, order: this.duel.riders.map((r) => r.id) });
    this.people.forEach((s) => this.needFull.add(s.id));
  }
  finish() {
    if (!this.duel || this.phase === "end") return;
    this.phase = "end";
    this.idle = 0;
    const r = ranking(this.duel), draw = r.length > 1 && r[0].score === r[1].score && r[0].falls === r[1].falls;
    if (!draw && r[0]) {
      const w = this.seats.find((s) => s.id === r[0].id);
      if (w) w.wins++;
    }
    this.all({ t: "end", rank: r.map((q) => ({ id: q.id, score: q.score, falls: q.falls })), draw });
    this.duel = null;
    this.announce();
  }
  /** Un paso de 1/30 s. Quien aloja la sala lo llama con su propio reloj. */
  step() {
    this.tick++;
    this.idle += STEP;
    for (const s of this.seats) {
      s.burst = Math.max(0, s.burst - 1.5);
      if (s.bot || s.conn) continue;
      s.away += STEP;
      if (s.away > (this.phase === "play" || this.phase === "count" ? PLAY_WAIT : LOBBY_WAIT)) {
        this.remove(s);
        this.announce();
      }
    }
    const d = this.duel;
    if (!d) return;
    for (const s of this.people) {
      const next = s.queue.get(++s.ack);
      s.queue.delete(s.ack);
      if (next) s.last = next;
      else if (s.conn) s.starved++;
      const r = d.riders.find((q) => q.id === s.id);
      if (r) r.input = s.last;
    }
    if (this.phase === "count") {
      this.count -= STEP;
      if (this.count <= 0) this.phase = "play";
    } else {
      for (const e2 of stepDuel(d)) this.events.push(e2.type === "crash" ? ["c", e2.who, e2.by, e2.x, e2.y] : e2.type === "light" ? ["l", e2.who, e2.x, e2.y] : ["b", e2.who]);
    }
    if (this.tick % SNAP_EVERY === 0 || d.over) this.snapshot(d);
    if (d.over) this.finish();
  }
  snapshot(d) {
    const p = d.riders.map((r) => [r.id, Math.round(r.x * 10) / 10, Math.round(r.y * 10) / 10, Math.round(r.a * 1e3) / 1e3, Math.round(r.fuel * 10) / 10, Math.round(r.dead * 100) / 100, Math.round(r.shield * 100) / 100, r.score, r.len, flip(Number(r.boosting))]);
    const tr = d.riders.filter((r) => r.wiped || r.fresh.length).map((r) => [r.id, r.wiped ? 1 : 0, r.fresh.flatMap((q) => [Math.round(q.x), Math.round(q.y)])]), li = d.lights.flatMap((l) => [l.id, l.x, l.y]);
    const base = { t: "snap", k: d.tick, left: Math.ceil(this.phase === "count" ? this.count : d.left), gold: d.gold ? 1 : 0, phase: this.phase, p, ...this.events.length ? { ev: this.events } : {} };
    for (const s of this.people) {
      if (!s.conn) continue;
      const full = this.needFull.delete(s.id);
      this.tell(s.conn, { ...base, me: [s.ack, s.starved ? -s.starved : s.queue.size], ...full ? { tr: d.riders.map((r) => [r.id, 1, r.trail.flatMap((q) => [Math.round(q.x), Math.round(q.y)])]) } : tr.length ? { tr } : {}, ...full || d.lightsChanged ? { li } : {} });
      s.starved = 0;
    }
    for (const r of d.riders) {
      r.fresh = [];
      r.wiped = false;
    }
    d.lightsChanged = false;
    this.events = [];
  }
  announce() {
    const seats = this.seats.map((s) => ({ id: s.id, name: s.name, energy: s.energy, bot: s.bot, on: s.bot || Boolean(s.conn), wins: s.wins }));
    for (const s of this.people) if (s.conn) this.tell(s.conn, { t: "room", v: PROTOCOL, code: this.code, you: s.id, host: this.host, phase: this.phase, bots: this.bots, seats });
  }
  all(m) {
    for (const s of this.people) if (s.conn) this.tell(s.conn, m);
  }
  tell(c, m) {
    try {
      c.send(JSON.stringify(m));
    } catch {
    }
  }
  get stale() {
    return this.empty || this.phase !== "play" && this.phase !== "count" && this.idle > IDLE;
  }
};

// src/online/lobby.ts
var MAX_ROOMS = 60;
var Lobby = class {
  constructor(rng = Math.random, clock = () => performance.now()) {
    this.rng = rng;
    this.clock = clock;
    this.rooms = /* @__PURE__ */ new Map();
    this.carry = 0;
    this.last = 0;
    this.timer = null;
  }
  /** Una conexión nueva. Devuelve qué hacer con lo que mande y con su cierre. */
  open(conn) {
    let room = null, seat = null;
    const no = (why) => {
      try {
        conn.send(JSON.stringify({ t: "err", why }));
        conn.close(why);
      } catch {
      }
    };
    return {
      message: (raw) => {
        if (seat && room) {
          room.receive(seat, raw);
          return;
        }
        if (raw.length > 400) return;
        let m;
        try {
          m = JSON.parse(raw);
        } catch {
          no("mal");
          return;
        }
        if (m?.t === "ping") {
          conn.send(JSON.stringify({ t: "pong", n: Number(m.n) || 0 }));
          return;
        }
        if (m?.t !== "hi" || !isCode(m.code)) {
          no("mal");
          return;
        }
        if (m.v !== PROTOCOL) {
          no("version");
          return;
        }
        let r = this.rooms.get(m.code);
        if (!r) {
          if (!m.create) {
            no("no-existe");
            return;
          }
          if (this.rooms.size >= MAX_ROOMS) {
            no("llena");
            return;
          }
          r = new Room(m.code, this.rng);
          this.rooms.set(m.code, r);
        } else if (m.create && !r.people.some((s2) => s2.token === m.token)) {
          no("otra");
          return;
        }
        const s = r.join(conn, m);
        if (!s) {
          conn.close("llena");
          return;
        }
        room = r;
        seat = s;
        this.run();
      },
      close: () => {
        if (room && seat) room.leave(seat, conn);
      }
    };
  }
  /** Avanza lo que corresponda al tiempo real, sin perseguir pausas largas. */
  advance(seconds) {
    this.carry = Math.min(0.25, this.carry + seconds);
    while (this.carry >= STEP) {
      this.carry -= STEP;
      for (const [code, r] of this.rooms) {
        r.step();
        if (r.stale) {
          for (const s of r.people) s.conn?.close("inactiva");
          this.rooms.delete(code);
        }
      }
    }
  }
  run() {
    if (this.timer) return;
    this.last = this.clock();
    this.timer = setInterval(() => {
      const now = this.clock();
      this.advance((now - this.last) / 1e3);
      this.last = now;
      if (!this.rooms.size && this.timer) {
        clearInterval(this.timer);
        this.timer = null;
      }
    }, 1e3 / 60);
  }
};

// server/duelo.ts
var lobby = new Lobby();
var born = Date.now();
var LAG = Number(process.env.DUELO_LAG ?? 0);
var lane = () => {
  let free = 0;
  return (fn) => {
    if (!LAG) {
      fn();
      return;
    }
    const now = Date.now();
    free = Math.max(free, now + LAG / 2 + Math.random() * LAG * 0.15);
    setTimeout(fn, free - now);
  };
};
var allowed = (origin, host) => {
  if (!origin) return process.env.NODE_ENV !== "production";
  try {
    const o = new URL(origin);
    return o.host === host || o.origin === "https://appassets.androidplatform.net" || o.hostname === "localhost" || o.hostname === "127.0.0.1";
  } catch {
    return false;
  }
};
var server = http.createServer((_req, res) => {
  res.setHeader("content-type", "application/json");
  res.setHeader("cache-control", "no-store");
  res.end(JSON.stringify({ ok: true, region: process.env.VERCEL_REGION ?? "local", salas: lobby.rooms.size, encendido: Math.round((Date.now() - born) / 1e3), cpu: Math.round(process.cpuUsage().user / 1e3) }));
});
var sockets = new WebSocketServer({ server, maxPayload: 4096, perMessageDeflate: false, verifyClient: ({ origin, req }) => sockets.clients.size < 300 && allowed(origin, req.headers["x-forwarded-host"]?.toString() ?? req.headers.host) });
sockets.on("connection", (ws) => {
  const late = lane(), back = lane(), seat = lobby.open({ send: (t) => late(() => {
    if (ws.readyState === ws.OPEN) ws.send(t);
  }), close: () => late(() => ws.close()) });
  ws.live = true;
  ws.on("pong", () => {
    ws.live = true;
  });
  ws.on("message", (d) => {
    const t = d.toString();
    back(() => seat.message(t));
  });
  ws.on("close", () => back(() => seat.close()));
  ws.on("error", () => ws.terminate());
});
setInterval(() => {
  for (const ws of sockets.clients) {
    if (!ws.live) {
      ws.terminate();
      continue;
    }
    ws.live = false;
    ws.ping();
  }
}, 12e3).unref();
var duelo_default = server;
export {
  duelo_default as default,
  sockets
};
