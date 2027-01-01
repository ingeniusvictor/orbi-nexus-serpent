# Historial de cambios — ORBI Nexus Serpent

Todas las modificaciones relevantes del juego se documentan aquí. Seguimos el principio de conservar lo jugable y describir el cambio, su motivo, la evidencia de prueba y los riesgos pendientes.

Formato: fecha ISO, identificador, tipo (Añadido / Modificado / Corregido / Rendimiento / Seguridad), modos afectados, validación y enlaces a issue/commit.

## [Sin publicar] — rama develop

### Web en Vercel (2026-12-25)

- **Añadido:** configuración para publicar la rama `web` en Vercel, sin aparecer en buscadores. Las mejoras se validan ahí antes de llevarlas a Android (`docs/WEB_EN_VERCEL.md`).
- **Corregido:** una portada o un ícono nuevos podían seguir viéndose antiguos en quien ya había jugado en la web.

### App Android de prueba, 0.6.1 (2027-01-01)

- **Añadido:** la APK se instala desde un enlace fijo de la web, pensado para un código QR.
- **Añadido:** el duelo en línea también dentro de la app, con invitación por el menú de compartir. Para eso la app pide permiso de internet.

### RV-24 — Camino a GAIA y primeros tres minutos, 0.6.0 (2027-01-01)

- **Añadido:** Camino a GAIA, un nivel de jugador que sube con los cuatro modos, el desafío y el duelo. Treinta niveles con un premio cada uno: título, estela o aura de cada energía. Solo apariencia.
- **Añadido:** tres misiones al día, iguales para todos, con aviso en el momento y resumen al final de la partida.
- **Modificado:** la primera partida entra directo al juego. El prólogo aparece después de ella.
- **Modificado:** en la primera partida las tres primeras salas pegan la mitad, los rivales aparecen más cerca y la primera Fisura es «La primera partida» o «Rescate», con 15 segundos más. Desde la segunda partida todo es igual que antes.
- **Corregido:** la portada en pantallas chicas y horizontales: los botones ya no tocan la firma. Al final de la partida los botones quedan siempre a la vista.
- **Corregido:** en Vital Flow, dos ayudas se escribían una encima de la otra antes del primer movimiento.

### RV-23 — Duelo de estelas en línea, 0.5.0 (2026-12-26)

- **Añadido:** partidas en línea de 2 a 4 serpientes con código o enlace, rivales automáticos, desempate y revancha. El servidor corre en Vercel, en São Paulo.
- **Modificado:** el texto de privacidad cuenta qué recibe el servidor del duelo.

### RV-22 — Fisuras en Assault, 0.4.0 (2026-12-25)

- **Añadido:** nueve Fisuras, una por mundo, cada una con otra forma de jugar. Se eligen desde la sala 3 (cambio de canon aprobado).
- **Añadido:** los mundos ganados caen en las salas de combate y pelean contigo. Con los nueve, +25 % de daño.
- **Añadido:** elección de camino, radar, flechas, música y forma de serpiente propias de cada mundo dentro de Assault.

### 0.3.1 (2026-12-25)

- **Corregido:** en pantalla horizontal, la lección inicial tapaba la postura, la ley del universo y la racha; ahora suben por encima.

### RV-21 — El multiverso en los cuatro modos (2026-12-25)

- **Añadido (Supervivencia):** cada rival deja su mundo en la arena; los nueve se unen. Vuelve tu última derrota como rival.
- **Añadido (Red Vital):** cada nodo enciende un mundo y dos mundos se funden al pasar rápido entre ellos.
- **Añadido (Assault, tras la sala 25):** la Costura parte la sala en dos universos.
- **Añadido:** Atlas del Multiverso con formas que se ganan jugando, mundo Neón, Ruptura semanal, música por mundo, prólogo y escena de GAIA.
- **Modificado:** jefes con nombre, entrada, tercera fase y caída propia. Récords separados por dificultad.
- **Canon (aprobado):** las formas del Atlas valen en todos los modos, solo como apariencia.
- **Pruebas:** `npm run qa:rv21`. Detalle en `docs/RV21_MULTIVERSO_EN_TODOS_LOS_MODOS.md`. **Pendiente:** teléfono real, audio de oído y dificultad con personas.

### RV-20 — Mundos de Vital Flow, dificultad y radar (2026-12-25)

- **Corregido (grave):** el Pulso no volvía a habilitarse en pantallas reales. También la regeneración de Hydro y las zonas oscuras dependían del ritmo de cuadros.
- **Añadido:** radar de esquina en Assault, Red Vital y Supervivencia.
- **Añadido:** dificultad Fácil, Normal y Difícil para los cuatro modos. El desafío diario sigue en Normal.
- **Añadido (Vital Flow):** ocho mundos conectados por portales; cada uno cambia escenario, obstáculos, regla y forma de la serpiente.
- **Modificado:** los cuatro modos se ven a la vez y se eligen con un toque.
- **Reemplazado:** el inicio de pantalla antigua de Vital Flow pasa a ser el mundo Viborita.
- **Pruebas:** `npm run qa:rv20`. Detalle en `docs/RV20_MUNDOS_DIFICULTAD_Y_RADAR.md`. **Pendiente:** teléfono real, sonido de oído y dificultad con jugadores.

### RV-19 — Portada, pantalla completa y app Android (2026-12-25)

- **Añadido:** portada viva con arte 3D propio, selector de modos a pantalla completa, entrada por modo, elección de serpiente, cartas y finales nuevos.
- **Añadido:** app Android (`com.orbiecosystem.nexusserpent`), con botón Atrás, ícono adaptable y solo permiso de vibración.
- **Añadido:** ayudas de una frase que aparecen cuando hacen falta y se retiran al aprenderlas.
- **Modificado:** un solo HUD limpio; avisos y cartas en lenguaje claro, con los mismos números.
- **Eliminado:** textos de demo, ventanas técnicas y el botón apagado de compra futura.
- **Corregido:** un cuadro perdido al dibujar la serpiente con reloj real; el tiempo de Vital Flow marcaba 0:00; saltar la entrada no terminaba de iniciar la sala; avisos encimados sobre la serpiente.
- **Pruebas:** `npm run qa:rv19`. Detalle en `docs/RV19_PORTADA_Y_ANDROID.md`. **Pendiente:** teléfono real, sonido de oído y dificultad con jugadores.

### RV-18 — Teléfono, base instalable y dos universos (2026-12-25)

- **Añadido:** juego en vertical, palanca flotante, botón «Jugar» de un toque, menú de pausa con sonido, música y vibración, y pantalla completa.
- **Añadido (Assault, sala 26 en adelante):** universos Penumbra y Espejo. Cada puerta ofrece tres de cinco.
- **Añadido:** manifiesto, íconos originales y arranque sin conexión. Tipografías incluidas en el juego (OFL).
- **Corregido (grave):** en vertical no se podía jugar; la partida seguía corriendo al cambiar de app; Vital Flow terminaba a los 1,6 s en teléfono; el Pulso no respondía con el otro pulgar en la palanca.
- **Canon:** aprobados la historia y el multiverso de RV-15.
- **Pruebas:** `npm run qa:rv18`. Detalle en `docs/RV18_TELEFONO_Y_PLAY_STORE.md`. **Pendiente:** teléfono real, FPS con GPU, sonido de oído y paquete Android.

### RV-17 — Voces de las energías, música viva y Supervivencia con decisiones (2026-12-25)

- **Añadido:** una voz sintetizada por energía y música generativa: cada energía reunida suma su nota y el peligro suma percusión. Interruptor propio de música en el menú.
- **Añadido (Supervivencia):** ofrendas (eliges una de tres reliquias sin pausar), serpiente de oro, lluvia de luz, rivales que se estrellan contra tu cuerpo y las nueve anti-energías (antes cuatro). Las nueve reliquias unidas son GAIA.
- **Corregido (Supervivencia):** los rivales no podían derrotarte; la embestida se teletransportaba (hasta 302 px por cuadro); los orbes se acumulaban sin límite (62 → 379); los recogidos reaparecían solo en la mitad izquierda; el «magnetismo vital» no hacía nada; la «reparación» podía quitar energía; el premio de la Alfa se daba aunque huyera; el resumen siempre decía 0 rivales; se saltaban etapas de evolución.
- **Corregido (Assault):** una sala podía alargarse sin fin si el último rival giraba al ritmo del jugador. Los núcleos anticipan el movimiento a partir de los 10 s de sala.
- **Corregido (Red Vital):** quedarse sin energía ahora termina la partida sea cual sea el golpe; la serpiente ya no retrocede de etapa tras encender un nodo; GAIA resiste 40 % del daño del Centinela.
- **Rendimiento:** cada disparo ya no provoca un redibujado de la interfaz.
- **Pruebas:** `npm run qa:rv17`. Detalle en `docs/RV17_VOCES_Y_SUPERVIVENCIA.md`. **Pendiente:** escuchar la mezcla, dificultad con jugadores, teléfono real y FPS con GPU.

### RV-16 — La Red Vital vive y desafío diario (2026-12-24)

- **Corregido (grave):** Red Vital no se podía ganar. El Centinela exigía dos zonas purificadas *presentes*, pero se borran al purificarse. Prueba previa: 16 zonas en 324 s y ningún Centinela.
- **Corregido:** la amenaza marcaba «Nivel 3» desde el segundo cero; el primer objetivo se cumplía solo; un cartel a pantalla completa tapaba el juego en cada cruce de energía y decía «Foton» con cualquier guardián; la barra del Centinela quedaba bajo otro panel; en teléfono la pausa salía de la pantalla.
- **Añadido:** nueve nodos, uno por energía. Enroscarse los enciende; cada uno da un regalo; entre nodos encendidos corre una corriente (+35 % de velocidad). El Blackout ataca lo encendido y hay que defenderlo.
- **Canon aplicado:** al encender las nueve energías la serpiente es GAIA, aunque no haya llegado al umbral de 120.
- **Añadido:** desafío diario de 10 salas, una vida, guardián y regla del día; mismas salas para todos. Marca local y resultado para copiar.
- **Pruebas:** `npm run qa:rv16`. Detalle en `docs/RV16_RED_VITAL_Y_DESAFIO.md`. **Pendiente:** dificultad con jugadores, sonido, teléfono real, FPS con GPU y tabla en línea.

### RV-15 — Mecánicas, nostalgia y multiverso (2026-12-24)

- Devorar presas debilitadas, racha con multiplicador y roce de proyectiles.
- Posturas del cuerpo (Lanza, Arco, Espiral) y crías de luz nacidas del Cerco.
- Embestida telegrafiada de jefes con ventana de aturdimiento.
- Portales desde la sala 25: universos Memoria, Singularidad y Eco.
- Vital Flow comienza como la viborita clásica y despierta a color.
- Supervivencia: las anti-serpientes menores se devoran.
- Códice con nueve memorias, marcas personales y universos visitados.
- Efectos de sonido sintetizados, sin archivos externos.
- HUD de Vital Flow: energía y etapa reales; avisos de combate en español.
- Diseño y propuesta de canon: `docs/RV15_MECANICAS_Y_MULTIVERSO.md`.
- **Pruebas:** `npm run qa:rv15`. **Pendiente:** aprobación del canon por el creador, equilibrio con jugadores, sonido, teléfono y FPS con GPU.

### RV-14 — Serpientes ORBI con cuerpo y materiales, evolución única E1 → GAIA (2026-12-24)
- **Añadido:** motor de criaturas `src/gameplay/render/serpent/` (cuerpo translúcido con costillas y venas, cabeza de dragón, cuernos, aletas, cola y filamentos). Lo usan los nueve guardianes, GAIA, los Blackout, los jefes y las anti-serpientes de Supervivencia.
- **Regla del creador:** las dimensiones dependen solo de la etapa; se eliminó la escala distinta por modo (1,0 / 0,96 / 0,82 / 0,95).
- **Regla del creador:** en Assault la etapa es el número de energías reunidas; con las nueve nace GAIA. En los demás modos GAIA llega después de E8. Una sola tabla en `src/gameplay/evolution.ts` (antes había cuatro).
- **Canon:** «Nuclear» = Aton. Son diez energías: nueve más GAIA.
- **Modificado:** Foton es dorado también en partida, como en el arte de referencia; suelo tecnológico en Assault; nebulosa propia en cada modo; menú con ilustraciones del creador; selección de guardián y cartas con el motor del juego; HUD reducido en pantallas bajas.
- **Sin cambios:** daño, cadencia, IA, radios de golpe y límites de núcleos.
- **Balance por revisar:** umbrales de GAIA fuera de Assault (Red Vital 120, Supervivencia 165, Vital Flow 150).
- **Pruebas:** `npm run qa:rv14`. **Pendiente:** prueba manual del creador, FPS en equipo real y teléfono.

### ASSAULT-RV-13 — Transición de salas, protección del dibujo y lectura (2026-12-24)
- **Corregido:** el jugador saltaba hasta 2.209 px al centro antiguo en cada cambio de sala; un error de dibujo dejaba la pantalla sin actores para siempre; el velo exterior oscurecía la arena; el tiempo de sala no se reiniciaba y hundía la nota; el HUD mostraba una sala de más.
- **Añadido:** flechas hacia hostiles fuera de pantalla y sacudida de impacto visible.
- **Modificado:** cielo con paralaje en los cuatro modos, cuadrícula de Assault y columnas del HUD sin solapes.
- **Pruebas:** `npm run qa:assault-rv13`. Detalle y pendientes en `docs/RV13_DIAGNOSTICO_Y_PLAN_2026-12-24.md`.
- **Pendiente:** prueba manual del creador.

### ORBI-ECO-01 / ASSAULT-RV-01 — Prismas ORBI y reconexión gratuita (2026-11-03)
- Nuevo catálogo reutilizable `src/economy/orbiEconomy.ts`: **Prismas ORBI (OPR)**, moneda virtual del universo ORBI, identificador compartible entre juegos, contratos tipados para ledger/billetera futura y oferta de reconexión de referencia **30 OPR**, deshabilitada. **No hay compras, pagos reales, balances ni sincronización entre juegos.**
- `src/gameplay/assault/assaultRevive.ts`: una reconexión gratis por partida de Assault con **60 % de HP** y **escudo de 3 s**, seguida de opción premium futura **deshabilitada**.
- `NexusSerpentDemo.tsx`: intercepta derrota de Assault por HP, ofrece botón efectivo «REVIVIR GRATIS» en `GAMEOVER`, mantiene estado actual de sala/armas/módulos/jefes/mejoras, limpia proyectiles enemigos en vuelo y muestra halo de protección; el contador se reinicia solo en partida nueva.
- Corrección de aislamiento: energía vital a 0 **no activa** `GAMEOVER` en Assault (allí manda `assaultRun.hp`), preservando las reglas de Red Vital / Supervivencia. Pantalla de derrota adaptada con scroll para mostrar reconexión sin recortar en 16:9.
- Accesibilidad a AS-R1B: «FILAMENTO ORBI» aumenta **+1 de longitud objetivo cada cinco enemigos normales/élite** derrotados, hasta el límite existente; no genera armas ni moneda ni afecta los otros tres modos.
- Pruebas `qa:assault-revive` (8 casos) + `qa:assault-revive-scope` (12 invariantes) integradas en `qa:gate` y en GitHub Actions.
- Especificación del futuro monedero multiproyecto, modelo transaccional, requisitos de tiendas, antifraude y política de compras desactivadas: `docs/ORBI_ECONOMY_PRISMAS_V1.md`. Nombre/símbolo todavía provisionales, pendientes verificación de marca y diseño gráfico final.
- **Pendiente:** QA visual/funcional de GAMEOVER → REVIVIR → combate, escudo/reinicio y dificultades en navegador. No fusionar `main` aún.

### AS-R1B — Cerco de Resonancia: previsualización activa sin daño (2026-11-03)
- `src/gameplay/assault/resonancePreview.ts` implementa una máquina de estado puramente visual: memoria de cabeza, detección de cierre, conteo de enemigos contenidos, enfriamiento de 2,2 s, efecto durante 1,7 s, filtrado de santuarios y reinicio por sala.
- Integración exclusiva en la simulación `nexus_assault` de `NexusSerpentDemo.tsx`, solo con combate activo y fuera de cinemáticas. Se conserva exactamente el movimiento original de segmentos, las habilidades, `Tail Strike`, el disparo automático, los HP, la energía, la progresión y los otros tres modos.
- Render del polígono en coordenadas de mundo con borde/halo elemental, cruce luminoso y contador de objetivos; HUD compacto con «CERCO DE RESONANCIA» / «SIN DAÑO · PROTOTIPO», más aviso si la serpiente aún no tiene los 16 segmentos mínimos.
- `src/gameplay/assault/resonancePreview.test.ts` aporta 11 pruebas (primer frame, cierre, objetivos vivos, cero daño, cooldown, expiración, cambios de sala, pausa, entradas inválidas, no reactivación, dt), sumadas a 17 pruebas geométricas existentes = **28 casos**.
- `scripts/qa-assault-preview-scope.mjs`: 10 invariantes estáticas para evitar que el preview salga de Assault o toque salud/energía/daño; `qa:assault-geometry`, `qa:gate` y GitHub Actions incluyen las verificaciones.
- **Manual pendiente**: confirmar cierres reales con movimiento elástico en Chrome (100% y 25%), falsos positivos, legibilidad en pantalla, FPS, enemigos dentro/fuera, reinicio/pausa, jefes y smoke de los otros tres modos. Guía en `docs/NEXUS_ASSAULT_AS_R1B_VALIDACION.md`.
- AS-R2 (daño del cerco y apuntado por segmento) **no implementado**; `main` sin cambios.

### AS-R0 / AS-R1 — Auditoría SSSnaker y prototipo geométrico seguro (2026-11-03)
- Plan maestro contrastado con fuente adjunta de análisis SSSnaker, fuentes públicas y el estado real del código de Assault: `docs/NEXUS_ASSAULT_RESONANCIA_PLAN_MAESTRO.md`. Define invariantes de esencia ORBI, mapeo de mecánicas, riesgos, 9 energías / 8 slots, diseño de cerco, árboles/fusiones, progresión, director de encuentros, balance y puertas QA.
- Añadido `src/gameplay/assault/resonanceGeometry.ts`: geometría **pura** de cruce de segmentos, área/perímetro y caja de polígono, contención de puntos, autointersecciones y previsualización de cerco con filtros de área, longitud y contacto antiguo.
- Añadidas 17 pruebas deterministas en `src/gameplay/assault/resonanceGeometry.test.ts`; expuestas como `npm run qa:assault-geometry`, integradas en `npm run qa:gate` y en el job bloqueante de compilación de GitHub Actions.
- GitHub Actions sobre `e54eb0c`: **geometría, TypeScript y Vite aprobados**.
- **NO ACTIVADO**: la geometría de cerco todavía no se conecta al bucle de juego; no hay nuevos daños, armas, eventos, colecciones, mutaciones ni cambios de IA. El actual Assault y los otros 3 modos permanecen tal como estaban.
- Siguiente puerta: AS-R1 visual/preview con flag solo Assault, pruebas de detección sobre trayectorias reales y FPS; luego AS-R2 daño y apuntado por posición de módulo.

### QA-AS16 — Nexus Assault: mundo grande panorámico 16:9 (2026-11-03)
- **Alcance**: `nexus_assault` adopta la superficie navegable `5066,67 × 2850` que ya utilizan `demo` (Red Vital) e `infinite` (Supervivencia Nexus). El perímetro de **todas las salas** de Assault es `WIDE_RECTANGLE` panorámico; los tipos de sala, oleadas, módulos, mejoras, jefes y transiciones siguen presentes. Se deshabilita intencionalmente la rotación de contornos circulares/octagonales/diamante en Assault.
- **Cámara y mundo físico**: cámara de seguimiento basada en posición del jugador y ventana real, sin autoajuste permanente a la antigua arena de radio 949. Reinicio y cuenta regresiva centrados en X = 2533,33. Las colisiones de jugador/enemigos, reposicionamiento, puntos de energía y limpieza de proyectiles usan los límites rectangulares reales en ambos ejes para evitar paredes invisibles.
- **Combate**: enemigos por sala aparecen a una distancia útil del jugador dentro del nuevo mundo; jefes y sus patrones mantienen un anclaje cercano a la posición en que comienza cada sala, sin quedar atrapados en las coordenadas del antiguo centro (1425,1425). Balances de daño, cadencia, habilidades y progresión no modificados.
- **Representación**: rejilla, atmósfera, polvo, corrientes, límite luminoso, sombreado exterior y transiciones ocupan toda la superficie 16:9. El radar detector de Assault representa el nuevo mundo completo e indica posiciones reales de enemigos, jefes y jugador.
- **QA añadido**: `npm run qa:assault-landscape` realiza 12 comprobaciones estáticas de invariantes del escenario. Se integra en `npm run qa:gate` y como paso bloqueante del trabajo `Vite build` en GitHub Actions.
- **Evidencia**: GitHub Actions sobre el commit de validación `ef09a30`: comprobaciones del mundo panorámico y compilación Vite satisfactorias. El trabajo TypeScript sigue siendo no bloqueante; no equivale a validar todos los comportamientos en el navegador.
- **Validación manual pendiente**: Chrome 1920×1080 a 100 % y 25 %, cuatro bordes del escenario, seguimiento de cámara, puntero/mouse, radar, inicio de sala, oleadas, salas de descanso, jefes, transición y mejoras. Ejecutar `npm run qa:gate` en el equipo local antes de promover a `main`. No se modifica `main`.

### UI-AAA-02C — Seis serpientes con identidad energética (2026-11-03)
- Introducido `src/components/GuardianShowcaseArt.tsx`: arte SVG encapsulado con seis trayectorias corporales, cabezas, firmas y motivos elementales distintos para FOTON, HYDRO, AERO, TERMO, MAGNE y ATON. Es arte de selección, no un modelo 3D jugable.
- `CHOOSE`: escenario cinematográfico con vista artística protagonista por personaje; selector de seis Guardianes con símbolos individuales y accesibilidad `aria-pressed`. Se mantienen el modo seleccionado y los handlers originales para volver/iniciar.
- El dossier presenta las descripciones **reales** de las habilidades pasiva y activa, además de los modificadores base de velocidad, energía y resistencia calculados desde `GUARDIAN_THEMES` (multiplicadores, no valores absolutos ni estadísticas inventadas).
- CSS: iluminación energética, órbitas y partículas animadas, clases por elemento, ancho responsive y `prefers-reduced-motion` para desactivar animaciones.
- **No modificado:** simulación, colisiones, efectos reales de habilidades, controles, transición de modos o rama `main`.
- **Pendiente:** confirmar `npm run qa:gate`, inspección visual a 1920×1080 y landscape móvil, comprobar selección y partida con los seis Guardianes. Sustitución futura por ilustraciones/renders finales aprobados.

### UI-AAA-02B — Serpiente protagonista y selector de seis Guardianes (2026-10-26)
- `CHOOSE` reorganizado en dos paneles: previsualización vectorial grande de la serpiente seleccionada y dossier con nombre, descripción y habilidades reales enlazadas a `GUARDIAN_THEMES`.
- Seis Guardianes en selector compacto accesible (`button`, `aria-pressed`), manteniendo `setSelectedGuardian`, `handleReturnToMain` y `handleStartPlaying`.
- Corregido CSS de desbordamiento horizontal de esta pantalla mediante anchura acotada, columnas flexibles y tarjetas adaptables. Sin alteraciones de física, ataques ni selección de modos.
- **Pendiente:** pruebas `npm run qa:gate`, selección de los seis Guardianes, vista 1920×1080 y tamaños pequeños; el personaje mostrado es una representación vectorial estilizada y no un render del modelo jugable.

### UI-AAA-02 — Selección premium independiente de Guardianes (2026-10-26)
- Rediseñada la pantalla `CHOOSE`, que aparece después de escoger un modo: fondo cósmico, retratos energéticos por identidad y tarjetas con resaltado de selección.
- Nuevo dossier del Guardián seleccionado con descripción y nombres de habilidades pasiva/activa procedentes directamente de `GUARDIAN_THEMES` (sin inventar estadísticas ni alterar mecánicas).
- Se conserva todo el catálogo definido en el juego, incluyendo Guardianes adicionales a FOTON/HYDRO/AERO/TERMO; se preservan `setSelectedGuardian`, `handleReturnToMain` y `handleStartPlaying`.
- Pendiente validar a 1920×1080 y horizontal móvil; `npm run qa:gate` y pruebas de selección/retorno/inicio para todos los Guardianes. Arte de retratos aún estilizado en CSS, pendiente ilustraciones finales.

### UI-AAA-01D — Ilustraciones individuales de cuatro modos (2026-10-26)
- Incorporadas cuatro portadas SVG independientes en `public/assets/modes/`: `red-vital.svg`, `survival.svg`, `assault.svg` y `vital-flow.svg`. Identidades cósmicas de energía, Blackout, combate y flujo respectivamente.
- Cada tarjeta del menú `START` presenta su propia portada en lugar del recorte repetido del fondo general. Se conserva íntegra la navegación `START` → `CHOOSE` y las mecánicas del juego.
- **Limitación:** estas portadas son sustitutos vectoriales originales y no equivalen a los PNG artísticos de los conceptos aprobados, cuya transferencia binaria al repositorio aún está pendiente.
- **Pruebas:** pendiente verificación manual de las cuatro tarjetas, escalas, entradas y `npm run qa:gate`; nunca promover a `main` sin autorización.

### UI-AAA-01C — Fondo cinematográfico ilustrado y tarjetas por modo (2026-10-26)
- Incorporado `public/assets/nexus-cosmic-hero.svg` como arte vectorial de fondo provisional, con campos cósmicos, órbitas y rastro multienergético horizontal.
- Menú `START`: fondo a pantalla completa, viñeta y capas oscuras de legibilidad. Cuatro tarjetas con recortes del arte, tratamiento luminoso independiente y acciones de acceso originales intactas.
- **Límite de esta fase:** el arte SVG es una recreación provisional, **no** una integración del PNG conceptual adjunto; pendiente incorporar y recortar originales raster por modo cuando estén disponibles como archivos accesibles al pipeline de GitHub.
- **Validación pendiente:** `npm run qa:gate` y revisión visual a 1920×1080 y tamaños menores; confirmación de botones de acceso a `CHOOSE`, sonido, tutorial y modales. Sin cambios de física o en `main`.

### UI-AAA-01 — Primera fase de pantalla de inicio premium (2026-10-26)
- Rediseñada la vista `START` como menú panorámico: cabecera de mayor jerarquía, cuatro tarjetas amplias con arte vectorial estilizado, identidades luminosas por modo y fondo espacial CSS adaptable.
- Se mantienen exactamente los cuatro handlers `setGameMode(...)` + `setGameState('CHOOSE')`, el tutorial y los accesos originales a sonido, ayuda, información, créditos y restablecimiento.
- Las imágenes conceptuales aprobadas son referencia artística; esta fase utiliza arte CSS sin incorporar aún el archivo raster ilustrado al repositorio.
- **Pendiente de validar:** build, `npm run qa:gate`, legibilidad/scroll a 1920×1080 y otras resoluciones, navegación en los cuatro modos. Las ventanas `CHOOSE` permanecen sin rediseñar en esta fase. No tocar `main`.

### QA-01G-4 — Seguimiento de cámara exploratoria (2026-10-26)
- **Red Vital / Supervivencia Nexus:** la cámara se centra en la posición actual del jugador durante `PLAYING`, con límites independientes en X e Y; anteriormente seguía el centro asignado al iniciar y el personaje desaparecía fuera de pantalla al desplazarse por el rectángulo con escalas reducidas.
- Cuando el mundo completo cabe en un eje, ese eje permanece centrado para evitar deriva; la misma transformación de cámara se comparte con el cálculo del puntero (`pointerToWorld`). Nexus Assault y Vital Flow conservan sus encuadres específicos.
- **Pendiente:** validar seguimiento, ambos extremos y cuatro modos en Chrome 1920×1080 (100 % y 25 %); comprobar `npm run qa:gate`. No fusionar a `main`.

### QA-01G-3 — Eliminar barrera física cuadrada residual (2026-10-26)
- **Red Vital / Supervivencia Nexus:** corregido el tope duro horizontal `p.x > size - hardMargin`, que continuaba restringiendo físicamente al personaje a X=2835 aunque el mundo ya medía 5066,67 de ancho.
- Corregida también la detección y fuerza de empuje del borde derecho del campo de contención, sustituyendo el alto `size` por el ancho efectivo `worldWidth` exclusivamente en el eje X.
- No se modifica el eje Y, el radar ni la geometría específica de las salas de Nexus Assault y Vital Flow.
- **Estado:** implementado en `develop`; pendiente `npm run qa:gate` y comprobación manual de tránsito por X=2850 y del borde derecho real, sin afectar los cuatro modos. No fusionar a `main`.

### QA-01G-2 — Rectángulo físico/visual consistente (2026-10-26)
- **Red Vital y Supervivencia Nexus:** el escudo perimetral y su onda interior se dibujan ahora con ancho y alto independientes, alineados con los límites físicos 5066,67×2850. Se conserva el tamaño de los mundos propios de Assault y Vital Flow.
- Aparición de peligros de supervivencia usa el ancho exploratorio real y una posición alternativa dentro de límites. Corregidos el centro de referencia del aviso de controles de Red Vital y el reposicionamiento durante la cinemática.
- Nebulosas de fondo distribuidas a lo ancho del mundo; trazos de evento `vacuum_surge` prolongados hasta el borde horizontal.
- **Validación pendiente:** `npm run qa:gate`, visual 1920×1080/25 %, radar, cuatro bordes físicos, eventos Blackout y regresión de los cuatro modos. Sin promoción a `main`.

### Añadido
- **STB-01 (2026-10-25):** rama `develop` para trabajo de estabilización independiente de `main`.
- **STB-01 (2026-10-25):** comando `npm run dev:local` para iniciar Vite en `127.0.0.1:5173`.
- **STB-01 (2026-10-25):** comando `npm run check:types`, auditoría de TypeScript no bloqueante en CI y compilación automática en GitHub Actions.
- **STB-01 (2026-10-25):** documentación de líneas de trabajo y criterios de calidad en `docs/STB-01-STABILIZATION.md`.

### Corregido (STB-01 — 2026-10-25)
- `src/types.ts`: tipado de zonas peligrosas acepta los temporizadores `damageTimer` y `tickTimer` que conviven en el código recuperado (no cambia comportamiento).
- `NexusSerpentDemo.tsx`: objetivos de demo se inicializan usando la definición tipada `INITIAL_DEMO_OBJECTIVES` para conservar etiquetas y descripciones.
- `NexusSerpentDemo.tsx`: el tipo del texto flotante documenta propiedades de animación que ya se usan (`vx`, `vy`, `decay`, `maxLife`).
- `NexusSerpentDemo.tsx`: valor inicial `roomType` normalizado de `NORMAL` a `normal` según `NexusAssaultRoomType`.
- **Validación:** cambios publicados en `develop`, aún sin resultado de `tsc --noEmit` ni test jugable posterior. No marcar como resueltos numéricamente hasta medir.

### Validación local comunicada (2026-10-25)
- Tras actualizar `develop` hasta `7635d9a`, ejecutar `npm install` y `npm run check:types`, el usuario registró **433 errores TypeScript** y código de salida **2**.
- Comparación con el respaldo original: **450 → 433** (17 diagnósticos menos; aproximadamente 3,8 %).
- `npm install` auditó 218 paquetes y no informó vulnerabilidades; persisten advertencias informativas de scripts de instalación.
- No equivale a compilación de producción aprobada ni a pruebas de regresión completas.

### STB-01B — Correcciones acotadas (2026-10-25)
- Inicializado `lastHelpTime` en el estado principal para mantener coherente la ayuda contextual.
- Reinicio de objetivos de Red Vital: reutiliza `INITIAL_DEMO_OBJECTIVES` también para el estado de React, conservando `label` y `description`.
- Diagnóstico base recibido: **433 errores**; de ellos **406 TS2339**, **8 TS2739**, **8 TS2367**, y **11 de otras categorías**, según el archivo adjunto de validación local.
- **Validación comunicada:** después de STB-01B, ejecución local de `npm run check:types` reporta **427 errores** (433 → 427; reducción de 6). No se dispone del detalle de los 427 diagnósticos ni de pruebas de regresión completas.

### STB-01C — Vital Flow (2026-10-25)
- A partir del diagnóstico adjunto de **427 errores TypeScript**, declaradas 12 propiedades de estado diferido de Vital Flow en el inicializador principal (posición, dirección, entrada, cuerpo, temporizadores, arena y evolución).
- Se conservan sus valores iniciales efectivos como `undefined`; la lógica del juego sigue poblándolos en sus rutinas existentes. No se introduce nueva física ni se altera el movimiento.
- **Validación local comunicada:** `npm run check:types` reportó **366 errores** (427 → 366, reducción de 61). Sigue pendiente la confirmación de `npm run build` y de la regresión funcional de Vital Flow.

### STB-01D — Nexus Assault (2026-10-25)
- Se asignó al estado inicial `assaultRun` la interfaz `NexusAssaultRun` ya existente en `src/types.ts`. Esta aserción es solo de TypeScript: no añade propiedades ni altera los valores del objeto en tiempo de ejecución.
- Se extendió esa interfaz con metadatos opcionales de transición y diagnóstico de salas que ya usa el controlador.
- **Base de medición comunicada:** 366 errores antes de STB-01D.
- **Validación local comunicada:** `npm run check:types` reportó **140 errores** (366 → 140, reducción de 226). `npm run build` **aprobado**: Vite 6.4.5, 1675 módulos, 3,78 s. Advertencia no bloqueante: chunk JS de 634,43 KB (175,88 KB gzip), superior al umbral de 500 KB. **Pendiente:** pruebas de regresión de Nexus Assault y de los cuatro modos. La aserción no garantiza la inicialización en tiempo de ejecución de todas las propiedades opcionales.

### STB-01E — Estado de sesión (2026-10-25)
- Corregido el reinicio de `statsExtra` en `NexusSerpentDemo.tsx`: ahora reinicializa explícitamente `nexusGuardianReached: false`, requerido por el modelo de estadísticas y coherente con el estado inicial.
- **Última evidencia:** 140 diagnósticos TypeScript y compilación Vite de producción exitosa, antes de esta corrección.
- **Pendiente:** nuevo recuento TypeScript y pruebas de juego; no se atribuye una reducción numérica sin esa medición.

### STB-01F — Progresión del jugador (2026-10-25)
- Declaradas explícitamente siete propiedades diferidas del jugador para evolución, apariencia y radio (`pickupEvolutionEnergy`, `currentEvolutionStage`, `displayedEvolutionStage`, `internalCoreCount`, `progressionToNextStage`, `visualProfile`, `radius`).
- Sus valores iniciales efectivos continúan siendo `undefined`; las rutinas existentes siguen asignando los valores al comenzar una partida.
- **Validación local comunicada:** TypeScript pasó de **140 a 95 errores** tras STB-01E y STB-01F (−45). `npm run build` exitoso: Vite 6.4.5, 1.675 módulos, 3,43 s, JS 634,63 KB (175,90 KB gzip); persiste advertencia no bloqueante de chunk superior a 500 KB. Falta prueba de regresión jugable.

### STB-01G — Diagnóstico de 95 errores (2026-10-25)
- Analizado el diagnóstico local `nexus-stb01f.txt` con **95 errores TypeScript**.
- `NexusAssaultRun`: añadidas declaraciones opcionales para sala del subestado `run`, enemigos pendientes, fin de cuenta regresiva, comienzo de combate y retardo de aparición.
- Estado compartido: declarados los campos diferidos ya utilizados para reducción dinámica de efectos, seguimiento de FPS, tutorial, fondo de Nexus Assault, daño recibido y contadores de Supervivencia Nexus.
- Estas declaraciones comienzan en `undefined` y preservan las rutinas existentes; no equivalen a verificar su inicialización funcional.
- **Pendiente de validar:** recuento de TypeScript posterior, `npm run build` y pruebas de los cuatro modos. **95** es la última cifra medida **antes** de estos cambios.

### STB-01G — Validación local (2026-10-25)
- El usuario confirmó **18 errores TypeScript** tras actualizar `develop`: 95 → 18 (−77); reducción acumulada 450 → 18 (−432; 96 %).
- `npm run build` **aprobado**: Vite 6.4.5, 1675 módulos, 3,47 s; JS 635,04 KB (176,03 KB gzip). Permanece advertencia de chunk superior a 500 KB.
- **Pendiente:** los mensajes concretos de los 18 errores y pruebas funcionales de los cuatro modos.

### STB-01H — Intervención sobre los últimos 18 errores (2026-10-25)
- Analizado `nexus-stb01g.txt`: **18 errores TypeScript** antes de esta intervención.
- Conservadas las propiedades del estado de habilidad al activar el pulso de núcleo (`...core.ability`), evitando que se pierdan indicadores de enfriamiento y duración por reemplazo parcial.
- Añadido tamaño explícito al texto flotante de sobrecalentamiento de cola.
- Los dos faros de salas de descanso (`rest_beacon`) ahora declaran velocidad inicial `vx: 0`, `vy: 0` y `lastShotTime: 0`, coherentes con su estado estático.
- Comparaciones de tipo de sala para bonificaciones de velocidad normalizadas a `elite` y `swarm`, que son los valores declarados por `NexusAssaultRoomType`.
- **Pendiente de validar:** medición posterior, compilación y prueba de Nexus Assault; no atribuir una cifra de errores sin prueba.

### STB-01H — Validación local (2026-10-25)
- Resultado comunicado: **14 errores TypeScript** (18 → 14, reducción de 4; acumulado 450 → 14).
- `npm run build` exitoso con Vite 6.4.5: 1.675 módulos, 3,49 s; bundle JS de 635,12 KB (176,04 KB gzip), advertencia no bloqueante de tamaño.
- Pendiente: diagnóstico exacto de los 14 errores y validación funcional de los cuatro modos.

### STB-01I — Últimos 14 diagnósticos (2026-10-25)
- Analizado el informe local de **14 errores** (`nexus-stb01h.txt`).
- Extraído un constructor único `createInitialSurvivalState()` para inicializar y reinicializar Supervivencia Nexus de modo consistente, sin perder temporizadores de eventos y contadores.
- Eliminadas dos comparaciones con el guardián `TERRA` que no figura en la unión actual `GuardianId`; se mantiene la rama `TERMO`.
- Añadido `REST_BEACON` a `AssaultEnemyType`, puesto que ya se usa en las salas de descanso.
- **Pendiente de nueva medición:** quedan por revisar `NEXUS_AVATAR` y comparaciones de `vital_flow` en ramas del simulador. No se asegura aún cero errores ni regresión funcional.

### STB-01I — Validación local (2026-10-25)
- Recuento comunicado: **9 errores TypeScript** (14 → 9; reducción acumulada 450 → 9 = 98 %).
- `npm run build` exitoso: Vite 6.4.5, 1.675 módulos, 3,33 s; JS 634,30 KB (175,98 KB gzip). Advertencia no bloqueante de chunk >500 KB.
- Pendientes: diagnóstico detallado de los nueve errores, comprobación del tipado limpio y pruebas de los cuatro modos.

### STB-01J — Diagnóstico de nueve errores (2026-10-25)
- Revisado `nexus-stb01i.txt` con **9 errores**.
- Se tiparon explícitamente los dos faros de descanso `AssaultEnemy` para preservar el literal `REST_BEACON`.
- La evolución final de Vital Flow utiliza `TITAN_SERPENT`, que existe en `EvolutionName`; `NEXUS_AVATAR` no existe en esa unión. Requiere revisar la nomenclatura visual esperada.
- Eliminadas las comprobaciones de `vital_flow` del bloque `else` de simulación no-Vital Flow, que eran inalcanzables; se conservó la ruta dedicada previa del modo Vital Flow.
- **Pendiente:** ejecución local de TypeScript, Vite y pruebas funcionales. Nueve es la medición anterior, no un resultado verificado de STB-01J.

### STB-01J — Validación local (2026-10-25)
- El usuario confirmó **2 errores TypeScript** (9 → 2; 448 de 450 resueltos, ≈99,6 %).
- `npm run build` aprobado: Vite 6.4.5, 1675 módulos, 3,29 s; JS 633,27 KB (175,70 KB gzip), advertencia de chunk >500 KB no bloqueante.
- Pendientes: diagnóstico exacto de los dos errores, cierre de tipado y pruebas jugables de cuatro modos.

### STB-01K — Últimos dos diagnósticos (2026-10-25)
- Diagnosticados los dos errores `TS2353` de `NexusSerpentDemo.tsx` en los faros de descanso (líneas 10819 y 12095 del informe STB-01J).
- Añadida propiedad opcional `archetype?: string` a `AssaultEnemy`, que refleja metadatos ya existentes en los objetos. Cambio exclusivo de tipado, sin modificación del comportamiento en tiempo de ejecución.
- **Pendiente de verificación local:** ejecución de `npm run check:types` con expectativa de 0 errores y `npm run build`. No declarar cero errores antes de comprobarlo.

### STB-01K — Tipado visual de faros (2026-10-25)
- Tras la adición de `archetype`, el compilador comunicó dos errores TS2353 posteriores para `accentColor` en los faros de descanso (líneas 10826 y 12102).
- Añadidas propiedades opcionales `accentColor?: string` y `glowColor?: string` a `AssaultEnemy`, ambos metadatos existentes en los faros. Cambio de tipos sin alteración del comportamiento en ejecución.
- **Pendiente:** nueva ejecución local de `npm run check:types` antes de afirmar 0 errores.

### STB-01K — Cierre de tipado y compilación (2026-10-25)
- **Confirmación local:** `npm run check:types` completó sin diagnósticos, **0 errores TypeScript**, frente a los 450 de la recuperación inicial.
- **Build aprobado:** Vite 6.4.5, 1.675 módulos transformados, 3,42 s, JavaScript 633,27 KB (175,70 KB gzip).
- **Advertencia no bloqueante:** chunk JS minificado superior a 500 KB.
- **Alcance del cierre:** control estático y compilación; **pendientes** pruebas funcionales de Red Vital, Supervivencia Nexus, Nexus Assault y Vital Flow antes de declarar estable el juego.

### QA-01A — Gate automático y matriz funcional (2026-10-25)
- Añadido `npm run qa:gate` que ejecuta `check:types`, `build` y valida artefactos web emitidos; registra aviso de bundle principal >500 kB.
- Añadida la matriz de regresión de los cuatro modos en `docs/QA-01-FUNCTIONAL-REGRESSION.md`, con criterios de salida y evidencia requerida.
- **Pendiente:** ejecutar el gate en Windows y probar manualmente los 12 casos. El cierre STB-01K de cero errores es la última prueba aportada; estos cambios de QA todavía no se han ejecutado en el equipo del usuario.
- `main` y la etiqueta de recuperación permanecen fuera de alcance.

### QA-01B — Encuadre responsivo de los cuatro escenarios (2026-10-25)
- Inspeccionadas capturas de Red Vital, Supervivencia Nexus, Nexus Assault y Vital Flow en 127.0.0.1:5173: márgenes vacíos, cámara desplazada y arena visible con escala inconsistente.
- Introducida política de cámara por modo en el transform del canvas: **cover** del mundo para Red Vital/Supervivencia Nexus con centro limitado al mundo; **contain** de límites de arena para Nexus Assault (con margen para formas diamante/octágono) y Vital Flow.
- El canvas sigue utilizando 100 % del contenedor; no se alteran las coordenadas físicas, colisiones ni la lógica de progresión. En pantallas panorámicas, las arenas cuadradas/circulares conservan su proporción: el entorno de fondo ocupa el resto del viewport.
- **Pendiente de validación local:** `npm run qa:gate`, capturas nuevas en los cuatro modos y prueba de movimiento/cámara, salas variables y rotación a paisaje Android. No promover a `main`.

### QA-01C — Cámara y controles sincronizados (2026-10-25)
- Referencia de escritorio establecida: 1920×1080, escala de Windows 100 %, relación 16:9; la dimensión CSS real se obtiene del contenedor del juego (navegador normal/F11).
- Centralizado el encuadre en `getViewportCamera()` y la transformación puntero→mundo en `pointerToWorld()` usando el rectángulo real del canvas. El mismo zoom y centro sirven para dibujar y apuntar con mouse/táctil, incluidos Nexus Assault y Vital Flow.
- No se alteran las físicas del juego; se corrige la coherencia de coordenadas visuales y de entrada tras QA-01B.
- **Pendiente de verificar:** `npm run qa:gate` y pruebas reales en 1920×1080 (normal y F11) y Android horizontal 915×412; no se ha ejecutado el gate desde esta intervención.

### QA-01D — Ajuste inicial de geometría por modalidad (2026-10-25)
- **Vital Flow:** `VITAL_FLOW_ARENA_SCALE` pasa de 0.75 a 0.375; ancho y alto de arena a la mitad (área total 25 % de la anterior), manteniendo la función de límites utilizada por spawn, cámara y colisiones al iniciar partida.
- **Red Vital y Supervivencia Nexus:** confirmado que el mundo heredado usa `arenaSize: 2850` y comprobaciones cuadradas `size` para límites, generación y dibujo. La conversión real a rectángulo horizontal 16:9 es una siguiente intervención separada: hay que actualizar límites físicos, posiciones iniciales, distribución de objetos, radar y encuadre simultáneamente; **no se ha aplicado todavía**. Se preservan mundo grande y radar.
- Pendiente de validar `npm run qa:gate` y partida nueva de Vital Flow; cambio de arena requiere reiniciar modo para adoptar los nuevos límites.

### QA-01E — Feedback de encuadre (2026-10-25)
- Vital Flow: `VITAL_FLOW_ARENA_SCALE` incrementado de 0.375 a **0.46875** (+25 % de ancho y alto respecto de QA-01D). El área sigue siendo menor que la versión anterior a QA-01D.
- Nexus Assault: margen geométrico de encuadre ajustado de radio ×1.32 a ×1.10 para ampliar la sala en la pantalla sin cambiar colisiones ni geometría física. **Requiere revisión** de puntas de rombos/octágonos y efectos que puedan desbordar la pantalla.
- Red Vital / Supervivencia Nexus: pendiente transformar el mundo cuadrado legado 2850×2850 en mundo rectangular horizontal de verdad (distribución, límites, colisiones, minimapa y cámara), sin distorsionar geometría ni tomar el zoom del navegador como zoom del juego. No se marca como solucionado.
- **Pendiente:** `npm run qa:gate`, revisión visual 1920×1080 y pruebas de jugabilidad.

### QA-01F — Corregida compensación involuntaria del zoom del navegador (2026-10-25)
- El usuario confirmó que el encuadre seguía igual. Causa identificada en `getViewportCamera()`: para Red Vital y Supervivencia el `coverZoom` crecía cuando el navegador se alejaba a 25 %, cancelando el efecto de alejarse y forzando el recorte.
- Se conserva el zoom propio de la cámara de exploración y se centra el mundo cuando cabe completo, evitando clamps invertidos. Nexus Assault y Vital Flow mantienen sus políticas de ajuste separadas.
- **Límite explícito:** esto corrige el recorte inducido por zoom del navegador, **no** convierte todavía el mundo físico cuadrado 2850×2850 en rectángulo horizontal. La conversión 16:9 sigue pendiente y requiere coordenadas, límites, distribución y radar.
- Requiere `npm run qa:gate` y comprobación visual normal/25 % del navegador. No afirmar solución total ni promover a `main`.

### QA-01G — Conversión 16:9 del mundo de exploración (2026-10-26)
- **Red Vital y Supervivencia Nexus:** mundo de exploración de 2850×2850 a **5066,67×2850** unidades (16:9), manteniendo la sala independiente de Nexus Assault y la arena de Vital Flow.
- Cámara horizontal, punto inicial del jugador, distribución base de orbes/obstáculos, estrellas y nodos de fondo, límite físico horizontal, límites de contención y coordenadas de eventos de Supervivencia actualizados para usar `arenaWidth`.
- Esta implementación aborda la causa del borde cuadrado observada al alejar Chrome al 25 %; el zoom de navegador no sustituye al zoom propio del juego.
- **Pendiente de validar:** `npm run qa:gate`, nuevas partidas de Red Vital y Supervivencia, minimapa/radar, bordes en los cuatro extremos y visualización a 25 % en 1920×1080. No mover a `main` hasta superar QA. Puede haber subsistemas heredados aún basados en `arenaSize` que necesiten migración tras pruebas.

### Pendiente de comprobar
- Ejecución y resultado del workflow de compilación.
- Corrección de los errores TypeScript originales (450 observados en el respaldo; 441 en un experimento local que **no** forma parte de `develop`).
- Validación completa, no solo visual, de los cuatro modos.

## [v1.4.0-web-demo-candidate-recovered] — 2026-10-25

- Respaldo del código original recuperado de un ZIP fechado el 20 de septiembre de 2026.
- Conserva Red Vital, Supervivencia Nexus, Nexus Assault y Vital Flow.
- Los cuatro modos se abrieron y mostraron ejecución en un navegador local, según capturas entregadas durante la recuperación. Esto **no** equivale a una batería completa de pruebas.
- Commit original: `445c87803a00295fbcdc61cc0f23384c652fe5e5`.
- Etiqueta histórica: `v1.4.0-web-demo-candidate-recovered`.
- Estado técnico conocido del respaldo: 450 errores en `tsc --noEmit`; no se han resuelto en la versión histórica.

## Convención para próximos cambios

Cada entrada nueva debe indicar:
- **ID y fecha:** p. ej. `STB-02 | 2026-10-26`.
- **Qué cambió y por qué:** comportamiento anterior/nuevo.
- **Modos afectados:** Red Vital / Supervivencia Nexus / Nexus Assault / Vital Flow / Compartido.
- **Pruebas realizadas y resultado:** build, TypeScript, pruebas manuales, capturas cuando proceda.
- **Riesgos o regresiones conocidas** y enlace al commit o pull request.

No marcar tareas como verificadas sin evidencia de ejecución. No editar retroactivamente el histórico etiquetado.
