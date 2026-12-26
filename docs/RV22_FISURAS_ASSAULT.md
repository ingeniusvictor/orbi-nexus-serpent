# RV-22 — Fisuras: el multiverso y nueve formas de jugar dentro de Assault

Pedido de Victor (2026-12-25): integrar el multiverso y mecánicas de otros juegos de serpientes, y superar a SSSnaker en tipos y formas de juego.
**Cambio de canon aprobado por él el mismo día:** el multiverso aparece en Assault desde la sala 3 (antes, solo después de la 25). Los rivales siguen siendo serpientes. Los portales grandes y la Costura siguen después de la 25.

## Qué faltaba
Las 25 primeras salas pedían siempre lo mismo: vencer a todos. El multiverso recién aparecía en la 26.

## Cómo funciona
- Antes de las salas 3, 6, 8, 11, 13, 16, 18, 21 y 23 se elige camino: dos Fisuras o la sala de combate. Si nadie elige en 20 segundos, sigue el combate. Después de la 25 hay una por universo (28, 33, 38…).
- Primero se ofrecen los mundos que faltan: en una partida se pueden ganar los nueve antes de los portales.
- En una Fisura no se muere. Si se acaba el tiempo, la partida sigue sin premio.
- Al ganar: 20 % de vida, puntos por rapidez, carta de la energía de ese mundo y **el mundo pasa a pelear contigo**: cada 6 vencidos (devorar vale 2) cae en la sala con su regla. Hasta 3 a la vez y no te hacen daño.
- Con los nueve mundos: +25 % de daño y 5.000 puntos.
- Dentro de la Fisura la serpiente toma la forma de ese mundo, con el tamaño de siempre, como en Vital Flow.

| Mundo | Fisura | Cómo se juega | De dónde viene la idea |
|---|---|---|---|
| Viborita | La primera partida | cuatro direcciones, bordes que se cruzan, no morderse | la viborita de los teléfonos |
| Neón | Duelo de estelas | cruzarse delante para que choquen con tu estela | duelos de estelas y serpientes en línea |
| Anime | Rescate | juntar crías en fila y llevarlas al portal | juegos de caravana |
| Océano | Cadena alimenticia | comer a las menores, huir de las mayores | serpientes que crecen por tamaño |
| Magma | Marea de lava | llegar a la isla antes de cada marea | zona segura |
| Cristal | Un solo trazo | cubrir todos los sellos a la vez con el cuerpo | puzles de serpiente |
| Cosmos | Lazo de estrellas | cerrar un círculo con estrellas dentro y sin las negras | nuestro Cerco |
| Bloques | Rompemuros | juntar fuerza y romper bloques con número | serpiente contra bloques |
| Tinta | Pinta el papel | salir, rodear y volver para ganar territorio | juegos de territorio |

Solo se toma la idea de juego: reglas, arte, nombres y sonido son propios.

## Dónde está
`assault/rifts.ts` (reglas puras) · `render/rifts.ts` · `shell/RiftLive.tsx` · `rv22.test.ts` (`npm run qa:rv22`) · en `NexusSerpentDemo.tsx`: `offerRifts`, `enterRift`, `updateRift`, `allyWorld`, `updateAllies`.

## Medido con jugadores automáticos
Las nueve se ganan en ancho y en alto, y ninguna se gana sin jugar (24 partidas simuladas por Fisura). En Assault: sin Fisuras llegaron a las salas 15, 20, 15 y 15; con Fisuras, a 20, 20, 5 y 15.

## Pendiente
Que lo juegue una persona: dificultad de cada Fisura, claridad de las instrucciones, fluidez y vibración en un teléfono real.
