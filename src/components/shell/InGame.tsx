import { Pause } from 'lucide-react';
import { css, energyMaterial, ENERGY_ORDER } from '../../gameplay/render/serpent/materials';
import { modeOf } from './modes';

const hue = (id: string) => css(energyMaterial(id).accent);
export type HudProps = {
  life: number; lifeMax: number; facts: { label: string; value: string }[]; stage: string; progress: number; color: string; alert?: string;
  energies?: readonly string[]; /** Vital Flow no tiene vida: muestra el mundo y cuánto falta para el portal. */ world?: { name: string; color: string; have: number; need: number }; onPause: () => void;
};
/** HUD único: una barra de vida, tres datos, las nueve energías y la pausa. El resto de la pantalla es el juego. */
export function GameHud({ life, lifeMax, facts, stage, progress, color, alert, energies, world, onPause }: HudProps) {
  const pct = Math.max(0, Math.min(100, (life / Math.max(1, lifeMax)) * 100)), low = pct <= 30;
  return (
    <div className="hud" data-world={Boolean(world)}>
      <div className="hud-main">
        {world ? <>
          <p className="hud-world" style={{ color: world.color }}>{world.name}</p>
          <div className="hud-pips" role="img" aria-label={world.have >= world.need ? 'Portal abierto' : `Faltan ${world.need - world.have} bocados para el portal`}>{Array.from({ length: world.need }, (_, i) => <i key={i} data-on={i < world.have} style={{ ['--k' as string]: world.color }} />)}{world.have >= world.need && <b>Portal abierto: puntos ×2</b>}</div>
        </> : <div className="hud-life" data-low={low} role="meter" aria-label="Energía" aria-valuenow={Math.round(pct)} aria-valuemin={0} aria-valuemax={100}>
          <i style={{ width: `${pct}%`, background: low ? '#fb4d67' : color }} /><b>{Math.round(life)}</b>
        </div>}
        <div className="hud-growth"><i style={{ width: `${Math.max(0, Math.min(100, progress))}%` }} /></div>
        <div className="hud-facts"><span style={{ color }}>{stage}</span>{facts.map(f => <span key={f.label} aria-label={f.label}>{f.value}</span>)}</div>
        {energies && <div className="hud-nine" role="img" aria-label={`${energies.length} de 9 energías`}>{ENERGY_ORDER.map(id => <i key={id} data-on={energies.includes(id)} style={{ ['--k' as string]: hue(id) }} />)}</div>}
        {alert && <p className="hud-alert">{alert}</p>}
      </div>
      <button className="icon-btn hud-pause" onClick={onPause} aria-label="Pausa"><Pause /></button>
    </div>
  );
}

export function BossBar({ name, health, shield, note }: { name: string; health: number; shield?: number; note?: string }) {
  return (
    <div className="boss-bar" role="meter" aria-label={name} aria-valuenow={Math.round(health * 100)} aria-valuemin={0} aria-valuemax={100}>
      <p><b>{name}</b>{note && <span>{note}</span>}</p>
      <div className="boss-life"><i style={{ width: `${health * 100}%` }} /></div>
      {shield !== undefined && shield > 0 && <div className="boss-shield"><i style={{ width: `${shield * 100}%` }} /></div>}
    </div>
  );
}

/** Entrada a cada modo: el arte ocupa toda la pantalla, se acerca y se abre sobre la partida. */
export function ModeIntro({ mode, left, total, note, onSkip }: { mode: string; left: number; total: number; note?: string; onSkip: () => void }) {
  const m = modeOf(mode);
  return (
    <button className="mode-intro" data-open={left <= 1} style={{ ['--c' as string]: m.color, ['--t' as string]: `${total}s` }} onClick={onSkip} aria-label="Empezar ahora">
      <img src={m.art} alt="" style={{ objectPosition: m.focus }} />
      <span className="mode-intro-text"><strong>{note ?? m.name}</strong><span>{m.goal}</span></span>
    </button>
  );
}

export const RoomTitle = ({ room, type }: { room: number; type?: string }) => (
  <div className="room-title" data-type={type} aria-live="polite"><strong>Sala {room}</strong>{type && <span>{type}</span>}</div>
);
export const WorldTitle = ({ name, law, color, fresh, low }: { name: string; law: string; color: string; fresh: boolean; /** la cabeza va arriba: el letrero, abajo */ low: boolean }) => (
  <div className="room-title world-title" data-low={low} aria-live="polite" style={{ ['--k' as string]: color }}>{fresh && <em>Mundo nuevo</em>}<strong>{name}</strong><span>{law}</span></div>
);
export const Toast = ({ title, text }: { title: string; text?: string }) => <div className="toast" role="status"><strong>{title}</strong>{text && <span>{text}</span>}</div>;
export const CoachLine = ({ text }: { text: string }) => <p className="coach" role="status">{text}</p>;
