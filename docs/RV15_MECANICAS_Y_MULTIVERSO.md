# RV-15 · Mecánicas, nostalgia y multiverso

## 1. Qué hizo populares a otras serpientes y cómo lo tomamos

Solo se toma la idea de juego. Ningún recurso, código, sonido ni nivel ajeno entra al proyecto.

| Origen | Lo que engancha | Traducción ORBI | Estado |
|---|---|---|---|
| Snake clásico (celulares) | Una regla, partida corta, "una más" | Vital Flow empieza como viborita monocroma de bloques y **despierta** a color con 4 esencias | Hecho |
| SSSnaker | La forma del cuerpo importa; encerrar enemigos invoca ayuda; un núcleo por segmento | **Posturas** (Lanza, Arco, Espiral), **crías de luz** al purgar dentro del Cerco | Hecho |
| Snake Clash | Comer a los menores, huir de los mayores | **Devorar**: Blackout debilitados en Assault; anti-serpientes menores en Supervivencia | Hecho |
| Slither.io / Snake.io | Los restos del rival alimentan | **Restos de luz** que vuelven a la serpiente (visual, sin moneda nueva) | Hecho |
| SNKRX | Sinergias entre segmentos | Ya existían (Prisma, Tormenta, Monzón…); no se duplican | Previo |
| Bullet hell | Rozar el peligro paga | **Roce**: esquivar por poco sube la racha | Hecho |
| Arcade | Racha visible | **Racha** con multiplicador hasta ×3; un golpe la parte por la mitad | Hecho |

Lo que **no** se copia: pagar para ganar, anuncios forzados y energía que limita jugar. Son las quejas repetidas de sus jugadores.

## 2. Reglas exactas

- **Presa**: vida ≤ 35 % (élite ≤ 18 %). Nunca jefes, santuarios ni enemigos naciendo. Las armas la respetan 200 cuadros; después vuelve a ser blanco, así que una sala siempre se puede terminar sin devorar.
- **Devorar** cura 3 % (élite 8 %), puntúa doble y suma 2 a la racha.
- **Posturas**: 16 cuadros sostenidos. Lanza, +20 % de daño y alcance; Arco, +15 % de cadencia y +5 % de daño; Espiral, +35 % de cadencia y −15 % de alcance.
- **Crías**: máximo 3, 16 s.
- **Embestida de jefe**: desde fase 2 o sala 10. Aviso → rumbo fijo → carga → aturdido (+50 % de daño).
- **Supervivencia**: se devora a una anti-serpiente si tu etapa supera su nivel en 2 (Alfa: en 4).

## 3. Historia y multiverso (CANON: aprobado por Victor el 2026-12-25)

> Cada partida de viborita encendió un universo. Cada derrota dejó uno a oscuras.

- **Blackout**: serpientes de universos apagados que olvidaron su nombre.
- **Devorar es recordar**: su luz vuelve a la Red dentro de ORBI.
- **E1 → GAIA**: cada etapa recupera una memoria. GAIA es la unión de todas.
- **Después de la sala 25** se abren portales; cada universo tiene **una ley y un regalo**.

| Universo | Ley | Regalo |
|---|---|---|
| Memoria | Solo cuatro direcciones | Devorar cura el triple |
| Singularidad | Un agujero negro atrae a todos | Los Blackout que caen suman a la racha |
| Eco | Blackout 25 % más veloces | Tu yo de hace dos segundos pelea contigo |

Salas 1–25: solo serpientes y sin portales, según canon. Los portales aparecen al vencer las salas 25, 30, 35…

Crear un universo nuevo = una entrada en `src/gameplay/multiverse.ts` (nombre, color, ley, regalo) y su regla en `updateFeastWorld`.

## 4. Verificación

- `npm run qa:rv15`: pruebas de comportamiento de presa, racha, posturas, crías, embestida, portales y códice.
- Jugado con reloj controlado: salas 1–8, portal 25 → 26 → 27 en los tres universos, Vital Flow E1→E2, Supervivencia y Red Vital hasta GAIA o E8.
- Pendiente: equilibrio con jugadores reales, oído, teléfono físico y FPS con GPU.
