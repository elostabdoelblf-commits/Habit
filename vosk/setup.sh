#!/usr/bin/env bash
# أيقونة صوتي على الشاشة الرئيسية (ويدجت) + اختصار أيقونة التطبيق.
# يُشغَّل من جذر الريبو بعد خطوة "Add home-screen widget" وقبل "npx cap sync".
set -euo pipefail
APP=android/app/src/main
PK=$APP/java/com/habitmentality/app
M=$APP/AndroidManifest.xml
MA=$PK/MainActivity.java

[ -f "$MA" ] || { echo "ERROR: MainActivity.java مش موجود في $PK"; ls -R android/app/src/main/java | head -20; exit 1; }
[ -f "$M" ] || { echo "ERROR: AndroidManifest.xml مش موجود"; exit 1; }
mkdir -p $APP/res/layout $APP/res/xml $APP/res/drawable $APP/res/values

# ---------- 1) بلجن يستقبل أمر التشغيل من خارج التطبيق ----------
cat > $PK/LaunchActionPlugin.java <<'EOF'
package com.habitmentality.app;

import android.content.Intent;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "LaunchAction")
public class LaunchActionPlugin extends Plugin {
    private static volatile String pending = "";

    /** بيتنادى من MainActivity لما التطبيق يتفتح من الويدجت أو الاختصار */
    public static void capture(Intent i) {
        if (i == null) return;
        String a = i.getStringExtra("hm_action");
        if (a != null && !a.isEmpty()) {
            pending = a;
            i.removeExtra("hm_action");
        }
    }

    @PluginMethod
    public void consume(PluginCall call) {
        JSObject o = new JSObject();
        o.put("action", pending);
        pending = "";
        call.resolve(o);
    }

    @PluginMethod
    public void back(PluginCall call) {
        if (getActivity() != null) {
            getActivity().runOnUiThread(() -> getActivity().moveTaskToBack(true));
        }
        call.resolve();
    }
}
EOF

# ---------- 2) ويدجت الميكروفون ----------
cat > $PK/VoiceWidget.java <<'EOF'
package com.habitmentality.app;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.Context;
import android.content.Intent;
import android.widget.RemoteViews;

public class VoiceWidget extends AppWidgetProvider {
    @Override
    public void onUpdate(Context c, AppWidgetManager m, int[] ids) {
        for (int id : ids) {
            Intent i = new Intent(c, MainActivity.class);
            i.setAction(Intent.ACTION_MAIN);
            i.putExtra("hm_action", "voice");
            i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP);
            PendingIntent pi = PendingIntent.getActivity(c, 7001, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
            RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.hm_voice_widget);
            v.setOnClickPendingIntent(R.id.hm_voice_root, pi);
            m.updateAppWidget(id, v);
        }
    }
}
EOF

cat > $APP/res/drawable/hm_ic_voice.xml <<'EOF'
<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="48dp"
    android:height="48dp"
    android:viewportWidth="48"
    android:viewportHeight="48">
    <path
        android:fillColor="#1F8A8A"
        android:pathData="M24,24m-22,0a22,22 0 1,1 44,0a22,22 0 1,1 -44,0" />
    <group
        android:translateX="12"
        android:translateY="12">
        <path
            android:fillColor="#FFFFFF"
            android:pathData="M12,14c1.66,0 2.99,-1.34 2.99,-3L15,5c0,-1.66 -1.34,-3 -3,-3S9,3.34 9,5v6c0,1.66 1.34,3 3,3zM17.3,11c0,3 -2.54,5.1 -5.3,5.1S6.7,14 6.7,11L5,11c0,3.41 2.72,6.23 6,6.72L11,21h2v-3.28c3.28,-0.48 6,-3.3 6,-6.72h-1.7z" />
    </group>
</vector>
EOF

cat > $APP/res/layout/hm_voice_widget.xml <<'EOF'
<?xml version="1.0" encoding="utf-8"?>
<FrameLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:id="@+id/hm_voice_root"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:padding="4dp">
    <ImageView
        android:layout_width="match_parent"
        android:layout_height="match_parent"
        android:contentDescription="@string/hm_voice_widget_label"
        android:scaleType="fitCenter"
        android:src="@drawable/hm_ic_voice" />
</FrameLayout>
EOF

cat > $APP/res/xml/hm_voice_widget_info.xml <<'EOF'
<?xml version="1.0" encoding="utf-8"?>
<appwidget-provider xmlns:android="http://schemas.android.com/apk/res/android"
    android:minWidth="40dp"
    android:minHeight="40dp"
    android:updatePeriodMillis="0"
    android:initialLayout="@layout/hm_voice_widget"
    android:resizeMode="none"
    android:widgetCategory="home_screen" />
EOF

# ---------- 3) اختصار على أيقونة التطبيق (ضغطة مطوّلة) ----------
cat > $APP/res/xml/hm_shortcuts.xml <<'EOF'
<?xml version="1.0" encoding="utf-8"?>
<shortcuts xmlns:android="http://schemas.android.com/apk/res/android">
    <shortcut
        android:shortcutId="hm_voice"
        android:enabled="true"
        android:icon="@drawable/hm_ic_voice"
        android:shortcutShortLabel="@string/hm_voice_short"
        android:shortcutLongLabel="@string/hm_voice_long">
        <intent
            android:action="android.intent.action.MAIN"
            android:targetPackage="com.habitmentality.app"
            android:targetClass="com.habitmentality.app.MainActivity">
            <extra android:name="hm_action" android:value="voice" />
        </intent>
    </shortcut>
</shortcuts>
EOF

cat > $APP/res/values/hm_voice_strings.xml <<'EOF'
<?xml version="1.0" encoding="utf-8"?>
<resources>
    <string name="hm_voice_widget_label">صوتي</string>
    <string name="hm_voice_short">صوتي</string>
    <string name="hm_voice_long">اتكلم مع صوتي</string>
</resources>
EOF

# ---------- 4) تعديل المانيفست ----------
if ! grep -q 'hm_voice_widget_info' $M; then
  sed -i 's|</application>|<receiver android:name=".VoiceWidget" android:exported="true" android:label="@string/hm_voice_widget_label"><intent-filter><action android:name="android.appwidget.action.APPWIDGET_UPDATE" /></intent-filter><meta-data android:name="android.appwidget.provider" android:resource="@xml/hm_voice_widget_info" /></receiver></application>|' $M
fi
grep -q 'hm_voice_widget_info' $M || { echo "ERROR: widget receiver not added to manifest"; grep -n 'application' $M; exit 1; }

if ! grep -q 'android.app.shortcuts' $M; then
  sed -i '0,/<\/activity>/s||<meta-data android:name="android.app.shortcuts" android:resource="@xml/hm_shortcuts" />\n        </activity>|' $M
fi
grep -q 'android.app.shortcuts' $M || { echo "ERROR: shortcuts meta-data not added to manifest"; grep -n 'activity' $M; exit 1; }

# ---------- 5) تعديل MainActivity: تسجيل البلجن + استقبال الـ intent ----------
if ! grep -q 'LaunchActionPlugin' $MA; then
  sed -i 's|registerPlugin(WidgetBridgePlugin.class);|registerPlugin(WidgetBridgePlugin.class); registerPlugin(LaunchActionPlugin.class);|' $MA
  sed -i 's|super.onCreate(b); }|super.onCreate(b); LaunchActionPlugin.capture(getIntent()); } @Override protected void onNewIntent(android.content.Intent i) { super.onNewIntent(i); LaunchActionPlugin.capture(i); try { getBridge().triggerDocumentJSEvent("hmlaunch"); } catch (Exception e) { } }|' $MA
fi
grep -q 'registerPlugin(LaunchActionPlugin.class)' $MA || { echo "ERROR: LaunchAction not registered. محتوى MainActivity:"; cat $MA; exit 1; }
grep -q 'onNewIntent' $MA || { echo "ERROR: onNewIntent not added. محتوى MainActivity:"; cat $MA; exit 1; }

echo "== MainActivity =="; cat $MA
echo "Voice widget setup OK"
