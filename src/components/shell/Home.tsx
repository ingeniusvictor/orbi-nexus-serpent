import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ArrowLeft, BookOpen, CalendarDays, Play, Settings, X } from 'lucide-react';
import version from '../../../version.json';
import type { Daily, DailyResult } from '../../gameplay/daily';
import { haptics } from '../../platform/phone';
import { DailyStrip } from '../DailyChallenge';
import { Cover, Logo } from './Cover';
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

/** Selector de modo: en vertical, un modo por pantalla; en horizontal, los cuatro lado a lado. */
function Modes({ wide, start, best, onBack, onPick }: { wide: boolean; start: PlayMode; best: Record<PlayMode, string>; onBack: () => void; onPick: (m: PlayMode) => void }) {
  const [at, setAt] = useState(Math.max(0, MODES.findIndex(m => m.id === start)));
  const rail = useRef<HTMLDivElement>(null);
  useEffect(() => { const r = rail.current; if (r && !wide) r.scrollLeft = at * r.clientWidth; /* solo al abrir o girar */ }, [wide]); // eslint-disable-line react-hooks/exhaustive-deps
  const go = (i: number) => { setAt(i); if (!wide) rail.current?.scrollTo({ left: i * rail.current.clientWidth, behavior: 'smooth' }); };
  return (
    <section className="modes" data-wide={wide} aria-label="Elegir modo">
      <div className="modes-rail" ref={rail} onScroll={e => { if (!wide) { const r = e.currentTarget, i = Math.round(r.scrollLeft / r.clientWidth); if (i !== at) { setAt(i); haptics.bite(); } } }}>
        {MODES.map((m, i) => (
          <article key={m.id} className="mode" data-on={i === at} style={{ ['--c' as string]: m.color }} onClick={() => { if (wide && i !== at) { setAt(i); haptics.bite(); } }}>
            <img src={m.art} alt="" style={{ objectPosition: m.focus }} />
            <div className="mode-text">
              <h2>{m.name}</h2>
              <div className="mode-more"><p>{m.line}</p>{best[m.id] && <p className="mode-best">{best[m.id]}</p>}
                <button className="cta" tabIndex={i === at ? 0 : -1} onClick={e => { e.stopPropagation(); onPick(m.id); }}><Play />Elegir</button></div>
            </div>
          </article>
        ))}
      </div>
      <div className="shell-top"><Icon label="Volver" onClick={onBack}><ArrowLeft /></Icon></div>
      {!wide && <div className="dots">{MODES.map((m, i) => <button key={m.id} aria-label={m.name} aria-current={i === at} onClick={() => go(i)} />)}</div>}
    </section>
  );
}

export type HomeProps = {
  wide: boolean; last: { mode: PlayMode; guardian: string }; best: Record<PlayMode, string>;
  daily: Daily; dailyBest?: DailyResult; dailyTries: number; toggles: Toggle[];
  view: 'cover' | 'modes'; setView: (v: 'cover' | 'modes') => void;
  sheet: null | 'daily' | 'settings'; setSheet: (s: null | 'daily' | 'settings') => void;
  onPlay: () => void; onPick: (m: PlayMode) => void; onDaily: () => void; onCodex: () => void; onReset: () => void; onLessons: () => void;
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
      {p.view === 'modes' ? <Modes wide={p.wide} start={p.last.mode} best={p.best} onBack={() => p.setView('cover')} onPick={p.onPick} /> : <>
        <Cover wide={p.wide} />
        <div className="shell-top home-top">
          {!p.wide && <span className="home-version">Versión {version.name}</span>}
          <Icon label="Memorias" onClick={p.onCodex}><BookOpen /></Icon>
          <Icon label="Ajustes" onClick={() => p.setSheet('settings')}><Settings /></Icon>
        </div>
        <div className="home-body" data-wide={p.wide}>
          <Logo />
          <div className="home-actions">
            <button className="cta cta-big" onClick={p.onPlay}><Play /><span>Jugar<small>{mode.name} con {p.last.guardian}</small></span></button>
            <div className="home-row">
              <button className="ghost" onClick={() => p.setView('modes')}>Modos</button>
              <button className="ghost ghost-day" onClick={() => p.setSheet('daily')}><CalendarDays />Desafío del día</button>
            </div>
          </div>
        </div>
        <footer className="home-sign"><span>Creado por <b>Victor Marcel León Pacheco</b></span><span>© 2026 ORBI Ecosystem SpA</span>{p.wide && <span className="home-version">Versión {version.name}</span>}</footer>
      </>}
      {p.sheet === 'daily' && <Sheet title={`Desafío del día ${p.daily.number}`} onClose={() => p.setSheet(null)}><DailyStrip daily={p.daily} best={p.dailyBest} tries={p.dailyTries} onPlay={p.onDaily} /></Sheet>}
      {p.sheet === 'settings' && (
        <Sheet title="Ajustes" onClose={() => { p.setSheet(null); setAsking(false); }}>
          <Switches toggles={p.toggles} />
          <button className="line-btn" onClick={() => { p.onLessons(); setLessons(true); }}>{lessons ? 'Listo: las ayudas volverán a aparecer' : 'Ver otra vez las ayudas del juego'}</button>
          {asking
            ? <div className="ask"><p>Se borran tus récords, memorias y ayudas en este dispositivo. No se puede deshacer.</p><div><button className="ghost" onClick={() => setAsking(false)}>Cancelar</button><button className="ghost danger" onClick={() => { p.onReset(); setAsking(false); p.setSheet(null); }}>Borrar todo</button></div></div>
            : <button className="line-btn" onClick={() => setAsking(true)}>Borrar mi progreso</button>}
          <div className="about">
            <h3>Privacidad</h3><p>El juego no pide cuenta, no muestra publicidad y no envía datos. Tus récords se guardan solo en este dispositivo.</p>
            <h3>Créditos</h3><p>Concepto, dirección creativa y diseño original: Victor Marcel León Pacheco. Codiseño conceptual: ChatGPT (OpenAI). Implementación asistida: Google AI Studio.</p>
            <p>Tipografías Exo 2 e Inter, con licencia SIL Open Font.</p>
            <p>ORBI Nexus Serpent {version.name} ({version.code}). © 2026 ORBI Ecosystem SpA. Todos los derechos reservados.</p>
          </div>
        </Sheet>
      )}
    </div>
  );
}
