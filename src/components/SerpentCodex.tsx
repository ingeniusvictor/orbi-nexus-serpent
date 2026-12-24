import { X } from 'lucide-react';
import { MEMORIES, PROLOGUE, UNIVERSE_MEMORIES, type Codex } from '../gameplay/codex';
import { UNIVERSES, type UniverseId } from '../gameplay/multiverse';
import { stageCode } from '../gameplay/evolution';
import { EnergyCoreIcon } from './SerpentCanvas';
import { ENERGY_ORDER } from '../gameplay/render/serpent/materials';

/** RV-15 — Códice: la historia se recupera jugando; aquí se relee. */
export function SerpentCodex({ codex, onClose }: { codex: Codex; onClose: () => void }) {
  const stats: [string, number][] = [
    ['Mejor sala', codex.bestRoom], ['Mejor racha', codex.bestStreak], ['Devorados', codex.devoured], ['Veces GAIA', codex.gaia]
  ];
  return (
    <div className="fixed inset-0 z-50 bg-[#020617f2] backdrop-blur-xl overflow-y-auto p-4 sm:p-8 text-left" role="dialog" aria-modal="true" aria-label="Códice">
      <div className="max-w-5xl mx-auto">
        <div className="flex items-start justify-between gap-4">
          <h2 className="font-display font-black text-3xl text-white">Códice de la Red</h2>
          <button onClick={onClose} aria-label="Cerrar códice" className="p-3 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 cursor-pointer"><X className="w-6 h-6" /></button>
        </div>
        <p className="mt-3 max-w-3xl text-base leading-relaxed text-slate-200">{PROLOGUE}</p>
        <dl className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-px bg-cyan-400/20 rounded-lg overflow-hidden">
          {stats.map(([label, value]) => (
            <div key={label} className="bg-[#050d1c] px-4 py-3">
              <dt className="text-sm text-slate-400">{label}</dt>
              <dd className="font-display font-bold text-2xl text-amber-200 tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
        <h3 className="mt-8 font-display font-bold text-xl text-white">Memorias <span className="text-slate-400 font-normal text-base">{codex.memories.length} de 9</span></h3>
        <p className="text-sm text-slate-400">Cada etapa que alcanzas devuelve una.</p>
        <ol className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
          {MEMORIES.map((m, i) => {
            const open = codex.memories.includes(i + 1);
            return (
              <li key={m.title} className={`flex gap-3 rounded-lg p-4 min-h-[128px] ${open ? 'bg-[#0a1a2e]' : 'bg-[#050b16] opacity-70'}`}>
                <div className={open ? 'shrink-0' : 'shrink-0 grayscale opacity-30'}><EnergyCoreIcon element={i === 8 ? 'gaia' : ENERGY_ORDER[i]} size={48} /></div>
                <div>
                  <div className="text-sm text-cyan-300">{stageCode(i + 1)}</div>
                  <div className="font-bold text-white">{open ? m.title : 'Memoria apagada'}</div>
                  <p className="mt-1 text-sm leading-relaxed text-slate-300">{open ? m.text : `Llega a ${stageCode(i + 1)} para recuperarla.`}</p>
                </div>
              </li>
            );
          })}
        </ol>
        <h3 className="mt-8 font-display font-bold text-xl text-white">Universos</h3>
        <p className="text-sm text-slate-400">Los portales se abren al vencer al jefe de la sala 25 en Nexus Assault.</p>
        <ul className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4 pb-8">
          {(Object.keys(UNIVERSES) as UniverseId[]).map(id => {
            const open = codex.universes.includes(id), u = UNIVERSES[id];
            return (
              <li key={id} className={`rounded-lg p-4 min-h-[128px] ${open ? 'bg-[#0a1a2e]' : 'bg-[#050b16] opacity-70'}`}>
                <div className="font-bold" style={{ color: open ? u.color : '#94a3b8' }}>{open ? UNIVERSE_MEMORIES[id].title : 'Universo sin visitar'}</div>
                <p className="mt-1 text-sm leading-relaxed text-slate-300">{open ? UNIVERSE_MEMORIES[id].text : 'Entra por su portal para encenderlo.'}</p>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
