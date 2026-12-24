# RV-13 — Diagnóstico jugado, primer bloque y plan

**Fecha:** 2026-12-24 · **Base:** `feature/assault-rv12-camera-body-watchdog` (`b2c042f`) · **Rama:** `mejora/rv13-transicion-y-lectura`

## Versión real
- `main` = `445c878` (original v1.4.0). `develop` está 134 commits por detrás de RV-12; `main`, 273.
- RV-02 a RV-12 están apiladas en ramas, sin fusionar. RV-12 contiene f3c5bfb, 66eef05, 3b49e16 y fc217c1.
- Render: Canvas 2D dentro de un componente React de unas 22.500 líneas. Sonido sintetizado; no hay archivos de audio en el repositorio.

## Método
Chrome sin ventana ejecutando el juego real con reloj controlado, vida infinita y rivales debilitados para avanzar.
No mide dificultad, sensación de control ni FPS en un equipo con GPU: eso sigue pendiente de una persona.

## Fallo de la sala 16→17
1. **Salto del jugador (confirmado).** En cada cambio de sala el jugador era arrastrado a (1425, 1425), centro de la arena antigua. Hasta 2.209 px en un fotograma; 23 y 26 saltos en dos partidas de 26 salas. RV-11 y RV-12 reparaban las consecuencias.
2. **Lienzo sin protección (mecanismo confirmado, origen no).** Un solo error entre `save()` y `restore()` dejaba la matriz corrupta para siempre: desaparecen los actores y siguen HUD y audio, igual que en el reporte. Se reprodujo inyectando el error; en las partidas automáticas no apareció uno natural.
3. **Numeración.** El HUD sumaba 1 a la sala: «16→17» en pantalla era 15→16 real, justo después de un jefe.

## Corregido en RV-13
| Problema | Evidencia | Resultado |
|---|---|---|
| Salto entre salas | hasta 2.209 px | 0 saltos en 3 partidas de 26 salas |
| Cuerpo reconstruido en línea recta | 11 veces en una partida | 0 |
| Error de dibujo permanente | fallo inyectado | el juego continúa y registra `[ORBI FRAME GUARD]` |
| Arena de Assault oscurecida | el velo exterior (75 %) cubría el interior | solo cubre el exterior |
| Estrellas en una nube | paralaje al 6 % y cámara equivocada | cielo completo en los cuatro modos |
| Fondo de Assault a medias | cubría 2.850 de 5.067 px | cubre todo |
| Tiempo de sala acumulado | la nota bajaba a A/B en salas de 5 s | se reinicia por sala |
| Rivales fuera de vista | sin aviso en el campo | flechas; doble para jefes y alfas |
| Sacudida de impacto invisible | se calculaba y no se dibujaba | visible; respeta movimiento reducido |
| HUD encimado y pausa duplicada | capturas | columnas ordenadas |
| Rectángulo gris ante la cabeza | capturas | resplandor continuo |

## Pendiente
- El panel izquierdo y el central muestran etapas distintas (E3 y E1 al empezar Assault): hay varias tablas de umbrales. Requiere decisión de canon.
- Assault llega a E8 en la sala 5 en la partida automática: casi no queda evolución visible después.
- Red Vital completa «Alcanza Solar Stream» al empezar, porque la energía inicial (40) supera el umbral (25).
- «Core Stabilizer» dice durar una sala, pero su marca no se limpia al avanzar.
- La pausa no ofrece reiniciar directamente.
- Supervivencia guarda récord local; no se encontró ranking en línea.
- Textos en inglés y español mezclados.
- Los enemigos comunes son contornos simples junto a un jugador muy detallado.

## Canon encontrado en el código
- Nueve energías: Foton, Hydro, Aero, Termo, Magne, Aton, Kinetrix, H2Nova, Quantum. **«Nuclear» figura como Aton.** GAIA no es una décima energía: es el estado al reunir las nueve.
- E1–E8 = etapa evolutiva. 9/9 = sellos de energía. GAIA SUPREME = forma permanente en la partida al llegar a 9/9. Convergencia GAIA = potencia temporal de 14 s tras vencer a un jefe.
- Ocho núcleos físicos como máximo. Siluetas de jefe serpentiformes hasta la sala 25.
- Supervivencia: seis eventos Blackout.

## Plan
1. Estabilidad (este bloque) → prueba manual.
2. Control y combate: impacto, señales de ataque, distancia de aparición, curva E1–E8.
3. Muestra premium: Assault salas 1–5 con jefe; enemigos con cuerpo, material y expresión.
4. Extender a los cuatro modos, cada uno con su identidad.
5. Balance, accesibilidad, rendimiento y sesiones largas.
