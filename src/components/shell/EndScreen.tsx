import { useEffect, useState, type ReactNode } from 'react';
import { RotateCcw } from 'lucide-react';
import { EnergyCoreIcon } from '../SerpentCanvas';
import { modeOf } from './modes';

export type Fact = { label: string; value: string; record?: boolean };
/** Un solo final para todos los modos: qué pasó, tu marca y volver a jugar. */
export function EndScreen({ mode, level, won, title, reason, score, record, facts, cores, grades, first, onAgain, onSerpent, onMenu, extra }: {
  mode: string; level?: string; won?: boolean; title: string; reason: string; score: number; record: boolean; facts: Fact[]; cores?: string[]; grades?: string[];
  first?: { label: string; note: string; go: () => void }; onAgain: () => void; onSerpent: () => void; onMenu: () => void; extra?: ReactNode;
}) {
  const m = modeOf(mode), [shown, setShown] = useState(0);
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || score <= 0) { setShown(score); return; }
    const t0 = performance.now(); let id = 0;
    const tick = (now: number) => { const k = Math.min(1, (now - t0) / 900); setShown(Math.round(score * (1 - (1 - k) ** 3))); if (k < 1) id = requestAnimationFrame(tick); };
    id = requestAnimationFrame(tick); const end = setTimeout(() => setShown(score), 1200);
    return () => { cancelAnimationFrame(id); clearTimeout(end); };
  }, [score]);
  return (
    <section className="shell end" data-won={won} style={{ ['--c' as string]: m.color }} aria-label="Fin de la partida">
      <img className="end-art" src={m.art} alt="" aria-hidden="true" style={{ objectPosition: m.focus }} />
      <div className="end-body">
        <h2>{title}</h2><p className="end-reason">{reason}{level && reason && !/[.!?]$/.test(reason) && '.'}{level && ` Dificultad ${level.toLowerCase()}.`}</p>
        <p className="end-score"><span className="sr-only">Puntos </span>{shown.toLocaleString('es-CL')}{record && <em>¡Nuevo récord!</em>}</p>
        <dl className="end-facts">{facts.map(f => <div key={f.label}><dt>{f.label}</dt><dd data-record={f.record}>{f.value}</dd></div>)}</dl>
        <div className="end-row">{cores && cores.length > 0 && <div className="end-cores" role="img" aria-label={`Núcleos reunidos: ${cores.join(', ')}`}>{cores.map((c, i) => <EnergyCoreIcon key={i} element={c} size={38} />)}</div>}
        {grades && grades.length > 0 && <div className="end-grades" role="img" aria-label={`Rangos por sala: ${grades.join(' ')}`}>{grades.map((g, i) => <i key={i} data-g={g}>{g}</i>)}</div>}</div>
        {extra}
        <div className="end-actions">
          {first && <button className="cta cta-big cta-life" onClick={first.go}><span>{first.label}<small>{first.note}</small></span></button>}
          {!first && <button className="cta cta-big" onClick={onAgain}><RotateCcw /><span>Otra vez</span></button>}
          <div className="home-row">{first && <button className="ghost" onClick={onAgain}>Otra vez</button>}<button className="ghost" onClick={onSerpent}>Serpiente</button><button className="ghost" onClick={onMenu}>Inicio</button></div>
        </div>
      </div>
    </section>
  );
}
