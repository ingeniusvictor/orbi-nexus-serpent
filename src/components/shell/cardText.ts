import type { UpgradeRarity } from '../../types';
export type CardIcon = 'heart' | 'plus' | 'shield' | 'tail' | 'speed' | 'eye' | 'body' | 'star' | 'merge';
export type CardInfo = { title: string; text: string; icon: CardIcon };
const cap = (s: string) => (s ? s[0].toUpperCase() + s.slice(1).toLowerCase() : s);
const NAME: Record<string, string> = { foton: 'Foton', hydro: 'Hydro', aero: 'Aero', termo: 'Termo', magne: 'Magne', aton: 'Aton', kinetrix: 'Kinetrix', h2nova: 'H2Nova', quantum: 'Quantum' };
const energy = (id: string) => NAME[id.toLowerCase()] ?? cap(id);
const ADD: Record<string, string> = { hydro: 'Torrentes que frenan a tus rivales.', aero: 'Agujas de viento muy rápidas.', termo: 'Ráfagas de fuego que empujan.' };
/** Mismos efectos y números que la mejora original; solo cambia cómo se cuentan. */
const FIXED: [RegExp, CardInfo][] = [
  [/^stat_heal_fallback|^stat_heal$/, { title: 'Curación', text: '', icon: 'heart' }],
  [/^stat_max_hp/, { title: 'Más vida', text: '+25 de vida máxima y te cura 25.', icon: 'plus' }],
  [/^stat_speed/, { title: 'Giro veloz', text: 'Giras más rápido.', icon: 'speed' }],
  [/^body_resonance/, { title: 'Cuerpo más largo', text: '+5 segmentos: cerrar el Cerco es más fácil.', icon: 'body' }],
  [/^def_vital_plating/, { title: 'Placas vitales', text: '+10 de vida máxima y 5\u00a0% menos daño en la cola.', icon: 'shield' }],
  [/^def_head_shield/, { title: 'Casco', text: '6\u00a0% menos daño en la cabeza.', icon: 'shield' }],
  [/^def_tail_condenser/, { title: 'Cola pesada', text: 'Coletazo 8\u00a0% más fuerte y 10\u00a0% más lento.', icon: 'tail' }],
  [/^def_core_stabilizer/, { title: 'Respiro', text: 'Recuperas 8\u00a0% de vida y resistes 15\u00a0% más en la próxima sala.', icon: 'shield' }],
  [/^def_radar_focus/, { title: 'Ojo de cazador', text: 'El último rival y los de élite se ven mejor.', icon: 'eye' }],
  [/^boss_rare_plating/, { title: 'Trofeo del jefe', text: '+25 de vida máxima y te cura 25.', icon: 'star' }],
  [/^mut_solar_lance/, { title: 'Lanza solar', text: 'Foton atraviesa al primer rival y golpea al de atrás.', icon: 'star' }],
  [/^mut_tidal_siphon/, { title: 'Marea que cura', text: 'Hydro frena más y a veces te devuelve 1 de vida.', icon: 'star' }],
  [/^mut_wind_split/, { title: 'Viento partido', text: 'El 35\u00a0% de los disparos de Aero se divide en dos más.', icon: 'star' }],
  [/^mut_termo_pulse/, { title: 'Onda térmica', text: 'Cada disparo de Termo empuja a tu alrededor.', icon: 'star' }]
];
export const plainCard = (s: string) => s.replace(/ ?Rareza: \w+\.?/i, '').replace(/Requiere [^.]*\. /, '').replace(/\bMax HP\b|HP Máximo|HP máximo/g, 'de vida máxima').replace(/\bHP\b/g, 'de vida').replace(/\bcooldown\b/gi, 'recarga').replace(/\btracking\b/g, 'seguimiento').replace(/recarga reducido/g, 'recarga más rápida').replace(/(\d)%/g, '$1\u00a0%').trim();
export function cardInfo(u: { id?: string; title: string; description: string; rarity?: UpgradeRarity | string }): CardInfo {
  const id = u.id ?? '', of = (p: string) => energy(id.slice(p.length));
  for (const [re, info] of FIXED) if (re.test(id)) return info.text ? info : { ...info, text: `Recuperas ${u.description.match(/\+(\d+) HP/)?.[1] ?? ''} de vida ahora.`.replace('  ', ' ') };
  if (id.startsWith('add_')) return { title: `Núcleo ${of('add_')}`, text: ADD[id.slice(4)] ?? 'Un arma nueva en tu cuerpo y un paso más hacia GAIA.', icon: 'star' };
  if (id.startsWith('upg_')) return { title: `${of('upg_')} más fuerte`, text: plainCard(u.description).replace(/^[^.]*\. (?=\+)/, '').replace(/^\+1 Nivel, /, 'Sube de nivel: '), icon: 'star' };
  if (id.startsWith('seal_')) return { title: `Sello ${of('seal_')}`, text: 'Suma esta energía a GAIA sin ocupar espacio en tu cuerpo.', icon: 'star' };
  if (id.startsWith('portal_')) return { title: u.title, text: plainCard(u.description), icon: 'star' };
  const title = u.title.replace(/^(MUTACIÓN|FUSIÓN DUAL): ?/, '');
  return { title: title === title.toUpperCase() ? cap(title) : title, text: plainCard(u.description), icon: id.startsWith('fusion_') ? 'merge' : 'star' };
}
