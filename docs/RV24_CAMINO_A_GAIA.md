# RV-24 — Camino a GAIA y primeros tres minutos (0.6.0)

Aprobado por Victor el 1 de enero de 2027. Dos problemas: nada unía los modos, y quien entraba por primera vez leía cuatro pantallas antes de jugar.

## Camino a GAIA

- Reglas puras en `src/gameplay/path.ts`, guardadas en `orbi_camino_v1`. Dibujo en `src/gameplay/render/wear.ts`. Pantallas en `src/components/shell/Path.tsx`.
- 30 niveles en 10 tramos: las nueve energías y GAIA. Cada tramo da título, estela y aura. Pasar del nivel `n` al siguiente cuesta `32 + 24n`.
- La experiencia suma tiempo jugado (hasta 15 minutos) y logros del modo. Una partida normal da entre 75 y 190 en cualquier modo. Jugando dos o tres partidas diarias, el camino toma cerca de un mes.
- Misiones: tres por día, las mismas para todos, de tres modos distintos. La primera es siempre de Assault. La del duelo solo aparece donde hay servidor.
- Al revivir y volver a caer solo se suma lo nuevo. Salir desde la pausa también suma.
- Quien ya jugaba parte con lo hecho reconocido: partidas, metas del Atlas y Fisuras, con tope en el nivel 8.
- **Regla:** los premios son apariencia. No cambian daño, vida, tamaño ni velocidad, y no se venden.
- Dentro de una Fisura la estela se apaga, porque ahí los rastros son regla de juego. En el duelo tampoco se ven.

## Primeros tres minutos

Solo en la primera partida de un dispositivo nuevo, en Nexus Assault (`core.first`):

| | Antes | Ahora |
|---|---|---|
| Antes de jugar | Prólogo de 4 pantallas y 3 s de entrada | 1,7 s de entrada |
| Primera Fisura (bot, 4 s de lectura por carta) | 43 a 54 s, más el prólogo | 39 a 41 s |
| Vida mínima del bot hasta la Fisura | entre 30 % y 92 % | 88 % |
| Qué Fisura toca | cualquiera de las nueve | «La primera partida» o «Rescate» |

El prólogo se muestra al volver al inicio o al empezar la segunda partida.

## Pruebas

`npm run qa:rv24` (12 pruebas nuevas y todas las anteriores). Falta verlo con personas: si la primera partida se entiende sin ayuda y si las misiones se sienten cortas.
