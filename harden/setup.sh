#!/usr/bin/env bash
# Hardening + release signing. Run AFTER "Add microphone permission" and BEFORE "npx cap sync android".
set -euo pipefail

APP=android/app
M=$APP/src/main/AndroidManifest.xml
G=$APP/build.gradle

# ---- 1) Required signing secrets ----
for v in KEYSTORE_BASE64 KS_PASS KS_ALIAS KEY_PASS; do
  [ -n "${!v:-}" ] || { echo "ERROR: GitHub secret $v is missing"; exit 1; }
done
echo "$KEYSTORE_BASE64" | base64 -d > $APP/release.keystore
test -s $APP/release.keystore || { echo "ERROR: keystore decode failed"; exit 1; }

# ---- 2) Manifest: no backups, no cleartext traffic ----
sed -i 's/android:allowBackup="true"/android:allowBackup="false"/' $M
grep -q 'usesCleartextTraffic' $M || sed -i '0,/<application/s//<application android:usesCleartextTraffic="false"/' $M
grep -q 'allowBackup="false"' $M || { echo "ERROR: allowBackup not disabled"; exit 1; }
grep -q 'usesCleartextTraffic="false"' $M || { echo "ERROR: cleartext not disabled"; exit 1; }

# ---- 2b) Remove advertising permissions that libraries add (the app shows no ads) ----
grep -q 'xmlns:tools=' $M || sed -i '0,/<manifest/s|<manifest|<manifest xmlns:tools="http://schemas.android.com/tools"|' $M
RM=""
for P in android.permission.ACCESS_ADSERVICES_AD_ID android.permission.ACCESS_ADSERVICES_ATTRIBUTION android.permission.ACCESS_ADSERVICES_CUSTOM_AUDIENCE android.permission.ACCESS_ADSERVICES_TOPICS com.google.android.gms.permission.AD_ID; do
  RM="$RM<uses-permission android:name=\"$P\" tools:node=\"remove\" />"
done
sed -i "0,/<application/s|<application|$RM<application|" $M
grep -q 'tools:node="remove"' $M || { echo "ERROR: ad permissions removal not added"; exit 1; }
grep -q 'xmlns:tools=' $M || { echo "ERROR: tools namespace missing"; exit 1; }

# ---- 3) Release signing (R8 stays OFF: it only touches the small Java plugins, not the web code) ----
sed -i '0,/^android {/s//android {\n    signingConfigs { release { storeFile file("release.keystore"); storePassword System.getenv("KS_PASS"); keyAlias System.getenv("KS_ALIAS"); keyPassword System.getenv("KEY_PASS") } }/' $G
grep -q 'minifyEnabled false' $G || { echo "ERROR: release buildType not found"; cat $G; exit 1; }
sed -i 's/minifyEnabled false/minifyEnabled false\n            signingConfig signingConfigs.release/' $G
grep -q 'signingConfigs.release' $G || { echo "ERROR: signing not patched"; exit 1; }

# ---- 4) Capacitor config: no WebView debugging, no logs ----
jq '.android.webContentsDebuggingEnabled=false | .android.allowMixedContent=false | .loggingBehavior="none"' capacitor.config.json > cc.json && mv cc.json capacitor.config.json
jq -e '.android.webContentsDebuggingEnabled==false' capacitor.config.json >/dev/null

# ---- 5) Content-Security-Policy (restricts which sites the app may talk to / load from) ----
# To switch it off without editing anything else, set DISABLE_CSP=1 in the workflow env.
# CSP_STRICT=1: يشيل 'unsafe-inline' من script-src (hashes بدلها). الافتراضي مقفول لحد ما يتجرب على جهاز.
# 'unsafe-eval' مش مسموح في الـ APK؛ لو احتجته مؤقتًا: CSP_ALLOW_EVAL=1 في env الـ workflow.
if [ "${DISABLE_CSP:-}" != "1" ]; then
python3 - <<'PY'
import re
p = "www/index.html"
s = open(p, encoding="utf-8").read()
csp = ("default-src 'self' data: blob:; "
       "script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval' blob: https://accounts.google.com https://connect.facebook.net; "
       "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://accounts.google.com; "
       "font-src 'self' data: https://fonts.gstatic.com; "
       "img-src 'self' data: blob: https:; "
       "media-src 'self' data: blob:; "
       "connect-src 'self' data: blob: https://hm-ai.nour-adel1070.workers.dev "
       "https://*.googleapis.com https://accounts.google.com https://www.google.com https://www.gstatic.com "
       "https://api.groq.com https://openrouter.ai https://api.anthropic.com https://api.openai.com "
       "https://*.facebook.com https://*.facebook.net https://alphacephei.com https://*.alphacephei.com https://*.supabase.co; "
       "frame-src https://accounts.google.com https://*.facebook.com; "
       "worker-src 'self' blob:; "
       "object-src 'none'; base-uri 'self'; form-action 'self'")
import os
if os.environ.get("CSP_ALLOW_EVAL") == "1":   # رجوع سريع لو مكتبة خارجية احتاجت eval (الافتراضي: ممنوع)
    csp = csp.replace("'wasm-unsafe-eval'", "'unsafe-eval' 'wasm-unsafe-eval'", 1)
if os.environ.get("CSP_STRICT") == "1":      # اختياري: شيل 'unsafe-inline' من script-src واستبدله بـ hashes للسكربتات المضمّنة
    import sys; sys.path.insert(0, "harden")
    import csp_strict
    ext = "https://accounts.google.com https://connect.facebook.net"
    csp = csp.replace("script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval' blob: " + ext, csp_strict.strict_script_src(s, ext).rstrip(), 1)
    assert "'unsafe-inline' 'wasm-unsafe-eval'" not in csp.split("style-src")[0], "strict CSP not applied"
    print("CSP strict: %d inline-script hashes" % len(csp_strict.hashes(s)))
tag = '<meta http-equiv="Content-Security-Policy" content="' + csp + '">'
assert "Content-Security-Policy" not in s, "CSP already present"
n = s.count("<head>")
assert n == 1, "expected exactly one <head>, found %d" % n
s = s.replace("<head>", "<head>" + tag, 1)
open(p, "w", encoding="utf-8").write(s)
print("CSP added")
PY
grep -q 'Content-Security-Policy' www/index.html || { echo "ERROR: CSP not added"; exit 1; }
fi

echo "Hardening applied."
