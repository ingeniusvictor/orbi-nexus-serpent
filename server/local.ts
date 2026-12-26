/** Prueba en casa: el juego armado y el servidor del duelo en el mismo puerto. `npm run duelo:local` y abrir http://localhost:5200 */
import { createReadStream, existsSync, statSync } from 'node:fs';
import http from 'node:http';
import { extname, join, normalize } from 'node:path';
import duelo, { sockets } from './duelo';
const root = process.env.DUELO_DIR ?? 'dist', port = Number(process.env.PORT ?? 5200), type: Record<string, string> = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };
const web = http.createServer((q, r) => { const path = normalize(new URL(q.url ?? '/', 'http://x').pathname).replace(/^(\.\.[/\\])+/, ''); if (path === '/api/duelo') { duelo.emit('request', q, r); return; } let f = join(root, path); if (!existsSync(f) || statSync(f).isDirectory()) f = join(root, 'index.html'); r.setHeader('content-type', type[extname(f)] ?? 'application/octet-stream'); createReadStream(f).pipe(r); });
web.on('upgrade', (q, s, h) => sockets.handleUpgrade(q, s, h, ws => sockets.emit('connection', ws, q)));
web.listen(port, () => console.log(`Listo en http://localhost:${port}`));
