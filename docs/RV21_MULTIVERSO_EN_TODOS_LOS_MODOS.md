# RV-21 — El multiverso en los cuatro modos

Aprobado por Victor el 2026-12-25: «desarrolla todas esas ideas según tus recomendaciones e impleméntalas».
**Cambio de canon aprobado:** las formas ganadas en el Atlas se usan en todos los modos, solo como apariencia (mismo tamaño, daño y velocidad).

## Qué hace cada modo con el multiverso
| Modo | Idea | Cómo se juega |
|---|---|---|
| Vital Flow | viajar | nueve mundos con portales; mundo nuevo: Neón (tu estela queda encendida) |
| Supervivencia | los mundos chocan | cada rival arrastra su mundo; al caer queda en la arena con su regla. Con los nueve presentes se funden, barren a los rivales y dan 5.000 puntos |
| Red Vital | reconstruir | cada nodo enciende un mundo; atacado, pierde el color. Pasar rápido de uno a otro los funde 16 s y protege ambos nodos. Con los nueve despierta GAIA |
| Nexus Assault | estar en dos a la vez | tras la sala 25, el tercer portal es la **Costura**: la sala se parte en dos universos. Con el cuerpo en ambos, +50 % de daño; puntos dobles |

**Energía → mundo:** Foton Neón · Hydro Océano · Aero Anime · Termo Magma · Magne Cristal · Aton Cosmos · Kinetrix Bloques · H2Nova Tinta · Quantum Viborita.

**Tu otro yo (Supervivencia):** a los 38 s aparece la serpiente de tu última derrota, con su energía, etapa y forma. Vencerla devuelve un tercio de esos puntos (tope 4.000).

**Costura y jefes:** el jefe huye al otro universo si lo tienes de tu lado seis segundos. Sin cruzar la costura solo recibe 25 % del daño, así que nunca queda inmune.

## Atlas del Multiverso
Tres metas por mundo (comer 20 en Vital Flow, 3 rivales en Supervivencia, encenderlo 2 veces en Red Vital). Al completarlas se gana su forma; con los nueve, la forma Multiverso, que va cambiando.

## Además
- Récords separados por dificultad. Los anteriores se conservan en Normal.
- Música propia por mundo, original y sintetizada. En la arena cambia al pisarlo.
- Jefes con nombre y frase de entrada, tercera fase («último aliento», con hueco avisado) y caída larga.
- Historia: prólogo de cuatro escenas la primera vez, escena de GAIA y un recuerdo por cada mundo descubierto.
- Ruptura de la semana: dos mundos a la vez en Vital Flow, igual para todos por fecha, sin servidor. 33 parejas.

## Dónde está
`gameplay/worldField.ts` (mundos sueltos, puentes, tu otro yo) · `gameplay/atlas.ts` · `gameplay/records.ts` · `gameplay/weekly.ts` · `gameplay/multiverse.ts` (Costura) · `assault/bossIdentity.ts` · `render/worldField.ts` (`drawField`, `drawForm`) · `shell/Atlas.tsx`, `Story.tsx`, `BossLive.tsx` · `audio/music.ts` (`THEMES`).

## Medido con jugadores automáticos (orientativo)
| | Fácil | Normal | Difícil |
|---|---|---|---|
| Supervivencia, con tu otro yo (3 partidas) | llega al tope de 9:53 | 4:50 a 6:57 | 4:46 a 5:33 |
| Vital Flow, mediana de 30 partidas | 3:23 | 1:12 | 0:48 |
| Red Vital, victorias de 3 | 3 | 0 | 1 |

En Red Vital la diferencia entre Normal y Difícil no quedó clara con tan pocas partidas.

## Pendiente
Teléfono real (fluidez, tamaño, vibración), música y sonidos de oído, dificultad con personas, tabla mundial (servidor y costo).
