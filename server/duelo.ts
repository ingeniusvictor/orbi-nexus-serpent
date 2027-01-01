/** RV-23 — Servidor del duelo en línea para Vercel (y para probar en casa). Toda la lógica está en src/online. */
import http from 'node:http';
import { WebSocketServer, type WebSocket } from 'ws';
import { Lobby } from '../src/online/lobby';

const lobby = new Lobby(), born = Date.now();
const LAG = Number(process.env.DUELO_LAG ?? 0); // solo para pruebas: retraso simulado de ida y de vuelta
/** Atrasa sin cambiar el orden, como hace la red de verdad. */
const lane = () => { let free = 0; return (fn: () => void) => { if (!LAG) { fn(); return; } const now = Date.now(); free = Math.max(free, now + LAG / 2 + Math.random() * LAG * 0.15); setTimeout(fn, free - now); }; };
const allowed = (origin: string | undefined, host: string | undefined): boolean => { if (!origin) return process.env.NODE_ENV !== 'production'; try { const o = new URL(origin); return o.host === host || o.origin === 'https://appassets.androidplatform.net' /* la app Android */ || o.hostname === 'localhost' || o.hostname === '127.0.0.1'; } catch { return false; } };
const server = http.createServer((_req, res) => {
  res.setHeader('content-type', 'application/json'); res.setHeader('cache-control', 'no-store');
  res.end(JSON.stringify({ ok: true, region: process.env.VERCEL_REGION ?? 'local', salas: lobby.rooms.size, encendido: Math.round((Date.now() - born) / 1000), cpu: Math.round(process.cpuUsage().user / 1000) }));
});
export const sockets = new WebSocketServer({ server, maxPayload: 4096, perMessageDeflate: false, verifyClient: ({ origin, req }: { origin: string; req: http.IncomingMessage }) => sockets.clients.size < 300 && allowed(origin, req.headers['x-forwarded-host']?.toString() ?? req.headers.host) });
sockets.on('connection', (ws: WebSocket & { live?: boolean }) => {
  const late = lane(), back = lane(), seat = lobby.open({ send: t => late(() => { if (ws.readyState === ws.OPEN) ws.send(t); }), close: () => late(() => ws.close()) });
  ws.live = true; ws.on('pong', () => { ws.live = true; }); ws.on('message', d => { const t = d.toString(); back(() => seat.message(t)); }); ws.on('close', () => back(() => seat.close())); ws.on('error', () => ws.terminate());
});
setInterval(() => { for (const ws of sockets.clients as Set<WebSocket & { live?: boolean }>) { if (!ws.live) { ws.terminate(); continue; } ws.live = false; ws.ping(); } }, 12000).unref();
export default server;
