#!/usr/bin/env bash
# صوتي خارج التطبيق: ضغطة مطولة على الأيقونة -> نافذة مايك شفافة فوق أي شاشة
# -> تنفيذ الأمر داخل بيانات التطبيق (WebView مخفي) -> إشعار إتمام.
# يُشغَّل من جذر الريبو بعد خطوة "Add voice shortcut" وقبل "npx cap sync".
set -euo pipefail
APP=android/app/src/main
PK=$APP/java/com/habitmentality/app
M=$APP/AndroidManifest.xml
[ -f "$M" ] || { echo "ERROR: AndroidManifest.xml مش موجود"; exit 1; }
[ -d "$PK" ] || { echo "ERROR: $PK مش موجود"; exit 1; }
mkdir -p $APP/res/xml $APP/res/drawable $APP/res/values

# ---------- 1) النافذة الصوتية ----------
cat > $PK/VoiceOverlayActivity.java <<'EOF'
package com.habitmentality.app;

import android.Manifest;
import android.app.Activity;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.speech.RecognitionListener;
import android.speech.RecognizerIntent;
import android.speech.SpeechRecognizer;
import android.util.TypedValue;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.TextView;
import java.io.ByteArrayInputStream;
import java.io.InputStream;
import java.util.ArrayList;
import java.util.HashMap;
import org.json.JSONObject;

/**
 * نافذة شفافة بتتفتح من اختصار أيقونة التطبيق (ضغطة مطولة):
 * مايك -> نص -> WebView مخفي بيحمّل نفس التطبيق (نفس الـ origin = نفس البيانات)
 * وينفّذ window.hmBgRun(text) -> إشعار "تم تنفيذ طلبك".
 */
public class VoiceOverlayActivity extends Activity {
    private static final String CH = "hm_voice_done";
    private final Handler ui = new Handler(Looper.getMainLooper());
    private SpeechRecognizer sr;
    private WebView wv;
    private FrameLayout root;
    private TextView mic, tvTitle, tvText;
    private boolean busy = false, closed = false, listening = false;
    private String heard = "";

    private int dp(int v) {
        return (int) TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_DIP, v, getResources().getDisplayMetrics());
    }

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        initWeb();
        buildUi();
        if (checkSelfPermission(Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED) {
            listen();
        } else {
            requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO}, 71);
        }
    }

    @Override
    public void onRequestPermissionsResult(int code, String[] perms, int[] res) {
        super.onRequestPermissionsResult(code, perms, res);
        if (code == 71) {
            if (res.length > 0 && res[0] == PackageManager.PERMISSION_GRANTED) listen();
            else setState("🚫 صلاحية الميكروفون مرفوضة", "افتح التطبيق مرة واسمح بالميكروفون من الإعدادات");
        }
    }

    // ---------------- الواجهة ----------------
    private void buildUi() {
        root = new FrameLayout(this);
        root.setLayoutDirection(View.LAYOUT_DIRECTION_RTL);
        root.setBackgroundColor(0x66000000);
        root.setOnClickListener(v -> { if (!busy) closeNow(); });
        setContentView(root);

        // الـ WebView المخفي: خارج الشاشة لكن شغّال
        FrameLayout.LayoutParams wp = new FrameLayout.LayoutParams(dp(360), dp(640));
        wv.setTranslationX(-dp(3000));
        root.addView(wv, wp);

        LinearLayout card = new LinearLayout(this);
        card.setOrientation(LinearLayout.VERTICAL);
        card.setGravity(Gravity.CENTER_HORIZONTAL);
        card.setPadding(dp(20), dp(22), dp(20), dp(22));
        GradientDrawable bg = new GradientDrawable();
        bg.setColor(0xFF0F172A);
        bg.setCornerRadius(dp(28));
        bg.setStroke(dp(1), 0xFF1F8A8A);
        card.setBackground(bg);
        card.setClickable(true);

        mic = new TextView(this);
        mic.setText("🎙️");
        mic.setTextSize(34);
        mic.setGravity(Gravity.CENTER);
        GradientDrawable mb = new GradientDrawable();
        mb.setShape(GradientDrawable.OVAL);
        mb.setColor(0xFF1F8A8A);
        mic.setBackground(mb);
        mic.setOnClickListener(v -> {
            if (busy) return;
            if (listening && sr != null) { try { sr.stopListening(); } catch (Exception ignored) {} }
            else listen();
        });
        card.addView(mic, new LinearLayout.LayoutParams(dp(84), dp(84)));

        tvTitle = new TextView(this);
        tvTitle.setTextColor(0xFFFFFFFF);
        tvTitle.setTextSize(17);
        tvTitle.setTypeface(Typeface.DEFAULT_BOLD);
        tvTitle.setGravity(Gravity.CENTER);
        LinearLayout.LayoutParams tp = new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        tp.topMargin = dp(14);
        card.addView(tvTitle, tp);

        tvText = new TextView(this);
        tvText.setTextColor(0xFFCBD5E1);
        tvText.setTextSize(15);
        tvText.setGravity(Gravity.CENTER);
        tvText.setMaxLines(8);
        LinearLayout.LayoutParams xp = new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        xp.topMargin = dp(8);
        card.addView(tvText, xp);

        FrameLayout.LayoutParams cp = new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT, Gravity.BOTTOM);
        cp.setMargins(dp(14), 0, dp(14), dp(28));
        root.addView(card, cp);
        setState("🎙️ بسمعك… اتكلم", "اضغط المايك لو عايز تنهي التسجيل");
    }

    private void setState(String t, String s) {
        if (tvTitle != null) tvTitle.setText(t);
        if (tvText != null) tvText.setText(s);
    }

    // ---------------- التعرف على الكلام ----------------
    private void listen() {
        if (!SpeechRecognizer.isRecognitionAvailable(this)) {
            setState("⚠️ التعرف على الكلام مش متاح", "فعّل خدمة Google للتعرف على الكلام في الجهاز");
            return;
        }
        try {
            if (sr != null) { try { sr.destroy(); } catch (Exception ignored) {} }
            sr = SpeechRecognizer.createSpeechRecognizer(this);
            sr.setRecognitionListener(new RecognitionListener() {
                @Override public void onReadyForSpeech(Bundle p) { }
                @Override public void onBeginningOfSpeech() { }
                @Override public void onRmsChanged(float rms) {
                    float s = 1f + Math.max(0f, Math.min(1f, (rms + 2f) / 12f)) * 0.35f;
                    mic.setScaleX(s);
                    mic.setScaleY(s);
                }
                @Override public void onBufferReceived(byte[] buf) { }
                @Override public void onEndOfSpeech() { listening = false; mic.setScaleX(1f); mic.setScaleY(1f); }
                @Override public void onError(int e) {
                    listening = false;
                    if (busy || closed) return;
                    String m;
                    if (e == SpeechRecognizer.ERROR_NO_MATCH || e == SpeechRecognizer.ERROR_SPEECH_TIMEOUT) m = "ما سمعتش حاجة — اضغط المايك وجرّب تاني";
                    else if (e == SpeechRecognizer.ERROR_NETWORK || e == SpeechRecognizer.ERROR_NETWORK_TIMEOUT) m = "محتاج إنترنت لتحويل الصوت لنص";
                    else if (e == SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS) m = "اسمح بالميكروفون للتطبيق";
                    else m = "تعذر التعرف على الصوت (كود " + e + ") — اضغط المايك وجرّب تاني";
                    setState("🤷 " + "مفيش نتيجة", m);
                }
                @Override public void onResults(Bundle r) {
                    listening = false;
                    ArrayList<String> l = r == null ? null : r.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION);
                    if (l == null || l.isEmpty() || l.get(0).trim().isEmpty()) {
                        setState("🤷 ما سمعتش حاجة", "اضغط المايك وجرّب تاني");
                        return;
                    }
                    execute(l.get(0).trim());
                }
                @Override public void onPartialResults(Bundle p) {
                    ArrayList<String> l = p == null ? null : p.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION);
                    if (l != null && !l.isEmpty() && !busy) tvText.setText(l.get(0));
                }
                @Override public void onEvent(int t, Bundle b) { }
            });
            Intent i = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
            i.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
            i.putExtra(RecognizerIntent.EXTRA_LANGUAGE, "ar-EG");
            i.putExtra(RecognizerIntent.EXTRA_LANGUAGE_PREFERENCE, "ar-EG");
            i.putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, true);
            i.putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 1);
            i.putExtra(RecognizerIntent.EXTRA_CALLING_PACKAGE, getPackageName());
            sr.startListening(i);
            listening = true;
            setState("🎙️ بسمعك… اتكلم", "اضغط المايك لو عايز تنهي التسجيل");
        } catch (Exception e) {
            listening = false;
            setState("⚠️ تعذر تشغيل الميكروفون", String.valueOf(e.getMessage()));
        }
    }

    // ---------------- WebView المخفي (نفس التطبيق) ----------------
    private void initWeb() {
        wv = new WebView(this);
        WebSettings s = wv.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setMediaPlaybackRequiresUserGesture(true);
        wv.addJavascriptInterface(new Bridge(), "HmBg");
        wv.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
                try {
                    if (!"localhost".equals(r.getUrl().getHost())) return null;
                    String p = r.getUrl().getPath();
                    if (p == null || p.equals("/") || p.isEmpty()) p = "/index.html";
                    InputStream in = getAssets().open("public" + p);
                    HashMap<String, String> h = new HashMap<>();
                    h.put("Access-Control-Allow-Origin", "*");
                    return new WebResourceResponse(mime(p), "utf-8", 200, "OK", h, in);
                } catch (Exception e) {
                    return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", new HashMap<String, String>(), new ByteArrayInputStream(new byte[0]));
                }
            }
        });
        wv.loadUrl("https://localhost/index.html?hmbg=1");
    }

    private static String mime(String p) {
        String x = p.toLowerCase();
        if (x.endsWith(".html") || x.endsWith(".htm")) return "text/html";
        if (x.endsWith(".js") || x.endsWith(".mjs")) return "text/javascript";
        if (x.endsWith(".css")) return "text/css";
        if (x.endsWith(".json") || x.endsWith(".webmanifest")) return "application/json";
        if (x.endsWith(".png")) return "image/png";
        if (x.endsWith(".jpg") || x.endsWith(".jpeg")) return "image/jpeg";
        if (x.endsWith(".webp")) return "image/webp";
        if (x.endsWith(".svg")) return "image/svg+xml";
        if (x.endsWith(".woff2")) return "font/woff2";
        if (x.endsWith(".woff")) return "font/woff";
        if (x.endsWith(".ttf")) return "font/ttf";
        if (x.endsWith(".mp3")) return "audio/mpeg";
        if (x.endsWith(".wasm")) return "application/wasm";
        return "application/octet-stream";
    }

    private class Bridge {
        @JavascriptInterface
        public void done(final String json) {
            ui.post(() -> onDone(json));
        }
    }

    private void execute(String text) {
        busy = true;
        heard = text;
        setState("⏳ بنفّذ…", "«" + text + "»");
        hideUi();
        // مهلة قصوى
        ui.postDelayed(() -> { if (busy && !closed) fail("انتهت المهلة، جرّب تاني"); }, 45000);
        waitAndRun(text, 0);
    }

    /** يخفي النافذة بالكامل ويخلّيها لا تستقبل لمس/تركيز؛ الـ WebView يفضل شغّال لحد ما التنفيذ يخلص. */
    private void hideUi() {
        try {
            for (int i = 0; i < root.getChildCount(); i++) {
                View c = root.getChildAt(i);
                if (c != wv) c.setVisibility(View.GONE);
            }
            root.setBackgroundColor(0x00000000);
            root.setOnClickListener(null);
            root.setClickable(false);
            getWindow().addFlags(WindowManager.LayoutParams.FLAG_NOT_TOUCHABLE | WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE);
            // تصغير النافذة لبكسل واحد في الركن: مبتغطّيش الشاشة ولا بتاخد اللمس، فالموبايل يفضل شغّال عادي أثناء التنفيذ
            WindowManager.LayoutParams lp = getWindow().getAttributes();
            lp.width = 1;
            lp.height = 1;
            lp.gravity = Gravity.TOP | Gravity.START;
            lp.x = 0;
            lp.y = 0;
            lp.dimAmount = 0f;
            getWindow().setAttributes(lp);
        } catch (Throwable ignored) { }
    }

    private void waitAndRun(final String text, final int tries) {
        if (closed) return;
        wv.evaluateJavascript("typeof window.hmBgRun==='function'", v -> {
            if (closed) return;
            if ("true".equals(v)) {
                String js = "(function(){try{window.hmBgRun(" + JSONObject.quote(text) + ").then(function(r){HmBg.done(JSON.stringify(r||{}))},function(e){HmBg.done(JSON.stringify({ok:false,msg:String(e)}))})}catch(e){HmBg.done(JSON.stringify({ok:false,msg:String(e)}))}})()";
                wv.evaluateJavascript(js, null);
            } else if (tries < 100) {
                ui.postDelayed(() -> waitAndRun(text, tries + 1), 300);
            } else {
                fail("التطبيق ما جهزش — افتحه مرة وجرّب تاني");
            }
        });
    }

    private void onDone(String json) {
        if (closed || !busy) return;
        boolean ok = false;
        String msg = "";
        try {
            JSONObject o = new JSONObject(json);
            ok = o.optBoolean("ok", false);
            msg = o.optString("msg", "");
        } catch (Exception ignored) { }
        if (msg.isEmpty()) msg = ok ? "تم" : "ما فهمتش الطلب";
        busy = false;
        setState(ok ? "✅ تم تنفيذ طلبك" : "⚠️ ما اتنفّذش الطلب", msg);
        notifyDone(ok, msg);
        // نسيب الصفحة شوية عشان البيانات تتحفظ على الديسك
        ui.postDelayed(this::closeNow, 800);
    }

    private void fail(String m) {
        busy = false;
        setState("⚠️ ما اتنفّذش الطلب", m);
        notifyDone(false, m);
        ui.postDelayed(this::closeNow, 300);
    }

    // ---------------- الإشعار ----------------
    private void notifyDone(boolean ok, String msg) {
        try {
            NotificationManager nm = (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
            if (Build.VERSION.SDK_INT >= 26 && nm.getNotificationChannel(CH) == null) {
                nm.createNotificationChannel(new NotificationChannel(CH, "إتمام الطلبات الصوتية", NotificationManager.IMPORTANCE_DEFAULT));
            }
            Intent oi = new Intent(this, MainActivity.class);
            oi.setAction(Intent.ACTION_MAIN);
            oi.addCategory(Intent.CATEGORY_LAUNCHER);
            oi.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
            PendingIntent pi = PendingIntent.getActivity(this, 7102, oi, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
            Notification.Builder nb = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(this, CH) : new Notification.Builder(this);
            nb.setSmallIcon(R.drawable.hm_ic_notif)
              .setContentTitle(ok ? "✅ تم تنفيذ طلبك" : "⚠️ ما اتنفّذش الطلب")
              .setContentText(msg.replace('\n', ' '))
              .setStyle(new Notification.BigTextStyle().bigText("«" + heard + "»\n" + msg))
              .setContentIntent(pi)
              .setAutoCancel(true);
            nm.notify((int) (System.currentTimeMillis() & 0x7fffffff), nb.build());
        } catch (Throwable ignored) { }
    }

    // ---------------- الإغلاق ----------------
    private void closeNow() {
        if (closed) return;
        closed = true;
        finish();
        overridePendingTransition(0, 0);
    }

    @Override
    public void onBackPressed() {
        closeNow();
    }

    @Override
    protected void onDestroy() {
        closed = true;
        try { if (sr != null) sr.destroy(); } catch (Exception ignored) { }
        try { if (wv != null) { root.removeView(wv); wv.destroy(); } } catch (Exception ignored) { }
        super.onDestroy();
    }
}
EOF

# ---------- 1b) إضافة تثبيت اختصار «صوتي» على الشاشة الرئيسية (بتتنادى من الإعدادات > متقدم) ----------
cat > $PK/HmVoicePinPlugin.java <<'EOF'
package com.habitmentality.app;

import android.content.Context;
import android.content.Intent;
import android.content.pm.ShortcutInfo;
import android.content.pm.ShortcutManager;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.drawable.Drawable;
import android.graphics.drawable.Icon;
import android.os.Build;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "HmVoicePin")
public class HmVoicePinPlugin extends Plugin {
    @PluginMethod
    public void pin(PluginCall call) {
        JSObject r = new JSObject();
        try {
            Context c = getContext();
            if (Build.VERSION.SDK_INT < 26) { r.put("supported", false); call.resolve(r); return; }
            ShortcutManager sm = (ShortcutManager) c.getSystemService(Context.SHORTCUT_SERVICE);
            if (sm == null || !sm.isRequestPinShortcutSupported()) { r.put("supported", false); call.resolve(r); return; }
            Intent i = new Intent(c, VoiceOverlayActivity.class);
            i.setAction(Intent.ACTION_VIEW);
            Icon icon;
            try {
                Drawable d = c.getDrawable(R.drawable.hm_ic_voice);
                Bitmap b = Bitmap.createBitmap(192, 192, Bitmap.Config.ARGB_8888);
                Canvas cv = new Canvas(b);
                d.setBounds(0, 0, 192, 192);
                d.draw(cv);
                icon = Icon.createWithBitmap(b);
            } catch (Throwable t) {
                icon = Icon.createWithResource(c, R.drawable.hm_ic_voice);
            }
            ShortcutInfo si = new ShortcutInfo.Builder(c, "hm_voice_pin_" + System.currentTimeMillis())
                    .setShortLabel("صوتي")
                    .setLongLabel("صوتي - اطلب أي حاجة")
                    .setIcon(icon)
                    .setIntent(i)
                    .build();
            boolean ok = sm.requestPinShortcut(si, null);
            r.put("supported", true);
            r.put("requested", ok);
            call.resolve(r);
        } catch (Throwable t) {
            call.reject("pin failed: " + t.getMessage());
        }
    }
}
EOF

# تسجيل الإضافة في MainActivity (قبل super.onCreate)
python3 - "$PK/MainActivity.java" <<'PY'
import re, sys
p = sys.argv[1]
s = open(p, encoding='utf-8').read()
if 'HmVoicePinPlugin' not in s:
    s, n = re.subn(r'super\.onCreate\(', 'registerPlugin(HmVoicePinPlugin.class); super.onCreate(', s, count=1)
    assert n == 1, 'ERROR: super.onCreate not found in MainActivity'
    open(p, 'w', encoding='utf-8').write(s)
PY
grep -q HmVoicePinPlugin $PK/MainActivity.java || { echo "ERROR: HmVoicePinPlugin not registered"; exit 1; }

# ---------- 2) موارد: ثيم شفاف + أيقونة الإشعار + الاختصار ----------
cat > $APP/res/values/hm_voice_theme.xml <<'EOF'
<?xml version="1.0" encoding="utf-8"?>
<resources>
    <style name="HmVoiceOverlay" parent="@android:style/Theme.Translucent.NoTitleBar">
        <item name="android:windowIsTranslucent">true</item>
        <item name="android:windowBackground">@android:color/transparent</item>
        <item name="android:backgroundDimEnabled">false</item>
        <item name="android:windowAnimationStyle">@null</item>
    </style>
</resources>
EOF

cat > $APP/res/drawable/hm_ic_notif.xml <<'EOF'
<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="24dp"
    android:height="24dp"
    android:viewportWidth="24"
    android:viewportHeight="24">
    <path
        android:fillColor="#FFFFFFFF"
        android:pathData="M12,14c1.66,0 2.99,-1.34 2.99,-3L15,5c0,-1.66 -1.34,-3 -3,-3S9,3.34 9,5v6c0,1.66 1.34,3 3,3zM17.3,11c0,3 -2.54,5.1 -5.3,5.1S6.7,14 6.7,11L5,11c0,3.41 2.72,6.23 6,6.72L11,21h2v-3.28c3.28,-0.48 6,-3.3 6,-6.72h-1.7z" />
</vector>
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

# يستبدل اختصار الخطوة السابقة (كان بيفتح التطبيق) باختصار يفتح النافذة الصوتية
cat > $APP/res/xml/shortcuts.xml <<'EOF'
<?xml version="1.0" encoding="utf-8"?>
<shortcuts xmlns:android="http://schemas.android.com/apk/res/android">
  <shortcut android:shortcutId="hm_voice" android:enabled="true" android:icon="@drawable/hm_ic_voice" android:shortcutShortLabel="@string/hm_voice_short" android:shortcutLongLabel="@string/hm_voice_long">
    <intent android:action="android.intent.action.VIEW" android:targetPackage="com.habitmentality.app" android:targetClass="com.habitmentality.app.VoiceOverlayActivity" />
  </shortcut>
</shortcuts>
EOF

# ---------- 3) المانيفست ----------
python3 - "$M" <<'PY'
import sys
p = sys.argv[1]
s = open(p, encoding='utf-8').read()
if 'VoiceOverlayActivity' not in s:
    act = ('<activity android:name=".VoiceOverlayActivity" android:exported="true" '
           'android:theme="@style/HmVoiceOverlay" android:taskAffinity="" '
           'android:excludeFromRecents="true" android:windowSoftInputMode="stateHidden" '
           'android:configChanges="orientation|screenSize|keyboardHidden|layoutDirection|uiMode|locale" />')
    s = s.replace('</application>', act + '</application>', 1)
if 'POST_NOTIFICATIONS' not in s:
    s = s.replace('<application', '<uses-permission android:name="android.permission.POST_NOTIFICATIONS" />\n    <application', 1)
open(p, 'w', encoding='utf-8').write(s)
PY
grep -q 'VoiceOverlayActivity' $M || { echo "ERROR: activity not added to manifest"; exit 1; }
grep -q 'android.app.shortcuts' $M || { echo "ERROR: shortcuts meta-data missing (خطوة Add voice shortcut لازم تشتغل قبل دي)"; exit 1; }
grep -q 'hm_voice_short' $APP/res/values/strings.xml || { echo "ERROR: hm_voice_short string missing"; exit 1; }
test -f $PK/VoiceOverlayActivity.java

# ---------- 4) حقن كود التنفيذ الخلفي ----------
# الكود بقى متقسّم على ملفات js/NNN-*.js (index.html بقى هيكل بس)،
# فالسكربت بيدوّر على دالة finish() في index.html وكل ملفات js، ويحقن في الملف اللي فيه.
cat > /tmp/hmbg.js <<'EOF'
/* ===== تنفيذ خلفي: بيناديه VoiceOverlayActivity (صوتي خارج التطبيق) ===== */
window.hmBgRun=async function(txt){
  txt=String(txt||'').trim();
  if(!txt)return{ok:false,msg:'ما سمعتش حاجة'};
  let acts=null;
  try{acts=local(txt)}catch(x){}
  if(!acts&&navigator.onLine!==false){
    try{const out=await Promise.race([ask(txt,null),new Promise((_,r)=>setTimeout(()=>r(new Error('t')),20000))]);acts=(out&&out.actions)||null}catch(e){}
  }
  if(!acts){try{acts=local2(txt)||local(txt,true)}catch(x){}}
  if(!acts||!acts.length)return{ok:false,msg:'ما فهمتش الطلب: '+txt};
  const res=[];
  acts.forEach(a=>{try{const r=run(a);r&&res.push(r)}catch(x){res.push('⚠️ تعذر تنفيذ أمر')}});
  try{save()}catch(x){}
  try{typeof saveFlush==='function'&&saveFlush()}catch(x){}
  try{localStorage.setItem('hm_bg_dirty',String(Date.now()))}catch(x){}
  await new Promise(r=>setTimeout(r,900));
  return{ok:res.length>0,msg:res.length?res.join('\n'):'ما فهمتش الطلب: '+txt};
};
/* التطبيق المفتوح يعيد تحميل بياناته لما صوتي يغيّر حاجة من بره */
window.__hmBg=/[?&]hmbg=1/.test(location.search);
if(!window.__hmBg){try{if(sessionStorage.getItem('hm_bg_seen')===null)sessionStorage.setItem('hm_bg_seen',localStorage.getItem('hm_bg_dirty')||'')}catch(e){}
const _bgChk=()=>{try{const d=localStorage.getItem('hm_bg_dirty');if(d&&d!==sessionStorage.getItem('hm_bg_seen')){sessionStorage.setItem('hm_bg_seen',d);location.reload()}}catch(e){}};
addEventListener('storage',e=>{if(e.key==='hm_bg_dirty')_bgChk()});document.addEventListener('visibilitychange',()=>{if(!document.hidden)_bgChk()});addEventListener('focus',_bgChk)}
EOF
rm -f /tmp/hmbg_target
python3 - <<'PY'
import glob, os, re, shutil, subprocess, sys

ANCHOR = "clean();showRes(heard,res.length?res:['"
LOOSE = re.compile(r"clean\(\);\s*showRes\(\s*heard\s*,\s*res\.length")

cands = []
for pat in ('www/index.html', 'www/js/*.js', 'js/*.js', '*.js'):
    cands += sorted(glob.glob(pat))
seen = set()
cands = [c for c in cands if not (c in seen or seen.add(c))]

def read(p):
    return open(p, encoding='utf-8', newline='').read()

# اتحقن قبل كده؟
for p in cands:
    if 'window.hmBgRun' in read(p):
        print('hmBgRun already injected in', p)
        open('/tmp/hmbg_target', 'w').write(p)
        sys.exit(0)

target = None
for p in cands:
    s = read(p)
    a = s.find(ANCHOR)
    if a < 0:
        m = LOOSE.search(s)
        a = m.start() if m else -1
    if a >= 0:
        target = (p, s, a)
        break

if not target:
    print('ERROR: anchor (finish) not found in any of:', ', '.join(cands[:8]), '...')
    hits = [p for p in cands if 'showRes(' in read(p)]
    print('files containing showRes(:', hits[:10])
    sys.exit(1)

p, s, a = target
b = s.find('\n}', a)
assert b > 0, 'ERROR: end of finish() not found in ' + p
nl = '\r\n' if s[b-1:b] == '\r' else '\n'
js = open('/tmp/hmbg.js', encoding='utf-8').read().replace('\n', nl)
e = b + 2  # بعد القوس } مباشرة
new = s[:e] + nl + js + s[e:]
open(p, 'w', encoding='utf-8', newline='').write(new)

# فحص صياغة لو الملف .js وفيه node
if p.endswith('.js') and shutil.which('node'):
    r = subprocess.run(['node', '--check', p], capture_output=True, text=True)
    if r.returncode != 0:
        open(p, 'w', encoding='utf-8', newline='').write(s)
        print('ERROR: syntax check failed after injection, restored', p)
        print(r.stderr[:800])
        sys.exit(1)

open('/tmp/hmbg_target', 'w').write(p)
print('hmBgRun injected into', p)
PY
[ -s /tmp/hmbg_target ] || { echo "ERROR: hmBgRun not injected"; exit 1; }
grep -q 'window.hmBgRun' "$(cat /tmp/hmbg_target)" || { echo "ERROR: hmBgRun not injected"; exit 1; }

# ---------- 5) رقم إصدار يزيد مع كل Build (عشان التحديث فوق النسخة القديمة ما يترفضش) ----------
G=android/app/build.gradle
VC=$(date +%s)
VN="1.0.${GITHUB_RUN_NUMBER:-0}"
if grep -qE 'versionCode[ =]+[0-9]+' $G; then
  sed -i -E "s/versionCode[ =]+[0-9]+/versionCode $VC/; s/versionName[ =]+\"[^\"]*\"/versionName \"$VN\"/" $G
  grep -n 'versionCode\|versionName' $G
else
  echo "::warning::versionCode not found in build.gradle"
fi
echo "Voice overlay setup OK"
