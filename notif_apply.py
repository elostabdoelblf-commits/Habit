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
  3) يضيف أيقونة الإشعار res/drawable/ic_stat_hm.xml (أيقونة دماغ 🧠).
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
import android.view.View;
import android.widget.RemoteViews;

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

    /** الأيقونة الكبيرة الملوّنة (تصميم التطبيق) — من res/drawable-nodpi/hm_large.png */
    static android.graphics.Bitmap large(Context c) {
        try {
            int id = c.getResources().getIdentifier("hm_large", "drawable", c.getPackageName());
            if (id == 0) return null;
            return android.graphics.BitmapFactory.decodeResource(c.getResources(), id);
        } catch (Throwable t) {
            return null;
        }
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
            int col = color(it.optString("color", "#F59E0B"), 0xFFF59E0B);

            NotificationCompat.Builder b = new NotificationCompat.Builder(c, CH_HABIT)
                    .setSmallIcon(smallIcon(c))
                    .setLargeIcon(large(c))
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
                b.addAction(0, "❌ لم أنفذ", actionPi(c, "fail", hid, date, nid, raw));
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
                for (int i = 0; i < nx.length() && i < 40; i++) {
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
                for (int i = 0; i < dn.length() && i < 8; i++) {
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
                    .setLargeIcon(large(c))
                    .setContentTitle(cd.optString("title", "HABIT MENTALITY") + "  ·  " + cd.optString("sub", ""))
                    .setContentText(headline)
                    .setColor(color(cd.optString("color", "#34d399"), 0xFF34D399))
                    .setProgress(100, pct, false)
                    .setOngoing(true)
                    .setOnlyAlertOnce(true)
                    .setShowWhen(false)
                    .setPriority(NotificationCompat.PRIORITY_LOW)
                    .setCategory(NotificationCompat.CATEGORY_STATUS)
                    .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
                    .setContentIntent(openApp(c));
            boolean rich = false;
            try {
                rich = applyRows(c, b, cd, nx, headline, pct);
            } catch (Throwable t2) {
                rich = false;
            }
            if (!rich) {
                b.setStyle(new NotificationCompat.BigTextStyle().bigText(big));
                if (nx != null && nx.length() > 0) {
                    JSONObject f = nx.optJSONObject(0);
                    if (f != null && f.optString("id", "").length() > 0) {
                        b.addAction(0, "✅ تم: " + f.optString("name", ""),
                                actionPi(c, "done", f.optString("id"), cd.optString("date", ""), CARD_ID, ""));
                    }
                }
            }
            nm.notify(CARD_ID, b.build());
        } catch (Throwable t) {
        }
    }

    static int rid(Context c, String n, String type) {
        return c.getResources().getIdentifier(n, type, c.getPackageName());
    }

    /* صفوف العادات داخل الإشعار: كل عادة ومعاها زرّا ✓ (تم) و ✗ (لم أنفذ) — بدون إشعارات منفصلة */
    static boolean applyRows(Context c, NotificationCompat.Builder b, JSONObject cd, JSONArray nx, String headline, int pct) {
        int lay = rid(c, "hm_card_big", "layout");
        if (lay == 0) return false;
        RemoteViews big = new RemoteViews(c.getPackageName(), lay);
        big.setTextViewText(rid(c, "hm_cb_title", "id"), cd.optString("title", "HABIT MENTALITY") + "  ·  " + cd.optString("sub", ""));
        big.setProgressBar(rid(c, "hm_cb_pb", "id"), 100, pct, false);
        String date = cd.optString("date", "");
        int total = nx == null ? 0 : Math.min(40, nx.length());
        int per = 5;
        int pages = Math.max(1, (total + per - 1) / per);
        int page = Math.max(0, Math.min(sp(c).getInt("cpage", 0), pages - 1));
        for (int i = 0; i < per; i++) {
            int row = rid(c, "hm_cb_r" + i, "id");
            int idx = page * per + i;
            JSONObject o = (nx != null && idx < total) ? nx.optJSONObject(idx) : null;
            String hid = o == null ? "" : o.optString("id", "");
            if (o == null || hid.length() == 0) {
                big.setViewVisibility(row, View.GONE);
                continue;
            }
            String t = o.optString("t", "");
            big.setViewVisibility(row, View.VISIBLE);
            big.setTextViewText(rid(c, "hm_cb_n" + i, "id"), (o.optBoolean("late", false) ? "⚠️ " : "") + o.optString("name", "") + (t.length() > 0 ? " · " + t : ""));
            big.setOnClickPendingIntent(rid(c, "hm_cb_ok" + i, "id"), actionPi(c, "done", hid, date, CARD_ID, ""));
            big.setOnClickPendingIntent(rid(c, "hm_cb_no" + i, "id"), actionPi(c, "fail", hid, date, CARD_ID, ""));
        }
        int pg = rid(c, "hm_cb_page", "id");
        if (pages > 1) {
            big.setViewVisibility(pg, View.VISIBLE);
            big.setTextViewText(pg, "◀ " + (page + 1) + "/" + pages + "  (" + total + ")");
            big.setOnClickPendingIntent(pg, actionPi(c, "page", "pg", date, CARD_ID, ""));
        } else {
            big.setViewVisibility(pg, View.GONE);
        }
        int dl = rid(c, "hm_cb_done", "id");
        JSONArray dn = cd.optJSONArray("doneList");
        StringBuilder ds = new StringBuilder();
        if (dn != null) {
            for (int i = 0; i < dn.length() && i < 8; i++) {
                JSONObject o = dn.optJSONObject(i);
                if (o == null) continue;
                if (ds.length() > 0) ds.append("، ");
                ds.append(o.optString("name", ""));
            }
        }
        if (ds.length() > 0) {
            big.setViewVisibility(dl, View.VISIBLE);
            big.setTextViewText(dl, "✅ " + cd.optInt("done", 0) + " · " + ds);
        } else {
            big.setViewVisibility(dl, View.INVISIBLE);
        }
        b.setStyle(new NotificationCompat.DecoratedCustomViewStyle());
        b.setCustomBigContentView(big);
        return true;
    }

    static void nextPage(Context c) {
        try {
            SharedPreferences p = sp(c);
            JSONObject cd = new JSONObject(p.getString("card", "{}"));
            JSONArray nx = cd.optJSONArray("next");
            int total = nx == null ? 0 : Math.min(40, nx.length());
            int pages = Math.max(1, (total + 4) / 5);
            p.edit().putInt("cpage", (p.getInt("cpage", 0) + 1) % pages).apply();
        } catch (Throwable t) {
        }
        updateCard(c);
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
                boolean found = false, partial = false, fxHit = false;
                for (int i = 0; i < nx.length(); i++) {
                    JSONObject o = nx.optJSONObject(i);
                    if (o == null) continue;
                    if (!found && hid.equals(o.optString("id", ""))) {
                        found = true;
                        fxHit = o.optInt("fx", 0) == 1;
                        /* عادة عدّادية (مثل كوب ماء 3/8): الضغطة = +1 وتفضل في القائمة لحد ما توصل للهدف */
                        int nn = o.optInt("nn", 0), cn = o.optInt("cn", 0);
                        if ("done".equals(act) && nn > 1 && cn + 1 < nn) {
                            JSONObject o2 = new JSONObject(o.toString());
                            String base = o.optString("bs", o.optString("name", ""));
                            o2.put("cn", cn + 1);
                            o2.put("name", base + " (" + (cn + 1) + "/" + nn + ")");
                            out.put(o2);
                            partial = true;
                        }
                        continue;
                    }
                    out.put(o);
                }
                if (!found) return;
                if (partial) {
                    cd.put("next", out);
                    p.edit().putString("card", cd.toString()).apply();
                    return;
                }
                String doneName = "";
                try { for (int i = 0; i < nx.length(); i++) { JSONObject o = nx.optJSONObject(i); if (o != null && hid.equals(o.optString("id", ""))) { doneName = o.optString("name", ""); break; } } } catch (Throwable ignored) { }
                int due = cd.optInt("due", 0), done = cd.optInt("done", 0);
                /* عادة مرنة (أسبوعية/شهرية) مش محسوبة في due: لما تنجزها بتدخل في العدّ، وتجاهلها ما بيغيّرش شيء */
                if ("done".equals(act)) { done++; if (fxHit) due++; }
                else if (!fxHit) due = Math.max(0, due - 1);
                int left = Math.max(0, due - done);
                int pct = due > 0 ? Math.min(100, Math.round(done * 100f / due)) : 0;
                String n0 = out.length() > 0 ? out.getJSONObject(0).optString("name", "") : "";
                cd.put("next", out);
                cd.put("done", done);
                cd.put("due", due);
                cd.put("left", left);
                cd.put("pct", pct);
                int stk = cd.optInt("streak", 0);
                cd.put("sub", done + "/" + due + " · " + pct + "%" + (stk >= 2 ? " · 🔥" + stk : ""));
                /* نفس عتبات النص في 154-hm-notif-v1.js: النغمة واللون والعنوان بيتغيّروا فورًا من غير فتح التطبيق */
                int hr = java.util.Calendar.getInstance().get(java.util.Calendar.HOUR_OF_DAY);
                String tone = due == 0 ? "idle" : pct >= 100 ? "done" : (hr >= 20 && left > 0 && pct < 50) ? "urgent" : pct >= 60 ? "good" : pct >= 30 ? "mid" : "low";
                String nxt = n0.length() > 0 ? " · التالي: " + n0 : "";
                String hl;
                if ("done".equals(tone)) hl = "🏆 يوم مثالي — أنجزت كل شيء" + (stk >= 2 ? " · 🔥 " + stk + " يوم متتالي" : "");
                else if ("good".equals(tone)) hl = "🔥 قربت جدًا — باقي " + left + nxt;
                else if ("mid".equals(tone)) hl = "💪 كمّل — باقي " + left + nxt;
                else if ("urgent".equals(tone)) hl = "🚨 الوقت يداهمك — باقي " + left + " · نفّذ النسخة الدنيا";
                else hl = (hr < 12 ? "🌅 يومك لسه في أوله — باقي " : "⏰ لسه أمامك — باقي ") + left + (n0.length() > 0 ? " · ابدأ بـ " + n0 : "");
                String clr = "done".equals(tone) || "good".equals(tone) ? "#34d399" : "mid".equals(tone) ? "#fbbf24" : "urgent".equals(tone) ? "#ef4444" : "idle".equals(tone) ? "#64748b" : "#f97316";
                cd.put("tone", tone);
                cd.put("color", clr);
                cd.put("headline", hl);
                if ("done".equals(act) && doneName.length() > 0) {
                    JSONArray dl0 = cd.optJSONArray("doneList");
                    JSONArray dl1 = new JSONArray();
                    JSONObject dn0 = new JSONObject();
                    dn0.put("name", doneName);
                    dl1.put(dn0);
                    if (dl0 != null) for (int i = 0; i < dl0.length() && dl1.length() < 8; i++) dl1.put(dl0.opt(i));
                    cd.put("doneList", dl1);
                }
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

            if ("page".equals(act)) {
                HabitNotifCore.nextPage(c);
                return;
            }

            if ("snooze".equals(act)) {
                int mins = HabitNotifCore.sp(c).getInt("snooze", 10);
                if (item != null && item.length() > 0) HabitNotifCore.snooze(c, item, mins);
                return;
            }

            if ("done".equals(act) || "skip".equals(act) || "fail".equals(act)) {
                HabitNotifCore.queue(c, act, hid, date);
                HabitNotifCore.patchCard(c, hid, act);
                try { Class.forName("__PKG__.HmWidgets").getDeclaredMethod("patchDone", Context.class, String.class, String.class).invoke(null, c, hid, act); } catch (Throwable ignoredW) { }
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

# أيقونة الإشعار الصغيرة (شريط الحالة) — دماغ 🧠 جانبي واضح: الجبهة شمال والجذع مايل لليمين زي التصميم
ICON = '''<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="24dp"
    android:height="24dp"
    android:viewportWidth="24"
    android:viewportHeight="24">
    <path
        android:fillColor="#FFFFFFFF"
        android:fillType="evenOdd"
        android:pathData="M2,11.2C1.5,8.6 3.2,6.2 5.6,5.7C6.2,3.7 8.6,2.6 10.4,3.6C11.8,2.2 14.4,2.3 15.5,3.9C17.6,3.6 19.6,5 19.9,7C21.6,7.7 22.5,9.7 21.8,11.5C22.3,13 21.6,14.6 20.2,15.1C20.3,16.9 19,18.3 17.3,18.4C15.9,18.5 14.8,17.8 14.4,16.8C14.6,18.6 14.9,20 15.8,21.6L13.3,21.8C12.6,20.4 12.2,18.8 12.1,17.2C10.6,17.5 9.1,16.9 8.3,15.8C6.4,16.1 4.7,15 4.4,13.4C2.9,13.2 2.1,12.3 2,11.2Z M14,11.2C11.6,10.9 9,11.6 6.6,13.4L7.2,14.1C9.4,12.5 11.8,11.9 14,12.2Z M11,3.9C11.4,6 12.6,7.6 14.4,8.5L14.8,7.8C13.2,7 12.2,5.6 11.8,3.8Z M18,7.4C17.4,9.2 16.2,10.4 14.6,10.9L14.8,11.7C16.6,11.1 18,9.8 18.8,7.6Z M5.2,8.6C7,8.8 8.6,9.6 9.6,11L8.9,11.5C8.1,10.4 6.8,9.7 5.1,9.5Z M14.6,16.2C16,15.6 17.8,15.8 19.2,16.8L18.7,17.4C17.5,16.6 16.1,16.4 14.9,16.9Z" />
</vector>
'''

BLOCK_SERVICE = r'''package __PKG__;

import android.accessibilityservice.AccessibilityService;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Color;
import android.graphics.PixelFormat;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.os.Handler;
import android.os.Looper;
import android.view.Gravity;
import android.view.View;
import android.view.WindowManager;
import android.view.accessibility.AccessibilityEvent;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.TextView;

import org.json.JSONArray;

import java.text.SimpleDateFormat;
import java.util.Calendar;
import java.util.Date;
import java.util.Locale;

public class HabitBlockService extends AccessibilityService {
    static final String PREFS = "hm_block";
    private WindowManager wm;
    private View overlay;
    private long shownAt = 0;
    private final Handler h = new Handler(Looper.getMainLooper());

    private SharedPreferences sp() {
        return getSharedPreferences(PREFS, MODE_PRIVATE);
    }

    private String today() {
        return new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(new Date());
    }

    private int dp(int v) {
        return Math.round(v * getResources().getDisplayMetrics().density);
    }

    @Override
    public void onAccessibilityEvent(AccessibilityEvent ev) {
        try {
            if (ev == null || ev.getEventType() != AccessibilityEvent.TYPE_WINDOW_STATE_CHANGED) return;
            CharSequence cs = ev.getPackageName();
            if (cs == null) return;
            String pkg = cs.toString();
            if (pkg.equals(getPackageName())) {
                if (overlay != null && System.currentTimeMillis() - shownAt > 1000) hideOverlay();
                return;
            }
            if (pkg.equals("com.android.systemui")) return;
            if (shouldBlock(pkg)) showOverlay(pkg);
            else hideOverlay();
        } catch (Throwable t) {
        }
    }

    private boolean shouldBlock(String pkg) {
        try {
            SharedPreferences p = sp();
            if (!p.getBoolean("enabled", false) || !p.getBoolean("locked", false)) return false;
            if (!today().equals(p.getString("date", ""))) return false;
            if (System.currentTimeMillis() < p.getLong("pass_until", 0)) return false;
            Calendar c = Calendar.getInstance();
            int nowMin = c.get(Calendar.HOUR_OF_DAY) * 60 + c.get(Calendar.MINUTE);
            if (nowMin < p.getInt("from", 0)) return false;
            JSONArray a = new JSONArray(p.getString("pkgs", "[]"));
            for (int i = 0; i < a.length(); i++) if (pkg.equals(a.optString(i))) return true;
        } catch (Throwable t) {
        }
        return false;
    }

    private TextView tv(String s, int sp, int color, boolean bold) {
        TextView t = new TextView(this);
        t.setText(s);
        t.setTextSize(sp);
        t.setTextColor(color);
        t.setGravity(Gravity.CENTER);
        if (bold) t.setTypeface(Typeface.DEFAULT_BOLD);
        t.setPadding(0, dp(6), 0, dp(6));
        return t;
    }

    private Button btn(String s, int bg, View.OnClickListener l) {
        Button b = new Button(this);
        b.setText(s);
        b.setTextColor(Color.WHITE);
        b.setAllCaps(false);
        b.setTextSize(16);
        GradientDrawable g = new GradientDrawable();
        g.setColor(bg);
        g.setCornerRadius(dp(16));
        b.setBackground(g);
        b.setOnClickListener(l);
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, dp(52));
        lp.topMargin = dp(10);
        b.setLayoutParams(lp);
        return b;
    }

    private void goHomeThenApp(final boolean openApp) {
        hideOverlay();
        performGlobalAction(GLOBAL_ACTION_HOME);
        if (openApp) {
            sp().edit().putLong("goto_ts", System.currentTimeMillis()).apply();
            h.postDelayed(new Runnable() {
                @Override
                public void run() {
                    try {
                        Intent i = getPackageManager().getLaunchIntentForPackage(getPackageName());
                        if (i != null) {
                            i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                            startActivity(i);
                        }
                    } catch (Throwable t) {
                    }
                }
            }, 250);
        }
    }

    private void showOverlay(String pkg) {
        if (overlay != null) return;
        try {
            wm = (WindowManager) getSystemService(WINDOW_SERVICE);
            SharedPreferences p = sp();
            String label = pkg;
            try {
                label = getPackageManager().getApplicationLabel(getPackageManager().getApplicationInfo(pkg, 0)).toString();
            } catch (Throwable t) {
            }
            StringBuilder rem = new StringBuilder();
            try {
                JSONArray a = new JSONArray(p.getString("remaining", "[]"));
                for (int i = 0; i < a.length() && i < 6; i++) rem.append("• ").append(a.optString(i)).append("\n");
                int total = p.getInt("total", a.length());
                if (total > a.length()) rem.append("… و").append(total - a.length()).append(" كمان\n");
            } catch (Throwable t) {
            }

            LinearLayout root = new LinearLayout(this);
            root.setOrientation(LinearLayout.VERTICAL);
            root.setGravity(Gravity.CENTER);
            root.setBackgroundColor(0xF2070B14);
            root.setPadding(dp(28), dp(28), dp(28), dp(28));
            root.setLayoutDirection(View.LAYOUT_DIRECTION_RTL);

            root.addView(tv("🔒", 54, Color.WHITE, false));
            root.addView(tv("«" + label + "» مقفول", 22, Color.WHITE, true));
            root.addView(tv("نفّذ المطلوب منك الأول وبعدين ترجع:", 15, 0xFF94A3B8, false));
            root.addView(tv(rem.toString().trim(), 17, 0xFFE2E8F0, false));

            root.addView(btn("✅ افتح Habit Mentality وسجّل", 0xFF19B8A6, new View.OnClickListener() {
                @Override
                public void onClick(View v) {
                    goHomeThenApp(true);
                }
            }));
            root.addView(btn("🏠 رجوع للرئيسية", 0xFF334155, new View.OnClickListener() {
                @Override
                public void onClick(View v) {
                    goHomeThenApp(false);
                }
            }));
            final String td = today();
            if (p.getBoolean("allowPass", false) && !td.equals(p.getString("pass_date", ""))) {
                root.addView(btn("⏳ تجاوز طارئ 5 دقائق (مرة في اليوم)", 0xFF7C2D12, new View.OnClickListener() {
                    @Override
                    public void onClick(View v) {
                        sp().edit().putLong("pass_until", System.currentTimeMillis() + 5 * 60000L)
                                .putString("pass_date", td).apply();
                        hideOverlay();
                    }
                }));
            }

            WindowManager.LayoutParams lp = new WindowManager.LayoutParams(
                    WindowManager.LayoutParams.MATCH_PARENT,
                    WindowManager.LayoutParams.MATCH_PARENT,
                    WindowManager.LayoutParams.TYPE_ACCESSIBILITY_OVERLAY,
                    WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE | WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN,
                    PixelFormat.TRANSLUCENT);
            wm.addView(root, lp);
            overlay = root;
            shownAt = System.currentTimeMillis();
        } catch (Throwable t) {
            overlay = null;
        }
    }

    private void hideOverlay() {
        try {
            if (overlay != null && wm != null) wm.removeView(overlay);
        } catch (Throwable t) {
        }
        overlay = null;
    }

    @Override
    public void onInterrupt() {
        hideOverlay();
    }

    @Override
    public void onDestroy() {
        hideOverlay();
        super.onDestroy();
    }
}
'''

BLOCK_PLUGIN = r'''package __PKG__;

import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.content.pm.ResolveInfo;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.drawable.Drawable;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import android.util.Base64;

import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import java.io.ByteArrayOutputStream;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

@CapacitorPlugin(name = "HabitBlock")
public class HabitBlockPlugin extends Plugin {

    private SharedPreferences sp() {
        return getContext().getSharedPreferences(HabitBlockService.PREFS, Context.MODE_PRIVATE);
    }

    @PluginMethod
    public void sync(PluginCall call) {
        try {
            String from = call.getString("from", "");
            int fm = 0;
            if (from != null && from.matches("\\d{1,2}:\\d{2}")) {
                String[] a = from.split(":");
                fm = Integer.parseInt(a[0]) * 60 + Integer.parseInt(a[1]);
            }
            JSArray pk = call.getArray("pkgs");
            JSArray rm = call.getArray("remaining");
            Boolean en = call.getBoolean("enabled", false);
            Boolean lk = call.getBoolean("locked", false);
            Boolean ap = call.getBoolean("allowPass", false);
            Integer tot = call.getInt("total", 0);
            sp().edit()
                    .putBoolean("enabled", en != null && en)
                    .putBoolean("locked", lk != null && lk)
                    .putBoolean("allowPass", ap != null && ap)
                    .putString("date", call.getString("date", ""))
                    .putInt("from", fm)
                    .putInt("total", tot == null ? 0 : tot)
                    .putString("pkgs", pk == null ? "[]" : pk.toString())
                    .putString("remaining", rm == null ? "[]" : rm.toString())
                    .apply();
            call.resolve();
        } catch (Throwable t) {
            call.reject("sync failed: " + t.getMessage());
        }
    }

    private boolean serviceEnabled() {
        try {
            Context c = getContext();
            String s = Settings.Secure.getString(c.getContentResolver(), Settings.Secure.ENABLED_ACCESSIBILITY_SERVICES);
            if (s == null) return false;
            for (String part : s.split(":")) {
                if (part.contains(c.getPackageName()) && part.contains("HabitBlockService")) return true;
            }
        } catch (Throwable t) {
        }
        return false;
    }

    @PluginMethod
    public void status(PluginCall call) {
        JSObject r = new JSObject();
        r.put("accessibility", serviceEnabled());
        r.put("sdk", Build.VERSION.SDK_INT);
        call.resolve(r);
    }

    @PluginMethod
    public void openAccessibility(PluginCall call) {
        try {
            Intent i = new Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS);
            i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            getContext().startActivity(i);
            call.resolve();
        } catch (Throwable t) {
            call.reject("failed");
        }
    }

    @PluginMethod
    public void openAppInfo(PluginCall call) {
        try {
            Intent i = new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS);
            i.setData(Uri.parse("package:" + getContext().getPackageName()));
            i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            getContext().startActivity(i);
            call.resolve();
        } catch (Throwable t) {
            call.reject("failed");
        }
    }

    @PluginMethod
    public void consumeGoto(PluginCall call) {
        JSObject r = new JSObject();
        try {
            SharedPreferences p = sp();
            long ts = p.getLong("goto_ts", 0);
            boolean go = ts > 0 && System.currentTimeMillis() - ts < 20000;
            if (ts > 0) p.edit().putLong("goto_ts", 0).apply();
            r.put("go", go);
        } catch (Throwable t) {
            r.put("go", false);
        }
        call.resolve(r);
    }

    @PluginMethod
    public void getApps(final PluginCall call) {
        final Context c = getContext();
        new Thread(new Runnable() {
            @Override
            public void run() {
                try {
                    final PackageManager pm = c.getPackageManager();
                    Intent q = new Intent(Intent.ACTION_MAIN);
                    q.addCategory(Intent.CATEGORY_LAUNCHER);
                    List<ResolveInfo> list = pm.queryIntentActivities(q, 0);
                    final List<ResolveInfo> uniq = new ArrayList<ResolveInfo>();
                    Set<String> seen = new HashSet<String>();
                    for (ResolveInfo ri : list) {
                        String pkg = ri.activityInfo.packageName;
                        if (pkg.equals(c.getPackageName()) || !seen.add(pkg)) continue;
                        uniq.add(ri);
                    }
                    Collections.sort(uniq, new Comparator<ResolveInfo>() {
                        @Override
                        public int compare(ResolveInfo a, ResolveInfo b) {
                            return a.loadLabel(pm).toString().compareToIgnoreCase(b.loadLabel(pm).toString());
                        }
                    });
                    JSArray arr = new JSArray();
                    for (ResolveInfo ri : uniq) {
                        JSObject o = new JSObject();
                        o.put("pkg", ri.activityInfo.packageName);
                        o.put("label", ri.loadLabel(pm).toString());
                        String icon = "";
                        try {
                            Drawable d = ri.loadIcon(pm);
                            Bitmap b = Bitmap.createBitmap(64, 64, Bitmap.Config.ARGB_8888);
                            Canvas cv = new Canvas(b);
                            d.setBounds(0, 0, 64, 64);
                            d.draw(cv);
                            ByteArrayOutputStream bos = new ByteArrayOutputStream();
                            b.compress(Bitmap.CompressFormat.PNG, 100, bos);
                            icon = Base64.encodeToString(bos.toByteArray(), Base64.NO_WRAP);
                        } catch (Throwable t) {
                        }
                        o.put("icon", icon);
                        arr.put(o);
                    }
                    JSObject r = new JSObject();
                    r.put("apps", arr);
                    call.resolve(r);
                } catch (Throwable t) {
                    call.reject("apps failed: " + t.getMessage());
                }
            }
        }).start();
    }
}
'''

BLOCK_XML = '''<?xml version="1.0" encoding="utf-8"?>
<accessibility-service xmlns:android="http://schemas.android.com/apk/res/android"
    android:accessibilityEventTypes="typeWindowStateChanged"
    android:accessibilityFeedbackType="feedbackGeneric"
    android:accessibilityFlags="flagDefault"
    android:canRetrieveWindowContent="false"
    android:notificationTimeout="50"
    android:description="@string/hm_acc_desc" />
'''

BLOCK_STR = '''<?xml version="1.0" encoding="utf-8"?>
<resources>
    <string name="hm_acc_desc">يكتشف فتح التطبيقات التي اخترتها فقط، ويعرض شاشة قفل حتى تنفّذ عاداتك. لا يقرأ محتوى الشاشة ولا يجمع أي بيانات.</string>
</resources>
'''

files = {
    "HabitBlockService.java": BLOCK_SERVICE,
    "HabitBlockPlugin.java": BLOCK_PLUGIN,
    "HabitNotifCore.java": CORE,
    "HabitNotifPlugin.java": PLUGIN,
    "HabitAlarmReceiver.java": ALARM_RX,
    "HabitActionReceiver.java": ACTION_RX,
    "HabitBootReceiver.java": BOOT_RX,
}
for name, src in files.items():
    write(os.path.join(pkg_dir, name), src.replace("__PKG__", pkg))
    print("✅ wrote", name)

CARD_BIG = '''<?xml version="1.0" encoding="utf-8"?>
<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:layout_width="match_parent" android:layout_height="wrap_content"
    android:orientation="vertical" android:layoutDirection="rtl" android:paddingTop="2dp" android:paddingBottom="2dp">
    <TextView android:id="@+id/hm_cb_title" android:layout_width="match_parent" android:layout_height="wrap_content"
        android:maxLines="1" android:ellipsize="end" android:gravity="start" android:textAlignment="viewStart"
        android:textAppearance="@android:style/TextAppearance.Material.Notification.Title" />
    <ProgressBar android:id="@+id/hm_cb_pb" style="?android:attr/progressBarStyleHorizontal"
        android:layout_width="match_parent" android:layout_height="5dp" android:max="100" android:layout_marginTop="3dp" />
    <LinearLayout android:id="@+id/hm_cb_r0" android:layout_width="match_parent" android:layout_height="wrap_content"
        android:orientation="horizontal" android:gravity="center_vertical" android:layout_marginTop="3dp">
        <TextView android:id="@+id/hm_cb_n0" android:layout_width="0dp" android:layout_height="wrap_content" android:layout_weight="1"
            android:maxLines="1" android:ellipsize="end" android:gravity="start|center_vertical" android:textAlignment="viewStart"
            android:textAppearance="@android:style/TextAppearance.Material.Notification" />
        <TextView android:id="@+id/hm_cb_ok0" android:layout_width="30dp" android:layout_height="28dp" android:layout_marginStart="8dp"
            android:gravity="center" android:text="✓" android:textSize="15sp" android:textStyle="bold" android:textColor="#34D399"
            android:background="@drawable/hm_cb_ok" android:contentDescription="تم" />
        <TextView android:id="@+id/hm_cb_no0" android:layout_width="30dp" android:layout_height="28dp" android:layout_marginStart="8dp"
            android:gravity="center" android:text="✗" android:textSize="15sp" android:textStyle="bold" android:textColor="#F87171"
            android:background="@drawable/hm_cb_no" android:contentDescription="لم أنفذ" />
    </LinearLayout>
    <LinearLayout android:id="@+id/hm_cb_r1" android:layout_width="match_parent" android:layout_height="wrap_content"
        android:orientation="horizontal" android:gravity="center_vertical" android:layout_marginTop="3dp">
        <TextView android:id="@+id/hm_cb_n1" android:layout_width="0dp" android:layout_height="wrap_content" android:layout_weight="1"
            android:maxLines="1" android:ellipsize="end" android:gravity="start|center_vertical" android:textAlignment="viewStart"
            android:textAppearance="@android:style/TextAppearance.Material.Notification" />
        <TextView android:id="@+id/hm_cb_ok1" android:layout_width="30dp" android:layout_height="28dp" android:layout_marginStart="8dp"
            android:gravity="center" android:text="✓" android:textSize="15sp" android:textStyle="bold" android:textColor="#34D399"
            android:background="@drawable/hm_cb_ok" android:contentDescription="تم" />
        <TextView android:id="@+id/hm_cb_no1" android:layout_width="30dp" android:layout_height="28dp" android:layout_marginStart="8dp"
            android:gravity="center" android:text="✗" android:textSize="15sp" android:textStyle="bold" android:textColor="#F87171"
            android:background="@drawable/hm_cb_no" android:contentDescription="لم أنفذ" />
    </LinearLayout>
    <LinearLayout android:id="@+id/hm_cb_r2" android:layout_width="match_parent" android:layout_height="wrap_content"
        android:orientation="horizontal" android:gravity="center_vertical" android:layout_marginTop="3dp">
        <TextView android:id="@+id/hm_cb_n2" android:layout_width="0dp" android:layout_height="wrap_content" android:layout_weight="1"
            android:maxLines="1" android:ellipsize="end" android:gravity="start|center_vertical" android:textAlignment="viewStart"
            android:textAppearance="@android:style/TextAppearance.Material.Notification" />
        <TextView android:id="@+id/hm_cb_ok2" android:layout_width="30dp" android:layout_height="28dp" android:layout_marginStart="8dp"
            android:gravity="center" android:text="✓" android:textSize="15sp" android:textStyle="bold" android:textColor="#34D399"
            android:background="@drawable/hm_cb_ok" android:contentDescription="تم" />
        <TextView android:id="@+id/hm_cb_no2" android:layout_width="30dp" android:layout_height="28dp" android:layout_marginStart="8dp"
            android:gravity="center" android:text="✗" android:textSize="15sp" android:textStyle="bold" android:textColor="#F87171"
            android:background="@drawable/hm_cb_no" android:contentDescription="لم أنفذ" />
    </LinearLayout>
    <LinearLayout android:id="@+id/hm_cb_r3" android:layout_width="match_parent" android:layout_height="wrap_content"
        android:orientation="horizontal" android:gravity="center_vertical" android:layout_marginTop="3dp">
        <TextView android:id="@+id/hm_cb_n3" android:layout_width="0dp" android:layout_height="wrap_content" android:layout_weight="1"
            android:maxLines="1" android:ellipsize="end" android:gravity="start|center_vertical" android:textAlignment="viewStart"
            android:textAppearance="@android:style/TextAppearance.Material.Notification" />
        <TextView android:id="@+id/hm_cb_ok3" android:layout_width="30dp" android:layout_height="28dp" android:layout_marginStart="8dp"
            android:gravity="center" android:text="✓" android:textSize="15sp" android:textStyle="bold" android:textColor="#34D399"
            android:background="@drawable/hm_cb_ok" android:contentDescription="تم" />
        <TextView android:id="@+id/hm_cb_no3" android:layout_width="30dp" android:layout_height="28dp" android:layout_marginStart="8dp"
            android:gravity="center" android:text="✗" android:textSize="15sp" android:textStyle="bold" android:textColor="#F87171"
            android:background="@drawable/hm_cb_no" android:contentDescription="لم أنفذ" />
    </LinearLayout>
    <LinearLayout android:id="@+id/hm_cb_r4" android:layout_width="match_parent" android:layout_height="wrap_content"
        android:orientation="horizontal" android:gravity="center_vertical" android:layout_marginTop="3dp">
        <TextView android:id="@+id/hm_cb_n4" android:layout_width="0dp" android:layout_height="wrap_content" android:layout_weight="1"
            android:maxLines="1" android:ellipsize="end" android:gravity="start|center_vertical" android:textAlignment="viewStart"
            android:textAppearance="@android:style/TextAppearance.Material.Notification" />
        <TextView android:id="@+id/hm_cb_ok4" android:layout_width="30dp" android:layout_height="28dp" android:layout_marginStart="8dp"
            android:gravity="center" android:text="✓" android:textSize="15sp" android:textStyle="bold" android:textColor="#34D399"
            android:background="@drawable/hm_cb_ok" android:contentDescription="تم" />
        <TextView android:id="@+id/hm_cb_no4" android:layout_width="30dp" android:layout_height="28dp" android:layout_marginStart="8dp"
            android:gravity="center" android:text="✗" android:textSize="15sp" android:textStyle="bold" android:textColor="#F87171"
            android:background="@drawable/hm_cb_no" android:contentDescription="لم أنفذ" />
    </LinearLayout>
    <LinearLayout android:layout_width="match_parent" android:layout_height="wrap_content" android:orientation="horizontal"
        android:gravity="center_vertical" android:layout_marginTop="3dp">
        <TextView android:id="@+id/hm_cb_done" android:layout_width="0dp" android:layout_height="wrap_content" android:layout_weight="1"
            android:maxLines="1" android:ellipsize="end" android:gravity="start" android:textAlignment="viewStart"
            android:textAppearance="@android:style/TextAppearance.Material.Notification" />
        <TextView android:id="@+id/hm_cb_page" android:layout_width="wrap_content" android:layout_height="28dp" android:minWidth="64dp"
            android:gravity="center" android:paddingStart="8dp" android:paddingEnd="8dp" android:visibility="gone"
            android:textStyle="bold" android:textColor="#60A5FA" />
    </LinearLayout>
</LinearLayout>
'''

def _circle(fill, stroke):
    return '<?xml version="1.0" encoding="utf-8"?>\n<shape xmlns:android="http://schemas.android.com/apk/res/android" android:shape="oval">\n    <solid android:color="%s" />\n    <stroke android:width="2dp" android:color="%s" />\n</shape>\n' % (fill, stroke)

write(os.path.join(MAIN, "res", "drawable", "ic_stat_hm.xml"), ICON)
write(os.path.join(MAIN, "res", "layout", "hm_card_big.xml"), CARD_BIG)
write(os.path.join(MAIN, "res", "drawable", "hm_cb_ok.xml"), _circle("#2234D399", "#34D399"))
write(os.path.join(MAIN, "res", "drawable", "hm_cb_no.xml"), _circle("#22F87171", "#F87171"))
_big = os.path.join(ROOT, "notif-large.png")
if os.path.isfile(_big):
    import shutil
    _d = os.path.join(MAIN, "res", "drawable-nodpi")
    os.makedirs(_d, exist_ok=True)
    shutil.copyfile(_big, os.path.join(_d, "hm_large.png"))
    print("✅ large icon copied (notif-large.png -> hm_large.png)")
else:
    print("⚠️ notif-large.png not found in repo root - large icon skipped")
write(os.path.join(MAIN, "res", "xml", "hm_block_service.xml"), BLOCK_XML)
write(os.path.join(MAIN, "res", "values", "hm_block_strings.xml"), BLOCK_STR)
print("✅ wrote res (icon, accessibility config, strings)")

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
if "HabitBlockService" not in man:
    svc = (
        '\n        <service android:name="%s.HabitBlockService" android:exported="true"'
        ' android:label="Habit Mentality — قفل التطبيقات"'
        ' android:permission="android.permission.BIND_ACCESSIBILITY_SERVICE">\n'
        '            <intent-filter>\n'
        '                <action android:name="android.accessibilityservice.AccessibilityService" />\n'
        '            </intent-filter>\n'
        '            <meta-data android:name="android.accessibilityservice" android:resource="@xml/hm_block_service" />\n'
        '        </service>\n    ' % pkg
    )
    man = man.replace("</application>", svc + "</application>", 1)

if "hm_block_queries" not in man:
    q = ('<intent><action android:name="android.intent.action.MAIN" />'
         '<category android:name="android.intent.category.LAUNCHER" /></intent><!-- hm_block_queries -->')
    if "</queries>" in man:
        man = man.replace("</queries>", q + "</queries>", 1)
    else:
        man = re.sub(r"(\s*)<application", r"\n    <queries>" + q.replace("\\", "\\\\") + r"</queries>\1<application", man, count=1)
write(MANIFEST, man)
print("✅ manifest patched")

# ---------------------------------------------------------------- MainActivity
PLUGINS = ["HabitNotifPlugin", "HabitBlockPlugin"]

if not main_activity:
    main_activity = os.path.join(pkg_dir, "MainActivity.java")
    regs = "".join("        registerPlugin(%s.class);\n" % n for n in PLUGINS)
    write(main_activity, (
        "package %s;\n\n"
        "import android.os.Bundle;\n"
        "import com.getcapacitor.BridgeActivity;\n\n"
        "public class MainActivity extends BridgeActivity {\n"
        "    @Override\n"
        "    public void onCreate(Bundle savedInstanceState) {\n"
        "%s"
        "        super.onCreate(savedInstanceState);\n"
        "    }\n"
        "}\n") % (pkg, regs))
    print("✅ created MainActivity.java")
else:
    ma = read(main_activity)
    missing = [n for n in PLUGINS if n not in ma]
    if not missing:
        print("ℹ️ MainActivity already registers the plugins")
    else:
        if re.search(r"super\.onCreate\(", ma):
            def _ins(m):
                ind = m.group(1)
                return "".join(ind + "registerPlugin(%s.class);\n" % n for n in missing) + ind + "super.onCreate("
            ma = re.sub(r"([ \t]*)super\.onCreate\(", _ins, ma, count=1)
        else:
            body = (
                "\n    @Override\n"
                "    public void onCreate(Bundle savedInstanceState) {\n"
                + "".join("        registerPlugin(%s.class);\n" % n for n in missing) +
                "        super.onCreate(savedInstanceState);\n"
                "    }\n"
            )
            m = re.search(r"extends\s+BridgeActivity\s*\{", ma)
            if not m:
                die("MainActivity.java شكله مختلف — ضيف يدويًا: registerPlugin(HabitNotifPlugin.class); registerPlugin(HabitBlockPlugin.class);")
            ma = ma[:m.end()] + body + ma[m.end():]
            if "import android.os.Bundle;" not in ma:
                ma = re.sub(r"(package\s+[\w.]+\s*;)", r"\1\n\nimport android.os.Bundle;", ma, count=1)
        write(main_activity, ma)
        print("✅ MainActivity patched:", ", ".join(missing))

print("🎉 HabitNotif + HabitBlock installed")
