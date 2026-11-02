#!/usr/bin/env bash
set -euo pipefail
APP=android/app
PK=$APP/src/main/java/com/habitmentality/app

echo "== محتويات فولدر vosk =="
ls -la vosk || { echo "ERROR: فولدر vosk مش موجود في جذر الريبو"; exit 1; }

[ -f "$PK/MainActivity.java" ] || { echo "ERROR: MainActivity.java مش موجود في $PK"; exit 1; }

SRC=$(find vosk -type f -iname 'voskspeechplugin.java*' | head -1)
if [ -z "$SRC" ]; then
  echo "ERROR: ملف VoskSpeechPlugin.java مش موجود جوه فولدر vosk. الموجود:"
  ls -la vosk
  exit 1
fi
echo "Using plugin file: $SRC"
sed 's/\r$//' "$SRC" > "$PK/VoskSpeechPlugin.java"
grep -q 'class VoskSpeechPlugin' "$PK/VoskSpeechPlugin.java" || { echo "ERROR: محتوى الملف مش صحيح"; head -5 "$PK/VoskSpeechPlugin.java"; exit 1; }

if ! grep -q 'vosk-android' $APP/build.gradle; then
  sed -i '0,/^dependencies {/s//dependencies {\n    implementation "com.alphacephei:vosk-android:0.3.47"\n    implementation "net.java.dev.jna:jna:5.13.0@aar"/' $APP/build.gradle
fi
grep -q 'vosk-android' $APP/build.gradle || { echo "ERROR: vosk dependency not added"; head -40 $APP/build.gradle; exit 1; }

grep -q abiFilters $APP/build.gradle || sed -i '0,/defaultConfig {/s//defaultConfig {\n        ndk { abiFilters "arm64-v8a", "armeabi-v7a" }/' $APP/build.gradle

if grep -q 'VoskSpeechPlugin' $PK/MainActivity.java; then
  echo "already registered"
elif grep -q 'registerPlugin(OfflineSpeechPlugin.class);' $PK/MainActivity.java; then
  sed -i 's|registerPlugin(OfflineSpeechPlugin.class);|registerPlugin(OfflineSpeechPlugin.class); registerPlugin(VoskSpeechPlugin.class);|' $PK/MainActivity.java
else
  sed -i 's|registerPlugin(WidgetBridgePlugin.class);|registerPlugin(WidgetBridgePlugin.class); registerPlugin(VoskSpeechPlugin.class);|' $PK/MainActivity.java
fi
grep -q VoskSpeechPlugin $PK/MainActivity.java || { echo "ERROR: VoskSpeech not registered"; cat $PK/MainActivity.java; exit 1; }
echo "Vosk setup OK"
