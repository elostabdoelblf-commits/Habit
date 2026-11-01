#!/usr/bin/env bash
# يُشغَّل من جذر الريبو بعد "Add offline speech plugin" في main.yml
set -euo pipefail
APP=android/app
PK=$APP/src/main/java/com/habitmentality/app

test -f $PK/MainActivity.java || { echo "ERROR: MainActivity.java missing"; exit 1; }

# يدوّر على VoskSpeechPlugin.java في vosk/ أو vosk/vosk/ أو أي مجلد فرعي
SRC=$(find vosk -name VoskSpeechPlugin.java | head -1)
[ -n "$SRC" ] || { echo "ERROR: VoskSpeechPlugin.java not found under vosk/"; find vosk; exit 1; }
echo "Using plugin: $SRC"
cp "$SRC" $PK/

# 1) مكتبة Vosk + JNA (نفس إصدارات مشروع vosk-android-demo)
grep -q 'vosk-android' $APP/build.gradle || sed -i '0,/^dependencies {/s//dependencies {\n    implementation "com.alphacephei:vosk-android:0.3.47"\n    implementation "net.java.dev.jna:jna:5.13.0@aar"/' $APP/build.gradle
grep -q 'vosk-android' $APP/build.gradle || { echo "ERROR: vosk dependency not added"; exit 1; }

# 2) تقليل حجم الـ APK: معماريات الموبايلات الحديثة فقط (بدون x86)
grep -q abiFilters $APP/build.gradle || sed -i '0,/defaultConfig {/s//defaultConfig {\n        ndk { abiFilters "arm64-v8a", "armeabi-v7a" }/' $APP/build.gradle

# 3) تسجيل البلجن
if grep -q 'registerPlugin(OfflineSpeechPlugin.class);' $PK/MainActivity.java; then
  sed -i 's|registerPlugin(OfflineSpeechPlugin.class);|registerPlugin(OfflineSpeechPlugin.class); registerPlugin(VoskSpeechPlugin.class);|' $PK/MainActivity.java
else
  sed -i 's|registerPlugin(WidgetBridgePlugin.class);|registerPlugin(WidgetBridgePlugin.class); registerPlugin(VoskSpeechPlugin.class);|' $PK/MainActivity.java
fi
grep -q VoskSpeechPlugin $PK/MainActivity.java || { echo "ERROR: VoskSpeech not registered"; cat $PK/MainActivity.java; exit 1; }
grep -n 'vosk-android\|abiFilters' $APP/build.gradle
echo "Vosk setup OK"
