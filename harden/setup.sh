#!/usr/bin/env bash
# Hardening + release signing. Run AFTER "Add microphone permission" and BEFORE "npx cap sync android".
# Safe to run twice (idempotent). Requires env: KEYSTORE_BASE64 KS_PASS KS_ALIAS KEY_PASS
# NOTE: the gradle build step must ALSO have KS_PASS / KS_ALIAS / KEY_PASS in its env
#       (build.gradle reads them with System.getenv) and must run assembleRelease.
set -euo pipefail

APP=android/app
M=$APP/src/main/AndroidManifest.xml
G=$APP/build.gradle
PG=$APP/proguard-rules.pro

# ---- 1) Required signing secrets ----
for v in KEYSTORE_BASE64 KS_PASS KS_ALIAS KEY_PASS; do
  [ -n "${!v:-}" ] || { echo "ERROR: GitHub secret $v is missing"; exit 1; }
done
echo "$KEYSTORE_BASE64" | base64 -d > $APP/release.keystore
test -s $APP/release.keystore || { echo "ERROR: keystore decode failed"; exit 1; }

# ---- 2) Manifest: no backups, no cleartext traffic ----
sed -i 's/android:allowBackup="true"/android:allowBackup="false"/' $M
sed -i 's/android:usesCleartextTraffic="true"/android:usesCleartextTraffic="false"/' $M
grep -q 'usesCleartextTraffic' $M || sed -i '0,/<application/s//<application android:usesCleartextTraffic="false"/' $M
grep -q 'allowBackup="false"' $M || { echo "ERROR: allowBackup not disabled"; grep -n '<application' $M; exit 1; }
grep -q 'usesCleartextTraffic="false"' $M || { echo "ERROR: cleartext not disabled"; grep -n '<application' $M; exit 1; }

# ---- 3) Release signing + R8 shrink/obfuscate ----
if ! grep -q 'storeFile file("release.keystore")' $G; then
  sed -i '0,/^android {/s//android {\n    signingConfigs { release { storeFile file("release.keystore"); storePassword System.getenv("KS_PASS"); keyAlias System.getenv("KS_ALIAS"); keyPassword System.getenv("KEY_PASS") } }/' $G
fi
grep -q 'storeFile file("release.keystore")' $G || { echo "ERROR: signingConfigs.release not added (no 'android {' at line start?)"; head -30 $G; exit 1; }

if grep -q 'minifyEnabled false' $G; then
  sed -i 's/minifyEnabled false/minifyEnabled true\n            shrinkResources true\n            signingConfig signingConfigs.release/' $G
fi
grep -q 'minifyEnabled true' $G || { echo "ERROR: release buildType not found"; cat $G; exit 1; }
grep -q 'signingConfig signingConfigs.release' $G || { echo "ERROR: signing not patched"; cat $G; exit 1; }

touch $PG
if ! grep -q 'HARDEN-RULES' $PG; then
cat >> $PG <<'RULES'
# HARDEN-RULES
-keepattributes *Annotation*,Signature,InnerClasses,EnclosingMethod,SourceFile,LineNumberTable
-keep class com.habitmentality.app.** { *; }
-keep class com.getcapacitor.** { *; }
-keep @com.getcapacitor.annotation.CapacitorPlugin class * { *; }
-keepclassmembers class * { @com.getcapacitor.PluginMethod public *; }
-keep class org.vosk.** { *; }
-keep class com.sun.jna.** { *; }
-keepclassmembers class * extends com.sun.jna.** { public *; }
-keep class ee.forgr.** { *; }
-keep class com.getcapacitor.community.** { *; }
-keep class androidx.credentials.** { *; }
-keep class com.google.android.libraries.identity.googleid.** { *; }
-dontwarn java.awt.**
-dontwarn com.sun.jna.**
-dontwarn org.vosk.**
RULES
fi

# ---- 4) Capacitor config: no WebView debugging, no logs ----
jq '.android = (.android // {}) | .android.webContentsDebuggingEnabled=false | .android.allowMixedContent=false | .loggingBehavior="none"' capacitor.config.json > cc.json && mv cc.json capacitor.config.json
jq -e '.android.webContentsDebuggingEnabled==false' capacitor.config.json >/dev/null || { echo "ERROR: capacitor config not hardened"; exit 1; }

echo "Hardening applied."
