# App Android

    npm run android

Genera en `android/build/` la APK (para instalar y probar) y el AAB (para Google Play), sin Gradle.

- **Paquete:** `com.orbiecosystem.nexusserpent`. Después de la primera subida a Google Play no se puede cambiar.
- **Versión:** `version.json`. Sube `code` en cada entrega; ese archivo también alimenta el número de la portada.
- **Llave:** `android/keys/nexus-serpent.keystore` y `android/keys/pass.txt`. Están fuera del repositorio. Sin la misma llave, Android trata la entrega como otra app.
- **Permisos:** vibración e internet. Internet se usa solo para el duelo en línea; lo demás se juega sin conexión.
- **Instalar con QR:** `public/app/nexus-serpent.apk` es la última APK de prueba y se baja desde https://orbi-nexus-serpent.vercel.app/app/nexus-serpent.apk. Al entregar otra versión se reemplaza ese archivo y el QR sigue sirviendo.
- **Atrás:** pausa la partida, retrocede en los menús y cierra desde la portada (`window.__orbiBack`).
