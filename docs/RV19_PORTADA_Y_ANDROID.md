# RV-19 — Portada, pantalla completa y app Android (2026-12-25)

Pedido de Victor: portada tan atractiva como la de ORBI DASH, cada modo a pantalla completa y nada que parezca laboratorio.

## Qué cambió

| Antes | Ahora |
|---|---|
| Menú con tarjetas, texto largo y «Frozen Demo Candidate» | Portada viva en tres capas: portal, vórtice que gira y serpiente 3D propia |
| Tarjetas de modo de 112 px | Un modo por pantalla en vertical; los cuatro lado a lado en horizontal |
| Cuenta 3-2-1 «Sincronizando Asalto» | El arte del modo llena la pantalla y se abre sobre la partida: 3 s la primera vez, 1,7 s al reintentar |
| HUD de paneles técnicos | Vida, etapa, sala, puntos y las nueve energías. El tablero detallado queda en escritorio con la tecla H |
| Tutorial en ventanas | Una frase cada vez, que desaparece cuando haces la acción (`src/gameplay/coach.ts`) |
| Finales con tablas («Rating amenaza máx») | Qué pasó, tu marca, récord y «Otra vez» |
| Cartas con «cooldown» y «Max HP» | Cartas cortas con los mismos números |
| Avisos técnicos sobre la partida | `src/components/shell/voice.ts` los traduce o los calla |

Reglas, daño, salas y canon no cambian. La reanimación gratis sigue igual; se quitó el botón apagado de compra «Próximamente».

Se corrigió que saltar la entrada no terminaba de iniciar la sala.

## Android

Detalle en `android/LEEME.md`. API objetivo 36, mínimo Android 7. Pantalla completa, vertical y horizontal, sin permiso de internet.

## Pendiente

Teléfono real (fluidez, vibración, muescas), sonido de oído, dificultad con jugadores, ficha de Google Play.
