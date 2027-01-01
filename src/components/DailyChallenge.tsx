import { useState, type ReactNode } from 'react';
import { Play, RotateCcw } from 'lucide-react';
import { DAILY_ROOMS, DAILY_RULES, shareText, type Daily, type DailyResult } from '../gameplay/daily';
import type { GuardianId } from '../types';
import { GuardianSerpentCanvas } from './SerpentCanvas';
import { modeOf } from './shell/modes';

const TONE: Record<string, string> = { S: 'bg-amber-300', A: 'bg-violet-400', B: 'bg-sky-400', C: 'bg-slate-300' };
const cap = (s: string) => s[0] + s.slice(1).toLowerCase();
const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

function Rooms({ result, size }: { result?: DailyResult; size: string }) {
  return (
    <div className="flex gap-1.5" role="img" aria-label={result ? `${result.grades.length} de ${DAILY_ROOMS} salas superadas` : `${DAILY_ROOMS} salas`}>
      {Array.from({ length: DAILY_ROOMS }, (_, i) => {
        const g = result?.grades[i];
        const fell = result && !result.done && i === result.grades.length;
        return <span key={i} className={`${size} rounded-[4px] ${g ? TONE[g] ?? TONE.C : fell ? 'bg-rose-500' : 'bg-white/10'}`} />;
      })}
    </div>
  );
}

/** Franja del menú: un reto por día, igual para todos. */
export function DailyStrip({ daily, best, tries, onPlay }: { daily: Daily; best?: DailyResult; tries: number; onPlay: () => void }) {
  return (
    <div className="day">
      <div className="day-stage"><GuardianSerpentCanvas guardianId={daily.guardian as GuardianId} /></div>
      <h3>{daily.rule.name}</h3>
      <p>{daily.rule.text}</p>
      <p className="day-note">{cap(daily.guardian)}, {DAILY_ROOMS} salas y una sola vida. Hoy todos enfrentan las mismas salas.</p>
      {best && <div className="day-best"><Rooms result={best} size="w-6 h-6" /><span>Tu mejor de hoy: <strong>{best.score.toLocaleString('es-CL')}</strong> en {tries} {tries === 1 ? 'intento' : 'intentos'}</span></div>}
      <button className="cta cta-big" onClick={onPlay}><Play /><span>{best ? 'Mejorar mi marca' : 'Jugar'}</span></button>
    </div>
  );
}

export function DailyResultPanel({ result, isBest, extra, onRetry, onClose }: { result: DailyResult; isBest: boolean; extra?: ReactNode; onRetry: () => void; onClose: () => void }) {
  const [shared, setShared] = useState<'idle' | 'copied' | 'manual'>('idle');
  const text = shareText(result), rule = DAILY_RULES.find(r => r.id === result.rule);
  const share = async () => {
    try { await navigator.clipboard.writeText(text); setShared('copied'); } catch { setShared('manual'); }
  };
  const facts: [string, string][] = [['Puntos', result.score.toLocaleString('es-CL')], ['Mejor racha', String(result.streak)], ['Tiempo', clock(result.seconds)]];
  return (
    <section className="shell end day-end" role="dialog" aria-modal="true" aria-label="Resultado del desafío" data-won={result.done}>
      <img className="end-art" src={modeOf('nexus_assault').art} alt="" aria-hidden="true" />
      <div className="end-body">
        <h2>{result.done ? '¡Desafío superado!' : `Caíste en la sala ${result.room}`}</h2>
        <p className="end-reason">Desafío {result.number}: {rule?.name} con {cap(result.guardian)}</p>
        <p className="end-score">{result.score.toLocaleString('es-CL')}{isBest && <em>¡Tu mejor marca de hoy!</em>}</p>
        <Rooms result={result} size="w-7 h-7" />
        <dl className="end-facts">{facts.slice(1).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
        {shared === 'manual' && <textarea readOnly value={text} rows={4} aria-label="Resultado para copiar" onFocus={e => e.currentTarget.select()} className="w-full rounded-lg bg-[#080f1e] border border-white/20 p-3 text-base text-white" />}
        {extra}
        <div className="end-actions">
          <button className="cta cta-big" onClick={onRetry}><RotateCcw /><span>Otra vez</span></button>
          <div className="home-row"><button className="ghost" onClick={share}>{shared === 'copied' ? 'Copiado' : 'Copiar resultado'}</button><button className="ghost" onClick={onClose}>Inicio</button></div>
        </div>
      </div>
    </section>
  );
}
