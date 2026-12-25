import { Play } from 'lucide-react';
import { Switches, type Toggle } from './shell/Home';
import { modeOf } from './shell/modes';
/** Pausa: seguir, reintentar y ajustar sin salir de la partida. */
export function PauseMenu({ mode, note, toggles, onResume, onRestart, onGuardian, onMenu }: {
  mode: string; note: string; toggles: Toggle[]; onResume: () => void; onRestart: () => void; onGuardian: () => void; onMenu: () => void;
}) {
  const m = modeOf(mode);
  return (
    <section className="shell pause" role="dialog" aria-modal="true" aria-label="Pausa" style={{ ['--c' as string]: m.color }}>
      <div className="pause-body">
        <h2>Pausa</h2><p>{note}</p>
        <button autoFocus onClick={onResume} className="cta cta-big"><Play /><span>Continuar</span></button>
        <Switches toggles={toggles} />
        <div className="home-row"><button className="ghost" onClick={onRestart}>Reintentar</button><button className="ghost" onClick={onGuardian}>Serpiente</button></div>
        <button className="ghost" onClick={onMenu}>Salir al inicio</button>
      </div>
    </section>
  );
}
