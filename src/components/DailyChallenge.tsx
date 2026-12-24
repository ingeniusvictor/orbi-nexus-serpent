import { useState } from 'react';
import { DAILY_ROOMS, DAILY_RULES, shareText, type Daily, type DailyResult } from '../gameplay/daily';
import type { GuardianId } from '../types';
import { GuardianSerpentCanvas } from './SerpentCanvas';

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
    <section aria-label="Desafío del día" className="relative w-full mb-6 rounded-xl overflow-hidden border border-amber-300/40 bg-[#0b1020] text-left grid sm:grid-cols-[210px_1fr_auto] items-center">
      <div className="hidden sm:block h-full min-h-[132px] bg-[radial-gradient(circle_at_50%_55%,rgba(251,191,36,0.20),transparent_70%)]">
        <GuardianSerpentCanvas guardianId={daily.guardian as GuardianId} className="w-full h-full" />
      </div>
      <div className="p-4 sm:py-5">
        <h2 className="font-display font-black text-xl text-white">Desafío del día <span className="text-amber-300">{daily.number}</span></h2>
        <p className="mt-1 text-base text-slate-100"><strong className="text-amber-200">{daily.rule.name}.</strong> {daily.rule.text}</p>
        <p className="mt-1 text-sm text-slate-300">{cap(daily.guardian)}, {DAILY_ROOMS} salas y una sola vida. Hoy todos enfrentan las mismas salas.</p>
        {best && (
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <Rooms result={best} size="w-4 h-4" />
            <span className="text-sm text-slate-200 tabular-nums">Tu mejor de hoy: <strong className="text-white">{best.score.toLocaleString('es-CL')}</strong> en {tries} {tries === 1 ? 'intento' : 'intentos'}</span>
          </div>
        )}
      </div>
      <div className="px-4 pb-4 sm:p-5">
        <button onClick={onPlay} className="w-full sm:w-auto whitespace-nowrap px-6 py-3.5 rounded-lg bg-amber-300 hover:bg-amber-200 text-slate-950 font-display font-black text-base cursor-pointer transition-colors">
          {best ? 'Mejorar mi marca' : 'Jugar desafío'}
        </button>
      </div>
    </section>
  );
}

export function DailyResultPanel({ result, isBest, onRetry, onClose }: { result: DailyResult; isBest: boolean; onRetry: () => void; onClose: () => void }) {
  const [shared, setShared] = useState<'idle' | 'copied' | 'manual'>('idle');
  const text = shareText(result), rule = DAILY_RULES.find(r => r.id === result.rule);
  const share = async () => {
    try { await navigator.clipboard.writeText(text); setShared('copied'); } catch { setShared('manual'); }
  };
  const facts: [string, string][] = [['Puntos', result.score.toLocaleString('es-CL')], ['Mejor racha', String(result.streak)], ['Tiempo', clock(result.seconds)]];
  return (
    <div className="fixed inset-0 z-[60] bg-[#020617f0] backdrop-blur-xl overflow-y-auto flex p-4" role="dialog" aria-modal="true" aria-label="Resultado del desafío">
      <div className="m-auto w-full max-w-lg text-left">
        <h2 className="font-display font-black text-3xl sm:text-4xl text-white text-balance">{result.done ? 'Desafío superado' : `Caíste en la sala ${result.room}`}</h2>
        <p className="mt-2 text-base text-slate-200">Desafío {result.number}: {rule?.name} con {cap(result.guardian)}.{isBest && <strong className="text-amber-300"> Es tu mejor marca de hoy.</strong>}</p>
        <div className="mt-6"><Rooms result={result} size="w-7 h-7 sm:w-10 sm:h-10" /></div>
        <dl className="mt-6 grid grid-cols-3 gap-px bg-amber-300/20 rounded-lg overflow-hidden">
          {facts.map(([k, v]) => <div key={k} className="bg-[#080f1e] px-4 py-3"><dt className="text-sm text-slate-300">{k}</dt><dd className="font-display font-bold text-2xl text-white tabular-nums">{v}</dd></div>)}
        </dl>
        {shared === 'manual' && <textarea readOnly value={text} rows={4} aria-label="Resultado para copiar" onFocus={e => e.currentTarget.select()} className="mt-4 w-full rounded-lg bg-[#080f1e] border border-white/20 p-3 text-base text-white" />}
        <div className="mt-6 flex flex-col sm:flex-row gap-3">
          <button onClick={onRetry} className="flex-1 px-5 py-3.5 rounded-lg bg-amber-300 hover:bg-amber-200 text-slate-950 font-display font-black cursor-pointer">Intentar otra vez</button>
          <button onClick={share} className="flex-1 px-5 py-3.5 rounded-lg border border-amber-300/60 text-amber-100 hover:bg-amber-300/10 font-display font-bold cursor-pointer">{shared === 'copied' ? 'Copiado' : 'Copiar resultado'}</button>
          <button onClick={onClose} className="px-5 py-3.5 rounded-lg text-slate-200 hover:bg-white/10 font-display font-bold cursor-pointer">Menú</button>
        </div>
      </div>
    </div>
  );
}
