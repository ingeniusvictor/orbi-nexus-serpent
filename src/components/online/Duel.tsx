import { useEffect, useReducer, useRef, useState } from 'react';
import { ArrowLeft, Bot, Copy, Crown, Minus, Play, Plus, Share2, Users, Wifi, WifiOff, Zap } from 'lucide-react';
import { combatSfx } from '../../audio/sfx';
import { serpentMusic } from '../../audio/music';
import { DuelStage } from '../../gameplay/render/duel';
import { css, energyMaterial, ENERGY_ORDER } from '../../gameplay/render/serpent/materials';
import { drawStick } from '../../gameplay/render/universe';
import { DuelClient } from '../../online/client';
import { cleanCode, cleanName, CODE_LENGTH, newCode } from '../../online/names';
import { inviteLink, nativeShare, onlineUrl, ticket } from '../../online/link';
import { dragStick, haptics, keepAwake, phoneZoom, type Stick } from '../../platform/phone';
import { EnergyCoreIcon } from '../SerpentCanvas';

const NAME_KEY = 'orbi_duelo_apodo', NAMES: Record<string, string> = { foton: 'Foton', hydro: 'Hydro', aero: 'Aero', termo: 'Termo', magne: 'Magne', aton: 'Aton', kinetrix: 'Kinetrix', h2nova: 'H2Nova', quantum: 'Quantum' };
const ERRORS: Record<string, string> = { 'no-existe': 'Esa sala ya no existe. Pide el código de nuevo.', llena: 'Esa sala está llena o ya empezó.', otra: 'Ese código ya se usa. Crea otra sala.', version: 'Hay una versión nueva del juego: recarga la página.', mal: 'No se pudo entrar a la sala.', 'sin-conexion': 'No hay conexión con el servidor.', perdida: 'Se perdió la conexión con la sala.' };
const read = (k: string) => { try { return localStorage.getItem(k) ?? ''; } catch { return ''; } };
const dial = (url: string) => (on: { open: () => void; message: (t: string) => void; close: () => void }) => { const ws = new WebSocket(url); ws.onopen = on.open; ws.onmessage = e => on.message(String(e.data)); ws.onclose = on.close; return { send: (t: string) => { if (ws.readyState === 1) ws.send(t); }, close: () => ws.close() }; };
const tint = (e: string) => css(energyMaterial(e).accent);

/** Duelo de estelas en línea: portada, sala, partida y resultado. */
export function Duel({ invite, guardian, onFinish, onExit }: { invite: string | null; guardian: string; /** cierra un duelo jugado y devuelve lo que se muestra debajo del resultado */ onFinish?: (d: { crashes: number; won: boolean }) => React.ReactNode; onExit: () => void }) {
  const [, redraw] = useReducer((n: number) => n + 1, 0), [name, setName] = useState(() => read(NAME_KEY)), [energy, setEnergy] = useState(guardian.toLowerCase()), [code, setCode] = useState(invite ?? ''), [note, setNote] = useState(''), [copied, setCopied] = useState(false), clientRef = useRef<DuelClient | null>(null), c = clientRef.current;
  const leave = () => { clientRef.current?.leave(); clientRef.current = null; redraw(); };
  const enter = (create: boolean) => {
    const url = onlineUrl(), nick = cleanName(name); if (!url) { setNote('El modo en línea se juega en la versión web.'); return; } if (!create && code.length !== CODE_LENGTH) { setNote(`El código tiene ${CODE_LENGTH} letras o números.`); return; } setNote(''); setName(nick); try { localStorage.setItem(NAME_KEY, nick); } catch { /* se pide otra vez */ }
    const k = new DuelClient(dial(url)); if (location.hostname === '127.0.0.1') (window as unknown as { __duel: DuelClient }).__duel = k; k.onChange = redraw; clientRef.current = k; k.enter({ code: create ? newCode() : code, create, name: nick, energy, token: ticket() }); combatSfx.offer(); haptics.bite(); redraw();
  };
  useEffect(() => { const hold = keepAwake(), bye = () => clientRef.current?.leave(); window.addEventListener('pagehide', bye); return () => { hold(); window.removeEventListener('pagehide', bye); clientRef.current?.leave(); }; }, []);
  // El reloj de la sala sigue aunque no se esté jugando: mantiene el saludo y la reconexión.
  useEffect(() => { const id = setInterval(() => { const k = clientRef.current; if (!k) return; if (k.phase === 'lobby' || k.phase === 'end' || k.status !== 'sala') k.frame({ a: 0, b: false }); redraw(); }, 200); return () => clearInterval(id); }, []);
  // Cada duelo jugado suma una vez en el Camino a GAIA; entrar a una sala ya terminada no cuenta.
  const played = useRef(false), [earned, setEarned] = useState<React.ReactNode>(null), phase = c?.phase, ranked = Boolean(c?.rank.length);
  useEffect(() => {
    if (phase === 'play') { played.current = true; setEarned(null); } if (phase !== 'end' || !ranked || !played.current || !c) return; played.current = false;
    setEarned(onFinish?.({ crashes: c.rank.find(r => r.id === c.you)?.score ?? 0, won: !c.draw && c.rank[0]?.id === c.you }) ?? null);
  }, [phase, ranked]);
  const playing = Boolean(c && (c.phase === 'play' || c.phase === 'count') && c.status !== 'cerrada');
  useEffect(() => { window.__orbiHomeBack = () => { if (clientRef.current) leave(); else onExit(); return true; }; return () => { window.__orbiHomeBack = undefined; }; });
  if (c && c.status === 'cerrada') return <Shell title="Duelo en línea" onBack={() => { leave(); }}><div className="duel-card"><WifiOff className="duel-big" /><p className="duel-lead">{ERRORS[c.error ?? ''] ?? 'La sala se cerró.'}</p><button className="cta cta-big" onClick={() => { const again = c.error === 'version'; leave(); if (again) location.reload(); }}>Volver</button></div></Shell>;
  if (playing) return <Match c={c!} onLeave={leave} />;
  if (c && c.entered) {
    const boss = c.host === c.you, link = inviteLink(c.code), people = c.seats.filter(s => !s.bot).length, ended = c.phase === 'end' && c.rank.length > 0;
    const share = async () => { const data = { title: 'ORBI Nexus Serpent', text: `Te reto a un duelo de estelas. Sala ${c.code}`, url: link }, app = nativeShare(); if (app) { app(`${data.text}\n${link}`); return; } try { if (navigator.share && matchMedia('(pointer: coarse)').matches) { await navigator.share(data); return; } await navigator.clipboard.writeText(link); setCopied(true); setTimeout(() => setCopied(false), 1800); } catch { /* lo cerró */ } };
    return <Shell title={ended ? 'Resultado' : 'Sala'} onBack={leave}>
      <div className="duel-card" data-wide="true">
        {ended ? <><Result c={c} />{earned}</> : <div className="duel-code"><small>Código de la sala</small><strong>{c.code}</strong><button className="ghost" onClick={share}>{typeof navigator.share === 'function' || nativeShare() ? <Share2 /> : <Copy />}{copied ? 'Enlace copiado' : 'Invitar'}</button></div>}
        {!ended && <ul className="duel-seats">{Array.from({ length: 4 }, (_, i) => c.seats[i]).map((s, i) => s ? <li key={s.id} data-off={!s.on} style={{ ['--k' as string]: tint(s.energy) }}><EnergyCoreIcon element={s.energy} size={40} /><b>{s.name}{s.id === c.you && <i> (tú)</i>}</b><span>{s.bot ? <Bot aria-label="Rival automático" /> : s.id === c.host ? <Crown aria-label="Creó la sala" /> : null}{!s.on && 'Volviendo…'}</span></li> : <li key={'v' + i} className="duel-free">Lugar libre</li>)}</ul>}
        {boss && <div className="duel-bots"><span><Bot />Rivales automáticos</span><div><button className="icon-btn" aria-label="Quitar uno" disabled={!c.bots} onClick={() => { c.setBots(c.bots - 1); haptics.bite(); }}><Minus /></button><b>{c.bots}</b><button className="icon-btn" aria-label="Agregar uno" disabled={c.bots >= 4 - people} onClick={() => { c.setBots(c.bots + 1); haptics.bite(); }}><Plus /></button></div></div>}
        {boss ? <button className="cta cta-big" disabled={c.seats.length < 2} onClick={() => { c.go(); haptics.join(); }}><Play /><span>{ended ? 'Revancha' : 'Empezar'}{c.seats.length < 2 && <small>Falta un rival</small>}</span></button> : <p className="duel-lead">Esperando a que {c.seats.find(s => s.id === c.host)?.name ?? 'quien creó la sala'} {ended ? 'pida la revancha' : 'empiece'}</p>}
        <p className="duel-net"><Ping ms={c.ping} />{c.status === 'reconectando' ? 'Reconectando…' : ''}</p>
      </div></Shell>;
  }
  return <Shell title="Duelo en línea" onBack={() => { if (c) leave(); else onExit(); }}>
    <div className="duel-card">
      <p className="duel-lead">Tu cuerpo deja una estela. Quien la toca, estalla. Noventa segundos, hasta cuatro serpientes.</p>
      <label className="duel-field"><span>Tu apodo</span><input value={name} maxLength={12} placeholder="Serpiente" autoComplete="off" spellCheck={false} onChange={e => setName(e.target.value)} /></label>
      <div className="duel-energy" role="radiogroup" aria-label="Tu energía">{ENERGY_ORDER.map(e => <button key={e} role="radio" aria-checked={e === energy} aria-label={NAMES[e]} style={{ ['--k' as string]: tint(e) }} onClick={() => { setEnergy(e); haptics.bite(); }}><EnergyCoreIcon element={e} size={38} /></button>)}</div>
      {!invite && <button className="cta cta-big" disabled={Boolean(c)} onClick={() => enter(true)}><Users /><span>{c ? 'Conectando…' : 'Crear sala'}</span></button>}
      <form className="duel-join" onSubmit={e => { e.preventDefault(); enter(false); }}><label className="duel-field"><span>{invite ? 'Te invitaron a la sala' : 'O entra con un código'}</span><input className="duel-input" value={code} inputMode="text" autoCapitalize="characters" autoComplete="off" spellCheck={false} placeholder="B7KX" onChange={e => setCode(cleanCode(e.target.value))} /></label><button className={invite ? 'cta' : 'ghost'} type="submit" disabled={Boolean(c)}>{c && invite ? 'Conectando…' : 'Entrar'}</button></form>
      {note && <p className="duel-note" role="alert">{note}</p>}
      <p className="duel-small">Solo se envían tu apodo y tus movimientos mientras juegas. No se guardan.</p>
    </div></Shell>;
}
function Shell({ title, onBack, children }: { title: string; onBack: () => void; children: React.ReactNode }) { return <section className="shell duel" aria-label={title}><img className="hangar-vortex" src={`${import.meta.env.BASE_URL}assets/shell/vortice.webp`} alt="" aria-hidden="true" /><header className="duel-top"><button className="icon-btn" aria-label="Volver" onClick={onBack}><ArrowLeft /></button><h2>{title}</h2></header><div className="duel-body">{children}</div></section>; }
const Ping = ({ ms }: { ms: number }) => ms > 0 ? <span className="duel-ping" data-q={ms < 90 ? 'ok' : ms < 170 ? 'medio' : 'mal'}><Wifi />{Math.round(ms)} ms</span> : null;
function Result({ c }: { c: DuelClient }) {
  const first = c.rank[0], win = !c.draw && first?.id === c.you; return <div className="duel-result"><strong data-win={win}>{c.draw ? 'Empate' : win ? '¡Ganaste!' : `Ganó ${c.seats.find(s => s.id === first?.id)?.name ?? 'otro'}`}</strong>
    <ol>{c.rank.map((r, i) => { const s = c.seats.find(q => q.id === r.id); return s && <li key={r.id} data-me={r.id === c.you} style={{ ['--k' as string]: tint(s.energy) }}><i>{i + 1}</i><EnergyCoreIcon element={s.energy} size={34} /><b>{s.name}</b><span>{r.score} {r.score === 1 ? 'choque' : 'choques'}<small>{r.falls} {r.falls === 1 ? 'caída' : 'caídas'}{s.wins > 0 && ` · ganó ${s.wins}`}</small></span></li>; })}</ol>
    {c.averagePing > 0 && <p className="duel-small">Tu retraso: {c.averagePing} ms</p>}</div>;
}

function Match({ c, onLeave }: { c: DuelClient; onLeave: () => void }) {
  const cv = useRef<HTMLCanvasElement>(null), boost = useRef(false), [, tick] = useReducer((n: number) => n + 1, 0), stage = useRef<DuelStage | null>(null), touch = matchMedia('(pointer: coarse)').matches;
  useEffect(() => {
    const canvas = cv.current!, ctx = canvas.getContext('2d')!, st = stage.current ??= new DuelStage(), stick: Stick = { active: false, startX: 0, startY: 0, curX: 0, curY: 0, angle: 0 }, keys = new Set<string>(); st.warm(); let id = 0, last = performance.now(), want = c.me.a, finger = -1, aimed = false, seen = '', shown = 0;
    const down = (e: PointerEvent) => { if (e.pointerType === 'mouse') { if (e.button === 0) boost.current = true; return; } if (finger >= 0) return; finger = e.pointerId; Object.assign(stick, { active: true, startX: e.clientX, startY: e.clientY, curX: e.clientX, curY: e.clientY }); };
    const go = (e: PointerEvent) => { if (e.pointerType === 'mouse') { const b = canvas.getBoundingClientRect(), z = 0.98 * phoneZoom(b.width, b.height), m = c.mine(); want = Math.atan2(e.clientY - b.top - b.height / 2 - (m.y - st.at.y) * z, e.clientX - b.left - b.width / 2 - (m.x - st.at.x) * z); aimed = true; return; } if (e.pointerId !== finger) return; const a = dragStick(stick, e.clientX, e.clientY); if (a !== null) { want = a; aimed = true; } };
    const up = (e: PointerEvent) => { if (e.pointerType === 'mouse') boost.current = false; if (e.pointerId === finger) { finger = -1; stick.active = false; } };
    const key = (on: boolean) => (e: KeyboardEvent) => { const k = e.key.toLowerCase(); if (!['w', 'a', 's', 'd', ' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) return; e.preventDefault(); if (k === ' ') { boost.current = on; return; } if (on) keys.add(k); else keys.delete(k); const x = Number(keys.has('d') || keys.has('arrowright')) - Number(keys.has('a') || keys.has('arrowleft')), y = Number(keys.has('s') || keys.has('arrowdown')) - Number(keys.has('w') || keys.has('arrowup')); if (x || y) { want = Math.atan2(y, x); aimed = true; } }, kd = key(true), ku = key(false);
    canvas.addEventListener('pointerdown', down); window.addEventListener('pointermove', go); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up); window.addEventListener('keydown', kd); window.addEventListener('keyup', ku);
    const loop = (now: number) => {
      id = requestAnimationFrame(loop); const dt = Math.min(0.05, (now - last) / 1000); last = now; if (c.phase === 'count') { aimed = false; } if (!aimed) want = c.me.a;
      c.frame({ a: want, b: boost.current }); const w = canvas.clientWidth, h = canvas.clientHeight, dpr = Math.min(2, window.devicePixelRatio || 1); if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) { canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); }
      for (const n of c.notes.splice(0)) { st.note(n, c); if (n.type === 'light' && n.who === c.you) { combatSfx.join('foton'); haptics.bite(); } else if (n.type === 'crash') { if (n.who === c.you) { combatSfx.crash(); haptics.crash(); aimed = false; } else if (n.by === c.you) { combatSfx.devour(Math.min(30, (c.scores.get(c.you) ?? 1) * 3)); haptics.join(); } else combatSfx.kill(1); } }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); st.draw(ctx, c, w, h, 0.98 * phoneZoom(w, h), now / 1000, dt, false); if (stick.active) { const b = canvas.getBoundingClientRect(); drawStick(ctx, { active: true, startX: stick.startX - b.left, startY: stick.startY - b.top, curX: stick.curX - b.left, curY: stick.curY - b.top }, tint(c.seats.find(s => s.id === c.you)?.energy ?? 'foton')); }
      const sig = `${c.phase}${c.left}${[...c.scores.values()].join()}${Math.round(c.me.fuel / 4)}${c.status}${c.me.dead > 0}`; if (sig !== seen && now - shown > 50) { seen = sig; shown = now; tick(); }
    }; id = requestAnimationFrame(loop); serpentMusic.set({ on: true, energies: [c.seats.find(s => s.id === c.you)?.energy ?? 'foton'], danger: 1, world: 'neon' });
    return () => { cancelAnimationFrame(id); serpentMusic.set({ on: false, energies: [], danger: 0 }); canvas.removeEventListener('pointerdown', down); window.removeEventListener('pointermove', go); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up); window.removeEventListener('keydown', kd); window.removeEventListener('keyup', ku); };
  }, [c]);
  const top = [...c.seats].sort((a, b) => (c.scores.get(b.id) ?? 0) - (c.scores.get(a.id) ?? 0) || a.id - b.id), count = c.phase === 'count';
  return <section className="shell duel-match" aria-label="Partida en línea"><canvas ref={cv} className="duel-canvas" />
    <div className="duel-hud"><button className="icon-btn" aria-label="Salir de la partida" onClick={onLeave}><ArrowLeft /></button><ul>{top.map(s => <li key={s.id} data-me={s.id === c.you} data-off={!s.on} style={{ ['--k' as string]: tint(s.energy) }}><b>{s.name}</b><i>{c.scores.get(s.id) ?? 0}</i></li>)}</ul></div>
    {!count && <p className="duel-clock" data-gold={c.gold} data-low={c.left <= 10}>{c.gold ? 'Desempate ' : ''}{c.left}</p>}
    {count && <div className="duel-count" key={c.left}><strong>{c.left > 3 ? 'Prepárate' : c.left}</strong><span>{touch ? 'Arrastra el dedo para girar' : 'Gira con el mouse o con WASD'}</span></div>}
    {c.me.dead > 0 && !count && <p className="duel-back">Vuelves enseguida</p>}{c.status === 'reconectando' && <p className="duel-back">Reconectando…</p>}
    <button className="duel-boost" style={{ ['--f' as string]: `${c.me.fuel}%` }} aria-label="Impulso" onPointerDown={e => { e.preventDefault(); boost.current = true; haptics.bite(); }} onPointerUp={() => { boost.current = false; }} onPointerCancel={() => { boost.current = false; }} onPointerLeave={() => { boost.current = false; }} onContextMenu={e => e.preventDefault()}><Zap /></button>
    <div className="duel-corner"><Ping ms={c.ping} /></div>
  </section>;
}
