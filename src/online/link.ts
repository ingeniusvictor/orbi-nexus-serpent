import { newCode } from './names';
/** Dónde está el servidor. Sin servidor (la app sin internet, una copia suelta) el modo en línea no se ofrece. */
export function onlineUrl(): string | null {
  const fixed = import.meta.env.VITE_ONLINE_URL as string | undefined; if (fixed) return fixed; if (typeof location === 'undefined') return null;
  const h = location.hostname; return h === 'localhost' || h === '127.0.0.1' || h.endsWith('.vercel.app') ? `${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/api/duelo` : null;
}
/** Dentro de la app la dirección es local: la invitación apunta siempre a la web, que abre en cualquier teléfono. */
export const inviteLink = (code: string): string => { const fixed = import.meta.env.VITE_ONLINE_URL as string | undefined; return fixed ? `${new URL(fixed.replace(/^ws/, 'http')).origin}/?sala=${code}` : `${location.origin}${location.pathname}?sala=${code}`; };
/** Menú de compartir de Android, cuando el juego corre dentro de la app. */
export const nativeShare = (): ((text: string) => void) | null => { const app = (globalThis as { OrbiApp?: { share?: (t: string) => void } }).OrbiApp; return app?.share ? text => app.share!(text) : null; };
/** Pase de esta pestaña: con él se recupera el lugar tras un corte o al recargar. No identifica a nadie. */
export function ticket(): string { const K = 'orbi_duelo_pase'; try { const old = sessionStorage.getItem(K); if (old) return old; } catch { /* sin memoria: pase nuevo */ } const t = Array.from({ length: 4 }, () => newCode()).join('') + Date.now().toString(36); try { sessionStorage.setItem(K, t); } catch { /* igual sirve */ } return t; }
