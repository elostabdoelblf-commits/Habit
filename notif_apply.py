#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
notif_apply.py  —  يضيف إلى مشروع Capacitor/Android:
  1) إشعارات تفاعلية بأزرار (✅ تم · ⏰ تأجيل · ⏭ تخطي) تعمل والتطبيق مقفول
  2) بطاقة تقدّم اليوم على شاشة القفل (إشعار ثابت + زر «تم»)
  3) تفعيل فئة keyguard لودجت الشاشة الرئيسية (يظهر على شاشة القفل في الأجهزة/الإصدارات التي تدعم ودجات القفل)

التشغيل (بعد إنشاء مجلد android وقبل بناء الـAPK):
    python3 notif_apply.py            # يفترض المجلد ./android
    python3 notif_apply.py path/to/android
آمن للتكرار (idempotent).
"""
import glob, os, re, sys

ROOT = sys.argv[1] if len(sys.argv) > 1 else 'android'
MAIN = os.path.join(ROOT, 'app', 'src', 'main')
MANIFEST = os.path.join(MAIN, 'AndroidManifest.xml')

JAVA = {}
JAVA['HabitNotifCore'] = r'''package __PKG__;

import android.annotation.SuppressLint;
import android.app.AlarmManager;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.os.Build;
import androidx.core.app.NotificationCompat;
import androidx.core.app.NotificationManagerCompat;
import androidx.core.content.ContextCompat;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.HashSet;
import java.util.Locale;
import java.util.Set;
import org.json.JSONArray;
import org.json.JSONObject;

/** منطق مشترك: جدولة التنبيهات + الإشعارات التفاعلية + بطاقة شاشة القفل */
public class HabitNotifCore {
    static final String PREFS = "hm_notif";
    static final String CH_HABIT = "hm_habits_v1";
    static final String CH_CARD = "hm_card_v1";
    static final int CARD_ID = 7001;
    static final String A_FIRE = "hm.notif.FIRE";
    static final String A_DONE = "hm.notif.DONE";
    static final String A_SKIP = "hm.notif.SKIP";
    static final String A_SNOOZE = "hm.notif.SNOOZE";

    static SharedPreferences sp(Context c) {
        return c.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
    }

    static int flags() {
        return Build.VERSION.SDK_INT >= 23
                ? (PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE)
                : PendingIntent.FLAG_UPDATE_CURRENT;
    }

    static int nidOf(String id) {
        return Math.abs((id == null ? "" : id).hashCode()) % 2000000000 + 10;
    }

    static boolean canPost(Context c) {
        if (Build.VERSION.SDK_INT >= 33
                && ContextCompat.checkSelfPermission(c, "android.permission.POST_NOTIFICATIONS")
                        != PackageManager.PERMISSION_GRANTED) {
            return false;
        }
        return NotificationManagerCompat.from(c).areNotificationsEnabled();
    }

    static String today() {
        return new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(new Date());
    }

    static int smallIcon(Context c) {
        String[] names = {"ic_notification", "ic_stat_icon_config_sample", "ic_stat_name"};
        for (String n : names) {
            int r = c.getResources().getIdentifier(n, "drawable", c.getPackageName());
            if (r != 0) return r;
        }
        return android.R.drawable.ic_popup_reminder;
    }

    static void ensureChannels(Context c) {
        if (Build.VERSION.SDK_INT < 26) return;
        NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm == null) return;
        NotificationChannel h = new NotificationChannel(CH_HABIT, "تذكيرات العادات", NotificationManager.IMPORTANCE_HIGH);
        h.setDescription("تذكيرات بأزرار: تم / تأجيل / تخطي");
        h.enableVibration(true);
        h.setLockscreenVisibility(android.app.Notification.VISIBILITY_PUBLIC);
        nm.createNotificationChannel(h);
        NotificationChannel k = new NotificationChannel(CH_CARD, "بطاقة شاشة القفل", NotificationManager.IMPORTANCE_LOW);
        k.setDescription("تقدّم اليوم على شاشة القفل");
        k.setShowBadge(false);
        k.setLockscreenVisibility(android.app.Notification.VISIBILITY_PUBLIC);
        nm.createNotificationChannel(k);
    }

    static Intent mk(Context c, String action, String id, String hid, String date, String title, String body, int nid) {
        Intent i = new Intent(c, HabitNotifReceiver.class);
        i.setAction(action);
        i.putExtra("id", id);
        i.putExtra("hid", hid);
        i.putExtra("date", date);
        i.putExtra("title", title);
        i.putExtra("body", body);
        i.putExtra("nid", nid);
        return i;
    }

    static PendingIntent bc(Context c, Intent i, String uniq) {
        return PendingIntent.getBroadcast(c, uniq.hashCode(), i, flags());
    }

    /* ---------- التخزين ---------- */
    static JSONArray loadItems(Context c) {
        try {
            return new JSONArray(sp(c).getString("items", "[]"));
        } catch (Exception e) {
            return new JSONArray();
        }
    }

    static void saveItems(Context c, JSONArray a) {
        sp(c).edit().putString("items", a.toString()).apply();
    }

    static boolean hasItem(Context c, String id) {
        JSONArray a = loadItems(c);
        for (int i = 0; i < a.length(); i++) {
            JSONObject o = a.optJSONObject(i);
            if (o != null && id.equals(o.optString("id"))) return true;
        }
        return false;
    }

    static void removeItem(Context c, String id) {
        JSONArray a = loadItems(c), n = new JSONArray();
        for (int i = 0; i < a.length(); i++) {
            JSONObject o = a.optJSONObject(i);
            if (o != null && !id.equals(o.optString("id"))) n.put(o);
        }
        saveItems(c, n);
    }

    static void addItem(Context c, JSONObject it) {
        JSONArray a = loadItems(c);
        a.put(it);
        saveItems(c, a);
    }

    /* ---------- الجدولة ---------- */
    static void schedule(Context c, JSONObject it) {
        try {
            long ts = it.optLong("ts");
            if (ts <= System.currentTimeMillis()) return;
            String id = it.optString("id");
            AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
            if (am == null) return;
            Intent i = mk(c, A_FIRE, id, it.optString("hid"), it.optString("date"),
                    it.optString("title"), it.optString("body"), nidOf(id));
            PendingIntent pi = bc(c, i, "F" + id);
            boolean exact = Build.VERSION.SDK_INT < 31 || am.canScheduleExactAlarms();
            if (Build.VERSION.SDK_INT >= 23) {
                if (exact) am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, ts, pi);
                else am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, ts, pi);
            } else {
                am.setExact(AlarmManager.RTC_WAKEUP, ts, pi);
            }
        } catch (Exception ignored) {
        }
    }

    static void cancelAlarm(Context c, JSONObject it) {
        try {
            AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
            String id = it.optString("id");
            Intent i = mk(c, A_FIRE, id, "", "", "", "", 0);
            PendingIntent pi = bc(c, i, "F" + id);
            if (am != null) am.cancel(pi);
            pi.cancel();
        } catch (Exception ignored) {
        }
    }

    static void cancelAll(Context c) {
        JSONArray a = loadItems(c);
        for (int i = 0; i < a.length(); i++) {
            JSONObject o = a.optJSONObject(i);
            if (o != null) cancelAlarm(c, o);
        }
        saveItems(c, new JSONArray());
    }

    static void rescheduleAll(Context c) {
        JSONArray a = loadItems(c), keep = new JSONArray();
        long now = System.currentTimeMillis();
        for (int i = 0; i < a.length(); i++) {
            JSONObject o = a.optJSONObject(i);
            if (o == null || o.optLong("ts") <= now) continue;
            keep.put(o);
            schedule(c, o);
        }
        saveItems(c, keep);
    }

    /** يلغي كل تنبيهات عادة معيّنة في يوم معيّن (بعد «تم» أو «تخطي») */
    static void cancelForHabit(Context c, String hid, String date) {
        JSONArray a = loadItems(c), keep = new JSONArray();
        NotificationManagerCompat nm = NotificationManagerCompat.from(c);
        for (int i = 0; i < a.length(); i++) {
            JSONObject o = a.optJSONObject(i);
            if (o == null) continue;
            if (hid.equals(o.optString("hid")) && date.equals(o.optString("date"))) {
                cancelAlarm(c, o);
                nm.cancel(nidOf(o.optString("id")));
            } else {
                keep.put(o);
            }
        }
        saveItems(c, keep);
    }

    /* ---------- الإجراءات المعلّقة (يقرؤها التطبيق عند فتحه) ---------- */
    static void enqueue(Context c, String hid, String date, String act) {
        try {
            JSONArray q = new JSONArray(sp(c).getString("queue", "[]"));
            JSONObject o = new JSONObject();
            o.put("hid", hid);
            o.put("date", date);
            o.put("act", act);
            o.put("ts", System.currentTimeMillis());
            q.put(o);
            sp(c).edit().putString("queue", q.toString()).apply();
        } catch (Exception ignored) {
        }
    }

    static JSONArray drain(Context c) {
        JSONArray q;
        try {
            q = new JSONArray(sp(c).getString("queue", "[]"));
        } catch (Exception e) {
            q = new JSONArray();
        }
        sp(c).edit().putString("queue", "[]").apply();
        return q;
    }

    static Set<String> queuedKeys(Context c) {
        Set<String> s = new HashSet<>();
        try {
            JSONArray q = new JSONArray(sp(c).getString("queue", "[]"));
            for (int i = 0; i < q.length(); i++) {
                JSONObject o = q.optJSONObject(i);
                if (o != null) s.add(o.optString("hid") + "|" + o.optString("date"));
            }
        } catch (Exception ignored) {
        }
        return s;
    }

    /* ---------- الإشعار التفاعلي ---------- */
    @SuppressLint("MissingPermission")
    static void show(Context c, String id, String hid, String date, String title, String body) {
        if (!sp(c).getBoolean("enabled", true) || !canPost(c)) return;
        ensureChannels(c);
        int nid = nidOf(id);
        int snooze = sp(c).getInt("snooze", 10);
        PendingIntent openPi = null;
        Intent open = c.getPackageManager().getLaunchIntentForPackage(c.getPackageName());
        if (open != null) {
            open.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
            openPi = PendingIntent.getActivity(c, nid, open, flags());
        }
        NotificationCompat.Builder b = new NotificationCompat.Builder(c, CH_HABIT)
                .setSmallIcon(smallIcon(c))
                .setContentTitle(title)
                .setContentText(body)
                .setStyle(new NotificationCompat.BigTextStyle().bigText(body))
                .setPriority(NotificationCompat.PRIORITY_HIGH)
                .setCategory(NotificationCompat.CATEGORY_REMINDER)
                .setDefaults(NotificationCompat.DEFAULT_ALL)
                .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
                .setAutoCancel(true)
                .setContentIntent(openPi)
                .addAction(0, "✅ تم", bc(c, mk(c, A_DONE, id, hid, date, title, body, nid), "D" + id))
                .addAction(0, "⏰ " + snooze + " د", bc(c, mk(c, A_SNOOZE, id, hid, date, title, body, nid), "Z" + id))
                .addAction(0, "⏭ تخطي", bc(c, mk(c, A_SKIP, id, hid, date, title, body, nid), "S" + id));
        try {
            NotificationManagerCompat.from(c).notify(nid, b.build());
        } catch (Exception ignored) {
        }
    }

    /* ---------- بطاقة شاشة القفل ---------- */
    static void applyCardDelta(Context c, String hid, boolean done) {
        try {
            String s = sp(c).getString("card", "");
            if (s.length() == 0) return;
            JSONObject card = new JSONObject(s);
            JSONArray next = card.optJSONArray("next"), nn = new JSONArray();
            boolean found = false;
            if (next != null) {
                for (int i = 0; i < next.length(); i++) {
                    JSONObject o = next.optJSONObject(i);
                    if (o != null && hid.equals(o.optString("id"))) {
                        found = true;
                        continue;
                    }
                    nn.put(o);
                }
            }
            int dn = card.optInt("done"), due = card.optInt("due");
            if (done) dn++;
            else if (due > 0) due--;
            card.put("done", dn);
            card.put("due", due);
            card.put("pct", due > 0 ? Math.round(100f * dn / due) : 0);
            card.put("next", nn);
            sp(c).edit().putString("card", card.toString()).apply();
        } catch (Exception ignored) {
        }
    }

    @SuppressLint("MissingPermission")
    static void showCard(Context c) {
        try {
            NotificationManagerCompat nm = NotificationManagerCompat.from(c);
            String s = sp(c).getString("card", "");
            if (!sp(c).getBoolean("lock", true) || s.length() == 0 || !canPost(c)) {
                nm.cancel(CARD_ID);
                return;
            }
            JSONObject card = new JSONObject(s);
            int due = card.optInt("due"), dn = card.optInt("done"), pct = card.optInt("pct");
            if (due <= 0 || !today().equals(card.optString("date"))) {
                nm.cancel(CARD_ID);
                return;
            }
            ensureChannels(c);
            JSONArray next = card.optJSONArray("next");
            StringBuilder names = new StringBuilder();
            JSONObject first = null;
            if (next != null) {
                for (int i = 0; i < next.length(); i++) {
                    JSONObject o = next.optJSONObject(i);
                    if (o == null) continue;
                    if (first == null) first = o;
                    if (names.length() > 0) names.append("  •  ");
                    names.append(o.optString("name"));
                }
            }
            boolean allDone = dn >= due;
            String title = allDone ? "🎉 خلّصت عادات اليوم" : "🎯 " + dn + "/" + due + " · " + pct + "%";
            String text = allDone ? "ممتاز! حافظ على السلسلة 🔥" : (names.length() > 0 ? names.toString() : "افتح التطبيق لمتابعة عاداتك");
            PendingIntent openPi = null;
            Intent open = c.getPackageManager().getLaunchIntentForPackage(c.getPackageName());
            if (open != null) {
                open.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
                openPi = PendingIntent.getActivity(c, CARD_ID, open, flags());
            }
            NotificationCompat.Builder b = new NotificationCompat.Builder(c, CH_CARD)
                    .setSmallIcon(smallIcon(c))
                    .setContentTitle(title)
                    .setContentText(text)
                    .setStyle(new NotificationCompat.BigTextStyle().bigText(text))
                    .setPriority(NotificationCompat.PRIORITY_LOW)
                    .setCategory(NotificationCompat.CATEGORY_PROGRESS)
                    .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
                    .setOngoing(true)
                    .setOnlyAlertOnce(true)
                    .setShowWhen(false)
                    .setProgress(100, Math.max(0, Math.min(100, pct)), false)
                    .setContentIntent(openPi);
            if (!allDone && first != null) {
                String hid = first.optString("id"), date = card.optString("date");
                String nm1 = first.optString("name");
                if (nm1.length() > 18) nm1 = nm1.substring(0, 18) + "…";
                String id = "card|" + hid + "|" + date;
                b.addAction(0, "✅ تم: " + nm1, bc(c, mk(c, A_DONE, id, hid, date, "", "", CARD_ID), "D" + id));
                b.addAction(0, "⏭ تخطي", bc(c, mk(c, A_SKIP, id, hid, date, "", "", CARD_ID), "S" + id));
            }
            nm.notify(CARD_ID, b.build());
        } catch (Exception ignored) {
        }
    }
}
'''

JAVA['HabitNotifPlugin'] = r'''package __PKG__;

import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import androidx.core.content.ContextCompat;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;
import java.util.Set;
import org.json.JSONArray;
import org.json.JSONObject;

@CapacitorPlugin(
        name = "HabitNotif",
        permissions = {@Permission(strings = {"android.permission.POST_NOTIFICATIONS"}, alias = "notifications")})
public class HabitNotifPlugin extends Plugin {
    static HabitNotifPlugin instance;

    @Override
    public void load() {
        instance = this;
    }

    /** يُستدعى من المستقبِل ليعرف التطبيق (لو مفتوح) أن هناك أزرارًا ضُغطت */
    static void ping() {
        try {
            if (instance != null) instance.notifyListeners("action", new JSObject());
        } catch (Exception ignored) {
        }
    }

    private JSObject granted(boolean g) {
        JSObject r = new JSObject();
        r.put("granted", g);
        return r;
    }

    @PluginMethod
    public void sync(PluginCall call) {
        try {
            Context c = getContext();
            boolean enabled = call.getBoolean("enabled", true);
            boolean lock = call.getBoolean("lock", true);
            int snooze = call.getInt("snooze", 10);
            JSONArray items = call.getArray("items", new JSArray());
            JSObject card = call.getObject("card");

            HabitNotifCore.cancelAll(c);
            SharedPreferences.Editor e = HabitNotifCore.sp(c).edit();
            e.putBoolean("enabled", enabled).putBoolean("lock", lock).putInt("snooze", snooze);
            e.putString("card", card != null ? card.toString() : "");
            e.apply();

            JSONArray keep = new JSONArray();
            if (enabled && items != null) {
                Set<String> q = HabitNotifCore.queuedKeys(c);
                for (int i = 0; i < items.length(); i++) {
                    JSONObject it = items.optJSONObject(i);
                    if (it == null) continue;
                    if (q.contains(it.optString("hid") + "|" + it.optString("date"))) continue;
                    keep.put(it);
                }
            }
            HabitNotifCore.saveItems(c, keep);
            for (int i = 0; i < keep.length(); i++) HabitNotifCore.schedule(c, keep.optJSONObject(i));
            HabitNotifCore.showCard(c);
            call.resolve(granted(HabitNotifCore.canPost(c)));
        } catch (Exception ex) {
            call.reject("sync failed: " + ex.getMessage());
        }
    }

    @PluginMethod
    public void drain(PluginCall call) {
        JSObject r = new JSObject();
        r.put("actions", HabitNotifCore.drain(getContext()));
        call.resolve(r);
    }

    @PluginMethod
    public void requestPermission(PluginCall call) {
        Context c = getContext();
        if (Build.VERSION.SDK_INT < 33
                || ContextCompat.checkSelfPermission(c, "android.permission.POST_NOTIFICATIONS")
                        == PackageManager.PERMISSION_GRANTED) {
            call.resolve(granted(HabitNotifCore.canPost(c)));
            return;
        }
        requestPermissionForAlias("notifications", call, "permResult");
    }

    @PermissionCallback
    private void permResult(PluginCall call) {
        call.resolve(granted(HabitNotifCore.canPost(getContext())));
    }

    @PluginMethod
    public void openExactAlarmSettings(PluginCall call) {
        try {
            if (Build.VERSION.SDK_INT >= 31) {
                Intent i = new Intent(android.provider.Settings.ACTION_REQUEST_SCHEDULE_EXACT_ALARM);
                i.setData(Uri.parse("package:" + getContext().getPackageName()));
                i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                getContext().startActivity(i);
            }
        } catch (Exception ignored) {
        }
        call.resolve();
    }

    @PluginMethod
    public void test(PluginCall call) {
        Context c = getContext();
        String hid = call.getString("hid", "");
        String date = call.getString("date", HabitNotifCore.today());
        String id = "test|" + hid + "|" + System.currentTimeMillis();
        HabitNotifCore.show(c, id, hid, date, call.getString("title", "تجربة"), call.getString("body", ""));
        call.resolve(granted(HabitNotifCore.canPost(c)));
    }
}
'''

JAVA['HabitNotifReceiver'] = r'''package __PKG__;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import androidx.core.app.NotificationManagerCompat;
import org.json.JSONObject;

/** يستقبل: وقت التنبيه + أزرار الإشعار (تم / تأجيل / تخطي) */
public class HabitNotifReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context c, Intent i) {
        try {
            String a = i.getAction();
            if (a == null) return;
            String id = nz(i.getStringExtra("id")), hid = nz(i.getStringExtra("hid")), date = nz(i.getStringExtra("date"));
            String title = nz(i.getStringExtra("title")), body = nz(i.getStringExtra("body"));
            int nid = i.getIntExtra("nid", 0);

            if (HabitNotifCore.A_FIRE.equals(a)) {
                if (HabitNotifCore.hasItem(c, id)) {
                    HabitNotifCore.show(c, id, hid, date, title, body);
                    HabitNotifCore.removeItem(c, id);
                }
            } else if (HabitNotifCore.A_DONE.equals(a) || HabitNotifCore.A_SKIP.equals(a)) {
                boolean done = HabitNotifCore.A_DONE.equals(a);
                HabitNotifCore.cancelForHabit(c, hid, date);
                HabitNotifCore.enqueue(c, hid, date, done ? "done" : "skip");
                if (nid != HabitNotifCore.CARD_ID && nid != 0) NotificationManagerCompat.from(c).cancel(nid);
                HabitNotifCore.applyCardDelta(c, hid, done);
                HabitNotifCore.showCard(c);
                HabitNotifPlugin.ping();
            } else if (HabitNotifCore.A_SNOOZE.equals(a)) {
                if (nid != 0) NotificationManagerCompat.from(c).cancel(nid);
                int mins = HabitNotifCore.sp(c).getInt("snooze", 10);
                long ts = System.currentTimeMillis() + mins * 60000L;
                JSONObject it = new JSONObject();
                it.put("id", id + "~z" + ts);
                it.put("hid", hid);
                it.put("date", date);
                it.put("ts", ts);
                it.put("title", title);
                it.put("body", body);
                HabitNotifCore.addItem(c, it);
                HabitNotifCore.schedule(c, it);
            }
        } catch (Exception ignored) {
        }
    }

    private static String nz(String s) {
        return s == null ? "" : s;
    }
}
'''

JAVA['HabitBootReceiver'] = r'''package __PKG__;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/** يعيد جدولة التنبيهات وبطاقة القفل بعد إعادة تشغيل الجهاز أو تحديث التطبيق */
public class HabitBootReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context c, Intent i) {
        try {
            HabitNotifCore.rescheduleAll(c);
            HabitNotifCore.showCard(c);
        } catch (Exception ignored) {
        }
    }
}
'''



def rd(p):
    with open(p, encoding='utf-8') as f:
        return f.read()

def wr(p, s):
    with open(p, 'w', encoding='utf-8') as f:
        f.write(s)

def die(msg):
    print('ERROR: ' + msg)
    sys.exit(1)

if not os.path.isfile(MANIFEST):
    die('لم أجد %s — شغّل السكربت بعد "npx cap add android".' % MANIFEST)

# ---- 1) MainActivity + نسخ ملفات Java ----
cands = glob.glob(os.path.join(MAIN, 'java', '**', 'MainActivity.java'), recursive=True)
if not cands:
    die('لم أجد MainActivity.java (المشروع Kotlin؟).')
ma = cands[0]
src = rd(ma)
m = re.search(r'^\s*package\s+([\w.]+)\s*;', src, re.M)
if not m:
    die('تعذّر قراءة package من MainActivity.java')
PKG = m.group(1)
pdir = os.path.dirname(ma)
for name, code in JAVA.items():
    wr(os.path.join(pdir, name + '.java'), code.replace('__PKG__', PKG))
print('✔ نُسخت ملفات Java إلى', pdir, '(package %s)' % PKG)

if 'HabitNotifPlugin' not in src:
    line = 'registerPlugin(HabitNotifPlugin.class);'
    mm = re.search(r'^([ \t]*)registerPlugin\(', src, re.M)
    if mm:
        src = src[:mm.start()] + mm.group(1) + line + '\n' + src[mm.start():]
    else:
        ms = re.search(r'^([ \t]*)super\.onCreate\(', src, re.M)
        if ms:
            src = src[:ms.start()] + ms.group(1) + line + '\n' + src[ms.start():]
        else:
            mc = re.search(r'extends\s+BridgeActivity\s*\{', src)
            if not mc:
                die('تعذّر إيجاد class MainActivity extends BridgeActivity')
            add = ('\n    @Override\n    public void onCreate(android.os.Bundle savedInstanceState) {\n'
                   '        ' + line + '\n        super.onCreate(savedInstanceState);\n    }\n')
            src = src[:mc.end()] + add + src[mc.end():]
    wr(ma, src)
    print('✔ سُجّلت HabitNotifPlugin في MainActivity')
else:
    print('• HabitNotifPlugin مسجّلة من قبل')

# ---- 2) AndroidManifest ----
man = rd(MANIFEST)
perms = [
    '<uses-permission android:name="android.permission.POST_NOTIFICATIONS"/>',
    '<uses-permission android:name="android.permission.RECEIVE_BOOT_COMPLETED"/>',
    '<uses-permission android:name="android.permission.VIBRATE"/>',
    '<uses-permission android:name="android.permission.SCHEDULE_EXACT_ALARM" android:maxSdkVersion="32"/>',
    '<uses-permission android:name="android.permission.USE_EXACT_ALARM"/>',
]
add = ''
for p in perms:
    nm = re.search(r'android:name="([^"]+)"', p).group(1)
    if nm not in man:
        add += '    ' + p + '\n'
if add:
    i = man.find('<application')
    man = man[:i] + add.lstrip() + '    ' + man[i:]
if 'hm-notif:begin' not in man:
    rcv = ('\n        <!-- hm-notif:begin -->\n'
           '        <receiver android:name="%(p)s.HabitNotifReceiver" android:exported="false"/>\n'
           '        <receiver android:name="%(p)s.HabitBootReceiver" android:exported="true">\n'
           '            <intent-filter>\n'
           '                <action android:name="android.intent.action.BOOT_COMPLETED"/>\n'
           '                <action android:name="android.intent.action.MY_PACKAGE_REPLACED"/>\n'
           '            </intent-filter>\n'
           '        </receiver>\n'
           '        <!-- hm-notif:end -->\n    ') % {'p': PKG}
    i = man.rfind('</application>')
    if i < 0:
        die('لا يوجد </application> في AndroidManifest.xml')
    man = man[:i] + rcv + man[i:]
wr(MANIFEST, man)
print('✔ حُدّث AndroidManifest.xml')

# ---- 3) ودجت: السماح بالظهور على شاشة القفل ----
n = 0
for x in glob.glob(os.path.join(MAIN, 'res', 'xml', '*.xml')):
    t = rd(x)
    if '<appwidget-provider' not in t:
        continue
    mc = re.search(r'android:widgetCategory\s*=\s*"([^"]*)"', t)
    if mc:
        vals = [v for v in mc.group(1).split('|') if v]
        if 'keyguard' in vals:
            continue
        vals.append('keyguard')
        t = t[:mc.start()] + 'android:widgetCategory="%s"' % '|'.join(vals) + t[mc.end():]
    else:
        t = t.replace('<appwidget-provider', '<appwidget-provider android:widgetCategory="home_screen|keyguard"', 1)
    wr(x, t)
    n += 1
    print('✔ keyguard أُضيف إلى', os.path.basename(x))
if n == 0:
    print('• لا ملفات widget جديدة تحتاج تعديل (أو keyguard موجود)')

print('تم. ✅')
