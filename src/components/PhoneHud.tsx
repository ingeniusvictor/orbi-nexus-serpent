import { Pause } from 'lucide-react';
/** RV-18 — En vertical, la serpiente es la pantalla: una barra de vida, tres datos y la pausa. */
export type PhoneHudProps = {
  life: number; lifeMax: number; facts: { label: string; value: string; tone?: string }[]; stage: string; progress: number; color: string; alert?: string; onPause: () => void;
};
export function PhoneHud({ life, lifeMax, facts, stage, progress, color, alert, onPause }: PhoneHudProps) {
  const pct = Math.max(0, Math.min(100, (life / Math.max(1, lifeMax)) * 100)), low = pct <= 30;
  return (
    <div className="absolute inset-x-0 top-0 z-30 pointer-events-none px-3" style={{ paddingTop: 'calc(env(safe-area-inset-top, 0px) + 10px)' }}>
      <div className="flex items-center gap-3">
        <div className="flex-1">
          <div className="h-5 rounded-full bg-black/60 border border-white/20 overflow-hidden relative" role="meter" aria-label="Energía" aria-valuenow={Math.round(pct)} aria-valuemin={0} aria-valuemax={100}>
            <div className="h-full rounded-full transition-[width] duration-200" style={{ width: `${pct}%`, background: low ? '#fb4d67' : color }} />
            <span className="absolute inset-0 grid place-items-center text-[13px] leading-none font-bold text-white tabular-nums [text-shadow:0_1px_3px_#000,0_0_2px_#000]">{Math.round(life)}</span>
          </div>
          <div className="mt-1 h-1 rounded-full bg-white/10 overflow-hidden"><div className="h-full bg-white/80" style={{ width: `${Math.max(0, Math.min(100, progress))}%` }} /></div>
        </div>
        <button onClick={onPause} aria-label="Pausa" className="pointer-events-auto w-12 h-12 shrink-0 rounded-full bg-black/60 border border-white/25 grid place-items-center text-white active:scale-95"><Pause className="w-5 h-5" /></button>
      </div>
      <div className="mt-1 flex items-baseline gap-4 pr-16 text-[15px] font-semibold text-white [text-shadow:0_1px_4px_#000]">
        <span style={{ color }}>{stage}</span>
        {facts.map(f => <span key={f.label} aria-label={f.label} className="tabular-nums" style={f.tone ? { color: f.tone } : undefined}>{f.value}</span>)}
      </div>
      {alert && <div className="mt-1 text-[15px] font-bold text-rose-300 [text-shadow:0_1px_4px_#000]">{alert}</div>}
    </div>
  );
}
