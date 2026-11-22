#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
widget_apply.py — ويدجت الشاشة الرئيسية (اختياري). يعرض تقدّم اليوم والعادات التالية وزر «✅ تم» للعادة الأولى.
بيقرا نفس بيانات بطاقة شاشة القفل (SharedPreferences "hm_notif" / "card") ولا بيحتاج أي إضافة JS.
مقفول افتراضيًا: لازم HM_WIDGET=1 (في الـ workflow: متغيّر المستودع HM_WIDGET). التشغيل بعد notif_apply.py و notif_card_*:
    python3 widget_apply.py android
"""
import glob, os, re, sys

if os.environ.get("HM_WIDGET") != "1":
    print("widget_apply: HM_WIDGET!=1 — skipped")
    sys.exit(0)

ROOT = os.getcwd()
MAIN = os.path.join(ROOT, "android", "app", "src", "main")
MANIFEST = os.path.join(MAIN, "AndroidManifest.xml")


def die(m):
    print("❌ widget_apply: " + m)
    sys.exit(1)


def read(p):
    with open(p, "r", encoding="utf-8") as f:
        return f.read()


def write(p, s):
    os.makedirs(os.path.dirname(p), exist_ok=True)
    with open(p, "w", encoding="utf-8", newline="\n") as f:
        f.write(s)


if not os.path.isfile(MANIFEST):
    die("AndroidManifest.xml مش موجود — شغّله بعد npx cap add android")
ma = next(iter(glob.glob(os.path.join(MAIN, "java", "**", "MainActivity.java"), recursive=True)), None)
if not ma:
    die("MainActivity.java مش موجود")
m = re.search(r"^\s*package\s+([\w.]+)\s*;", read(ma), re.M)
if not m:
    die("مش قادر أقرا package")
pkg = m.group(1)
pkg_dir = os.path.dirname(ma)
if not os.path.isfile(os.path.join(pkg_dir, "HabitActionReceiver.java")) and "HabitActionReceiver" not in read(os.path.join(pkg_dir, "HabitNotifPlugin.java") if os.path.isfile(os.path.join(pkg_dir, "HabitNotifPlugin.java")) else ma) and not glob.glob(os.path.join(pkg_dir, "Habit*.java")):
    die("إضافة الإشعارات (notif_apply.py) لازم تتركّب الأول")

JAVA = r'''package %(p)s;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.os.Build;
import android.view.View;
import android.widget.RemoteViews;
import org.json.JSONArray;
import org.json.JSONObject;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;

/** ويدجت الشاشة الرئيسية — بيقرا بطاقة اليوم اللي التطبيق بيزامنها (hm_notif/card). */
public class HabitWidgetProvider extends AppWidgetProvider {
    static final String PREFS = "hm_notif";

    @Override
    public void onUpdate(Context c, AppWidgetManager m, int[] ids) {
        for (int id : ids) {
            try { m.updateAppWidget(id, build(c)); } catch (Throwable t) { }
        }
    }

    public static void refresh(Context c) {
        try {
            AppWidgetManager m = AppWidgetManager.getInstance(c);
            int[] ids = m.getAppWidgetIds(new ComponentName(c, HabitWidgetProvider.class));
            if (ids == null) return;
            for (int id : ids) m.updateAppWidget(id, build(c));
        } catch (Throwable t) { }
    }

    static int pf() { return Build.VERSION.SDK_INT >= 23 ? PendingIntent.FLAG_IMMUTABLE : 0; }

    static int rid(Context c, String n, String t) { return c.getResources().getIdentifier(n, t, c.getPackageName()); }

    static void hide(RemoteViews rv, Context c, String n) { rv.setViewVisibility(rid(c, n, "id"), View.GONE); }

    static RemoteViews build(Context c) {
        RemoteViews rv = new RemoteViews(c.getPackageName(), rid(c, "hm_widget", "layout"));
        Intent li = c.getPackageManager().getLaunchIntentForPackage(c.getPackageName());
        if (li == null) li = new Intent();
        rv.setOnClickPendingIntent(rid(c, "hm_w_root", "id"),
                PendingIntent.getActivity(c, 7, li, PendingIntent.FLAG_UPDATE_CURRENT | pf()));
        String head = "افتح التطبيق لعرض يومك";
        String title = "HABIT MENTALITY";
        int pct = 0;
        String[] rows = new String[3];
        String btn = null, bid = null, bdate = "";
        try {
            String cs = c.getSharedPreferences(PREFS, Context.MODE_PRIVATE).getString("card", "");
            if (cs.length() > 0) {
                JSONObject cd = new JSONObject(cs);
                String today = new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(new Date());
                String d = cd.optString("date", "");
                if (d.length() > 0 && !d.equals(today)) {
                    head = "افتح التطبيق لتحديث يوم النهارده";
                } else {
                    head = cd.optString("headline", head);
                    String sub = cd.optString("sub", "");
                    if (sub.length() > 0) title = title + "  ·  " + sub;
                    pct = Math.max(0, Math.min(100, cd.optInt("pct", 0)));
                    JSONArray nx = cd.optJSONArray("next");
                    if (nx != null) {
                        for (int i = 0; i < nx.length() && i < 3; i++) {
                            JSONObject o = nx.optJSONObject(i);
                            if (o == null) continue;
                            String t = o.optString("t", "");
                            rows[i] = (o.optBoolean("late", false) ? "⚠️ " : "▫️ ") + o.optString("name", "") + (t.length() > 0 ? " · " + t : "");
                            if (i == 0 && o.optString("id", "").length() > 0) {
                                bid = o.optString("id");
                                btn = "✅ تم: " + o.optString("name", "");
                                bdate = d;
                            }
                        }
                    }
                }
            }
        } catch (Throwable t) { }
        rv.setTextViewText(rid(c, "hm_w_title", "id"), title);
        rv.setTextViewText(rid(c, "hm_w_head", "id"), head);
        rv.setProgressBar(rid(c, "hm_w_prog", "id"), 100, pct, false);
        String[] ids = {"hm_w_n1", "hm_w_n2", "hm_w_n3"};
        for (int i = 0; i < 3; i++) {
            if (rows[i] == null) hide(rv, c, ids[i]);
            else { rv.setViewVisibility(rid(c, ids[i], "id"), View.VISIBLE); rv.setTextViewText(rid(c, ids[i], "id"), rows[i]); }
        }
        if (btn == null) hide(rv, c, "hm_w_btn");
        else {
            int bv = rid(c, "hm_w_btn", "id");
            rv.setViewVisibility(bv, View.VISIBLE);
            rv.setTextViewText(bv, btn);
            int nid = 777001;
            Intent i = new Intent(c, HabitActionReceiver.class);
            i.setAction("hm.act.done." + nid + "." + bid);
            i.putExtra("act", "done");
            i.putExtra("hid", bid);
            i.putExtra("date", bdate);
            i.putExtra("nid", nid);
            i.putExtra("item", "");
            int rc = ("done|" + nid + "|" + bid).hashCode();
            rv.setOnClickPendingIntent(bv, PendingIntent.getBroadcast(c, rc, i, PendingIntent.FLAG_UPDATE_CURRENT | pf()));
        }
        return rv;
    }
}
''' % {"p": pkg}

LAYOUT = '''<?xml version="1.0" encoding="utf-8"?>
<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:id="@+id/hm_w_root"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:orientation="vertical"
    android:padding="12dp"
    android:background="@drawable/hm_widget_bg">
    <TextView android:id="@+id/hm_w_title" android:layout_width="match_parent" android:layout_height="wrap_content"
        android:textSize="11sp" android:textColor="#9fb3bd" android:maxLines="1" android:text="HABIT MENTALITY" />
    <TextView android:id="@+id/hm_w_head" android:layout_width="match_parent" android:layout_height="wrap_content"
        android:textSize="14sp" android:textStyle="bold" android:textColor="#ffffff" android:maxLines="2" android:layout_marginTop="2dp" />
    <ProgressBar android:id="@+id/hm_w_prog" style="?android:attr/progressBarStyleHorizontal"
        android:layout_width="match_parent" android:layout_height="6dp" android:max="100" android:layout_marginTop="6dp" android:layout_marginBottom="6dp" />
    <TextView android:id="@+id/hm_w_n1" android:layout_width="match_parent" android:layout_height="wrap_content"
        android:textSize="12sp" android:textColor="#dbe7ec" android:maxLines="1" android:ellipsize="end" />
    <TextView android:id="@+id/hm_w_n2" android:layout_width="match_parent" android:layout_height="wrap_content"
        android:textSize="12sp" android:textColor="#dbe7ec" android:maxLines="1" android:ellipsize="end" />
    <TextView android:id="@+id/hm_w_n3" android:layout_width="match_parent" android:layout_height="wrap_content"
        android:textSize="12sp" android:textColor="#dbe7ec" android:maxLines="1" android:ellipsize="end" />
    <TextView android:id="@+id/hm_w_btn" android:layout_width="match_parent" android:layout_height="wrap_content"
        android:layout_marginTop="8dp" android:padding="8dp" android:gravity="center" android:textSize="13sp" android:textStyle="bold"
        android:textColor="#0b1a20" android:maxLines="1" android:ellipsize="end" android:background="@drawable/hm_widget_btn" />
</LinearLayout>
'''
BG = '''<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android" android:shape="rectangle">
    <solid android:color="#F012232B" />
    <corners android:radius="18dp" />
</shape>
'''
BTN = '''<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android" android:shape="rectangle">
    <solid android:color="#34d399" />
    <corners android:radius="12dp" />
</shape>
'''
INFO = '''<?xml version="1.0" encoding="utf-8"?>
<appwidget-provider xmlns:android="http://schemas.android.com/apk/res/android"
    android:minWidth="250dp"
    android:minHeight="110dp"
    android:updatePeriodMillis="1800000"
    android:initialLayout="@layout/hm_widget"
    android:resizeMode="horizontal|vertical"
    android:widgetCategory="home_screen" />
'''

write(os.path.join(pkg_dir, "HabitWidgetProvider.java"), JAVA)
write(os.path.join(MAIN, "res", "layout", "hm_widget.xml"), LAYOUT)
write(os.path.join(MAIN, "res", "drawable", "hm_widget_bg.xml"), BG)
write(os.path.join(MAIN, "res", "drawable", "hm_widget_btn.xml"), BTN)
write(os.path.join(MAIN, "res", "xml", "hm_widget_info.xml"), INFO)

# تحديث فوري للويدجت كل ما البطاقة تتحدّث (لو الدالة موجودة بنفس الشكل؛ غير كده الويدجت بيتحدّث كل 30 د ولما تفتح التطبيق)
core = os.path.join(pkg_dir, "HabitNotifCore.java")
if os.path.isfile(core):
    s = read(core)
    if "HabitWidgetProvider.refresh" not in s:
        s2, n = re.subn(r"(static void updateCard\(Context c\) \{)", r"\1\n        try { HabitWidgetProvider.refresh(c); } catch (Throwable t) { }", s, count=1)
        if n:
            write(core, s2)
            print("✅ updateCard → widget refresh")
        else:
            print("ℹ️ updateCard مش بنفس الشكل — الويدجت هيتحدّث دوريًا بس")

man = read(MANIFEST)
if "HabitWidgetProvider" not in man:
    recv = (
        '\n        <receiver android:name="%s.HabitWidgetProvider" android:exported="true" android:label="Habit Mentality">\n'
        '            <intent-filter>\n'
        '                <action android:name="android.appwidget.action.APPWIDGET_UPDATE" />\n'
        '            </intent-filter>\n'
        '            <meta-data android:name="android.appwidget.provider" android:resource="@xml/hm_widget_info" />\n'
        '        </receiver>\n    ' % pkg
    )
    if "</application>" not in man:
        die("AndroidManifest.xml مفيهوش </application>")
    write(MANIFEST, man.replace("</application>", recv + "</application>", 1))
print("✅ widget installed (pkg %s)" % pkg)
