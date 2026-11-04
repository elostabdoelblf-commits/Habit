#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
notif_apply.py  —  يركّب إضافة الإشعارات (HabitNotif) داخل مشروع أندرويد الخاص بـ Capacitor.

يشتغل في خطوة الـ workflow بعد  `npx cap add android` / `npx cap sync android`
وقبل بناء الـ APK (gradlew assembleDebug/Release):

    - name: Install HabitNotif plugin
      run: python3 notif_apply.py

ماذا يفعل (وكلها آمنة لو اتشغّل أكتر من مرة):
  1) يكتب ملفات Java: HabitNotifPlugin / HabitNotifCore / HabitAlarmReceiver /
     HabitActionReceiver / HabitBootReceiver في نفس باكدج MainActivity.
  2) يضيف الصلاحيات والـ receivers في AndroidManifest.xml.
  3) يضيف أيقونة الإشعار res/drawable/ic_stat_hm.xml.
  4) يسجّل الإضافة في MainActivity (registerPlugin).
"""
import os, re, sys, json, glob

ROOT = os.getcwd()
ANDROID = os.path.join(ROOT, "android")
MAIN = os.path.join(ANDROID, "app", "src", "main")
MANIFEST = os.path.join(MAIN, "AndroidManifest.xml")


def die(msg):
    print("❌ notif_apply: " + msg)
    sys.exit(1)


def read(p):
    with open(p, "r", encoding="utf-8") as f:
        return f.read()


def write(p, s):
    os.makedirs(os.path.dirname(p), exist_ok=True)
    with open(p, "w", encoding="utf-8", newline="\n") as f:
        f.write(s)


if not os.path.isfile(MANIFEST):
    die("مش لاقي android/app/src/main/AndroidManifest.xml — شغّل السكربت بعد npx cap add android")

# ---------------------------------------------------------------- package / MainActivity
java_root = os.path.join(MAIN, "java")
main_activity = None
for p in glob.glob(os.path.join(java_root, "**", "MainActivity.java"), recursive=True):
    main_activity = p
    break

pkg = None
if main_activity:
    m = re.search(r"^\s*package\s+([\w.]+)\s*;", read(main_activity), re.M)
    if m:
        pkg = m.group(1)

if not pkg:
    app_id = None
    try:
        app_id = json.loads(read(os.path.join(ROOT, "capacitor.config.json"))).get("appId")
    except Exception:
        pass
    if not app_id:
        m = re.search(r'package\s*=\s*"([\w.]+)"', read(MANIFEST))
        app_id = m.group(1) if m else None
    if not app_id:
        for g in glob.glob(os.path.join(ANDROID, "app", "build.gradle*")):
            m = re.search(r'(?:namespace|applicationId)\s*=?\s*["\']([\w.]+)["\']', read(g))
            if m:
                app_id = m.group(1)
                break
    if not app_id:
        die("مش قادر أعرف اسم الباكدج (appId)")
    pkg = app_id

pkg_dir = os.path.join(java_root, *pkg.split("."))
print("📦 package =", pkg)

# ---------------------------------------------------------------- Java sources
CORE = r'''package __PKG__;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Color;
import android.os.Build;

import androidx.core.app.NotificationCompat;
import androidx.core.app.NotificationManagerCompat;

import org.json.JSONArray;
import org.json.JSONObject;

public class HabitNotifCore {
    static final String PREFS = "hm_notif";
    static final String CH_HABIT = "hm_habits_v2";
    static final String CH_CARD = "hm_card_v2";
    static final int CARD_ID = 777001;
    static final Object LOCK = new Object();

    static SharedPreferences sp(Context c) {
        return c.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
    }

    static int pf() {
        return Build.VERSION.SDK_INT >= 23 ? PendingIntent.FLAG_IMMUTABLE : 0;
    }

    static int smallIcon(Context c) {
        int id = c.getResources().getIdentifier("ic_stat_hm", "drawable", c.getPackageName());
        return id != 0 ? id : c.getApplicationInfo().icon;
    }

    static int color(String s, int def) {
        try {
            return Color.parseColor(s);
        } catch (Throwable t) {
            return def;
        }
    }

    static void ensureChannels(Context c) {
        if (Build.VERSION.SDK_INT < 26) return;
        try {
            NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
            NotificationChannel a = new NotificationChannel(CH_HABIT, "تذكير العادات", NotificationManager.IMPORTANCE_HIGH);
            a.setDescription("تنبيهات العادات وملخص الصباح والمراجعة");
            a.enableVibration(true);
            a.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
            nm.createNotificationChannel(a);
            NotificationChannel b = new NotificationChannel(CH_CARD, "بطاقة التقدم", NotificationManager.IMPORTANCE_LOW);
            b.setDescription("بطاقة ثابتة بتقدّمك اليوم");
            b.setShowBadge(false);
            b.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
            nm.createNotificationChannel(b);
        } catch (Throwable t) {
        }
    }

    static PendingIntent openApp(Context c) {
        Intent i = c.getPackageManager().getLaunchIntentForPackage(c.getPackageName());
        if (i == null) i = new Intent();
        i.addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP);
        return PendingIntent.getActivity(c, 1, i, PendingIntent.FLAG_UPDATE_CURRENT | pf());
    }

    static PendingIntent actionPi(Context c, String act, String hid, String date, int nid, String item) {
        Intent i = new Intent(c, HabitActionReceiver.class);
        i.setAction("hm.act." + act + "." + nid + "." + hid);
        i.putExtra("act", act);
        i.putExtra("hid", hid);
        i.putExtra("date", date);
        i.putExtra("nid", nid);
        i.putExtra("item", item == null ? "" : item);
        int rc = (act + "|" + nid + "|" + hid).hashCode();
        return PendingIntent.getBroadcast(c, rc, i, PendingIntent.FLAG_UPDATE_CURRENT | pf());
    }

    static int nidOf(String id) {
        return 1000 + Math.abs(id.hashCode() % 700000);
    }

    /* ---------------- الطابور وعلامات "تم" ---------------- */
    static void queue(Context c, String act, String hid, String date) {
        synchronized (LOCK) {
            try {
                SharedPreferences p = sp(c);
                JSONArray q = new JSONArray(p.getString("queue", "[]"));
                JSONObject o = new JSONObject();
                o.put("act", act);
                o.put("hid", hid);
                o.put("date", date);
                q.put(o);
                JSONArray d = new JSONArray(p.getString("doneKeys", "[]"));
                d.put(hid + "|" + date);
                p.edit().putString("queue", q.toString()).putString("doneKeys", d.toString()).apply();
            } catch (Throwable t) {
            }
        }
    }

    static boolean isDone(Context c, String key) {
        synchronized (LOCK) {
            try {
                JSONArray d = new JSONArray(sp(c).getString("doneKeys", "[]"));
                for (int i = 0; i < d.length(); i++) if (key.equals(d.optString(i))) return true;
            } catch (Throwable t) {
            }
            return false;
        }
    }

    static JSONArray drain(Context c) {
        synchronized (LOCK) {
            JSONArray q = new JSONArray();
            try {
                SharedPreferences p = sp(c);
                q = new JSONArray(p.getString("queue", "[]"));
                p.edit().putString("queue", "[]").putString("doneKeys", "[]").apply();
            } catch (Throwable t) {
            }
            return q;
        }
    }

    /* ---------------- إشعار عادة ---------------- */
    static void showHabit(Context c, JSONObject it) {
        try {
            ensureChannels(c);
            String id = it.optString("id", "x");
            String hid = it.optString("hid", "");
            String date = it.optString("date", "");
            boolean gen = it.optInt("gen", 0) == 1 || hid.length() == 0;
            if (!gen && isDone(c, hid + "|" + date)) return;
            int nid = nidOf(id);
            String title = it.optString("title", "HABIT MENTALITY");
            String body = it.optString("body", "حان وقت التنفيذ");
            int col = color(it.optString("color", "#06b6d4"), 0xFF06B6D4);

            NotificationCompat.Builder b = new NotificationCompat.Builder(c, CH_HABIT)
                    .setSmallIcon(smallIcon(c))
                    .setContentTitle(title)
                    .setContentText(body)
                    .setStyle(new NotificationCompat.BigTextStyle().bigText(body))
                    .setColor(col)
                    .setAutoCancel(true)
                    .setPriority(NotificationCompat.PRIORITY_HIGH)
                    .setCategory(NotificationCompat.CATEGORY_REMINDER)
                    .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
                    .setDefaults(Notification.DEFAULT_ALL)
                    .setContentIntent(openApp(c));
            if (!gen) {
                String raw = it.toString();
                b.addAction(0, "✅ تم", actionPi(c, "done", hid, date, nid, raw));
                b.addAction(0, "⏰ تأجيل", actionPi(c, "snooze", hid, date, nid, raw));
                b.addAction(0, "⏭ تخطي", actionPi(c, "skip", hid, date, nid, raw));
            }
            NotificationManagerCompat.from(c).notify(nid, b.build());
        } catch (Throwable t) {
        }
    }

    /* ---------------- الجدولة ---------------- */
    static PendingIntent alarmPi(Context c, String id, String item) {
        Intent i = new Intent(c, HabitAlarmReceiver.class);
        i.setAction("hm.alarm." + id);
        if (item != null) i.putExtra("item", item);
        return PendingIntent.getBroadcast(c, id.hashCode(), i, PendingIntent.FLAG_UPDATE_CURRENT | pf());
    }

    static void schedule(Context c, String id, long ts, String item) {
        try {
            AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
            PendingIntent pi = alarmPi(c, id, item);
            boolean exact = true;
            if (Build.VERSION.SDK_INT >= 31) {
                try {
                    exact = am.canScheduleExactAlarms();
                } catch (Throwable t) {
                    exact = false;
                }
            }
            if (exact) {
                try {
                    if (Build.VERSION.SDK_INT >= 23) am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, ts, pi);
                    else am.setExact(AlarmManager.RTC_WAKEUP, ts, pi);
                    return;
                } catch (SecurityException se) {
                }
            }
            if (Build.VERSION.SDK_INT >= 23) am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, ts, pi);
            else am.set(AlarmManager.RTC_WAKEUP, ts, pi);
        } catch (Throwable t) {
        }
    }

    static void cancelScheduled(Context c) {
        try {
            AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
            JSONArray ids = new JSONArray(sp(c).getString("sched", "[]"));
            for (int i = 0; i < ids.length(); i++) {
                PendingIntent pi = alarmPi(c, ids.optString(i), null);
                am.cancel(pi);
                pi.cancel();
            }
        } catch (Throwable t) {
        }
    }

    static void applyPlan(Context c) {
        synchronized (LOCK) {
            try {
                cancelScheduled(c);
                SharedPreferences p = sp(c);
                p.edit().putString("sched", "[]").apply();
                if (!p.getBoolean("enabled", true)) return;
                JSONArray plan = new JSONArray(p.getString("plan", "[]"));
                long now = System.currentTimeMillis();
                JSONArray ids = new JSONArray();
                for (int i = 0; i < plan.length(); i++) {
                    JSONObject it = plan.optJSONObject(i);
                    if (it == null) continue;
                    long ts = it.optLong("ts", 0);
                    String id = it.optString("id", "");
                    if (id.length() == 0 || ts <= now + 1000) continue;
                    schedule(c, id, ts, it.toString());
                    ids.put(id);
                }
                p.edit().putString("sched", ids.toString()).apply();
            } catch (Throwable t) {
            }
        }
    }

    static void snooze(Context c, String itemJson, int minutes) {
        try {
            JSONObject it = new JSONObject(itemJson);
            long ts = System.currentTimeMillis() + Math.max(1, minutes) * 60000L;
            String id = "sn:" + System.currentTimeMillis() + ":" + it.optString("id", "x");
            it.put("id", id);
            it.put("ts", ts);
            schedule(c, id, ts, it.toString());
        } catch (Throwable t) {
        }
    }

    /* ---------------- بطاقة شاشة القفل ---------------- */
    static void updateCard(Context c) {
        try {
            SharedPreferences p = sp(c);
            NotificationManagerCompat nm = NotificationManagerCompat.from(c);
            if (!p.getBoolean("enabled", true) || !p.getBoolean("lock", true)) {
                nm.cancel(CARD_ID);
                return;
            }
            String cs = p.getString("card", "");
            if (cs.length() == 0) {
                nm.cancel(CARD_ID);
                return;
            }
            JSONObject cd = new JSONObject(cs);
            ensureChannels(c);
            int pct = Math.max(0, Math.min(100, cd.optInt("pct", 0)));
            String headline = cd.optString("headline", "");
            StringBuilder sb = new StringBuilder();
            sb.append(headline);
            String sum = cd.optString("summary", "");
            if (sum.length() > 0) sb.append("\n").append(sum);
            String cmp = cd.optString("compare", "");
            if (cmp.length() > 0) sb.append("\n").append(cmp);
            JSONArray nx = cd.optJSONArray("next");
            if (nx != null) {
                for (int i = 0; i < nx.length() && i < 5; i++) {
                    JSONObject o = nx.optJSONObject(i);
                    if (o == null) continue;
                    String t = o.optString("t", "");
                    sb.append("\n").append(o.optBoolean("late", false) ? "⚠️ " : "▫️ ")
                            .append(o.optString("name", ""))
                            .append(t.length() > 0 ? " · " + t : "");
                }
            }
            JSONArray dn = cd.optJSONArray("doneList");
            if (dn != null && dn.length() > 0) {
                StringBuilder ds = new StringBuilder();
                for (int i = 0; i < dn.length() && i < 3; i++) {
                    JSONObject o = dn.optJSONObject(i);
                    if (o == null) continue;
                    if (ds.length() > 0) ds.append("، ");
                    ds.append(o.optString("name", ""));
                }
                if (ds.length() > 0) sb.append("\n✅ ").append(ds);
            }
            String big = sb.toString();
            NotificationCompat.Builder b = new NotificationCompat.Builder(c, CH_CARD)
                    .setSmallIcon(smallIcon(c))
                    .setContentTitle(cd.optString("title", "HABIT MENTALITY") + "  ·  " + cd.optString("sub", ""))
                    .setContentText(headline)
                    .setStyle(new NotificationCompat.BigTextStyle().bigText(big))
                    .setColor(color(cd.optString("color", "#34d399"), 0xFF34D399))
                    .setProgress(100, pct, false)
                    .setOngoing(true)
                    .setOnlyAlertOnce(true)
                    .setShowWhen(false)
                    .setPriority(NotificationCompat.PRIORITY_LOW)
                    .setCategory(NotificationCompat.CATEGORY_STATUS)
                    .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
                    .setContentIntent(openApp(c));
            if (nx != null && nx.length() > 0) {
                JSONObject f = nx.optJSONObject(0);
                if (f != null && f.optString("id", "").length() > 0) {
                    b.addAction(0, "✅ تم: " + f.optString("name", ""),
                            actionPi(c, "done", f.optString("id"), cd.optString("date", ""), CARD_ID, ""));
                }
            }
            nm.notify(CARD_ID, b.build());
        } catch (Throwable t) {
        }
    }

    static void patchCard(Context c, String hid, String act) {
        synchronized (LOCK) {
            try {
                SharedPreferences p = sp(c);
                String cs = p.getString("card", "");
                if (cs.length() == 0) return;
                JSONObject cd = new JSONObject(cs);
                JSONArray nx = cd.optJSONArray("next");
                if (nx == null) return;
                JSONArray out = new JSONArray();
                boolean found = false;
                for (int i = 0; i < nx.length(); i++) {
                    JSONObject o = nx.optJSONObject(i);
                    if (o == null) continue;
                    if (!found && hid.equals(o.optString("id", ""))) {
                        found = true;
                        continue;
                    }
                    out.put(o);
                }
                if (!found) return;
                int due = cd.optInt("due", 0), done = cd.optInt("done", 0);
                if ("done".equals(act)) done++;
                else due = Math.max(0, due - 1);
                int left = Math.max(0, due - done);
                int pct = due > 0 ? Math.min(100, Math.round(done * 100f / due)) : 0;
                String n0 = out.length() > 0 ? out.getJSONObject(0).optString("name", "") : "";
                cd.put("next", out);
                cd.put("done", done);
                cd.put("due", due);
                cd.put("left", left);
                cd.put("pct", pct);
                cd.put("sub", done + "/" + due + " · " + pct + "%");
                cd.put("headline", left == 0 ? "🏆 يوم مثالي — أنجزت كل شيء"
                        : "🔥 كمّل — باقي " + left + (n0.length() > 0 ? " · التالي: " + n0 : ""));
                cd.put("summary", n0.length() > 0 ? "⏭ التالي: " + n0 : "✅ لا شيء متبقٍ اليوم");
                cd.put("compare", "");
                p.edit().putString("card", cd.toString()).apply();
            } catch (Throwable t) {
            }
        }
    }
}
'''

PLUGIN = r'''package __PKG__;

import android.Manifest;
import android.app.NotificationManager;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;

import androidx.core.app.NotificationManagerCompat;

import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;

import org.json.JSONObject;

@CapacitorPlugin(
        name = "HabitNotif",
        permissions = {
                @Permission(strings = {"android.permission.POST_NOTIFICATIONS"}, alias = "notifications")
        }
)
public class HabitNotifPlugin extends Plugin {
    static HabitNotifPlugin inst;

    @Override
    public void load() {
        inst = this;
        HabitNotifCore.ensureChannels(getContext());
    }

    /** يُستدعى من الـ receivers لما المستخدم يضغط زر في الإشعار والتطبيق مفتوح */
    static void emit() {
        try {
            if (inst != null) inst.notifyListeners("action", new JSObject());
        } catch (Throwable t) {
        }
    }

    private boolean enabledNow() {
        return NotificationManagerCompat.from(getContext()).areNotificationsEnabled();
    }

    @PluginMethod
    public void sync(PluginCall call) {
        try {
            Context c = getContext();
            JSArray items = call.getArray("items");
            JSObject card = call.getObject("card");
            Boolean en = call.getBoolean("enabled", true);
            Boolean lk = call.getBoolean("lock", true);
            Integer sz = call.getInt("snooze", 10);
            HabitNotifCore.sp(c).edit()
                    .putString("plan", items == null ? "[]" : items.toString())
                    .putString("card", card == null ? "" : card.toString())
                    .putBoolean("enabled", en == null ? true : en)
                    .putBoolean("lock", lk == null ? true : lk)
                    .putInt("snooze", sz == null ? 10 : sz)
                    .apply();
            HabitNotifCore.ensureChannels(c);
            HabitNotifCore.applyPlan(c);
            HabitNotifCore.updateCard(c);
            JSObject r = new JSObject();
            r.put("ok", true);
            r.put("allowed", enabledNow());
            call.resolve(r);
        } catch (Throwable t) {
            call.reject("sync failed: " + t.getMessage());
        }
    }

    @PluginMethod
    public void drain(PluginCall call) {
        try {
            JSObject r = new JSObject();
            r.put("actions", new JSArray(HabitNotifCore.drain(getContext()).toString()));
            call.resolve(r);
        } catch (Throwable t) {
            JSObject r = new JSObject();
            call.resolve(r);
        }
    }

    @PluginMethod
    public void requestPermission(PluginCall call) {
        try {
            if (Build.VERSION.SDK_INT < 33) {
                JSObject r = new JSObject();
                r.put("granted", enabledNow());
                call.resolve(r);
                return;
            }
            if (getPermissionState("notifications") == PermissionState.GRANTED) {
                JSObject r = new JSObject();
                r.put("granted", true);
                call.resolve(r);
                return;
            }
            requestPermissionForAlias("notifications", call, "permCb");
        } catch (Throwable t) {
            call.reject("permission failed: " + t.getMessage());
        }
    }

    @PermissionCallback
    private void permCb(PluginCall call) {
        JSObject r = new JSObject();
        r.put("granted", getPermissionState("notifications") == PermissionState.GRANTED);
        call.resolve(r);
    }

    @PluginMethod
    public void openExactAlarmSettings(PluginCall call) {
        try {
            Context c = getContext();
            if (Build.VERSION.SDK_INT >= 31) {
                Intent i = new Intent(Settings.ACTION_REQUEST_SCHEDULE_EXACT_ALARM);
                i.setData(Uri.parse("package:" + c.getPackageName()));
                i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                c.startActivity(i);
            }
            call.resolve();
        } catch (Throwable t) {
            try {
                Intent i = new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS);
                i.setData(Uri.parse("package:" + getContext().getPackageName()));
                i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                getContext().startActivity(i);
                call.resolve();
            } catch (Throwable t2) {
                call.reject("settings failed");
            }
        }
    }

    @PluginMethod
    public void test(PluginCall call) {
        try {
            Context c = getContext();
            if (!enabledNow()) {
                call.reject("الإشعارات مقفولة — اضغط «السماح بالإشعارات» أو فعّلها من إعدادات الموبايل");
                return;
            }
            String hid = call.getString("hid", "");
            JSONObject it = new JSONObject();
            it.put("id", "test|" + System.currentTimeMillis());
            it.put("hid", hid == null ? "" : hid);
            it.put("date", call.getString("date", ""));
            it.put("title", call.getString("title", "تجربة"));
            it.put("body", call.getString("body", "إشعار تجريبي"));
            it.put("color", "#06b6d4");
            it.put("gen", (hid == null || hid.length() == 0) ? 1 : 0);
            HabitNotifCore.showHabit(c, it);
            HabitNotifCore.updateCard(c);
            call.resolve();
        } catch (Throwable t) {
            call.reject("test failed: " + t.getMessage());
        }
    }
}
'''

ALARM_RX = r'''package __PKG__;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

import org.json.JSONObject;

public class HabitAlarmReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context c, Intent i) {
        try {
            if (!HabitNotifCore.sp(c).getBoolean("enabled", true)) return;
            String s = i.getStringExtra("item");
            if (s == null || s.length() == 0) return;
            HabitNotifCore.showHabit(c, new JSONObject(s));
        } catch (Throwable t) {
        }
    }
}
'''

ACTION_RX = r'''package __PKG__;

import android.app.NotificationManager;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

public class HabitActionReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context c, Intent i) {
        try {
            String act = i.getStringExtra("act");
            String hid = i.getStringExtra("hid");
            String date = i.getStringExtra("date");
            String item = i.getStringExtra("item");
            int nid = i.getIntExtra("nid", -1);
            if (act == null) return;
            if (hid == null) hid = "";
            if (date == null) date = "";

            if (nid != HabitNotifCore.CARD_ID && nid > 0) {
                NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
                nm.cancel(nid);
            }

            if ("snooze".equals(act)) {
                int mins = HabitNotifCore.sp(c).getInt("snooze", 10);
                if (item != null && item.length() > 0) HabitNotifCore.snooze(c, item, mins);
                return;
            }

            if ("done".equals(act) || "skip".equals(act)) {
                HabitNotifCore.queue(c, act, hid, date);
                HabitNotifCore.patchCard(c, hid, act);
                HabitNotifCore.updateCard(c);
                HabitNotifPlugin.emit();
            }
        } catch (Throwable t) {
        }
    }
}
'''

BOOT_RX = r'''package __PKG__;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

public class HabitBootReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context c, Intent i) {
        try {
            HabitNotifCore.ensureChannels(c);
            HabitNotifCore.applyPlan(c);
            HabitNotifCore.updateCard(c);
        } catch (Throwable t) {
        }
    }
}
'''

ICON = '''<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="24dp"
    android:height="24dp"
    android:viewportWidth="24"
    android:viewportHeight="24">
    <path
        android:fillColor="#FFFFFFFF"
        android:pathData="M12,22c1.1,0 2,-0.9 2,-2h-4c0,1.1 0.9,2 2,2zM18,16v-5c0,-3.07 -1.63,-5.64 -4.5,-6.32V4c0,-0.83 -0.67,-1.5 -1.5,-1.5s-1.5,0.67 -1.5,1.5v0.68C7.64,5.36 6,7.92 6,11v5l-2,2v1h16v-1l-2,-2z" />
</vector>
'''

files = {
    "HabitNotifCore.java": CORE,
    "HabitNotifPlugin.java": PLUGIN,
    "HabitAlarmReceiver.java": ALARM_RX,
    "HabitActionReceiver.java": ACTION_RX,
    "HabitBootReceiver.java": BOOT_RX,
}
for name, src in files.items():
    write(os.path.join(pkg_dir, name), src.replace("__PKG__", pkg))
    print("✅ wrote", name)

write(os.path.join(MAIN, "res", "drawable", "ic_stat_hm.xml"), ICON)
print("✅ wrote res/drawable/ic_stat_hm.xml")

# ---------------------------------------------------------------- manifest
man = read(MANIFEST)

perms = [
    "android.permission.POST_NOTIFICATIONS",
    "android.permission.SCHEDULE_EXACT_ALARM",
    "android.permission.RECEIVE_BOOT_COMPLETED",
    "android.permission.VIBRATE",
    "android.permission.WAKE_LOCK",
]
add_perm = ""
for p in perms:
    if p not in man:
        add_perm += '    <uses-permission android:name="%s" />\n' % p
if add_perm:
    man = re.sub(r"(\s*)<application", "\n" + add_perm.rstrip("\n") + r"\n\1<application", man, count=1)

if "HabitAlarmReceiver" not in man:
    recv = (
        '\n        <receiver android:name="%(p)s.HabitAlarmReceiver" android:exported="false" />\n'
        '        <receiver android:name="%(p)s.HabitActionReceiver" android:exported="false" />\n'
        '        <receiver android:name="%(p)s.HabitBootReceiver" android:exported="true">\n'
        '            <intent-filter>\n'
        '                <action android:name="android.intent.action.BOOT_COMPLETED" />\n'
        '                <action android:name="android.intent.action.MY_PACKAGE_REPLACED" />\n'
        '                <action android:name="android.intent.action.TIMEZONE_CHANGED" />\n'
        '                <action android:name="android.intent.action.TIME_SET" />\n'
        '            </intent-filter>\n'
        '        </receiver>\n    '
    ) % {"p": pkg}
    if "</application>" not in man:
        die("AndroidManifest.xml مفيهوش </application>")
    man = man.replace("</application>", recv + "</application>", 1)
write(MANIFEST, man)
print("✅ manifest patched")

# ---------------------------------------------------------------- MainActivity
REG = "registerPlugin(HabitNotifPlugin.class);"

if not main_activity:
    main_activity = os.path.join(pkg_dir, "MainActivity.java")
    write(main_activity, (
        "package %s;\n\n"
        "import android.os.Bundle;\n"
        "import com.getcapacitor.BridgeActivity;\n\n"
        "public class MainActivity extends BridgeActivity {\n"
        "    @Override\n"
        "    public void onCreate(Bundle savedInstanceState) {\n"
        "        registerPlugin(HabitNotifPlugin.class);\n"
        "        super.onCreate(savedInstanceState);\n"
        "    }\n"
        "}\n") % pkg)
    print("✅ created MainActivity.java")
else:
    ma = read(main_activity)
    if "HabitNotifPlugin" in ma:
        print("ℹ️ MainActivity already registers HabitNotifPlugin")
    else:
        if re.search(r"super\.onCreate\(", ma):
            ma = re.sub(r"([ \t]*)super\.onCreate\(", lambda m: m.group(1) + REG + "\n" + m.group(1) + "super.onCreate(", ma, count=1)
        else:
            body = (
                "\n    @Override\n"
                "    public void onCreate(Bundle savedInstanceState) {\n"
                "        " + REG + "\n"
                "        super.onCreate(savedInstanceState);\n"
                "    }\n"
            )
            m = re.search(r"extends\s+BridgeActivity\s*\{", ma)
            if not m:
                die("MainActivity.java شكله مختلف — ضيف السطر يدويًا: " + REG)
            ma = ma[:m.end()] + body + ma[m.end():]
            if "import android.os.Bundle;" not in ma:
                ma = re.sub(r"(package\s+[\w.]+\s*;)", r"\1\n\nimport android.os.Bundle;", ma, count=1)
        write(main_activity, ma)
        print("✅ MainActivity patched")

print("🎉 HabitNotif installed")
