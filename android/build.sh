#!/bin/bash
# ORBI Nexus Serpent · © 2026 ORBI Ecosystem SpA · Creado por Victor Marcel León Pacheco.
# Arma la APK (para probar) y el AAB (para Google Play) en Linux, sin Gradle.
# Paquetes: apt install aapt apksigner zipalign dalvik-exchange android-sdk-platform-23 openjdk-*-jdk-headless
#
# REGLA: cada versión es una ACTUALIZACIÓN de la anterior: mismo paquete, misma llave y "code" mayor en version.json.
# La llave NUNCA va al repositorio. Déjala en android/keys/ (ignorada por git) o define NEXUS_KEYSTORE y NEXUS_KEY_PASS.
set -e
cd "$(dirname "$0")"; A=$(pwd); ROOT=$(cd .. && pwd)
KS=${NEXUS_KEYSTORE:-$A/keys/nexus-serpent.keystore}; PW=${NEXUS_KEY_PASS:-$(cat "$A/keys/pass.txt" 2>/dev/null || true)}
CERT_OK=4a2c72f0eeda305fdc6c52030ccd2bc897fbd80d664c93c9bda00d52b747f933
PKG=com.orbiecosystem.nexusserpent
VC=$(python3 -c "import json;print(json.load(open('$ROOT/version.json'))['code'])"); VN=$(python3 -c "import json;print(json.load(open('$ROOT/version.json'))['name'])")
[ -f "$KS" ] && [ -n "$PW" ] || { echo "ERROR: falta la llave (android/keys/). Sin ella no hay actualización."; exit 1; }
B=$A/build; rm -rf "$B"; mkdir -p "$B"/{gen,obj,bin,assets}
# El duelo en línea usa el mismo servidor de la web.
(cd "$ROOT" && VITE_ONLINE_URL=${NEXUS_ONLINE:-wss://orbi-nexus-serpent.vercel.app/api/duelo} npx vite build --base=./ --outDir "$B/assets/www" --emptyOutDir > "$B/vite.log" 2>&1) || { cat "$B/vite.log"; exit 1; }
# Dentro de la app todo es local: sobran el modo sin conexión de la web y sus íconos.
rm -rf "$B/assets/www/sw.js" "$B/assets/www/manifest.webmanifest" "$B/assets/www/icons" "$B/assets/www/app"; sed -i -E '/rel="(manifest|icon|apple-touch-icon)"/d' "$B/assets/www/index.html"
! grep -rqE 'https?://(fonts|cdn)' "$B/assets/www" || { echo "ERROR: quedó una dirección externa"; exit 1; }
sed -e "s/{{VERSION_CODE}}/$VC/" -e "s/{{VERSION_NAME}}/$VN/" AndroidManifest.template.xml > "$B/AndroidManifest.xml"; sed -e "s/{{VERSION_NAME}}/$VN/" LEGAL.template.txt > "$B/assets/LEGAL.txt"
JAR=${ANDROID_JAR:-/usr/lib/android-sdk/platforms/android-23/android.jar}; DX=$(command -v dx || command -v dalvik-exchange)
aapt package -f -m -J "$B/gen" -M "$B/AndroidManifest.xml" -S res -I "$JAR"
javac -source 8 -target 8 -bootclasspath "$JAR" -classpath "$JAR" -d "$B/obj" -Xlint:-options src/com/orbiecosystem/nexusserpent/*.java "$B"/gen/com/orbiecosystem/nexusserpent/R.java 2>&1 | grep -v "JAVA_TOOL_OPTIONS\|^Note" || true
"$DX" --dex --min-sdk-version=24 --output="$B/bin/classes.dex" "$B/obj" 2>&1 | grep -v JAVA_TOOL || true
# --- APK
aapt package -f -0 arsc -0 webp -0 woff2 -M "$B/AndroidManifest.xml" -S res -A "$B/assets" -I "$JAR" -F "$B/bin/u.apk"; (cd "$B/bin" && aapt add u.apk classes.dex > /dev/null)
zipalign -f -p 4 "$B/bin/u.apk" "$B/bin/a.apk"; APK="$B/ORBI_Nexus_Serpent_v$VC.apk"
apksigner sign --ks "$KS" --ks-pass pass:"$PW" --key-pass pass:"$PW" --ks-key-alias nexusserpent --out "$APK" "$B/bin/a.apk" 2>/dev/null
CERT=$(apksigner verify --print-certs "$APK" 2>/dev/null | grep -m1 'SHA-256 digest' | awk '{print $NF}'); [ "$CERT" = "$CERT_OK" ] || { echo "ERROR: firmada con otra llave ($CERT)"; rm -f "$APK"; exit 1; }
aapt dump badging "$APK" | grep -q "package: name='$PKG' versionCode='$VC'" || { echo "ERROR: el paquete cambió"; exit 1; }
# --- AAB (recursos en formato proto)
G=$B/aab; mkdir -p "$G"/{x,m/base/manifest,m/base/dex}
aapt2 compile --dir res -o "$G/res.zip"; aapt2 link --proto-format -o "$G/p.apk" -I "$JAR" --manifest "$B/AndroidManifest.xml" --min-sdk-version 24 --target-sdk-version 36 --version-code "$VC" --version-name "$VN" "$G/res.zip"
(cd "$G/x" && unzip -q ../p.apk); mv "$G/x/AndroidManifest.xml" "$G/m/base/manifest/"; mv "$G/x/resources.pb" "$G/x/res" "$G/m/base/"; cp "$B/bin/classes.dex" "$G/m/base/dex/"; cp -r "$B/assets" "$G/m/base/assets"
python3 -c "v=b'1.18.1'; i=b'\x12'+bytes([len(v)])+v; open('$G/m/BundleConfig.pb','wb').write(b'\x0a'+bytes([len(i)])+i)"
AAB="$B/ORBI_Nexus_Serpent_v$VC.aab"; (cd "$G/m" && zip -q -r -X -D "$AAB" BundleConfig.pb base)
jarsigner -keystore "$KS" -storetype PKCS12 -storepass "$PW" -keypass "$PW" -sigalg SHA256withRSA -digestalg SHA-256 "$AAB" nexusserpent > /dev/null 2>&1
echo "Listo: versión $VC ($VN) · $PKG"; ls -la "$APK" "$AAB" | awk '{print $5,$9}'
