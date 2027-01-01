import { useEffect, useState, type ReactNode } from 'react';
import { ArrowLeft, BookOpen, Orbit, CalendarDays, ChevronRight, Play, Settings, Users, X } from 'lucide-react';
import version from '../../../version.json';
import type { Daily, DailyResult } from '../../gameplay/daily';
import { haptics } from '../../platform/phone';
import { DailyStrip } from '../DailyChallenge';
import type { Weekly } from '../../gameplay/weekly';
import { WORLDS } from '../../gameplay/vital/sim';
import { WorldDisc } from '../SerpentCanvas';
import type { Mission, Path as PathLog } from '../../gameplay/path';
import { Cover, Logo } from './Cover';
import { PathPill } from './Path';
import { MODES, modeOf, type PlayMode } from './modes';

export type Toggle = { label: string; on: boolean; set: () => void };
const Icon = ({ label, onClick, children }: { label: string; onClick: () => void; children: ReactNode }) => (
  <button className="icon-btn" aria-label={label} title={label} onClick={onClick}>{children}</button>
);

export function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  return (
    <div className="sheet" role="dialog" aria-modal="true" aria-label={title} onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="sheet-card">
        <header><h2>{title}</h2><Icon label="Cerrar" onClick={onClose}><X /></Icon></header>
        {children}
      </div>
    </div>
  );
}
export const Switches = ({ toggles }: { toggles: Toggle[] }) => (
  <div className="switches">
    {toggles.map(t => (
      <button key={t.label} role="switch" aria-checked={t.on} onClick={() => { t.set(); haptics.bite(); }}><span>{t.label}</span><i /></button>
    ))}
  </div>
);

/** Selector de modo: los cuatro a la vista. Un toque elige; no hay nada que deslizar ni confirmar. */
function Modes({ last, best, onBack, onPick }: { last: PlayMode; best: Record<PlayMode, string>; onBack: () => void; onPick: (m: PlayMode) => void }) {
  return (
    <section className="modes" aria-label="Elegir modo">
      <header><Icon label="Volver" onClick={onBack}><ArrowLeft /></Icon><h2>Elige un modo</h2></header>
      <div className="modes-list">
        {MODES.map(m => (
          <button key={m.id} className="mode" style={{ ['--c' as string]: m.color, ['--strip' as string]: m.strip, ['--focus' as string]: m.focus }} onClick={() => { haptics.bite(); onPick(m.id); }}>
            <img src={m.art} alt="" />
            <span className="mode-text"><strong>{m.name}</strong><span>{m.line}</span>{best[m.id] && <em>{best[m.id]}</em>}</span>
            {m.id === last && <span className="mode-last">Último</span>}
            <ChevronRight className="mode-go" aria-hidden="true" />
          </button>
        ))}
      </div>
    </section>
  );
}

export type HomeProps = {
  wide: boolean; level: string; last: { mode: PlayMode; guardian: string }; best: Record<PlayMode, string>;
  daily: Daily; dailyBest?: DailyResult; dailyTries: number; toggles: Toggle[];
  view: 'cover' | 'modes'; setView: (v: 'cover' | 'modes') => void;
  sheet: null | 'daily' | 'settings'; setSheet: (s: null | 'daily' | 'settings') => void;
  onPlay: () => void; onPick: (m: PlayMode) => void; onDaily: () => void; weekly: Weekly; weeklyBest: number; onWeekly: () => void; onAtlas: () => void; /** sin servidor no se ofrece */ onOnline?: () => void; onCodex: () => void; path: PathLog; missions: Mission[]; onPath: () => void; /** nadie ha jugado aún en este dispositivo */ fresh: boolean; onReset: () => void; onLessons: () => void;
};
export function Home(p: HomeProps) {
  const [asking, setAsking] = useState(false), [lessons, setLessons] = useState(false);
  const mode = modeOf(p.last.mode);
  // Atrás en Android: cierra lo que esté abierto antes de salir.
  useEffect(() => {
    window.__orbiHomeBack = () => { if (p.sheet) { p.setSheet(null); return true; } if (p.view === 'modes') { p.setView('cover'); return true; } return false; };
    return () => { window.__orbiHomeBack = undefined; };
  });
  return (
    <div className="shell home">
      {p.view === 'modes' ? <Modes last={p.last.mode} best={p.best} onBack={() => p.setView('cover')} onPick={p.onPick} /> : <>
        <Cover wide={p.wide} />
        <div className="shell-top home-top">
          <PathPill log={p.path} missions={p.missions} onClick={p.onPath} />
          <Icon label="Memorias" onClick={p.onCodex}><BookOpen /></Icon>
          <Icon label="Ajustes" onClick={() => p.setSheet('settings')}><Settings /></Icon>
        </div>
        <div className="home-body" data-wide={p.wide}>
          <Logo />
          <div className="home-actions">
            <button className="cta cta-big" onClick={p.onPlay}><Play /><span>Jugar<small>{p.fresh ? 'Entra directo: se aprende jugando' : `${mode.name} con ${p.last.guardian}, ${p.level.toLowerCase()}`}</small></span></button>
            <div className="home-row">
              <button className="ghost" onClick={() => p.setView('modes')}>Elegir modo</button>
              <button className="ghost ghost-day" onClick={() => p.setSheet('daily')}><CalendarDays />Desafíos</button>
            </div>
            <div className="home-row home-row2" data-one={!p.onOnline}><button className="ghost ghost-atlas" onClick={p.onAtlas}><Orbit /><span>Atlas{!p.onOnline && <i> del Multiverso</i>}</span></button>
              {p.onOnline && <button className="ghost ghost-online" onClick={p.onOnline}><Users />Duelo en línea</button>}</div>
          </div>
        </div>
        <footer className="home-sign"><span>Creado por <b>Victor Marcel León Pacheco</b></span><span>© 2026 ORBI Ecosystem SpA</span><span className="home-version">Versión {version.name}</span></footer>
      </>}
      {p.sheet === 'daily' && <Sheet title="Desafíos" onClose={() => p.setSheet(null)}>
        <h3 className="sheet-sub">Hoy</h3><DailyStrip daily={p.daily} best={p.dailyBest} tries={p.dailyTries} onPlay={p.onDaily} />
        <h3 className="sheet-sub">Esta semana</h3>
        <div className="week"><div className="week-worlds"><WorldDisc world={p.weekly.one} lit /><WorldDisc world={p.weekly.two} lit /></div>
          <h3>Ruptura {p.weekly.number}</h3><p><b style={{ color: WORLDS[p.weekly.one].color }}>{WORLDS[p.weekly.one].name}</b> y <b style={{ color: WORLDS[p.weekly.two].color }}>{WORLDS[p.weekly.two].name}</b> se rompieron uno dentro del otro. Las dos reglas actúan a la vez.</p>
          <p className="day-note">Vital Flow en normal, con tu última serpiente. Cambia cada lunes y es igual para todos.{p.weeklyBest > 0 && ` Tu mejor marca: ${p.weeklyBest.toLocaleString('es-CL')}.`}</p>
          <button className="cta cta-big" onClick={p.onWeekly}><Play /><span>{p.weeklyBest > 0 ? 'Mejorar mi marca' : 'Jugar'}</span></button></div>
      </Sheet>}
      {p.sheet === 'settings' && (
        <Sheet title="Ajustes" onClose={() => { p.setSheet(null); setAsking(false); }}>
          <Switches toggles={p.toggles} />
          <button className="line-btn" onClick={() => { p.onLessons(); setLessons(true); }}>{lessons ? 'Listo: las ayudas volverán a aparecer' : 'Ver otra vez las ayudas del juego'}</button>
          {asking
            ? <div className="ask"><p>Se borran tus récords, memorias y ayudas en este dispositivo. No se puede deshacer.</p><div><button className="ghost" onClick={() => setAsking(false)}>Cancelar</button><button className="ghost danger" onClick={() => { p.onReset(); setAsking(false); p.setSheet(null); }}>Borrar todo</button></div></div>
            : <button className="line-btn" onClick={() => setAsking(true)}>Borrar mi progreso</button>}
          <div className="about">
            <h3>Privacidad</h3><p>El juego no pide cuenta ni muestra publicidad. Tus récords se guardan solo en este dispositivo. En el duelo en línea, el servidor recibe tu apodo y tus movimientos mientras juegas y no los guarda.</p>
            <h3>Créditos</h3><p>Concepto, dirección creativa y diseño original: Victor Marcel León Pacheco. Codiseño conceptual: ChatGPT (OpenAI). Implementación asistida: Google AI Studio.</p>
            <p>Tipografías Exo 2 e Inter, con licencia SIL Open Font.</p>
            <p>ORBI Nexus Serpent {version.name} ({version.code}). © 2026 ORBI Ecosystem SpA. Todos los derechos reservados.</p>
          </div>
        </Sheet>
      )}
    </div>
  );
}
