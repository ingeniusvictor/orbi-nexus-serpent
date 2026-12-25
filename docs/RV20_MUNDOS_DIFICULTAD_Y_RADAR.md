# RV-20 — Mundos de Vital Flow, dificultad y radar

Pedido de Victor tras probar la primera APK (0.1.0).

## 1. El Pulso no se recargaba
**Causa:** el botón solo se actualizaba si un cuadro caía justo en un múltiplo de 60. En un teléfono el ritmo es irregular, así que el último segundo casi nunca se avisaba y el botón quedaba bloqueado aunque el juego ya lo tuviera listo.
**Arreglo:** el botón muestra siempre los segundos reales (`src/gameplay/cooldown.ts`). El mismo defecto se corrigió en la regeneración de Hydro y en la aparición dentro de zonas oscuras.

## 2. Radar
Esquina superior derecha, bajo la pausa (`shell/Radar.tsx`; reglas en `gameplay/radar.ts`). No recibe toques. Rojo: rivales; con borde blanco: jefes; rombos: objetivos (nodos, ofrendas, esencias); morado: zonas oscuras. Lo lejano se pega al borde. En Vital Flow no aparece porque el tablero completo está a la vista.

## 3. Elegir modo
Los cuatro modos se ven a la vez y un toque basta. Después: serpiente, dificultad y Jugar.

## 4. Dificultad
Fácil, Normal y Difícil, para los cuatro modos (`gameplay/difficulty.ts`). Normal conserva los valores anteriores. El desafío diario siempre es Normal. La puntuación vale ×0,7 / ×1 / ×1,5. Los récords son comunes a las tres.

Medición con jugador automático, 4 partidas por nivel (orientativa: no reemplaza a personas):

| | Fácil | Normal | Difícil |
|---|---|---|---|
| Assault: sala alcanzada | 35 a 47 | 15 | 10 a 15 |
| Supervivencia: duración | más de 9:50 (tope) | 4:30 a más de 9:50 | 3:53 a 6:41 |

Red Vital y Vital Flow usan los mismos factores, sin medición propia todavía.

## 5. Mundos de Vital Flow
Cada mundo cambia suelo, comida, obstáculos, regla y la forma de la serpiente (conserva el color del guardián y sus núcleos).

| Mundo | Serpiente | Regla |
|---|---|---|
| Bloques | cubos | la sombra avisa dónde cae un bloque |
| Anime | dibujo de tinta y color plano | comer seguido multiplica |
| Océano | burbujas | las corrientes empujan; las medusas acortan |
| Cosmos | la oficial | la comida orbita un agujero negro |
| Magma | roca y lava | el suelo brilla antes de estallar |
| Cristal | gemas | los muros se abren y se cierran |
| Tinta | dragón a pincel | cada bocado deja una mancha |
| Viborita | pocos píxeles | se sale por un borde y se entra por el otro |

- Al llenar la barra se abren portales (uno la primera vez, dos después). Muestran el mundo y su nombre.
- Mientras el portal está abierto los puntos valen doble. Cruzar acorta el cuerpo a 55 %.
- La primera partida empieza en Bloques; las siguientes, en otro mundo.
- Todo el arte se dibuja con código propio. «Bloques» y «Anime» son estilos generales: sin nombres, personajes ni recursos de terceros.

**Agregar un mundo:** su nombre y regla en `vital/sim.ts` (`WORLD_IDS`, `WORLDS`) y su dibujo (`bake` y `draw`) en `vital/worlds/`. La prueba exige que todo mundo tenga salida y se pueda jugar.

## Verificado
`npm run qa:rv20` y las demás `qa:*`; Pulso reutilizado 3 veces seguidas a 60, 90, 120, 144 Hz y ritmo irregular en tres modos, y con reloj y toques reales; piloto que recorre los ocho mundos en vertical y horizontal, sin errores; botón Atrás.

## Pendiente
Teléfono real (fluidez, tamaño de los controles y del radar, vibración), sonido de oído y dificultad con personas.
