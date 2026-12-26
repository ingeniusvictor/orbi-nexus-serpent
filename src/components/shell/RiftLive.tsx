import { useEffect, useState, type MutableRefObject } from 'react';
import { RIFTS, type Rift } from '../../gameplay/assault/rifts';
import { FIELD_LAWS } from '../../gameplay/worldField';
import { WORLDS } from '../../gameplay/vital/sim';
type Shown = { id: Rift['id']; have: number; goal: number; left: number; phase: 'intro' | 'play' | 'win' | 'out'; prize: number } | null;
/** Entrada, objetivo y cierre de una Fisura. Lee la partida diez veces por segundo. */
export function RiftLive({ core }: { core: MutableRefObject<any> }) {
  const [s, set] = useState<Shown>(null);
  useEffect(() => {
    const id = setInterval(() => {
      const r = core.current.rift as Rift | null; if (!r) { set(v => (v ? null : v)); return; }
      set({ id: r.id, have: Math.min(r.goal, r.have), goal: r.goal, left: Math.ceil(r.left), phase: r.done ? r.done : r.prep > 0.2 ? 'intro' : 'play', prize: core.current.riftPrize ?? 0 });
    }, 100);
    return () => clearInterval(id);
  }, [core]);
  if (!s) return null; const info = RIFTS[s.id], w = WORLDS[s.id], k = { ['--k' as string]: w.color };
  if (s.phase === 'intro') return <div className="rift-title" style={k} aria-live="polite"><em>{w.name}</em><strong>{info.name}</strong><span>{info.how}</span></div>;
  if (s.phase !== 'play') return <div className="rift-title" data-end={s.phase} style={k} aria-live="polite"><strong>{s.phase === 'win' ? 'Mundo ganado' : 'La Fisura se cerró'}</strong><span>{s.phase === 'win' ? `${w.name} pelea contigo. ${FIELD_LAWS[s.id]}.` : 'No pierdes nada: sigue la partida.'}</span>{s.prize > 0 && <b>+{s.prize.toLocaleString('es-CL')} puntos</b>}</div>;
  return (
    <div className="boss-bar rift-bar" style={k} role="meter" aria-label={info.name} aria-valuenow={s.have} aria-valuemin={0} aria-valuemax={s.goal}>
      <p><b>{s.have} de {s.goal} {info.unit}</b><i data-low={s.left <= 10}>{s.left} s</i></p>
      <div className="boss-life"><i style={{ width: `${(s.have / s.goal) * 100}%` }} /></div>
      {s.left > info.seconds - 14 && <span>{info.how}</span>}
    </div>
  );
}
