# Versión web en Vercel

Dirección: **https://orbi-nexus-serpent.vercel.app** · proyecto `orbi4/orbi-nexus-serpent` (plan gratuito), conectado a este repositorio.

Orden de trabajo pedido por Victor (2026-12-25): **primero se valida en la web; cuando él la aprueba, se arma la versión Android.**

- Vercel publica la rama **`web`**. `main` y `develop` no se tocan.
- Se trabaja en la rama de mejora y, con las pruebas en verde, se avanza `web` hasta ese punto. Cada avance se publica solo.
- La portada muestra la versión (`version.json`): así se sabe cuál se está jugando.
- `vercel.json` arma con Bun y `vite build`, y publica `dist`. Lleva `noindex`: no aparece en buscadores; entra quien tenga el enlace.
- `public/sw.js`: los archivos con huella salen de la copia guardada; los demás se piden primero a la red, y la copia queda para jugar sin conexión.
- Los récords viven en cada navegador: los de la web y los de la app Android son independientes.
- Ajuste del proyecto en Vercel: Settings → Environments → Production → Branch Tracking → `web`.
- Victor autorizó (2026-12-25) publicar siempre en la web los avances probados, sin preguntarle cada vez. Google Play sigue necesitando su visto bueno.
