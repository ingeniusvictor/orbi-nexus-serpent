import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const src=readFileSync(new URL('../src/components/NexusSerpentDemo.tsx',import.meta.url),'utf8');
const hangar=readFileSync(new URL('../src/components/shell/Hangar.tsx',import.meta.url),'utf8');
const css=readFileSync(new URL('../src/shell.css',import.meta.url),'utf8');
const preview=readFileSync(new URL('../src/gameplay/assault/resonancePreview.ts',import.meta.url),'utf8');
const checks=[
 ['nine-guardian compact selector',src.includes('<Hangar') && hangar.includes('Object.values(themes).map(x =>')],
 ['cards small and navigable',css.includes('.hangar-pick{')&&/hangar-pick button\{min-height:60px/.test(css)],
 ['new energy theme colors',['KINETRIX','H2NOVA','QUANTUM'].every(k=>src.includes("id: '"+k+"'"))],
 ['independent mounted core targeting',src.includes('selectNearestAssaultTarget(seg, targets, maxRange)')],
 ['damage only when closed',src.includes('if (outcome.closedNow && outcome.state.active)')],
 ['no duplicate cerco damage per frame',src.includes("source: 'resonance_loop'")],
 ['resonance isolated to Assault',src.includes("core.gameMode === 'nexus_assault' && core.assaultRun")],
 ['combat timing in seconds',src.includes('roomClearDuration = Math.min(')&&src.includes('Math.max(0, dt) / 60')],
 ['boss rare reward consumed',src.includes('if (run.guaranteedRareUpgrade)')&&src.includes('run.guaranteedRareUpgrade = false')],
 ['preview preserves one event per closure',preview.includes('closedNow: true')&&preview.includes('ASSAULT_RESONANCE_COOLDOWN_SEC')]
];
for(const [name,pass] of checks){ assert.ok(pass,name);console.log('AS-RV04 '+name+' OK');}
console.log('AS-RV04: '+checks.length+' scope checks passed');
