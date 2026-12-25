# RV-18 — Teléfono, base para Play Store y dos universos nuevos (2026-12-25)

## 1. Teléfono

| Antes | Ahora |
|---|---|
| En vertical solo aparecía «gira el dispositivo» | Se juega en vertical y en horizontal |
| La partida seguía corriendo al cambiar de app | Se pausa sola |
| Vital Flow terminaba a los 1,6 s en pantalla chica, antes de poder girar | Tablero a medida del teléfono y espera el primer giro |
| El Pulso no respondía si el otro pulgar dirigía | Responde al contacto, con los dos pulgares a la vez |
| Tres pantallas para empezar | Botón «Jugar»: repite el último modo y guardián |
| Interfaz de escritorio reducida | Vida, etapa, sala y puntos; textos legibles; botones de 42 px o más |

Palanca flotante (`src/platform/phone.ts`): nace donde se apoya el pulgar y su base sigue al dedo, así media vuelta es un gesto corto. En Vital Flow se desliza y no se puede girar 180°. La cámara muestra al menos 555 unidades de mundo a lo ancho. Vibración, sonido y música se apagan por separado desde la pausa. La pantalla no se duerme durante la partida.

Los tamaños y formas de cada serpiente no cambian: solo cambia la cámara.

## 2. Dos universos nuevos (canon aprobado por Victor el 2026-12-25)

Como los tres anteriores, existen solo desde la sala 26. Cada puerta ofrece tres de los cinco, nunca el actual, y prefiere los no visitados.

- **Penumbra.** Ley: solo se ve lo que tu cuerpo ilumina; más largo, más luz. Regalo: cada Blackout que cae deja un farol y dentro de su luz haces +40 % de daño.
- **Espejo.** Ley: cada Blackout tiene un reflejo. Regalo: están unidos; herir a uno hiere a los dos. Jefes y santuarios no se reflejan y hay un tope de 22 rivales por sala.

Para agregar otro: entrada en `UNIVERSES` (`src/gameplay/multiverse.ts`), memoria en `UNIVERSE_MEMORIES` (`codex.ts`), dibujo en `render/universe.ts` y prueba en `rv18.test.ts`.

## 3. Base instalable

`public/manifest.webmanifest`, `public/sw.js` (abre sin conexión tras la primera visita), íconos originales de 192 y 512 px y uno adaptable (la serpiente que se muerde la cola con los nueve núcleos). Las tipografías van dentro del juego, con su licencia OFL: ya no se piden a Google Fonts.

## 4. Camino a Play Store

Nada de esto se ha hecho; cada paso con costo o publicación requiere aprobación de Victor.

1. **Tipo de cuenta.** Las cuentas personales creadas después del 13-11-2023 deben hacer una prueba cerrada con 12 personas inscritas durante 14 días seguidos. Una cuenta de organización necesita número D-U-N-S: es gratis y puede tardar hasta 30 días.
   Fuentes: https://support.google.com/googleplay/android-developer/answer/14151465 · https://support.google.com/googleplay/android-developer/answer/13634885 · https://support.google.com/googleplay/android-developer/answer/13628312
2. **Paquete Android.** Debe apuntar a Android 16 (API 36). Fuente: https://developer.android.com/google/play/requirements/target-sdk
   - Capacitor: el juego viaja dentro de la app. No necesita servidor. **Recomendado para empezar.**
   - TWA: la app abre el juego desde una web propia. Necesita alojamiento HTTPS y `assetlinks.json`.
3. **Ficha.** Ícono de 512 px (listo), imagen destacada, capturas, descripción, clasificación por edades, formulario de datos y política de privacidad. Hoy el juego no envía datos: todo queda en el dispositivo.

## 5. Comprobado

Chromium automatizado, sin GPU: 390×844, 800×360 y 1600×900.

- Toques reales simulados: palanca, dos dedos, Pulso, deslizar en Vital Flow, pausa al ocultar la página.
- Recarga sin conexión con tipografías y botones.
- Assault: 24 salas seguidas en vertical y en horizontal sin errores ni saltos de posición (jugador invulnerable).
- Penumbra y Espejo: salas 26 a 30 sin errores.
- Supervivencia en vertical, bot mortal: 4 min 45 s y 5 min 35 s.
- `npm run qa:rv18` (encadena desde RV-14) y todas las `qa:assault-*`.

## 6. Pendiente

Teléfono real (temperatura, FPS, vibración, bordes curvos y muescas), iPhone, sonido de oído, dificultad con jugadores, paquete Android.
