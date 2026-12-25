import { haptics } from '../platform/phone';
type Toggle = { label: string; on: boolean; set: () => void };
/** RV-18 — Pausa útil: seguir, reintentar y ajustar sin salir de la partida. */
export function PauseMenu({ note, toggles, onResume, onRestart, onGuardian, onMenu }: {
  note: string; toggles: Toggle[]; onResume: () => void; onRestart: () => void; onGuardian: () => void; onMenu: () => void;
}) {
  const quiet = 'min-h-12 rounded-lg border border-white/20 px-4 text-base font-semibold text-slate-100 hover:bg-white/10 cursor-pointer';
  return (
    <div className="absolute inset-0 z-40 bg-[#020617e6] backdrop-blur-lg overflow-y-auto flex p-4" role="dialog" aria-modal="true" aria-label="Pausa">
      <div className="m-auto w-full max-w-md">
        <h2 className="font-display font-black text-4xl text-white">Pausa</h2>
        <p className="mt-1 text-base text-slate-200">{note}</p>
        <button autoFocus onClick={onResume} className="mt-5 w-full min-h-14 rounded-lg bg-cyan-300 hover:bg-cyan-200 text-slate-950 font-display font-black text-lg cursor-pointer">Continuar</button>
        <div className="mt-3 grid grid-cols-3 gap-2">
          {toggles.map(t => (
            <button key={t.label} role="switch" aria-checked={t.on} onClick={() => { t.set(); haptics.bite(); }}
              className={`min-h-12 rounded-lg border px-2 text-[15px] font-semibold cursor-pointer ${t.on ? 'border-cyan-300/70 bg-cyan-300/15 text-cyan-100' : 'border-white/15 text-slate-400 line-through'}`}>{t.label}</button>
          ))}
        </div>
        <div className="mt-3 grid grid-cols-3 gap-2">
          <button onClick={onRestart} className={quiet}>Reintentar</button>
          <button onClick={onGuardian} className={quiet}>Serpiente</button>
          <button onClick={onMenu} className={quiet}>Menú</button>
        </div>
      </div>
    </div>
  );
}
