import { Eye, Gauge, HeartPulse, Merge, Plus, Shield, Sparkles, Spline, Swords, type LucideIcon } from 'lucide-react';
import { PORTAL_DOUBLE, UNIVERSES, type UniverseId } from '../../gameplay/multiverse';
import { EnergyCoreIcon } from '../SerpentCanvas';
import { WORLDS, type WorldId } from '../../gameplay/vital/sim';
import { cardInfo, type CardIcon } from './cardText';

const ICON: Record<CardIcon, LucideIcon> = { heart: HeartPulse, plus: Plus, shield: Shield, tail: Swords, speed: Gauge, eye: Eye, body: Spline, star: Sparkles, merge: Merge };
const RARE: Record<string, string> = { common: 'Común', rare: 'Rara', epic: 'Épica', legendary: 'Legendaria' };
type Upgrade = { id?: string; title: string; description: string; rarity: string; element?: string };
/** Tres cartas al terminar una sala. La barra inferior es el tiempo para decidir. */
export function Cards({ list, grade, seconds, onPick }: { list: Upgrade[]; grade?: string; seconds: number; onPick: (u: Upgrade) => void }) {
  const doors = Boolean(list[0]?.id?.startsWith('portal_fisura_')), portal = !doors && list[0]?.id?.startsWith('portal_'), ask = doors ? 'Elige tu camino' : portal ? 'Elige un universo' : 'Elige una mejora';
  return (
    <section className="cards orbi-cards-panel" data-doors={doors} aria-label={ask}>
      <header>{grade && !portal && !doors && <p>Sala superada <i data-g={grade}>{grade}</i></p>}<h2>{ask}</h2></header>
      <div className="cards-row">
        {list.map((u, i) => {
          const info = cardInfo(u), Icon = ICON[info.icon], [one, two] = portal ? u.id!.slice(7).replace(PORTAL_DOUBLE, '').split('_') as UniverseId[] : [], uni = one ? UNIVERSES[one] : null, rift = doors && u.id!.startsWith('portal_fisura_') ? WORLDS[u.id!.slice(14) as WorldId] : null;
          return (
            <button key={u.id || i} className="orbi-card" data-r={u.rarity} style={{ ['--i' as string]: i, ...(rift ? { ['--k' as string]: rift.color } : uni ? { ['--k' as string]: uni.color, ['--k2' as string]: two ? UNIVERSES[two].color : uni.color } : {}) }} onClick={() => onPick(u)}>
              <span className="card-art" aria-hidden="true">{rift ? <b className="card-portal" /> : doors ? <Swords /> : uni ? <b className="card-portal" data-two={Boolean(two)} /> : u.element ? <EnergyCoreIcon element={u.element} size={88} /> : <Icon />}</span>
              <span className="card-text"><small>{rift ? `Fisura · ${rift.name}` : doors ? 'Sin Fisura' : two ? 'Dos universos' : uni ? 'Universo' : RARE[u.rarity] ?? u.rarity}</small><strong>{info.title}</strong><span>{info.text}</span></span>
            </button>
          );
        })}
      </div>
      <div className="cards-time" aria-label={`Se elige sola en ${seconds} segundos`}><i style={{ width: `${Math.min(100, (seconds / (doors ? 20 : 12)) * 100)}%` }} /></div>
    </section>
  );
}
