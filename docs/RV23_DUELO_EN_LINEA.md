# RV-23 — Duelo de estelas en línea

Primera etapa del plan en línea que Victor aprobó el 2026-12-25 («sigue con tus recomendaciones»): 1) duelo con código, 2) arena abierta, 3) cooperativo. El Assault de un jugador no se toca.

## Cómo se juega
2 a 4 serpientes, 90 segundos. Quien toca la estela ajena estalla y el dueño suma un choque; se vuelve en 1,5 s con escudo. Las luces alargan la estela y cargan el impulso. Cruzar tu propia estela la corta, así que esconderse girando no sirve. Empate: 20 s de desempate. Se entra con código de 4 signos o con enlace (`?sala=B7KX`). Quien crea la sala agrega rivales automáticos y da la partida.

## Dónde corre
**Vercel, región `gru1` (São Paulo), plan gratuito.** Se había recomendado Cloudflare, pero sus salas pedidas para Sudamérica se crean en el este de Estados Unidos.
- Límite por conexión: 5 minutos. El juego cambia de conexión entre partidas y nunca durante una.
- Vercel no garantiza que dos personas lleguen al mismo servidor. Si la sala no está ahí, el juego vuelve a tocar la puerta hasta 6 veces. Con mucha gente a la vez esto no alcanza: para la arena abierta habrá que mover la sala a un servicio pensado para juegos o compartir el estado.
- Incluido al mes: 4 horas de procesador y 360 GB-hora de memoria. Si se pasa, el duelo se detiene hasta el próximo ciclo; el resto del juego sigue.
- `GET /api/duelo` muestra región, salas abiertas y uso de procesador.

## Medido el 2026-12-26 desde el computador de Victor
Ida y vuelta a São Paulo: 60 ms el mejor, 70 a 96 ms la mediana, 187 ms uno de cada diez, con tropiezos sueltos de hasta 590 ms. Una sala usa 1,6 % de un procesador: el plan gratuito alcanza para unas 5.000 partidas al mes (manda la memoria). Falta medir con datos móviles.

## Cómo está hecho
- `src/online/duel.ts` reglas puras, paso fijo de 1/30 s · `room.ts` una sala · `lobby.ts` todas · `names.ts` apodos y códigos · `client.ts` teléfono · `server/duelo.ts` conexión.
- El servidor decide todo. El teléfono adelanta solo su propia serpiente con la misma función de movimiento y corrige sin saltos.
- `api/duelo.js` se genera con `npm run build:duelo` y **se sube al repositorio**. Hay que regenerarlo al tocar `src/online` o `server` (lo revisa `qa:rv23`).
- Probar en casa: `npm run build && npm run duelo:local` (`DUELO_LAG=100` agrega retraso).

## Privacidad
Sin cuenta, sin chat. Se envían apodo, energía y movimientos; nada se guarda. El apodo pasa por un filtro. **La app Android no pide permiso de internet, así que allí no aparece el duelo.** Al agregarlo hay que actualizar la política de privacidad y el formulario de datos de Google Play.
