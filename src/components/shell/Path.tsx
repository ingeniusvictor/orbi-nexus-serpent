import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Check, Star } from 'lucide-react';
import { ALL_BONUS, LEG_NAMES, LEGS, levelOf, nextReward, owns, REWARDS, titleOf, type Gain, type Leg, type Mission, type Path as Log, type Reward, type RewardKind } from '../../gameplay/path';
import { css, energyMaterial, GAIA_MATERIAL } from '../../gameplay/render/serpent/materials';
import { haptics } from '../../platform/phone';
import { WearPreview, WearSign } from '../SerpentCanvas';
import { modeOf } from './modes';

const tint = (leg: string) => css((leg === 'gaia' ? GAIA_MATERIAL : energyMaterial(leg)).accent);
const legAt = (level: number): Leg => LEGS[Math.min(LEGS.length - 1, Math.floor((level - 1) / 3))];
const KIND: Record<RewardKind, string> = { title: 'Título', trail: 'Estela', aura: 'Aura' };
const where = (m: Mission) => (m.mode === 'any' ? 'Cualquier modo' : m.mode === 'daily' ? 'Desafíos' : m.mode === 'duel' ? 'Duelo en línea' : modeOf(m.mode).name);
const Bar = ({ k }: { k: number }) => <i className="path-bar" aria-hidden="true"><b style={{ transform: `scaleX(${Math.max(0, Math.min(1, k))})` }} /></i>;

/** Tu nivel en la portada. Lleva al Camino. */
export function PathPill({ log, missions, onClick }: { log: Log; missions: Mission[]; onClick: () => void }) {
  const l = levelOf(log.xp), done = missions.filter(m => log.paid.includes(m.id)).length;
  return <button className="path-pill" style={{ ['--k' as string]: tint(legAt(l.level)) }} data-new={l.level > log.shown} onClick={onClick} aria-label={`Camino a GAIA: nivel ${l.level}, ${titleOf(log)}. Misiones de hoy ${done} de ${missions.length}`}>
    <strong>{l.level}</strong><span><b>{titleOf(log)}</b><Bar k={l.have / l.need} /><small>Misiones {done}/{missions.length}</small></span></button>;
}

/** Al terminar: cuánto sumaste, qué misión cumpliste y qué ganaste. */
export function PathGain({ gain, log, missions, onOpen }: { gain: Gain; log: Log; missions: Mission[]; onOpen: () => void }) {
  const [xp, setXp] = useState(gain.before), ref = useRef(0);
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || gain.xp <= 0) { setXp(gain.after); return; } const t0 = performance.now() + 700;
    const tick = (now: number) => { const k = Math.max(0, Math.min(1, (now - t0) / 1100)); setXp(Math.round(gain.before + gain.xp * (1 - (1 - k) ** 3))); if (k < 1) ref.current = requestAnimationFrame(tick); }; ref.current = requestAnimationFrame(tick); const end = setTimeout(() => setXp(gain.after), 2100); return () => { cancelAnimationFrame(ref.current); clearTimeout(end); };
  }, [gain]);
  const l = levelOf(xp), open = missions.filter(m => !log.paid.includes(m.id)), near = [...open].sort((a, b) => (log.got[b.id] ?? 0) / b.need - (log.got[a.id] ?? 0) / a.need)[0], prize = nextReward(levelOf(gain.after).level), last = gain.rewards[gain.rewards.length - 1];
  return <button className="path-gain" style={{ ['--k' as string]: tint(legAt(l.level)) }} onClick={onOpen} aria-label="Ver el Camino a GAIA">
    <p className="path-line"><b>Nivel {l.level}</b><span>{l.top ? 'Camino completo' : `+${gain.xp} de experiencia`}</span></p><Bar k={l.have / l.need} />
    {gain.rewards.length > 0 && <p className="path-won">{last && last.kind !== 'title' ? <WearSign leg={last.leg} kind={last.kind} size={40} /> : <Star aria-hidden="true" />}<span><small>{gain.rewards.length > 1 ? 'Ganaste' : `Ganaste ${last.kind === 'title' ? 'un título' : `una ${KIND[last.kind].toLowerCase()}`}`}</small>{gain.rewards.map(r => r.name).join(', ')}</span></p>}
    {gain.missions.map(m => <p key={m.text} className="path-done"><Check aria-hidden="true" /><span>{m.text}</span><em>+{m.xp}</em></p>)}
    {gain.all && <p className="path-done"><Check aria-hidden="true" /><span>Las tres misiones de hoy</span><em>+{ALL_BONUS}</em></p>}
    {!gain.missions.length && !gain.rewards.length && (near && (log.got[near.id] ?? 0) > 0 ? <p className="path-next">{near.text}: {Math.min(near.need, Math.floor(log.got[near.id] ?? 0))} de {near.need}</p> : prize && <p className="path-next">Nivel {prize.level}: {prize.kind === 'title' ? `título ${prize.name}` : prize.name}</p>)}
  </button>;
}

/** Camino a GAIA: misiones de hoy, los diez tramos y lo que llevas puesto. */
export function PathScreen({ log, missions, guardian, onWear, onGo, onClose }: { log: Log; missions: Mission[]; guardian: string; onWear: (k: RewardKind, leg: Leg) => void; onGo: (m: Mission) => void; onClose: () => void }) {
  const l = levelOf(log.xp), next = nextReward(l.level);
  const chip = (r: Reward) => {
    const mine = r.level <= l.level, on = r.kind === 'title' ? log.wear.title === r.leg : log.wear[r.kind] === r.leg;
    return <button key={r.level} disabled={!mine} aria-pressed={on} aria-label={`${KIND[r.kind]} ${r.kind === 'title' ? r.name : LEG_NAMES[r.leg]}${mine ? '' : `, se gana en el nivel ${r.level}`}`} onClick={() => { onWear(r.kind, r.leg); haptics.bite(); }}>
      {r.kind === 'title' ? <b>{r.name}</b> : <WearSign leg={r.leg} kind={r.kind} size={44} />}<small>{mine ? (on ? 'Puesto' : KIND[r.kind]) : `Nivel ${r.level}`}</small></button>;
  };
  return <section className="shell path" aria-label="Camino a GAIA" style={{ ['--k' as string]: tint(legAt(l.level)) }}>
    <header className="shell-top"><button className="icon-btn" aria-label="Volver" onClick={onClose}><ArrowLeft /></button><p className="shell-where"><small>Camino a GAIA</small>{titleOf(log)}</p></header>
    <div className="path-cols"><div className="path-side">
      <div className="path-stage"><WearPreview guardian={guardian} trail={log.wear.trail} aura={log.wear.aura} /></div>
      <div className="path-level"><strong>{l.level}</strong><div><p><b>{l.top ? 'Llegaste a GAIA' : `Faltan ${l.need - l.have} para el nivel ${l.level + 1}`}</b></p><Bar k={l.have / l.need} /><small>{next ? `Te espera: ${next.kind === 'title' ? `título ${next.name}` : next.name}` : 'Todos los premios son tuyos'}</small></div></div>
      <h2>Misiones de hoy</h2>
      <ul className="path-missions">{missions.map(m => { const ok = log.paid.includes(m.id), n = Math.min(m.need, Math.floor(log.got[m.id] ?? 0)); return <li key={m.id} data-on={ok}><button disabled={ok} onClick={() => onGo(m)}><span className="path-n">{ok ? <Check aria-label="Cumplida" /> : `${n}/${m.need}`}</span><span><small>{where(m)}</small>{m.text}</span><em>+{m.xp}</em></button></li>; })}</ul>
      <p className="path-note">{log.all ? 'Cumpliste las tres. Mañana hay otras.' : `Las tres juntas dan ${ALL_BONUS} más. Cambian cada día.`}</p>
    </div>
    <div className="path-legs"><h2>Premios</h2><p className="path-note">Solo cambian cómo te ves. Se ganan jugando en cualquier modo.</p>
      <ol>{LEGS.map((leg, i) => <li key={leg} data-on={owns(log, 'title', leg)} style={{ ['--k' as string]: tint(leg) }}><h3>{LEG_NAMES[leg]}<small>Niveles {i * 3 + 1} a {i * 3 + 3}</small></h3><div>{REWARDS.filter(r => r.leg === leg).map(chip)}</div></li>)}</ol></div></div>
  </section>;
}
