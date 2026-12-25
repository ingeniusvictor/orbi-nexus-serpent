import { useState } from 'react';
import { ArrowLeft, Check, Lock } from 'lucide-react';
import { doneIn, formsOf, FORM_NAMES, GOALS, goalDone, mastered, seen, type Atlas as Log, type FormId } from '../../gameplay/atlas';
import { WORLD_MEMORIES, type Codex } from '../../gameplay/codex';
import { UNIVERSES } from '../../gameplay/multiverse';
import { WORLDS, WORLD_IDS, type WorldId } from '../../gameplay/vital/sim';
import { haptics } from '../../platform/phone';
import { WorldDisc } from '../SerpentCanvas';
import { modeOf } from './modes';

/** Atlas del Multiverso: los nueve mundos, lo que falta en cada uno y la forma que regalan. */
export function Atlas({ log, codex, form, element, onForm, onClose }: { log: Log; codex: Codex; form: string | null; element: string; onForm: (f: string | null) => void; onClose: () => void }) {
  const [at, setAt] = useState<WorldId>(() => WORLD_IDS.find(w => seen(log, w) && doneIn(log, w) < GOALS.length) ?? WORLD_IDS[0]);
  const forms = formsOf(log), n = mastered(log).length, w = WORLDS[at], open = seen(log, at), won = forms.includes(at), using = form === at;
  return (
    <section className="shell atlas" aria-label="Atlas del Multiverso">
      <header className="shell-top"><button className="icon-btn" aria-label="Volver" onClick={onClose}><ArrowLeft /></button><p className="shell-where"><small>{n === 9 ? 'Los nueve mundos son tuyos' : `${n} de 9 mundos completos`}</small>Atlas del Multiverso</p></header>
      <div className="atlas-map" role="group" aria-label="Mundos">
        {WORLD_IDS.map(id => (
          <button key={id} aria-pressed={id === at} aria-label={`${WORLDS[id].name}, ${doneIn(log, id)} de 3 metas`} style={{ ['--k' as string]: WORLDS[id].color }} onClick={() => { setAt(id); haptics.bite(); }}>
            <WorldDisc world={id} lit={seen(log, id)} snake={forms.includes(id)} element={element} />
            <span>{WORLDS[id].name.replace('Mundo ', '')}</span><i aria-hidden="true">{GOALS.map(g => <b key={g.id} data-on={goalDone(log.worlds[id], g)} />)}</i>
          </button>
        ))}
      </div>
      <div className="atlas-info" style={{ ['--k' as string]: w.color }}>
        <h2>{w.name}</h2>
        <p className="atlas-text">{open ? WORLD_MEMORIES[at] : 'Todavía está a oscuras. Encuéntralo en cualquiera de los modos.'}</p>
        <ul>{GOALS.map(g => { const have = Math.min(g.need, log.worlds[at][g.id]), ok = have >= g.need; return <li key={g.id} data-on={ok}><span>{ok ? <Check /> : <em>{have}/{g.need}</em>}</span><p><small>{modeOf(g.mode).name}</small>{g.text}</p></li>; })}</ul>
        <button className={won && !using ? 'cta' : 'ghost'} disabled={!won} onClick={() => { onForm(using ? null : at); haptics.join(); }}>{won ? using ? 'Volver a la forma oficial' : `Usar forma ${FORM_NAMES[at]}` : <><Lock />Gana la forma {FORM_NAMES[at]}</>}</button>
        {forms.includes('multiverso' as FormId) && <button className="ghost" onClick={() => onForm(form === 'multiverso' ? null : 'multiverso')}>{form === 'multiverso' ? 'Quitar forma Multiverso' : 'Usar forma Multiverso'}</button>}
        <p className="atlas-uni"><b>{codex.universes.length} de 5 universos de Nexus Assault (después de la sala 25)</b>{codex.universes.map(u => <span key={u} data-on="true" style={{ ['--k' as string]: UNIVERSES[u].color }}>{UNIVERSES[u].name.replace('UNIVERSO ', '').toLowerCase()}</span>)}</p>
      </div>
    </section>
  );
}
