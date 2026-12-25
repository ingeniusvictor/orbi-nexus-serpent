import { ArrowLeft, Play } from 'lucide-react';
import type { GuardianId, GuardianTheme } from '../../types';
import { haptics } from '../../platform/phone';
import { EnergyCoreIcon, GuardianSerpentCanvas } from '../SerpentCanvas';
import { DIFFICULTIES, difficultyOf, type DifficultyId } from '../../gameplay/difficulty';
import { modeOf } from './modes';

const short = (t: GuardianTheme) => t.name.replace(/^Orbi /i, '');
/** Elegir serpiente: el mismo motor que la partida, a pantalla completa. */
export function Hangar({ level, onLevel, mode, themes, selected, onSelect, onBack, onPlay }: {
  level: DifficultyId; onLevel: (d: DifficultyId) => void; mode: string; themes: Record<GuardianId, GuardianTheme>; selected: GuardianId; onSelect: (g: GuardianId) => void; onBack: () => void; onPlay: () => void;
}) {
  const t = themes[selected];
  return (
    <section className="shell hangar" style={{ ['--c' as string]: t.primaryColor }} aria-label="Elegir serpiente">
      <img className="hangar-vortex" src={`${import.meta.env.BASE_URL}assets/shell/vortice.webp`} alt="" aria-hidden="true" />
      <div className="shell-top"><button className="icon-btn" aria-label="Volver" onClick={onBack}><ArrowLeft /></button><p className="shell-where"><small>{modeOf(mode).name}</small>Elige tu serpiente</p></div>
      <div className="hangar-stage"><GuardianSerpentCanvas guardianId={selected} className="hangar-serpent" /></div>
      <div className="hangar-info">
        <h2>{short(t)}</h2><p className="hangar-element">{t.element}</p>
        <dl><div><dt>{t.passiveName}</dt><dd>{t.passiveDescription}</dd></div><div><dt>{t.abilityName}</dt><dd>{t.abilityDescription}</dd></div></dl>
      </div>
      <div className="hangar-pick" role="group" aria-label="Energías">
        {Object.values(themes).map(x => (
          <button key={x.id} aria-pressed={x.id === selected} onClick={() => { onSelect(x.id); haptics.bite(); }} style={{ ['--k' as string]: x.primaryColor }}>
            <EnergyCoreIcon element={x.id.toLowerCase()} size={44} /><span>{short(x)}</span>
          </button>
        ))}
      </div>
      <div className="hangar-end">
        <div className="level" role="radiogroup" aria-label="Dificultad">{DIFFICULTIES.map(d => <button key={d.id} role="radio" aria-checked={d.id === level} data-level={d.id} onClick={() => { onLevel(d.id); haptics.bite(); }}>{d.name}</button>)}</div>
        <p className="level-note">{difficultyOf(level).text}</p>
        <button className="cta cta-big hangar-go" onClick={onPlay}><Play /><span>Jugar</span></button>
      </div>
    </section>
  );
}
