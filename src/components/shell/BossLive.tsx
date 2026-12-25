import { useEffect, useState, type MutableRefObject } from 'react';
import { bossIdentity } from '../../gameplay/assault/bossIdentity';
import { BossBar } from './InGame';
type Shown = { name: string; line: string; health: number; note: string; intro: boolean; color: string } | null;
/** Barra y entrada de los jefes de Assault. Lee la partida diez veces por segundo. */
export function BossLive({ core }: { core: MutableRefObject<any> }) {
  const [b, set] = useState<Shown>(null);
  useEffect(() => {
    const id = setInterval(() => {
      const run = core.current.assaultRun, boss = run?.enemies?.find((e: any) => e.isBoss && e.health > 0);
      if (!boss) { set(v => (v ? null : v)); return; }
      const who = bossIdentity(boss.type, run.roomIndex), seam = Boolean(run.second) && run.roomIndex > 25, stunned = boss.rush?.phase === 'stunned';
      set({ name: who.name, line: who.line, color: who.color, intro: Boolean(run.bossIntroActive), health: Math.max(0, boss.health / boss.maxHealth), note: stunned ? '¡Aturdido! Atácalo ahora' : seam && !core.current.sewn ? 'Cruza la costura: hiérelo desde los dos universos' : who.tips[Math.min(2, (boss.phase ?? 1) - 1)] });
    }, 100);
    return () => clearInterval(id);
  }, [core]);
  if (!b) return null;
  return b.intro
    ? <div className="boss-intro" style={{ ['--k' as string]: b.color }} aria-live="polite"><strong>{b.name}</strong><span>{b.line}</span></div>
    : <BossBar name={b.name} health={b.health} note={b.note} />;
}
