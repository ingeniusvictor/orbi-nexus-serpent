/** RV-19 — La voz del juego. Traduce los avisos internos a frases que un jugador entiende; `null` no se muestra. */
const SAY: [RegExp, string | null][] = [
  [/^RENDIMIENTO|^MODO EFECTOS|^RESTABLECIENDO|^RESOLUCIÓN|TUTORIAL|ENTRENAMIENTO|^LÍMITE NEXUS|^SEÑAL BLACKOUT|^DATOS DE DEMO/, null],
  [/^MEMORIA RECUPERADA · (.+)$/, 'Nueva memoria: $1'],
  [/^ATAQUE AL NODO (.+)$/, '¡Atacan el nodo $1!'], [/^NODO (.+) APAGADO$/, 'Perdiste el nodo $1'],
  [/^CORRUPCIÓN EN FORMACIÓN$/, 'Se forma una zona oscura'], [/^OLEADA BLACKOUT DETECTADA$/, '¡Oleada del Blackout!'], [/^SE ACERCA UNA OLEADA BLACKOUT$/, 'Se acerca una oleada'],
  [/^RED VITAL COMPROMETIDA$/, 'La Red Vital peligra'], [/^NÚCLEO BLACKOUT DETECTADO$/, 'Algo enorme despierta'], [/^CENTINELA CORRUPTO$/, 'El Centinela'],
  [/^CENTINELA ENFURECIDO$/, '¡El Centinela se enfurece!'], [/^ESCUDO REGENERADO$/, 'Recuperó su escudo'], [/^NÚCLEO EXPUESTO$/, '¡Atácalo ahora!'], [/^CENTINELA PURGADO$/, 'Venciste al Centinela'], [/^PURGA PERFECTA DEL CENTINELA$/, 'Victoria perfecta'],
  [/^EVOLUCIÓN ENERGÉTICA: E(\d)$/, '¡Evolucionaste a E$1!'], [/^SOLAR STREAM DESPIERTA$/, '¡Tu serpiente crece!'], [/^SINERGIA DESPIERTA: (.+)$/, 'Sinergia: $1'], [/^RESONANCIA LEGENDARIA · PODER \+8%$/, 'Núcleo legendario: +8 % de poder'],
  [/^GAIA · DESAFÍO SUPERADO.*$/, 'Desafío superado: GAIA llega en la próxima sala'], [/^GAIA · CONVERGENCIA VITAL ACTIVADA$/, '¡Eres GAIA!'],
  [/RECONEXIÓN DE EMERGENCIA/, '¡De vuelta! Tienes un escudo'], [/^ESTABILIDAD CRÍTICA$/, '¡Vuelve! El borde te quema'], [/^CAMPO DE CONTENCIÓN ACTIVO$/, 'Aléjate del borde'],
  [/^SALA COMPLETADA · RANGO (.+)$/, 'Sala superada · Rango $1'], [/^NEXUS SANCTUARY$/, 'Santuario'], [/^PURIFICA EL ALTAR PARA RECUPERARTE$/, 'Rodea el altar para recuperarte'],
  [/^HOSTILES BLACKOUT DETECTADOS$/, ''], [/^BOSS CHAMBER.*$/, 'Jefe'], [/^ALFA DETECTADA$/, '¡Una Alfa te busca!'], [/^Cazador supremo .*$/, 'Es más grande que tú: no la mires de frente'], [/^(.+) DETECTADA$/, 'Aparece $1'], [/^Anti-serpiente Blackout.*$/, ''],
  [/^LA ALFA SE RETIRÓ$/, 'La Alfa se retira'], [/^EVENTO SUPERADO$/, '¡Resististe!'], [/^(.+) estabilizado$/, ''], [/^MINUTO SOBREVIVIDO$/, 'Un minuto más'], [/^\+750 Puntos.*$/, '+750 puntos'],
  [/^Derrota al Corrupted Core Sentinel$/, 'Venciste al Centinela'], [/^Purga el núcleo.*$/, ''], [/^Despierta Solar Stream$/, 'Primera gran evolución'], [/^Tu serpiente alcanzó.*$/, ''], [/^Purifica 2 zonas corruptas$/, 'Dos zonas purificadas'], [/^Limpia la corrupción.*$/, ''], [/^Sobrevive a 1 Blackout Surge$/, 'Resististe la oleada'], [/^Resiste una oleada.*$/, '']
];
const soft = (s: string) => (s.length > 3 && s === s.toUpperCase() ? (s[0] + s.slice(1).toLowerCase()).replace(/\bgaia\b/gi, 'GAIA').replace(/\bblackout\b/g, 'Blackout') : s);
export function say(raw: string): string | null {
  for (const [re, to] of SAY) { const m = raw.match(re); if (m) return to === null ? null : to.replace(/\$1/g, () => (m[1] ? soft(m[1]).trim() : '')); }
  return soft(raw);
}
const FLOAT: [RegExp, string][] = [
  [/TAIL STRIKE/, 'COLETAZO'], [/ ?HP\b/, ' VIDA'], [/SANCTUARIO/, 'SANTUARIO'], [/\(DMG -25%\)/, '(−25 %)'], [/ ?PTS\b/, ''], [/AUTO-COLLECT /, ''], [/SUPPRESSED/, 'FRENADO'], [/\(LVL /, '(NIVEL '], [/⚠️ ?/g, ''], [/ADVERTENCIA: CRIMSON OVERDRIVE FASE 2/, '¡FURIA!'],
  [/CERCO DE RESONANCIA/, 'CERCO'], [/EVALUACIÓN: /, 'RANGO '], [/★ ?OBJETIVO EXTRA COMPLETADO ?★/, 'OBJETIVO EXTRA'], [/FILAMENTO ORBI · /, ''], [/ESTABILIZADA/, 'SUPERADA'], [/^RECONEXIÓN: (.*?) \(.*$/, '$1'],
  // El cartel superior ya lo dice: repetirlo encima de la serpiente solo tapa.
  [/^(RANGO .*|EVALUACIÓN: .*|SALA \d+ (ESTABILIZADA|SUPERADA)|EVOLUCIÓN E\d.*|¡SINERGIA: .*|PURGADO)$/, '']
];
const seen = new Map<string, string>();
/** Textos sobre el campo de juego; con memoria porque se piden en cada cuadro. */
export function plain(raw: string): string {
  let t = seen.get(raw);
  if (t === undefined) { t = FLOAT.reduce((s, [re, to]) => s.replace(re, to), raw); if (seen.size > 600) seen.clear(); seen.set(raw, t); }
  return t;
}
