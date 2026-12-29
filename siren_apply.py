#!/usr/bin/env python3
"""سايرون: مساعد صوتي بكلمة التنبيه «هاي سايرون» حتى والتطبيق مقفول + تنفيذ أوامر الموبايل + خدمة إتاحة.
بيشتغل بعد shortcuts_apply.py. آمن للتكرار. الاستخدام: python3 siren_apply.py android
"""
import os, re, sys

ROOT = sys.argv[1] if len(sys.argv) > 1 else 'android'
APP = os.path.join(ROOT, 'app/src/main')
PK = os.path.join(APP, 'java/com/habitmentality/app')
M = os.path.join(APP, 'AndroidManifest.xml')


def die(m):
    print('ERROR:', m); sys.exit(1)


def rd(p):
    with open(p, encoding='utf-8') as f:
        return f.read()


def wr(p, s):
    os.makedirs(os.path.dirname(p), exist_ok=True)
    with open(p, 'w', encoding='utf-8') as f:
        f.write(s)


for p in (M, os.path.join(PK, 'MainActivity.java'), os.path.join(APP, 'res/values/strings.xml'),
          os.path.join(PK, 'VoiceOverlayActivity.java'), os.path.join(APP, 'res/drawable/hm_ic_notif.xml')):
    if not os.path.exists(p):
        die('ناقص: ' + p)

JAVA = {}

# =====================================================================
JAVA['SirenCommands'] = r'''package com.habitmentality.app;

import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.SearchManager;
import android.content.ContentResolver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.content.pm.ResolveInfo;
import android.database.Cursor;
import android.hardware.camera2.CameraCharacteristics;
import android.hardware.camera2.CameraManager;
import android.media.AudioManager;
import android.os.PowerManager;
import android.net.Uri;
import android.os.BatteryManager;
import android.os.Handler;
import android.os.Looper;
import android.os.Bundle;
import android.os.Build;
import android.provider.AlarmClock;
import android.provider.ContactsContract;
import android.provider.Settings;
import android.telephony.SmsManager;
import android.view.KeyEvent;
import android.accessibilityservice.AccessibilityService;
import java.text.SimpleDateFormat;
import org.json.JSONArray;
import org.json.JSONObject;
import java.util.ArrayList;
import java.util.Calendar;
import java.util.Date;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/** منفّذ أوامر الموبايل لسايرون. run() بيرجّع الرد المنطوق، أو null لو الأمر مش من اختصاصه (يتحوّل لتنفيذ عادات التطبيق). */
public class SirenCommands {
    private static final Map<String, Integer> NUM = new HashMap<>();
    static {
        String[][] w = {
            {"1", "واحد", "واحده", "وحده"}, {"2", "اتنين", "اثنين", "اثنان", "تنين"},
            {"3", "تلاته", "ثلاثه", "تلات", "ثلاث"}, {"4", "اربعه", "اربع"}, {"5", "خمسه", "خمس"},
            {"6", "سته", "ست"}, {"7", "سبعه", "سبع"}, {"8", "تمانيه", "ثمانيه", "تمان", "ثمان"},
            {"9", "تسعه", "تسع"}, {"10", "عشره", "عشر"}, {"11", "احداشر", "احدعشر"},
            {"12", "اتناشر", "اثناعشر"}, {"15", "خمستاشر"}, {"20", "عشرين"}, {"30", "تلاتين", "ثلاثين"},
            {"40", "اربعين"}, {"45", "خمسه واربعين"}, {"50", "خمسين"}, {"60", "ستين"},
            {"1", "اولي"}, {"2", "ثانيه", "تانيه"}, {"3", "ثالثه", "تالته"}, {"4", "رابعه"}, {"5", "خامسه"},
            {"6", "سادسه"}, {"7", "سابعه"}, {"8", "ثامنه", "تامنه"}, {"9", "تاسعه"}, {"10", "عاشره"},
            {"11", "حداشر", "حاديه عشر"}, {"12", "تناشر"}
        };
        for (String[] r : w) for (int i = 1; i < r.length; i++) NUM.put(r[i], Integer.parseInt(r[0]));
    }

    // ---------- تطبيع النص ----------
    /** يشيل التشكيل والتطويل ويحوّل الأرقام الهندية لإنجليزية ويصغّر الحروف اللاتينية (الطول بيتغيّر). */
    static String clean(String raw) {
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < raw.length(); i++) {
            char c = raw.charAt(i);
            if ((c >= 0x064B && c <= 0x065F) || c == 0x0670 || c == 0x0640) continue;
            if (c >= 0x0660 && c <= 0x0669) c = (char) ('0' + (c - 0x0660));
            else if (c >= 0x06F0 && c <= 0x06F9) c = (char) ('0' + (c - 0x06F0));
            sb.append(Character.toLowerCase(c));
        }
        return sb.toString().replaceAll("\\s+", " ").trim();
    }

    /** تطبيع بنفس الطول (أ إ آ→ا، ى→ي، ة→ه) عشان المواضع تتطابق مع clean(). */
    static String norm(String s) {
        StringBuilder sb = new StringBuilder(s.length());
        for (int i = 0; i < s.length(); i++) {
            char c = s.charAt(i);
            if (c == 'أ' || c == 'إ' || c == 'آ') c = 'ا';
            else if (c == 'ى') c = 'ي';
            else if (c == 'ة') c = 'ه';
            else if (c >= '٠' && c <= '٩') c = (char) ('0' + (c - '٠'));
            else if (c >= '۰' && c <= '۹') c = (char) ('0' + (c - '۰'));
            sb.append(c);
        }
        return sb.toString();
    }

    private static Matcher mt(String n, String re) {
        Matcher m = Pattern.compile(re).matcher(n);
        return m.find() ? m : null;
    }

    private static boolean has(String n, String re) {
        return Pattern.compile(re).matcher(n).find();
    }

    // ---------- المدخل ----------
    /** الأصل أولًا (من غير أي تغيير)، ولو ما اتفهمش نجرّب صياغة مبسّطة («ممكن تفتحلي الواتس» → «افتح الواتس»). */
    public static String run(Context c, String raw) {
        String r = run0(c, raw);
        if (r != null || raw == null) return r;
        try {
            String cl = clean(raw), rw = SirenNlu.rewrite(cl);
            if (!rw.isEmpty() && !rw.equals(cl)) return run0(c, rw);
        } catch (Throwable ignored) { }
        return null;
    }

    private static String run0(Context c, String raw) {
        if (raw == null) return null;
        String cl = clean(raw);
        if (cl.isEmpty()) return null;
        String n = norm(cl);
        try {
            String r;
            if ((r = teach(c, n, cl)) != null) return r;
            if ((r = routineMgmt(c, n, cl)) != null) return r;
            cl = lexApply(c, cl);
            n = norm(cl);
            if ((r = unlockPhone(c, n)) != null) return r;
            if ((r = waNotif(c, n, cl)) != null) return r;
            if ((r = phone(c, n, cl)) != null) return r;
            if ((r = acc(c, n, cl)) != null) return r;
            if ((r = torch(c, n)) != null) return r;
            if (SirenYtLogic.isSkipCommand(n)) { SirenAccessibilityService.watchAds(20000); return "تمام، بتخطّى الإعلان"; }
            if ((r = song(c, n, cl)) != null) return r;
            if ((r = media(c, n)) != null) return r;
            if ((r = volume(c, n)) != null) return r;
            if ((r = timer(c, n)) != null) return r;
            if ((r = alarms(c, n)) != null) return r;
            if ((r = alarm(c, n)) != null) return r;
            if ((r = calendar(c, n, cl)) != null) return r;
            if ((r = msgApp(c, n, cl)) != null) return r;
            if ((r = sms(c, n, cl)) != null) return r;
            if ((r = call(c, n)) != null) return r;
            if ((r = info(c, n)) != null) return r;
            if ((r = tile(c, n)) != null) return r;
            if ((r = settings(c, n)) != null) return r;
            if ((r = search(c, n, cl)) != null) return r;
            if ((r = nav(c, n, cl)) != null) return r;
            if ((r = calc(n)) != null) return r;
            if ((r = openApp(c, n)) != null) return r;
        } catch (SecurityException e) {
            String w = String.valueOf(e.getMessage());
            String nm = w.equals("answer") ? "الرد على المكالمات" : w.equals("sms") ? "الرسائل" : w.equals("contacts") ? "جهات الاتصال" : w.equals("calendar") ? "التقويم" : w.equals("calllog") ? "سجل المكالمات" : null;
            return nm != null ? "تنقصني صلاحية «" + nm + "». فعّلها من إعدادات سايرون في التطبيق ثم كرر الطلب" : "تنقصني صلاحية، فعّلها من إعدادات سايرون في التطبيق";
        } catch (Throwable t) {
            String em = t.getMessage() == null ? "" : t.getMessage().replaceAll("\\s+", " ");
            return "حدثت مشكلة أثناء التنفيذ (" + t.getClass().getSimpleName() + (em.isEmpty() ? "" : ": " + em.substring(0, Math.min(60, em.length()))) + ")";
        }
        return null;
    }

    // ---------- أوامر متسلسلة وروتينات ----------
    /** يقسّم «أ وبعدين ب» لأوامر. ما يقسّمش لو فيه نص رسالة (عشان الجملة المقولة ما تتقطعش). */
    static java.util.List<String> chain(String cl) {
        java.util.List<String> out = new java.util.ArrayList<>();
        String n = norm(cl);
        if (has(n, "(?:تقول|بقول|بتقول|قوله|قولها|قولهم|رساله|موضوعه|اكتب)|^(?:احفظ|اعمل|سجل|ضيف|اضف)\\s*(?:لي)?\\s*روتين")) { out.add(cl); return out; }
        String[] p = cl.split("\\s+(?:وبعدين|وبعد كده|وبعد كدا|وبعدها|وبعد ما تخلص|بعدين|ثم|وكمان)\\s+|\\s+و(?=(?:افتح|افتحلي|شغل|شغلي|اتصل|اضبط|صحيني|وطي|ارفع|اقفل|وقف|اطفي|ابحث|كلم|رن)(?:\\s|$))");
        for (String x : p) { String t = x.trim(); if (!t.isEmpty() && out.size() < 6) out.add(t); }
        if (out.isEmpty()) out.add(cl);
        return out;
    }

    private static JSONObject routines(Context c) {
        try { return new JSONObject(c.getSharedPreferences("siren", Context.MODE_PRIVATE).getString("routines", "{}")); } catch (Throwable t) { return new JSONObject(); }
    }

    private static String rname(String n) {
        return n.replaceFirst("^(?:يا سايرون )?(?:شغل|نفذ|ابدا|فعل)?\\s*(?:ال)?(?:روتين|وضع)?\\s*", "").replaceFirst("^ال", "").trim();
    }

    /** لو الجملة اسم روتين محفوظ يرجّع أوامره، وإلا null. */
    static String routineCmds(Context c, String raw) {
        JSONObject o = routines(c);
        if (o.length() == 0) return null;
        String k = rname(norm(clean(raw)));
        if (k.isEmpty()) return null;
        java.util.Iterator<String> it = o.keys();
        while (it.hasNext()) { String key = it.next(); if (rname(key).equals(k)) return o.optString(key); }
        return null;
    }

    private static String routineMgmt(Context c, String n, String cl) {
        Matcher m = mt(n, "^(?:احفظ|اعمل|سجل|ضيف|اضف)\\s*(?:لي)?\\s*روتين\\s+(.+?)\\s*(?:[:：]|\\s(?:يعمل|يشغل|فيه|اللي فيه|اللي يعمل|هو))\\s*(.+)$");
        if (m != null) {
            String name = rname(m.group(1)), cmds = cl.substring(m.start(2), m.end(2)).trim();
            if (name.isEmpty() || cmds.isEmpty()) return null;
            JSONObject o = routines(c);
            if (o.length() >= 20 && !o.has(name)) return "عندك ٢٠ روتين، امسح واحد الأول";
            try { o.put(name, cmds); } catch (Throwable t) { return null; }
            c.getSharedPreferences("siren", Context.MODE_PRIVATE).edit().putString("routines", o.toString()).apply();
            return "تمام، حفظت روتين " + name + ". قول «" + name + "» أو «شغل روتين " + name + "» وأنفّذه";
        }
        if (has(n, "^(?:روتيناتي|الروتينات|ايه الروتينات|عندي روتينات ايه|اعرض الروتينات)$")) {
            JSONObject o = routines(c);
            if (o.length() == 0) return "مفيش روتينات محفوظة. قول مثلًا: احفظ روتين النوم يعمل وطي الصوت ثم اضبط منبه 6";
            StringBuilder sb = new StringBuilder("روتيناتك: ");
            java.util.Iterator<String> it = o.keys();
            while (it.hasNext()) sb.append(it.next()).append(it.hasNext() ? "، " : "");
            return sb.toString();
        }
        m = mt(n, "^(?:امسح|احذف|الغي|شيل)\\s*روتين\\s+(.+)$");
        if (m != null) {
            String name = rname(m.group(1));
            JSONObject o = routines(c);
            java.util.Iterator<String> it = o.keys();
            while (it.hasNext()) {
                String key = it.next();
                if (rname(key).equals(name)) { o.remove(key); c.getSharedPreferences("siren", Context.MODE_PRIVATE).edit().putString("routines", o.toString()).apply(); return "مسحت روتين " + name; }
            }
            return "ما لقيتش روتين اسمه " + name;
        }
        return null;
    }

    // ---------- قاموس المستخدم (تعلّم اللهجة) ----------
    private static JSONObject lex(Context c) {
        try { return new JSONObject(c.getSharedPreferences("siren", Context.MODE_PRIVATE).getString("lex", "{}")); } catch (Throwable t) { return new JSONObject(); }
    }

    private static void lexSave(Context c, JSONObject o) {
        c.getSharedPreferences("siren", Context.MODE_PRIVATE).edit().putString("lex", o.toString()).apply();
    }

    /** يدمج قاموس قادم من العقل: {"set":[{f,t}]} أو {"clear":1}. */
    static void lexMerge(Context c, String json) {
        try {
            JSONObject in = new JSONObject(json);
            if (in.has("clear")) { lexSave(c, new JSONObject()); return; }
            JSONArray a = in.optJSONArray("set");
            if (a == null) return;
            JSONObject o = lex(c);
            for (int i = 0; i < a.length(); i++) {
                JSONObject e = a.optJSONObject(i);
                if (e == null) continue;
                String f = norm(clean(e.optString("f", ""))), t = clean(e.optString("t", ""));
                if (!f.isEmpty() && !t.isEmpty() && o.length() < 200) o.put(f, t);
            }
            lexSave(c, o);
        } catch (Throwable ignored) { }
    }

    static JSONObject lexAll(Context c) { return lex(c); }

    static String lexApply(Context c, String cl) {
        JSONObject o = lex(c);
        if (o.length() == 0) return cl;
        java.util.Iterator<String> it = o.keys();
        while (it.hasNext()) {
            String k = it.next();
            String v = o.optString(k, "");
            if (k.isEmpty() || v.isEmpty()) continue;
            Matcher m = Pattern.compile("(?<![\\p{L}])" + Pattern.quote(k) + "(?![\\p{L}])").matcher(norm(cl));
            if (m.find()) cl = cl.substring(0, m.start()) + v + cl.substring(m.end());
        }
        return cl;
    }

    /** «تعلّم إن X يعني Y»: يحفظ عبارة المستخدم الخاصة. */
    private static String teach(Context c, String n, String cl) {
        Matcher m = mt(n, "^(?:تعلم|اتعلم|افتكر|احفظ)\\s*(?:ان|انه|ان لما اقول|لما اقول)?\\s*(.+?)\\s+(?:يعني|معناها|معناه|تبقي|يبقي)\\s+(.+)$");
        if (m == null) return null;
        String f = norm(cl.substring(m.start(1), m.end(1))).trim(), t = cl.substring(m.start(2), m.end(2)).trim();
        if (f.isEmpty() || t.isEmpty() || f.length() > 40) return null;
        JSONObject o = lex(c);
        try { o.put(f, t); } catch (Throwable ignored) { }
        lexSave(c, o);
        return "تم، تعلّمت أن «" + f + "» تعني «" + t + "»";
    }

    /** يمنع الخطوات الحساسة (اتصال/رسائل) لما تيجي من خطة ذكاء اصطناعي بعد قراءة الشاشة. */
    static boolean sensitive(String cmd) {
        return has(norm(clean(cmd)), "^(?:اتصل|كلم|رن|ابعت|ارسل)");
    }

    // ---------- تشغيل شاشة/نشاط من الخلفية ----------
    static String launch(final Context c, final Intent i, final String okReply) {
        i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        boolean locked = false;
        try { locked = ((android.app.KeyguardManager) c.getSystemService(Context.KEYGUARD_SERVICE)).isKeyguardLocked(); } catch (Throwable ignored) { }
        if (locked && !SirenService.appVisible && !i.getBooleanExtra(android.provider.AlarmClock.EXTRA_SKIP_UI, false)
                && !Intent.ACTION_CALL.equals(i.getAction())) {
            if (Build.VERSION.SDK_INT < 29 || Settings.canDrawOverlays(c)) {
                try {
                    SirenUnlockActivity.pending = i;
                    c.startActivity(new Intent(c, SirenUnlockActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_NO_ANIMATION));
                    return okReply;
                } catch (Throwable ignored) { SirenUnlockActivity.pending = null; }
            }
            notifyAct(c, i, okReply);
            return "الموبايل مقفول وفتح الشاشات محتاج بصمتك أو الرقم السري. ما أقدرش أنفّذ ده والموبايل مقفول، وبعتلك إشعار تضغطه بعد ما تفتحه";
        }
        boolean canBg = SirenService.appVisible || Build.VERSION.SDK_INT < 29 || Settings.canDrawOverlays(c);
        if (canBg) {
            try {
                final String before = SirenAccessibilityService.activePkg();
                c.startActivity(i);
                if (SirenAccessibilityService.inst != null && !SirenService.appVisible && !i.getBooleanExtra(android.provider.AlarmClock.EXTRA_SKIP_UI, false)) {
                    String tp = i.getPackage();
                    if (tp == null && i.getComponent() != null) tp = i.getComponent().getPackageName();
                    if (tp == null) {
                        try { ResolveInfo ri = c.getPackageManager().resolveActivity(i, 0); if (ri != null) tp = ri.activityInfo.packageName; } catch (Throwable ignored) { }
                    }
                    final String target = tp;
                    new Handler(Looper.getMainLooper()).postDelayed(() -> {
                        String now = SirenAccessibilityService.activePkg();
                        boolean ok = now != null && ((target != null && now.equals(target)) || !now.equals(before));
                        if (!ok) {
                            notifyAct(c, i, okReply);
                            SirenService.say("النظام منع فتح الشاشة من الخلفية، فعّل العرض فوق التطبيقات وإذن النوافذ المنبثقة من إعدادات الموبايل. بعتلك إشعار اضغطه");
                        }
                    }, 2200);
                }
                return okReply;
            } catch (Throwable t) { /* نكمل للإشعار */ }
        }
        notifyAct(c, i, okReply);
        return "لازم تفعّل «العرض فوق التطبيقات» لسايرون من إعدادات التطبيق عشان أنفّذ الأمر والتطبيق مقفول. بعتلك إشعار اضغط عليه";
    }

    private static void notifyAct(Context c, Intent i, String okReply) {
        try {
            NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
            if (Build.VERSION.SDK_INT >= 26 && nm.getNotificationChannel("hm_siren_act") == null)
                nm.createNotificationChannel(new NotificationChannel("hm_siren_act", "تنفيذ سايرون", NotificationManager.IMPORTANCE_HIGH));
            PendingIntent pi = PendingIntent.getActivity(c, (int) (System.currentTimeMillis() & 0xffffff), i,
                    PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
            android.app.Notification.Builder b = Build.VERSION.SDK_INT >= 26
                    ? new android.app.Notification.Builder(c, "hm_siren_act") : new android.app.Notification.Builder(c);
            b.setSmallIcon(R.drawable.hm_ic_notif).setContentTitle("سايرون: اضغط لإتمام الأمر")
                    .setContentText(okReply).setContentIntent(pi).setAutoCancel(true);
            nm.notify((int) (System.currentTimeMillis() & 0x7fffffff), b.build());
        } catch (Throwable ignored) { }
    }

    // ---------- خدمة الإتاحة ----------
    private static final String NO_ACC = "فعّل خدمة الإتاحة «سايرون» من إعدادات سايرون في التطبيق";

    /** رسالة تفرّق بين: مش مفعّلة، ومفعّلة بس النظام مش مشغّلها. */
    static String accMsg(Context c) {
        try {
            String e = Settings.Secure.getString(c.getContentResolver(), Settings.Secure.ENABLED_ACCESSIBILITY_SERVICES);
            if (e != null && e.contains(c.getPackageName() + "/"))
                return "خدمة الإتاحة مفعّلة لكن النظام مش مشغّلها. اقفلها وافتحها تاني من إعدادات الإتاحة، واستثنِ التطبيق من توفير البطارية";
        } catch (Throwable ignored) { }
        return Build.VERSION.SDK_INT >= 33
            ? "فعّل خدمة الإتاحة «سايرون». لو الخيار رمادي: إعدادات التطبيق ثم النقاط الثلاث ثم السماح بالإعدادات المقيّدة"
            : NO_ACC;
    }

    private static String acc(Context c, String n, String cl) {
        int act = -1;
        String r = null;
        if (has(n, "^(?:اقرا|اقرأ|اقري|اقرء)\\s*(?:ال)?شاشه")) {
            SirenAccessibilityService sv = SirenAccessibilityService.inst;
            if (sv == null) return accMsg(c);
            String d = sv.dump();
            return d.isEmpty() ? "الشاشة فارغة" : (d.length() > 400 ? d.substring(0, 400) : d);
        }
        if (has(n, "^(?:ارجع|رجوع|للخلف|ارجع لورا|اطلع بره)$")) { act = AccessibilityService.GLOBAL_ACTION_BACK; r = "تم الرجوع"; }
        else if (has(n, "^(?:(?:روح|ارجع|اخرج)\\s*(?:ل|الي)?\\s*)?(?:الشاشه الرئيسيه|الرئيسيه|هوم)$")) { act = AccessibilityService.GLOBAL_ACTION_HOME; r = "تم الانتقال إلى الشاشة الرئيسية"; }
        else if (has(n, "(?:التطبيقات الاخيره|اخر التطبيقات|التطبيقات المفتوحه)$")) { act = AccessibilityService.GLOBAL_ACTION_RECENTS; r = "هذه هي التطبيقات الأخيرة"; }
        else if (has(n, "^(?:افتح|نزل|اسحب)?\\s*(?:شريط)?\\s*(?:ال)?اشعارات$")) { act = AccessibilityService.GLOBAL_ACTION_NOTIFICATIONS; r = "تم فتح الإشعارات"; }
        else if (has(n, "الاعدادات السريعه")) { act = AccessibilityService.GLOBAL_ACTION_QUICK_SETTINGS; r = "تم فتح الإعدادات السريعة"; }
        else if (has(n, "(?:لقطه شاشه|سكرين شوت|صور الشاشه)")) { if (Build.VERSION.SDK_INT >= 28) { act = 9; r = "تم أخذ لقطة الشاشة"; } }
        else if (has(n, "^اقفل (?:ال)?(?:شاشه|موبايل|جهاز|تليفون)$")) { if (Build.VERSION.SDK_INT >= 28) { act = 8; r = "تم قفل الشاشة"; } }
        if (act >= 0) {
            SirenAccessibilityService s = SirenAccessibilityService.inst;
            if (s == null) return accMsg(c);
            return s.global(act) ? r : "لم أستطع تنفيذ هذا الأمر";
        }
        Matcher m;
        if ((m = mt(n, "^(?:اضغط|دوس|اختار|كليك)\\s*(?:علي|على)?\\s*(?:زر)?\\s*(.+)$")) != null) {
            SirenAccessibilityService s = SirenAccessibilityService.inst;
            if (s == null) return accMsg(c);
            String t = cl.substring(m.start(1), m.end(1));
            return s.clickText(t) ? "تم الضغط على " + t : "لم أجد «" + t + "» على الشاشة";
        }
        if (has(n, "^(?:انزل|نزل|اسكرول لتحت|اسحب لتحت|نزل الصفحه)$") || has(n, "^(?:اطلع|اسكرول لفوق|اسحب لفوق|طلع الصفحه)$")) {
            SirenAccessibilityService s = SirenAccessibilityService.inst;
            if (s == null) return accMsg(c);
            boolean down = has(n, "^(?:انزل|نزل|اسكرول لتحت|اسحب لتحت)");
            return s.scroll(down) ? (down ? "تم التمرير للأسفل" : "تم التمرير للأعلى") : "لا يوجد ما يمكن تمريره على الشاشة";
        }
        if ((m = mt(n, "^(?:اكتب هنا|اكتب في الخانه|اكتب في الحقل|ادخل النص)\\s+(.+)$")) != null) {
            SirenAccessibilityService s = SirenAccessibilityService.inst;
            if (s == null) return accMsg(c);
            String t = cl.substring(m.start(1), m.end(1));
            return s.typeText(t) ? "تمت الكتابة" : "اضغط على الخانة أولًا ثم أعد الأمر";
        }
        return null;
    }

    // ---------- الكشاف ----------
    private static String torch(Context c, String n) {
        if (!has(n, "(?:^|\\s)(?:ال)?(?:فلاش|كشاف|مصباح|لمبه الموبايل|ضوء الموبايل)")) return null;
        boolean off = has(n, "(?:اطفي|طفي|اقفل|وقف|اوقف|اغلق)");
        CameraManager cm = (CameraManager) c.getSystemService(Context.CAMERA_SERVICE);
        try {
            for (String id : cm.getCameraIdList()) {
                Boolean f = cm.getCameraCharacteristics(id).get(CameraCharacteristics.FLASH_INFO_AVAILABLE);
                if (f != null && f) {
                    cm.setTorchMode(id, !off);
                    return off ? "تم إطفاء الكشاف" : "تم تشغيل الكشاف";
                }
            }
        } catch (Throwable t) { return "تعذّر التحكم في الكشاف"; }
        return "الجهاز لا يحتوي على فلاش";
    }

    // ---------- الميديا ----------
    static volatile long mediaKeyAt = 0;
    private static void key(Context c, int code) {
        mediaKeyAt = System.currentTimeMillis();
        AudioManager am = (AudioManager) c.getSystemService(Context.AUDIO_SERVICE);
        am.dispatchMediaKeyEvent(new KeyEvent(KeyEvent.ACTION_DOWN, code));
        am.dispatchMediaKeyEvent(new KeyEvent(KeyEvent.ACTION_UP, code));
    }

    private static String media(Context c, String n) {
        boolean noun = has(n, "(?:اغني|موسيق|ميديا|مقطع|فيديو|اغاني|الصوت ده|التراك)");
        if (SirenService.localActive()) {
            if (has(n, "(?:(?:الاغنيه|المقطع|التراك|السوره|الملف)\\s*(?:الجايه|الجاي|التاليه|التالي|اللي بعدها|الي بعدها)|^(?:التالي|next|بعدها|الي بعدها|اللي بعدها|غيرها|غير الاغنيه|غير السوره)$)")) { if (SirenService.stepLocal(1)) return "تم الانتقال إلى التالي"; }
            if (has(n, "(?:(?:الاغنيه|المقطع|التراك|السوره|الملف)\\s*(?:السابقه|اللي فاتت|اللي قبلها|اللي فات|الي قبلها)|^(?:السابق|previous|اللي قبلها|الي قبلها)$)")) { if (SirenService.stepLocal(-1)) return "تم الرجوع إلى السابق"; }
            if (has(n, "^(?:وقف|اوقف|اقفل|اسكت|كفايه|بطل)(?:\\s*(?:ال)?(?:اغنيه|موسيقي|مزيكا|صوت|صوتيات|تشغيل|سوره|قران|تلاوه|ملف|مقطع|تراك|ده|دي|دا))?(?:\\s*خالص|\\s*نهائي)?$") && !has(n, "^(?:وقف|اوقف)$|بوز|مؤقتا")) { SirenService.stopLocal(); return "تم إيقاف الأغنية"; }
            if (has(n, "(?:بوز|pause|وقف|اوقف|اسكت)")) { if (SirenService.pauseLocal()) return "تم الإيقاف المؤقت"; }
            if (noun && has(n, "(?:كمل|شغل|استمر|play)") || has(n, "^(?:كمل|كملها|استمر)$")) { if (SirenService.resumeLocal()) return "تم الاستكمال"; }
        }
        if (has(n, "(?:الاغنيه|المقطع|التراك|الفيديو)\\s*(?:الجايه|الجاي|التاليه|التالي|اللي بعدها|اللي بعده)|(?:الاغنيه|المقطع)\\s*اللي بعد|^(?:التالي|next)$")) { key(c, KeyEvent.KEYCODE_MEDIA_NEXT); return "تم الانتقال إلى الأغنية التالية"; }
        if (has(n, "(?:الاغنيه|المقطع|التراك)\\s*(?:السابقه|اللي فاتت|اللي قبلها|اللي فات)|^(?:السابق|previous)$")) { key(c, KeyEvent.KEYCODE_MEDIA_PREVIOUS); return "تم الرجوع إلى الأغنية السابقة"; }
        if (noun && has(n, "(?:وقف|اوقف|بوز|كفايه|pause|اسكت)")) { key(c, KeyEvent.KEYCODE_MEDIA_PAUSE); return "تم إيقاف التشغيل"; }
        if (noun && has(n, "(?:شغل|كمل|ابدا|play)")) {
            final AudioManager am0 = (AudioManager) c.getSystemService(Context.AUDIO_SERVICE);
            if (am0.isMusicActive()) return "الموسيقى شغالة بالفعل";
            key(c, KeyEvent.KEYCODE_MEDIA_PLAY);
            final Context cc = c;
            new Handler(Looper.getMainLooper()).postDelayed(() -> {
                try {
                    if (am0.isMusicActive() || SirenService.localActive()) return;
                    String r = localSong(cc, "", false, true, false);
                    SirenService.say(r != null ? r : "مفيش حاجة اشتغلت. قولي اسم الأغنية اللي عايزها، مثلًا: شغل اغنية كذا من التنزيلات");
                } catch (Throwable ignored) { }
            }, 1600);
            return "ثانية";
        }
        return null;
    }

    // ---------- الصوت ----------
    private static String volume(Context c, String n) {
        if (!has(n, "(?:^|\\s)(?:ال)?صوت(?:\\s|$)|فوليوم|volume")) return null;
        AudioManager am = (AudioManager) c.getSystemService(Context.AUDIO_SERVICE);
        int max = am.getStreamMaxVolume(AudioManager.STREAM_MUSIC);
        Matcher m = mt(n, "(\\d{1,3})");
        if (m != null) {
            int p = Math.max(0, Math.min(100, Integer.parseInt(m.group(1))));
            am.setStreamVolume(AudioManager.STREAM_MUSIC, Math.round(max * p / 100f), AudioManager.FLAG_SHOW_UI);
            return "تم ضبط الصوت على " + p + " بالمئة";
        }
        if (has(n, "(?:اكتم|ميوت|صامت|اسكت)")) { am.setStreamVolume(AudioManager.STREAM_MUSIC, 0, AudioManager.FLAG_SHOW_UI); return "تم كتم الصوت"; }
        if (has(n, "(?:اعلي|اقصي|اخر حاجه|ماكس|max)")) { am.setStreamVolume(AudioManager.STREAM_MUSIC, max, AudioManager.FLAG_SHOW_UI); return "تم رفع الصوت إلى الحد الأقصى"; }
        if (has(n, "(?:ارفع|زود|زيد|علي|عالي)")) {
            for (int i = 0; i < 2; i++) am.adjustStreamVolume(AudioManager.STREAM_MUSIC, AudioManager.ADJUST_RAISE, i == 1 ? AudioManager.FLAG_SHOW_UI : 0);
            return "تم رفع الصوت";
        }
        if (has(n, "(?:وطي|اخفض|نزل|قلل|وطيه)")) {
            for (int i = 0; i < 2; i++) am.adjustStreamVolume(AudioManager.STREAM_MUSIC, AudioManager.ADJUST_LOWER, i == 1 ? AudioManager.FLAG_SHOW_UI : 0);
            return "تم خفض الصوت";
        }
        return null;
    }

    // ---------- أرقام ----------
    private static int wordOrDigit(String tok) {
        if (tok == null || tok.isEmpty()) return -1;
        if (tok.matches("\\d{1,3}")) return Integer.parseInt(tok);
        String t = tok.startsWith("ال") ? tok.substring(2) : tok;
        Integer v = NUM.get(t);
        if (v == null && t.length() > 3 && "بلع".indexOf(t.charAt(0)) >= 0) {
            String u = t.substring(1);
            if (u.startsWith("ال")) u = u.substring(2);
            v = NUM.get(u);
        }
        return v == null ? -1 : v;
    }

    // ---------- المؤقت ----------
    private static String timer(Context c, String n) {
        if (!has(n, "(?:مؤقت|تايمر|عداد|timer)")) return null;
        int sec = -1;
        if (has(n, "(?:نص|نصف)\\s*ساعه")) sec = 1800;
        else if (has(n, "ربع\\s*ساعه")) sec = 900;
        else {
            String[] tk = n.split(" ");
            for (int i = 0; i + 1 < tk.length; i++) {
                int v = wordOrDigit(tk[i]);
                if (v < 0) continue;
                String u = tk[i + 1];
                if (u.startsWith("ثاني") || u.startsWith("ثواني") || u.startsWith("ثانيه")) { sec = v; break; }
                if (u.startsWith("دقيق") || u.startsWith("دقايق")) { sec = v * 60; break; }
                if (u.startsWith("ساع")) { sec = v * 3600; break; }
            }
        }
        if (sec <= 0) return "ما هي المدة؟ مثلًا: مؤقت عشر دقائق";
        Intent i = new Intent(AlarmClock.ACTION_SET_TIMER)
                .putExtra(AlarmClock.EXTRA_LENGTH, sec).putExtra(AlarmClock.EXTRA_SKIP_UI, true)
                .putExtra(AlarmClock.EXTRA_MESSAGE, "سايرون");
        String d = sec >= 3600 ? (sec / 3600) + " ساعة" : sec >= 60 ? (sec / 60) + " دقيقة" : sec + " ثانية";
        return launch(c, i, "تم ضبط مؤقت لمدة " + d);
    }

    // ---------- المنبّه ----------
    private static long pendAlarm = 0;

    private static String told(Context c) {
        c.getSharedPreferences("siren_alarms", Context.MODE_PRIVATE).edit().putBoolean("told", true).apply();
        return ". ملحوظة: منبه سايرون هيرن من سايرون نفسه ومش بيظهر جوه تطبيق الساعة، بس بيظهر كمنبه جاي في شريط الحالة";
    }

    /** «منبهاتي» / «الغي المنبه» — منبهات سايرون الخاصة (مش بتظهر جوه تطبيق الساعة). */
    private static String alarms(Context c, String n) {
        if (has(n, "(?:الغي|امسح|شيل|احذف|الغاء)\\s*(?:كل\\s*)?(?:ال)?منبه")) {
            int k = SirenAlarmReceiver.cancelAll(c);
            return k > 0 ? "تم إلغاء " + k + " منبه من منبهات سايرون" : "مفيش منبهات من سايرون جاية";
        }
        if (has(n, "(?:منبهاتي|المنبهات(?: الي)?|كام منبه|ايه المنبهات|وريني المنبهات|المنبه الجاي|منبه الجاي)") && !has(n, "(?:ظبط|اضبط|صحيني)")) return SirenAlarmReceiver.describe(c);
        return null;
    }

    /** «بعد ساعتين / نص ساعة / 20 دقيقة / ساعة ونص» → دقائق، أو -1. */
    private static int relMinutes(String n) {
        Matcher m = Pattern.compile("بعد\\s+(.+)$").matcher(n);
        if (!m.find()) return -1;
        String r = m.group(1).trim();
        if (r.matches("^(?:نص|نصف)\\s*ساعه.*")) return 30;
        if (r.matches("^ربع\\s*ساعه.*")) return 15;
        if (r.matches("^ساعتين.*")) return 120;
        if (r.matches("^ساعه\\s*و\\s*(?:نص|نصف).*")) return 90;
        if (r.matches("^ساعه(?:\\s.*)?$")) return 60;
        if (r.matches("^دقيقتين.*")) return 2;
        String[] t = r.split(" ");
        if (t.length >= 2) {
            int v = wordOrDigit(t[0]);
            if (v > 0) {
                if (t[1].startsWith("دقيق") || t[1].startsWith("دقايق") || t[1].startsWith("دقائق")) return v;
                if (t[1].startsWith("ساع")) return v * 60;
            }
        }
        return -1;
    }

    private static String alarm(Context c, String n) {
        boolean trig = has(n, "(?:صحيني|منبه|اصحيني|نبهني|فوقني|ظبط ?(?:لي)? ?الساعه)");
        boolean pend = !trig && System.currentTimeMillis() - pendAlarm < 90000 && n.split(" ").length <= 8
                && has(n, "(?:\\d|الساعه|ال(?:اولي|ثانيه|تانيه|ثالثه|تالته|رابعه|خامسه|سادسه|سابعه|ثامنه|تامنه|تاسعه|عاشره))|^(?:سبعه|سته|خمسه|اربعه|تمانيه|ثمانيه|تسعه|عشره|تلاته|اتنين|واحده)");
        if (!trig && !pend) return null;
        int rel = relMinutes(n);
        String[] tk = n.split(" ");
        int h = -1, mi = 0;
        if (rel > 0) {
            Calendar rc = Calendar.getInstance();
            rc.add(Calendar.MINUTE, rel);
            h = rc.get(Calendar.HOUR_OF_DAY); mi = rc.get(Calendar.MINUTE);
        }
        for (int i = 0; i < tk.length && h < 0; i++) {
            String t = tk[i];
            Matcher m = Pattern.compile("^(\\d{1,2})[:.](\\d{2})$").matcher(t);
            if (m.find()) { h = Integer.parseInt(m.group(1)); mi = Integer.parseInt(m.group(2)); break; }
            int v = wordOrDigit(t);
            if (v >= 0 && v <= 24) {
                h = v;
                boolean ila = i > 0 && tk[i - 1].equals("الا");
                for (int j = i + 1; j < Math.min(tk.length, i + 3); j++) {
                    String x = tk[j];
                    if (x.matches("و?(?:نص|نصف)")) { mi = 30; break; }
                    if (x.matches("و?ربع")) { mi = 15; break; }
                    if (x.matches("و?ثلث")) { mi = 20; break; }
                    if (x.equals("الا") && j + 1 < tk.length) {
                        String y = tk[j + 1];
                        if (y.equals("ربع")) { h = (h + 23) % 24; mi = 45; }
                        else if (y.equals("ثلث")) { h = (h + 23) % 24; mi = 40; }
                        else {
                            int mv = wordOrDigit(y);
                            if (mv > 0 && mv < 30) { h = (h + 23) % 24; mi = 60 - mv; }
                        }
                        break;
                    }
                    Matcher mm = Pattern.compile("^و?(\\d{1,2})$").matcher(x);
                    if (mm.find() && j + 1 < tk.length && tk[j + 1].startsWith("دقيق")) { mi = Integer.parseInt(mm.group(1)); break; }
                }
                if (ila) { /* "الا" قبل الرقم نادر؛ نتجاهله */ }
            }
        }
        if (h < 0 || h > 24 || mi > 59) {
            if (pend) return null;
            pendAlarm = System.currentTimeMillis();
            return "في أي ساعة؟ مثلًا: الساعة سبعة ونص";
        }
        pendAlarm = 0;
        boolean pm = has(n, "(?:مساء|بالليل|ليلا|العصر|عصرا|المغرب|الظهر|ظهرا|بعد الظهر)");
        boolean am = has(n, "(?:الصبح|صباحا|بالصبح|فجرا|الفجر)");
        if (rel > 0) { /* وقت نسبي: الساعة محسوبة 24 */ }
        else if (pm && h < 12) h += 12;
        else if (am && h == 12) h = 0;
        else if (!pm && !am && h >= 1 && h <= 12) {
            Calendar now = Calendar.getInstance();
            int cur = now.get(Calendar.HOUR_OF_DAY) * 60 + now.get(Calendar.MINUTE);
            int a = (h % 12) * 60 + mi, b = a + 720;
            int da = (a - cur + 1440) % 1440, db = (b - cur + 1440) % 1440;
            h = da <= db ? (h % 12) : (h % 12) + 12;
        }
        h = h % 24;
        String hh = String.format(Locale.US, "%d:%02d", (h % 12 == 0 ? 12 : h % 12), mi);
        // الأولوية: تطبيق الساعة نفسه (المنبه يظهر في قائمة المنبهات). منبه سايرون الخاص احتياطي لو تطبيق الساعة ما سجّلش المنبه فعلًا.
        Intent i = new Intent(AlarmClock.ACTION_SET_ALARM)
                .putExtra(AlarmClock.EXTRA_HOUR, h).putExtra(AlarmClock.EXTRA_MINUTES, mi)
                .putExtra(AlarmClock.EXTRA_MESSAGE, "سايرون").putExtra(AlarmClock.EXTRA_SKIP_UI, true);
        String when = hh + (h >= 12 ? " مساءً" : " صباحًا");
        final Calendar tgt = Calendar.getInstance();
        tgt.set(Calendar.HOUR_OF_DAY, h); tgt.set(Calendar.MINUTE, mi); tgt.set(Calendar.SECOND, 0); tgt.set(Calendar.MILLISECOND, 0);
        boolean tmr0 = false;
        if (tgt.getTimeInMillis() <= System.currentTimeMillis() + 1000) { tgt.add(Calendar.DAY_OF_YEAR, 1); tmr0 = true; }
        final boolean tmr = tmr0;
        final String fwhen = when;
        String r0 = launch(c, i, "تم ضبط المنبه على الساعة " + when + " في تطبيق الساعة");
        if (r0 != null && r0.startsWith("تم ضبط")) {
            // launch بيرجّع نجاح بمجرد إرسال الأمر؛ نتأكد بعد ثواني إن تطبيق الساعة سجّل المنبه، وإلا نضبطه بمنبه سايرون وننبّه المستخدم بصدق.
            final Context cc = c.getApplicationContext();
            new Handler(Looper.getMainLooper()).postDelayed(() -> {
                if (clockHas(cc, tgt.getTimeInMillis())) return;
                String sr2 = SirenAlarmReceiver.schedule(cc, tgt.getTimeInMillis(), "سايرون");
                SirenService.say(sr2 == null
                        ? "تطبيق الساعة ما سجّلش المنبه، فضبطته بمنبه سايرون على الساعة " + fwhen + (tmr ? " بكرة" : "")
                        : "ما قدرتش أضبط المنبه. فعّل إذن «المنبهات والتذكيرات» لسايرون من إعدادات الموبايل وقولي تاني");
            }, 3500);
            return r0;
        }
        String sr = SirenAlarmReceiver.schedule(c, tgt.getTimeInMillis(), "سايرون");
        if (sr == null) return "تم ضبط المنبه على الساعة " + when + (tmr ? " بكرة" : "") + (c.getSharedPreferences("siren_alarms", Context.MODE_PRIVATE).getBoolean("told", false) ? "" : told(c));
        return r0;
    }

    /** هل تطبيق الساعة سجّل منبه في الميعاد ده؟ نقارن بأقرب منبه نظام؛ لو في منبه أبكر منه ما نقدرش نحكم فنفترض إنه اتسجّل (عشان ما نضاعفش المنبه). */
    static boolean clockHas(Context c, long target) {
        try {
            android.app.AlarmManager am = (android.app.AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
            android.app.AlarmManager.AlarmClockInfo ai = am.getNextAlarmClock();
            if (ai == null) return false;
            long t = ai.getTriggerTime();
            if (Math.abs(t - target) < 90000L) return true;
            return t < target;
        } catch (Throwable t) { return true; }
    }

    // ---------- جهات الاتصال ----------
    private static final Map<String, String> DIG = new HashMap<>();
    static {
        String[][] d = {{"0", "صفر", "زيرو", "زيره"}, {"1", "واحد", "وحده", "واحده"}, {"2", "اتنين", "اثنين", "تنين"},
            {"3", "تلاته", "ثلاثه", "تلات"}, {"4", "اربعه", "اربع"}, {"5", "خمسه", "خمس"}, {"6", "سته", "ست"},
            {"7", "سبعه", "سبع"}, {"8", "تمانيه", "ثمانيه", "تمان"}, {"9", "تسعه", "تسع"}};
        for (String[] r : d) for (int i = 1; i < r.length; i++) DIG.put(r[i], r[0]);
    }

    /** يطلع رقم تليفون من كلام زي «الرقم 0101 234 5678» أو «صفر واحد صفر…»؛ null لو مش رقم. */
    static String phoneOf(String who) {
        String t = norm(clean(who)).replaceFirst("^(?:(?:ال)?(?:رقم|نمره)\\s*(?:التليفون|الموبايل|ده|دا)?\\s*)+", "").trim();
        if (t.isEmpty()) return null;
        StringBuilder sb = new StringBuilder();
        for (String tok : t.split("[\\s\\-,.]+")) {
            if (tok.isEmpty()) continue;
            if (!DIG.containsKey(tok) && tok.startsWith("و") && tok.length() > 1) tok = tok.substring(1);
            if (tok.matches("\\+?\\d+")) sb.append(tok);
            else if (DIG.containsKey(tok)) sb.append(DIG.get(tok));
            else return null;
        }
        String r = sb.toString();
        return r.replaceAll("\\D", "").length() >= 3 ? r : null;
    }

    private static String strip(String q) {
        q = q.trim().replaceFirst("^(?:(?:ال)?(?:رقم|نمره|جهه اتصال|جهه|صاحب)\\s+)+", "").trim();
        q = q.replaceFirst("^(?:علي |على |الي |ب|ل|ع)", "");
        return q.replaceFirst("^ال(?=\\S{3,})", "").trim();
    }

    private static List<String> names(String raw) {
        List<String> l = new ArrayList<>();
        String s = raw.trim();
        l.add(s);
        String t = strip(s);
        if (!t.equals(s) && !t.isEmpty()) l.add(t);
        String u = s.replaceFirst("^(?:علي |على |الي |ب|ل|ع)", "");
        if (!u.equals(s) && !u.isEmpty() && !l.contains(u)) l.add(u);
        return l;
    }

    private static int lev(String a, String b) {
        int[] p = new int[b.length() + 1], q = new int[b.length() + 1];
        for (int j = 0; j <= b.length(); j++) p[j] = j;
        for (int i = 1; i <= a.length(); i++) {
            q[0] = i;
            for (int j = 1; j <= b.length(); j++)
                q[j] = Math.min(Math.min(q[j - 1] + 1, p[j] + 1), p[j - 1] + (a.charAt(i - 1) == b.charAt(j - 1) ? 0 : 1));
            int[] x = p; p = q; q = x;
        }
        return p[b.length()];
    }

    /** يشيل «ال» وهمزات/حروف متقاربة عشان التعرّف الصوتي (ذ/ز، ث/س، ض/ظ، ق/ك...). */
    private static String fz(String s) {
        return s.replace('ذ', 'ز').replace('ث', 'س').replace('ظ', 'ض').replace('ق', 'ك').replace('ء', 'ا').replace('ؤ', 'و').replace('ئ', 'ي');
    }

    private static int score(String nn, String q) {
        if (q.isEmpty()) return 0;
        if (nn.equals(q)) return 100;
        if (nn.startsWith(q + " ")) return 90;
        if (nn.startsWith(q)) return 80;
        if (nn.contains(" " + q)) return 70;
        if (nn.contains(q)) return 60;
        String fn = fz(nn), fq = fz(q);
        if (fn.equals(fq)) return 95;
        if (fn.startsWith(fq)) return 75;
        if (fn.contains(fq)) return 55;
        // كل كلمات الطلب موجودة (بأي ترتيب) أو قريبة بحرف واحد
        String[] qt = fq.split(" "), nt = fn.split(" ");
        int ok = 0;
        for (String a : qt) {
            for (String b : nt) {
                if (a.equals(b) || (a.length() >= 3 && b.length() >= 3 && lev(a, b) <= (a.length() >= 6 ? 2 : 1))) { ok++; break; }
            }
        }
        if (ok == qt.length) return 50 + ok;
        if (qt.length == 1 && ok == 0 && fq.length() >= 4 && lev(fq, fn) <= 2) return 40;
        return 0;
    }

    /** {الاسم, الرقم} أو null؛ بيرمي SecurityException لو الصلاحية ناقصة. */
    private static String[] contact(Context c, String raw) {
        if (c.checkSelfPermission(android.Manifest.permission.READ_CONTACTS) != PackageManager.PERMISSION_GRANTED)
            throw new SecurityException("contacts");
        List<String> qs = new ArrayList<>();
        for (String q : names(raw)) qs.add(norm(clean(q)));
        String[] best = null;
        int bs = 0;
        ContentResolver cr = c.getContentResolver();
        try (Cursor cu = cr.query(ContactsContract.CommonDataKinds.Phone.CONTENT_URI,
                new String[]{ContactsContract.CommonDataKinds.Phone.DISPLAY_NAME, ContactsContract.CommonDataKinds.Phone.NUMBER}, null, null, null)) {
            if (cu == null) return null;
            while (cu.moveToNext()) {
                String nm = cu.getString(0), num = cu.getString(1);
                if (nm == null || num == null) continue;
                String nn = norm(clean(nm));
                int sc = 0;
                for (String q : qs) sc = Math.max(sc, score(nn, q));
                if (sc > bs) { bs = sc; best = new String[]{nm, num}; }
            }
        }
        return best;
    }

    /** «آخر رقم» / «اللي كلمني» / «المكالمة الفايتة» من سجل المكالمات. {الاسم, الرقم} أو null لو مش طلب من النوع ده. */
    private static String[] lastCall(Context c, String who) {
        boolean last = has(who, "(?:^|\\s)(?:ال)?اخر\\s*(?:رقم|واحد|مكالمه|شخص|اتصال|حد)?")
                || has(who, "^(?:ال)?(?:رقم|واحد|شخص|حد)?\\s*(?:اللي|الي|الذي)\\s*(?:كلمني|اتصل|فاتني|فاتتني|رن|كلمته|رنيت)")
                || has(who, "(?:ال)?(?:مكالمه|اتصال)\\s*(?:ال)?(?:فايته|فائته|فاتتني|ضايعه|الاخيره)");
        if (!last) return null;
        if (c.checkSelfPermission(android.Manifest.permission.READ_CALL_LOG) != PackageManager.PERMISSION_GRANTED) throw new SecurityException("calllog");
        boolean out = has(who, "(?:كلمته|كلمتها|اتصلت|رنيت|طلبت|اتصل بيه|اتصل بيها)");
        boolean in = !out && has(who, "(?:كلمني|اتصل بي|رن علي|رن عليا|فاتني|فاتتني|فايته|فائته|ضايعه|جالي|اتصل بيا)");
        boolean missed = has(who, "(?:فاتني|فاتتني|فايته|فائته|ضايعه|فاتت)");
        try (Cursor cu = c.getContentResolver().query(android.provider.CallLog.Calls.CONTENT_URI,
                new String[]{android.provider.CallLog.Calls.NUMBER, android.provider.CallLog.Calls.CACHED_NAME, android.provider.CallLog.Calls.TYPE},
                null, null, android.provider.CallLog.Calls.DATE + " DESC")) {
            int k = 0;
            while (cu != null && cu.moveToNext() && k++ < 60) {
                int t = cu.getInt(2);
                boolean ok = missed ? (t == 3 || t == 5) : out ? t == 2 : in ? (t == 1 || t == 3 || t == 5) : true;
                String num = cu.getString(0);
                if (!ok || num == null || num.isEmpty()) continue;
                String nm = cu.getString(1);
                if (nm == null || nm.isEmpty()) nm = nameOf(c, num);
                return new String[]{nm != null ? nm : num, num};
            }
        }
        return new String[]{null, null};
    }

    private static final String CALL_RE = "^(?:اتصل(?:ي)?(?:\\s+(?:ب|علي|على|ل))?|اتصال(?:\\s+(?:ب|ل))?|كلم(?:ني)?(?:لي)?|رن(?:\\s+(?:علي|على|ل|ع))?|دق(?:\\s+(?:علي|على|ل|ع))?|اطلب(?:لي)?|كلملي)\\s*(.+)$";

    private static String call(Context c, String n) {
        Matcher m = mt(n, CALL_RE);
        String who;
        if (m != null) who = m.group(1).trim();
        else if (has(n, "^(?:رجع|ارجع|رجعلي|رجعلى)\\s*(?:ال)?(?:اتصال|مكالمه)")) who = "اخر مكالمه فاتتني";
        else return null;
        String name = who, num = phoneOf(who);
        if (num == null) {
            String[] lc = lastCall(c, who);
            if (lc != null) {
                if (lc[1] == null) return "مفيش مكالمات في السجل تطابق طلبك";
                name = lc[0]; num = lc[1];
            }
        }
        if (num == null) {
            String[] ct = contact(c, who);
            if (ct == null) return "لم أجد «" + strip(who) + "» في جهات الاتصال. جرّب تقول الاسم زي ما هو مسجّل، أو قل الرقم، أو «اتصل بآخر رقم».";
            name = ct[0]; num = ct[1];
        }
        boolean can = c.checkSelfPermission(android.Manifest.permission.CALL_PHONE) == PackageManager.PERMISSION_GRANTED;
        if (can) {
            try { // placeCall بيشتغل حتى والتطبيق مقفول، من غير فتح شاشة
                android.telecom.TelecomManager tm = (android.telecom.TelecomManager) c.getSystemService(Context.TELECOM_SERVICE);
                tm.placeCall(Uri.fromParts("tel", num, null), new Bundle());
                return "جارٍ الاتصال بـ " + name;
            } catch (Throwable ignored) { }
        }
        Intent i = new Intent(can ? Intent.ACTION_CALL : Intent.ACTION_DIAL, Uri.parse("tel:" + Uri.encode(num)));
        return launch(c, i, (can ? "جارٍ الاتصال بـ " : "تم تجهيز الاتصال بـ ") + name);
    }

    // ---------- رسائل واتساب وإيميل بدون ما تدخل التطبيق ----------
    private static String intl(Context c, String num) {
        String d = num.replaceAll("[^\\d+]", "");
        if (d.startsWith("+")) return d.substring(1);
        if (d.startsWith("00")) return d.substring(2);
        String iso = "";
        try { iso = ((android.telephony.TelephonyManager) c.getSystemService(Context.TELEPHONY_SERVICE)).getSimCountryIso(); } catch (Throwable ignored) { }
        if (d.startsWith("0") && d.length() == 11 && (iso == null || iso.isEmpty() || iso.equalsIgnoreCase("eg"))) return "20" + d.substring(1);
        return d;
    }

    private static String emailOf(Context c, String raw) {
        if (c.checkSelfPermission(android.Manifest.permission.READ_CONTACTS) != PackageManager.PERMISSION_GRANTED) throw new SecurityException("contacts");
        String q = norm(clean(strip(raw)));
        String best = null; int bs = 0;
        try (Cursor cu = c.getContentResolver().query(ContactsContract.CommonDataKinds.Email.CONTENT_URI,
                new String[]{ContactsContract.CommonDataKinds.Email.DISPLAY_NAME, ContactsContract.CommonDataKinds.Email.ADDRESS}, null, null, null)) {
            while (cu != null && cu.moveToNext()) {
                if (cu.getString(0) == null || cu.getString(1) == null) continue;
                int sc = score(norm(clean(cu.getString(0))), q);
                if (sc > bs) { bs = sc; best = cu.getString(1); }
            }
        }
        return best;
    }

    private static void afterSend(final String what) {
        final Handler hd = new Handler(Looper.getMainLooper());
        hd.postDelayed(() -> {
            SirenAccessibilityService sv = SirenAccessibilityService.inst;
            boolean ok = false;
            if (sv != null) for (String l : new String[]{"إرسال", "Send", "ارسال", "SEND"}) { if (sv.clickText(l)) { ok = true; break; } }
            final boolean done = ok;
            hd.postDelayed(() -> {
                if (done) SirenService.say("اتبعتت " + what);
                else SirenService.say("جهّزت " + what + " بس ما لقيتش زر الإرسال. فعّل خدمة الإتاحة أو دوس إرسال بنفسك");
            }, 900);
        }, 3800);
    }

    private static String msgApp(Context c, String n0, String cl0) {
        Matcher am = Pattern.compile("\\s*(?:علي|على|في|عبر|ب|من خلال)?\\s*(?:ال)?(واتساب|واتس اب|واتس|ايميل|جيميل|الايميل|بريد)").matcher(n0);
        if (!am.find()) return null;
        String app = am.group(1);
        boolean mail = app.matches("ايميل|جيميل|الايميل|بريد");
        String n = n0.substring(0, am.start()) + " " + n0.substring(am.end());
        String cl = cl0.substring(0, am.start()) + " " + cl0.substring(am.end());
        Matcher m = mt(n, "^(?:ابعت|ابعتلي|ابعتله|ارسل|اكتب|ارسلي)\\s*(?:رساله|مسج|رسايل)?\\s*(?:ل|الي)?\\s*(.+?)\\s+(?:تقول|بنص|نصها|مضمونها|بيقول|وقوله|قوله|وقل له|مفادها|فيها|و قول)\\s+(.+)$");
        if (m == null) return null;
        String who = cl.substring(m.start(1), m.end(1)).replaceAll("\\s+", " ").trim();
        String body = cl.substring(m.start(2), m.end(2)).trim();
        if (who.isEmpty() || body.isEmpty()) return null;
        if (mail) {
            String subj = "";
            Matcher sm = Pattern.compile("^(.+?)\\s+(?:موضوعه|بموضوع|عنوانه|بعنوان)\\s+(.+)$").matcher(who);
            if (sm.find()) { who = sm.group(1).trim(); subj = sm.group(2).trim(); }
            String to = who.contains("@") ? who.replace(" ", "") : emailOf(c, who);
            if (to == null) return "ما لقيتش إيميل لـ «" + who + "» في جهات الاتصال";
            Intent i = new Intent(Intent.ACTION_SENDTO, Uri.parse("mailto:" + Uri.encode(to) + "?subject=" + Uri.encode(subj) + "&body=" + Uri.encode(body)));
            String ok = "جارٍ إرسال الإيميل إلى " + to;
            String r = launch(c, i, ok);
            if (ok.equals(r)) afterSend("الإيميل إلى " + to);
            return r;
        }
        String name = who, num = phoneOf(who);
        if (num == null) {
            String[] ct = contact(c, who);
            if (ct == null) return "لم أجد «" + strip(who) + "» في جهات الاتصال";
            name = ct[0]; num = ct[1];
        }
        PackageManager pm = c.getPackageManager();
        Intent i = new Intent(Intent.ACTION_VIEW, Uri.parse("https://wa.me/" + intl(c, num) + "?text=" + Uri.encode(body)));
        for (String pk : new String[]{"com.whatsapp", "com.whatsapp.w4b"}) {
            try { pm.getPackageInfo(pk, 0); i.setPackage(pk); break; } catch (Throwable ignored) { }
        }
        if (i.getPackage() == null) return "واتساب مش منزّل على الموبايل";
        String ok = "جارٍ إرسال الرسالة إلى " + name + " عبر واتساب";
        String r = launch(c, i, ok);
        if (ok.equals(r)) afterSend("رسالة واتساب إلى " + name);
        return r;
    }

    // ---------- الرسائل ----------
    private static String sms(Context c, String n, String cl) {
        Matcher m = mt(n, "^(?:ابعت|ابعتلي|ارسل|اكتب)\\s*(?:رساله|مسج|sms)?\\s*(?:نصيه)?\\s*(?:ل|الي)?\\s*(.+?)\\s+(?:تقول|بنص|نصها|مضمونها|بيقول|وقوله|وقول له|قوله|وقل له|مفادها)\\s+(.+)$");
        if (m == null) return null;
        String who = m.group(1).trim();
        String body = cl.substring(m.start(2), m.end(2));
        String name = who, num = phoneOf(who);
        if (num == null) {
            String[] ct = contact(c, who);
            if (ct == null) return "لم أجد «" + strip(who) + "» في جهات الاتصال. جرّب تقول الاسم زي ما هو مسجّل، أو قل الرقم.";
            name = ct[0]; num = ct[1];
        }
        if (c.checkSelfPermission(android.Manifest.permission.SEND_SMS) != PackageManager.PERMISSION_GRANTED)
            throw new SecurityException("sms");
        SmsManager sm = Build.VERSION.SDK_INT >= 31 ? c.getSystemService(SmsManager.class) : SmsManager.getDefault();
        ArrayList<String> parts = sm.divideMessage(body);
        sm.sendMultipartTextMessage(num, null, parts, null, null);
        return "تم إرسال الرسالة إلى " + name + ": " + body;
    }

    // ---------- معلومات ----------
    private static String info(Context c, String n) {
        if (has(n, "(?:الساعه|الوقت)\\s*(?:كام|كم)|(?:كام|كم)\\s*الساعه|الوقت دلوقتي")) {
            return "الساعة الآن " + new SimpleDateFormat("h:mm a", new Locale("ar", "EG")).format(new Date());
        }
        if (has(n, "(?:النهارده|اليوم|التاريخ)\\s*(?:ايه|كام|اي)|(?:ايه|كام)\\s*(?:تاريخ)?\\s*النهارده")) {
            return "اليوم " + new SimpleDateFormat("EEEE d MMMM yyyy", new Locale("ar", "EG")).format(new Date());
        }
        if (has(n, "(?:ال)?بطاريه") && has(n, "(?:كام|كم|نسبه|فاضل|مستوي)")) {
            BatteryManager bm = (BatteryManager) c.getSystemService(Context.BATTERY_SERVICE);
            return "مستوى البطارية " + bm.getIntProperty(BatteryManager.BATTERY_PROPERTY_CAPACITY) + " بالمئة";
        }
        return null;
    }

    // ---------- إعدادات الجهاز ----------
    /** تشغيل/إيقاف إعدادات سريعة (واي فاي، بلوتوث...) بالضغط على بلاطة الإعدادات السريعة عبر الإتاحة. */
    private static String tile(Context c, String n) {
        if (!has(n, "^(?:شغل|فعل|فعّل|اطفي|اقفل|وقف|افصل|وصل|ايقاف|قفل)\\s+(?:ال)?(?:واي ?فاي|wifi|بلوتوث|وضع الطيران|الطيران|بيانات الهاتف|بيانات الموبايل|الداتا|عدم الازعاج|توفير الطاقه|وضع توفير الطاقه|الهوت ?سبوت|نقطه الاتصال|التدوير التلقائي|الدوران التلقائي|الموقع|الاشعه الزرقاء|الوضع الليلي)$")) return null;
        SirenAccessibilityService sv = SirenAccessibilityService.inst;
        if (sv == null) return null; // نرجع للوحة الإعدادات العادية
        String[] labels;
        String nm;
        if (has(n, "واي ?فاي|wifi")) { nm = "الواي فاي"; labels = new String[]{"الإنترنت", "Wi-Fi", "Internet", "واي فاي", "Wi‑Fi"}; }
        else if (has(n, "بلوتوث")) { nm = "البلوتوث"; labels = new String[]{"بلوتوث", "Bluetooth", "البلوتوث"}; }
        else if (has(n, "الطيران")) { nm = "وضع الطيران"; labels = new String[]{"وضع الطيران", "Airplane", "الطيران"}; }
        else if (has(n, "بيانات|الداتا")) { nm = "بيانات الهاتف"; labels = new String[]{"بيانات الجوال", "بيانات الهاتف", "Mobile data", "بيانات"}; }
        else if (has(n, "عدم الازعاج")) { nm = "عدم الإزعاج"; labels = new String[]{"عدم الإزعاج", "Do Not Disturb", "Do not disturb"}; }
        else if (has(n, "توفير الطاقه")) { nm = "توفير الطاقة"; labels = new String[]{"توفير الطاقة", "Battery Saver", "Power saving", "توفير شحن البطارية"}; }
        else if (has(n, "هوت|نقطه الاتصال")) { nm = "نقطة الاتصال"; labels = new String[]{"نقطة الاتصال", "Hotspot", "نقطة اتصال"}; }
        else if (has(n, "التدوير|الدوران")) { nm = "التدوير التلقائي"; labels = new String[]{"تدوير تلقائي", "Auto-rotate", "Auto rotate", "التدوير التلقائي", "تدوير"}; }
        else if (has(n, "الموقع")) { nm = "الموقع"; labels = new String[]{"الموقع", "Location"}; }
        else { nm = "الإضاءة الليلية"; labels = new String[]{"الإضاءة الليلية", "Night Light", "حماية العين", "Eye comfort"}; }
        final String[] L = labels;
        final Handler hd = new Handler(Looper.getMainLooper());
        sv.global(AccessibilityService.GLOBAL_ACTION_QUICK_SETTINGS);
        hd.postDelayed(() -> {
            SirenAccessibilityService s2 = SirenAccessibilityService.inst;
            boolean ok = false;
            if (s2 != null) for (String l : L) { if (s2.clickText(l)) { ok = true; break; } }
            final boolean done = ok;
            hd.postDelayed(() -> {
                SirenAccessibilityService s3 = SirenAccessibilityService.inst;
                if (s3 != null) s3.global(AccessibilityService.GLOBAL_ACTION_BACK);
                if (!done) SirenService.say("ما لقيتش زر " + nm + " في الإعدادات السريعة. ضيفه للوحة الإعدادات السريعة أو افتحه بإيدك");
            }, 600);
        }, 1100);
        return "جارٍ تغيير " + nm + " من الإعدادات السريعة. اتأكد من حالته بعد لحظة";
    }

    private static String settings(Context c, String n) {
        String a = null, r = null;
        if (has(n, "(?:واي فاي|وايفاي|wifi|wi-fi|الانترنت|النت)") && has(n, "^(?:افتح|شغل|اطفي|اقفل|وصل|فصل)")) {
            a = Build.VERSION.SDK_INT >= 29 ? Settings.Panel.ACTION_INTERNET_CONNECTIVITY : Settings.ACTION_WIFI_SETTINGS; r = "تم فتح إعدادات الإنترنت";
        } else if (has(n, "بلوتوث") && has(n, "^(?:افتح|شغل|اطفي|اقفل|وصل|فصل)")) { a = Settings.ACTION_BLUETOOTH_SETTINGS; r = "تم فتح البلوتوث"; }
        else if (has(n, "(?:الموقع|gps|جي بي اس)") && has(n, "^(?:افتح|شغل|اطفي|اقفل)")) { a = Settings.ACTION_LOCATION_SOURCE_SETTINGS; r = "تم فتح إعدادات الموقع"; }
        else if (has(n, "(?:وضع الطيران|الطيران)") && has(n, "^(?:افتح|شغل|اطفي|اقفل)")) { a = Settings.ACTION_AIRPLANE_MODE_SETTINGS; r = "تم فتح وضع الطيران"; }
        else if (has(n, "(?:السطوع|الاضاءه)") && has(n, "^(?:افتح|زود|قلل|ارفع|وطي)")) { a = Settings.ACTION_DISPLAY_SETTINGS; r = "تم فتح إعدادات الشاشة"; }
        else if (has(n, "^(?:افتح)?\\s*اعدادات (?:الموبايل|الجهاز|الهاتف|التليفون|النظام)$")) { a = Settings.ACTION_SETTINGS; r = "تم فتح إعدادات الجهاز"; }
        if (a == null) return null;
        return launch(c, new Intent(a), r);
    }

    // ---------- بحث ----------
    private static String search(Context c, String n, String cl) {
        Matcher m = mt(n, "^(?:جوجل|google|سيرش|دور علي|دور في جوجل|ابحث في جوجل|ابحث علي النت|ابحث في الانترنت)\\s*(.*)$");
        if (m == null) return null;
        String q = cl.substring(m.start(1), m.end(1)).trim();
        if (q.isEmpty()) return null;
        Intent i = new Intent(Intent.ACTION_WEB_SEARCH).putExtra(SearchManager.QUERY, q);
        return launch(c, i, "جارٍ البحث عن " + q);
    }

    private static final Pattern WA_READ = Pattern.compile("^(?:اقرا|اقراء|قولي|سمعني|ايه)\\s+(?:اخر\\s+)?(?:رسايل|رسائل|الرسايل|الرسائل)\\s*(?:ال)?(?:واتس(?:اب)?)?$");
    private static final Pattern WA_REPLY = Pattern.compile("^(?:رد|جاوب)\\s+(?:على|ع)\\s+(.+?)\\s+(?:في\\s+|على\\s+|ع\\s+)?(?:ال)?واتس(?:اب)?\\s*(?:ب|بـ)?\\s*[:،,]?\\s*(.+)$");

    private static String waNotif(Context c, String n, String cl) {
        Matcher m = WA_READ.matcher(n);
        if (m.matches() && n.contains("واتس")) {
            if (!SirenNotifListener.enabled(c)) return "فعّل «الوصول للإشعارات» لسايرون من الإعدادات عشان أقرا رسايل واتساب";
            String r = SirenNotifListener.recent(3);
            return r.isEmpty() ? "ما وصلتكش رسايل واتساب جديدة" : r;
        }
        m = WA_REPLY.matcher(n);
        if (!m.matches()) return null;
        if (!SirenNotifListener.enabled(c)) return null;
        String who = m.group(1).trim();
        String msg = m.group(2).trim();
        String[] ct = cl.trim().split("\\s+"); int k = msg.split("\\s+").length;
        if (ct.length >= k) { StringBuilder sb = new StringBuilder(); for (int i = ct.length - k; i < ct.length; i++) sb.append(sb.length() > 0 ? " " : "").append(ct[i]); msg = sb.toString(); }
        String ok = SirenNotifListener.reply(c, who, msg);
        return ok != null ? "رديت على " + ok + " في واتساب" : null;
    }

    private static String unlockPhone(Context c, String n) {
        if (!has(n, "^(?:افتح|فتح|فك|فكلي|اصحي|صحي|شغل|شيل|الغي)\\s*(?:لي)?\\s*(?:ال)?(?:قفل|لوك|موبايل|تليفون|هاتف|جهاز|شاشه)(?:\\s*(?:ال)?(?:شاشه|موبايل|تليفون|هاتف|جهاز|قفل|موبايلي|تليفوني|هاتفي))*(?:\\s*(?:ده|دا|دي|دلوقتي|لو سمحت|يلا|بسرعه))?$")) return null;
        boolean locked = false;
        try { locked = ((android.app.KeyguardManager) c.getSystemService(Context.KEYGUARD_SERVICE)).isKeyguardLocked(); } catch (Throwable ignored) { }
        try { if (!((PowerManager) c.getSystemService(Context.POWER_SERVICE)).isInteractive()) locked = true; } catch (Throwable ignored) { }
        if (!locked) return "الموبايل مفتوح بالفعل";
        if (Build.VERSION.SDK_INT >= 29 && !Settings.canDrawOverlays(c)) return "لازم تفعّل «العرض فوق التطبيقات» لسايرون عشان أفتح الموبايل";
        try {
            SirenUnlockActivity.pending = null;
            c.startActivity(new Intent(c, SirenUnlockActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_NO_ANIMATION));
            return "تمام";
        } catch (Throwable t) { return "ما قدرتش أفتح الموبايل"; }
    }

    // ---------- مكالمات/رسائل واردة ----------
    static volatile String lastSms = null, lastSmsText = null;
    static volatile boolean smsAsk = false;

    static String nameOf(Context c, String num) {
        if (num == null || num.isEmpty()) return null;
        try {
            if (c.checkSelfPermission(android.Manifest.permission.READ_CONTACTS) != PackageManager.PERMISSION_GRANTED) return null;
            Uri u = Uri.withAppendedPath(ContactsContract.PhoneLookup.CONTENT_FILTER_URI, Uri.encode(num));
            try (Cursor cu = c.getContentResolver().query(u, new String[]{ContactsContract.PhoneLookup.DISPLAY_NAME}, null, null, null)) {
                if (cu != null && cu.moveToFirst()) return cu.getString(0);
            }
        } catch (Throwable ignored) { }
        return null;
    }

    private static String phone(Context c, String n, String cl) {
        android.telecom.TelecomManager tm = (android.telecom.TelecomManager) c.getSystemService(Context.TELECOM_SERVICE);
        if (has(n, "^(?:يا سايرون\\s*)?(?:(?:اه|ايوه|طيب)\\s*)?(?:رد|ارد|ردي|اقبل|شيل|الو|افتح الخط)(?:\\s*(?:علي|ع)?\\s*(?:ال)?(?:مكالمه|اتصال|خط|تليفون|موبايل|عليه|عليها|عليهم|دلوقتي|بسرعه|لو سمحت|دي|ده))*$")) {
            if (Build.VERSION.SDK_INT < 26) return "الرد على المكالمة يحتاج أندرويد 8 أو أحدث";
            if (c.checkSelfPermission(android.Manifest.permission.ANSWER_PHONE_CALLS) != PackageManager.PERMISSION_GRANTED) throw new SecurityException("answer");
            tm.acceptRingingCall();
            return "تم الرد";
        }
        if (has(n, "^(?:يا سايرون\\s*)?(?:(?:ارفض|رفض|اقطع|ما ترد|متردش|مترد)(?:\\s*(?:ال)?(?:مكالمه|اتصال|خط|عليه|عليها|دي|ده|دلوقتي))*|(?:اقفل|انهي|وقف|سكر|اغلق|اقطع)\\s*(?:ال)?(?:مكالمه|اتصال|خط|تليفون)(?:\\s*(?:دي|ده|دلوقتي))?)$")) {
            if (Build.VERSION.SDK_INT < 28) return "إنهاء المكالمة يحتاج أندرويد 9 أو أحدث";
            if (c.checkSelfPermission(android.Manifest.permission.ANSWER_PHONE_CALLS) != PackageManager.PERMISSION_GRANTED) throw new SecurityException("answer");
            tm.endCall();
            return "تم";
        }
        if (has(n, "^(?:اقرا|اقرأ|اقري|قولي|ايه)\\s*(?:ال)?(?:رساله|رسالة)(?:\\s*(?:الجديده|اللي وصلت|دي|دى))?$")) {
            String t = lastSmsText;
            if (t == null) return "مفيش رسالة جديدة";
            String w = nameOf(c, lastSms);
            return "الرسالة من " + (w != null ? w : lastSms) + ": " + (t.length() > 300 ? t.substring(0, 300) : t);
        }
        if (smsAsk && has(n, "^(?:اه|ايوه|ايوا|اقراها|اقراه|قراها|طيب اقراها|نعم|اقرا)$")) { smsAsk = false; return phone(c, "اقرا الرساله", cl); }
        Matcher m = mt(n, "^رد\\s*(?:عليها|عليه|علي الرساله)?\\s*(?:بقول|بتقول|وقول|وقوله|تقول|ب)\\s*(.+)$");
        if (m != null) {
            String to = lastSms;
            if (to == null) return "مفيش رسالة أرد عليها";
            if (c.checkSelfPermission(android.Manifest.permission.SEND_SMS) != PackageManager.PERMISSION_GRANTED) throw new SecurityException("sms");
            String body = cl.substring(m.start(1), m.end(1));
            SmsManager sm = Build.VERSION.SDK_INT >= 31 ? c.getSystemService(SmsManager.class) : SmsManager.getDefault();
            sm.sendMultipartTextMessage(to, null, sm.divideMessage(body), null, null);
            String w = nameOf(c, to);
            return "تم الرد على " + (w != null ? w : to) + ": " + body;
        }
        return null;
    }

    // ---------- التقويم والتذكيرات ----------
    /** {ساعة, دقيقة} من كلام زي «الساعة 5 ونص مساءً»، أو null. */
    static int[] timeOf(String n) {
        String[] tk = n.split(" ");
        int h = -1, mi = 0;
        for (int i = 0; i < tk.length && h < 0; i++) {
            String t = tk[i];
            Matcher m = Pattern.compile("^(\\d{1,2})[:.](\\d{2})$").matcher(t);
            if (m.find()) { h = Integer.parseInt(m.group(1)); mi = Integer.parseInt(m.group(2)); break; }
            boolean afterSa = i > 0 && tk[i - 1].matches("(?:ال)?ساعه");
            int v = wordOrDigit(t);
            if (afterSa && v >= 0 && v <= 24) {
                h = v;
                for (int j = i + 1; j < Math.min(tk.length, i + 3); j++) {
                    String x = tk[j];
                    if (x.matches("و?(?:نص|نصف)")) { mi = 30; break; }
                    if (x.matches("و?ربع")) { mi = 15; break; }
                    if (x.matches("و?ثلث")) { mi = 20; break; }
                    if (x.equals("الا") && j + 1 < tk.length) {
                        if (tk[j + 1].equals("ربع")) { h = (h + 23) % 24; mi = 45; }
                        else if (tk[j + 1].equals("ثلث")) { h = (h + 23) % 24; mi = 40; }
                        break;
                    }
                    Matcher mm = Pattern.compile("^و?(\\d{1,2})$").matcher(x);
                    if (mm.find() && j + 1 < tk.length && tk[j + 1].startsWith("دقيق")) { mi = Integer.parseInt(mm.group(1)); break; }
                }
            }
        }
        if (h < 0 || h > 24 || mi > 59) return null;
        boolean pm = has(n, "(?:مساء|بالليل|ليلا|العصر|عصرا|المغرب|الظهر|ظهرا|بعد الظهر)");
        boolean am = has(n, "(?:الصبح|صباحا|بالصبح|فجرا|الفجر)");
        if (pm && h < 12) h += 12;
        else if (am && h == 12) h = 0;
        else if (!pm && !am && h >= 1 && h <= 12) {
            Calendar now = Calendar.getInstance();
            int cur = now.get(Calendar.HOUR_OF_DAY) * 60 + now.get(Calendar.MINUTE);
            int a = (h % 12) * 60 + mi, b = a + 720;
            int da = (a - cur + 1440) % 1440, db = (b - cur + 1440) % 1440;
            h = da <= db ? (h % 12) : (h % 12) + 12;
        }
        return new int[]{h % 24, mi};
    }

    private static String calendar(Context c, String n, String cl) {
        boolean tomorrow = has(n, "(?:بكره|بكرا|غدا|بعد بكره)");
        if (has(n, "^(?:ايه|اي|قولي|قول لي)?\\s*(?:هي)?\\s*(?:مواعيدي|جدولي|ميعادي|اجتماعاتي|تذكيراتي)|^(?:عندي ايه|ايه اللي ورايا|ورايا ايه)")) {
            if (c.checkSelfPermission(android.Manifest.permission.READ_CALENDAR) != PackageManager.PERMISSION_GRANTED) throw new SecurityException("calendar");
            Calendar a = Calendar.getInstance();
            a.set(Calendar.HOUR_OF_DAY, 0); a.set(Calendar.MINUTE, 0); a.set(Calendar.SECOND, 0);
            if (has(n, "بعد بكره")) a.add(Calendar.DAY_OF_YEAR, 2); else if (tomorrow) a.add(Calendar.DAY_OF_YEAR, 1);
            long st = a.getTimeInMillis(), en = st + 86400000L;
            if (!tomorrow && System.currentTimeMillis() > st) st = System.currentTimeMillis();
            android.net.Uri.Builder b = android.provider.CalendarContract.Instances.CONTENT_URI.buildUpon();
            android.content.ContentUris.appendId(b, st);
            android.content.ContentUris.appendId(b, en);
            StringBuilder sb = new StringBuilder();
            int k = 0;
            try (Cursor cu = c.getContentResolver().query(b.build(), new String[]{android.provider.CalendarContract.Instances.TITLE, android.provider.CalendarContract.Instances.BEGIN},
                    null, null, android.provider.CalendarContract.Instances.BEGIN + " ASC")) {
                while (cu != null && cu.moveToNext() && k < 6) {
                    k++;
                    sb.append(k > 1 ? "، " : "").append(cu.getString(0) == null ? "بدون عنوان" : cu.getString(0)).append(" الساعة ")
                      .append(new SimpleDateFormat("h:mm a", new Locale("ar", "EG")).format(new Date(cu.getLong(1))));
                }
            }
            String day = has(n, "بعد بكره") ? "بعد بكرة" : tomorrow ? "بكرة" : "النهارده";
            return k == 0 ? "مفيش مواعيد " + day : "مواعيدك " + day + ": " + sb;
        }
        if (!has(n, "^(?:ضيف|ضيفلي|سجل|سجلي|اعمل|اعملي|حط|حطلي|اضف|ذكرني|فكرني|فكرنى)")) return null;
        if (!has(n, "(?:موعد|ميعاد|اجتماع|تذكير|ذكرني|فكرني|فكرنى)")) return null;
        int[] tm = timeOf(n);
        if (tm == null) return has(n, "(?:موعد|ميعاد|تذكير|ذكرني|فكرني)") && has(n, "(?:ساعه|بكره|النهارده)") ? "في أي ساعة؟ مثلًا: ذكرني بكرة الساعة 5 مساءً أروح الدكتور" : null;
        Calendar d = Calendar.getInstance();
        if (has(n, "بعد بكره")) d.add(Calendar.DAY_OF_YEAR, 2); else if (tomorrow) d.add(Calendar.DAY_OF_YEAR, 1);
        d.set(Calendar.HOUR_OF_DAY, tm[0]); d.set(Calendar.MINUTE, tm[1]); d.set(Calendar.SECOND, 0); d.set(Calendar.MILLISECOND, 0);
        if (d.getTimeInMillis() < System.currentTimeMillis() - 60000 && !tomorrow) d.add(Calendar.DAY_OF_YEAR, 1);
        String t = cl.replaceFirst("^(?:ذكرني|فكرني|فكرنى|ضيف|ضيفلي|ضيفلى|سجل|سجلي|اعمل|اعملي|حط|حطلي|اضف)\\s*(?:لي|لى)?\\s*(?:موعد|ميعاد|تذكير)?\\s*", "")
                .replaceAll("(?:بعد بكره|بكره|بكرا|بكرة|غدا|النهارده|انهارده|النهاردة)", " ")
                .replaceAll("(?:ال)?(?:ساعه|ساعة)\\s*\\S+(?:\\s+و?(?:نص|نصف|ربع|ثلث))?(?:\\s+(?:صباحا|مساء|الصبح|العصر|بالليل|الظهر|المغرب|بعد الظهر))?", " ")
                .replaceAll("(?:^|\\s)(?:الا\\s+(?:ربع|ثلث)|صباحا|مساء|الصبح|العصر|بالليل)(?=\\s|$)", " ")
                .replaceAll("\\s+", " ").trim().replaceAll("^(?:ب|بـ|اني|إني|ان|أن)\\s+", "").trim();
        if (t.isEmpty()) t = "تذكير";
        String when = new SimpleDateFormat("EEEE h:mm a", new Locale("ar", "EG")).format(d.getTime());
        if (c.checkSelfPermission(android.Manifest.permission.WRITE_CALENDAR) == PackageManager.PERMISSION_GRANTED) {
            try {
                long calId = -1;
                try (Cursor cu = c.getContentResolver().query(android.provider.CalendarContract.Calendars.CONTENT_URI, new String[]{android.provider.CalendarContract.Calendars._ID},
                        android.provider.CalendarContract.Calendars.CALENDAR_ACCESS_LEVEL + ">=500 AND " + android.provider.CalendarContract.Calendars.VISIBLE + "=1", null,
                        android.provider.CalendarContract.Calendars.IS_PRIMARY + " DESC")) {
                    if (cu != null && cu.moveToFirst()) calId = cu.getLong(0);
                }
                if (calId >= 0) {
                    android.content.ContentValues v = new android.content.ContentValues();
                    v.put(android.provider.CalendarContract.Events.CALENDAR_ID, calId);
                    v.put(android.provider.CalendarContract.Events.TITLE, t);
                    v.put(android.provider.CalendarContract.Events.DTSTART, d.getTimeInMillis());
                    v.put(android.provider.CalendarContract.Events.DTEND, d.getTimeInMillis() + 1800000L);
                    v.put(android.provider.CalendarContract.Events.EVENT_TIMEZONE, java.util.TimeZone.getDefault().getID());
                    v.put(android.provider.CalendarContract.Events.HAS_ALARM, 1);
                    Uri ev = c.getContentResolver().insert(android.provider.CalendarContract.Events.CONTENT_URI, v);
                    if (ev != null) {
                        android.content.ContentValues r = new android.content.ContentValues();
                        r.put(android.provider.CalendarContract.Reminders.EVENT_ID, Long.parseLong(ev.getLastPathSegment()));
                        r.put(android.provider.CalendarContract.Reminders.MINUTES, 0);
                        r.put(android.provider.CalendarContract.Reminders.METHOD, android.provider.CalendarContract.Reminders.METHOD_ALERT);
                        c.getContentResolver().insert(android.provider.CalendarContract.Reminders.CONTENT_URI, r);
                        return "تم تسجيل «" + t + "» يوم " + when;
                    }
                }
            } catch (SecurityException e) { throw e; } catch (Throwable ignored) { }
        }
        Intent i = new Intent(Intent.ACTION_INSERT, android.provider.CalendarContract.Events.CONTENT_URI)
                .putExtra(android.provider.CalendarContract.Events.TITLE, t)
                .putExtra(android.provider.CalendarContract.EXTRA_EVENT_BEGIN_TIME, d.getTimeInMillis())
                .putExtra(android.provider.CalendarContract.EXTRA_EVENT_END_TIME, d.getTimeInMillis() + 1800000L);
        return launch(c, i, "جهّزت «" + t + "» يوم " + when + "، اضغط حفظ");
    }

    // ---------- ملاحة وحسابات وطقس ----------
    private static String nav(Context c, String n, String cl) {
        Matcher m = mt(n, "^(?:وديني|وصلني|خدني|وجهني|طريق|الطريق|اتجاهات|ملاحه|وديني علي|وصلني ل)\\s*(?:ل|لل|الي|علي|ع)?\\s*(.+)$");
        if (m == null) return null;
        String q = cl.substring(m.start(1), m.end(1)).trim();
        if (q.isEmpty()) return null;
        Intent i = new Intent(Intent.ACTION_VIEW, Uri.parse("google.navigation:q=" + Uri.encode(q)));
        if (i.resolveActivity(c.getPackageManager()) == null)
            i = new Intent(Intent.ACTION_VIEW, Uri.parse("geo:0,0?q=" + Uri.encode(q)));
        return launch(c, i, "جارٍ فتح الطريق إلى " + q);
    }

    private static String calc(String n) {
        Matcher m = mt(n, "^(?:كام|احسب|ناتج|حاصل)?\\s*(\\d+(?:\\.\\d+)?)\\s*(زائد|زايد|زود|\\+|ناقص|اطرح|-|ضرب|في|×|x|\\*|قسمه|علي|÷|/)\\s*(\\d+(?:\\.\\d+)?)$");
        if (m == null) return null;
        double a = Double.parseDouble(m.group(1)), b = Double.parseDouble(m.group(3)), r;
        String o = m.group(2);
        if (o.matches("زائد|زايد|زود|\\+")) r = a + b;
        else if (o.matches("ناقص|اطرح|-")) r = a - b;
        else if (o.matches("ضرب|في|×|x|\\*")) r = a * b;
        else { if (b == 0) return "مينفعش القسمة على صفر"; r = a / b; }
        String t = Math.abs(r - Math.rint(r)) < 1e-9 ? String.valueOf((long) Math.rint(r)) : String.format(Locale.US, "%.2f", r);
        return "الناتج " + t;
    }

    private static final String[] WCODE = {"صافي", "غائم جزئيًا", "غائم", "ضباب", "رذاذ", "مطر", "ثلج", "زخات مطر", "عاصفة رعدية"};
    private static String wdesc(int c) {
        if (c == 0) return WCODE[0];
        if (c <= 2) return WCODE[1];
        if (c == 3) return WCODE[2];
        if (c == 45 || c == 48) return WCODE[3];
        if (c >= 51 && c <= 57) return WCODE[4];
        if (c >= 61 && c <= 67) return WCODE[5];
        if (c >= 71 && c <= 77) return WCODE[6];
        if (c >= 80 && c <= 82) return WCODE[7];
        return c >= 95 ? WCODE[8] : "غائم";
    }

    private static String http(String u) throws Exception {
        java.net.HttpURLConnection cn = (java.net.HttpURLConnection) new java.net.URL(u).openConnection();
        cn.setConnectTimeout(6000); cn.setReadTimeout(8000);
        try (java.io.BufferedReader br = new java.io.BufferedReader(new java.io.InputStreamReader(cn.getInputStream(), "UTF-8"))) {
            StringBuilder sb = new StringBuilder(); String ln;
            while ((ln = br.readLine()) != null) sb.append(ln);
            return sb.toString();
        } finally { cn.disconnect(); }
    }

    /** أوامر محتاجة إنترنت (الطقس). بترجّع true لو اتعالج، والرد بييجي في cb على thread تاني. */
    static boolean async(final Context c, String raw, final java.util.function.Consumer<String> cb) {
        final String n = norm(clean(raw));
        final String cl = clean(raw);
        Matcher m = mt(n, "(?:الجو|الطقس|درجه الحراره|الحراره|هتمطر|مطر|الدنيا)(?:\\s*(?:عامله|عامل|ايه|كام|اخبارها|اخباره|هيبقي|هتبقي))*\\s*(?:(?:في|ف|بال|ب|عند)\\s*(.+?))?(?:\\s*(?:النهارده|دلوقتي|دلوقت|انهارده|بكره))?$");
        if (m == null || !has(n, "(?:الجو|الطقس|درجه الحراره|الحراره|هتمطر|مطر)")) return false;
        final SharedPreferences sp = c.getSharedPreferences("siren", Context.MODE_PRIVATE);
        String city = m.group(1);
        final String q = city != null && !city.trim().isEmpty() ? city.trim().replaceFirst("^(?:مدينه|محافظه)\\s+", "") : sp.getString("city", "القاهرة");
        new Thread(() -> {
            try {
                String g = http("https://geocoding-api.open-meteo.com/v1/search?count=1&language=ar&name=" + Uri.encode(q));
                org.json.JSONArray rs = new JSONObject(g).optJSONArray("results");
                if (rs == null || rs.length() == 0) { cb.accept("ما لقيتش مدينة اسمها " + q); return; }
                JSONObject p = rs.getJSONObject(0);
                String nm = p.optString("name", q);
                String f = http("https://api.open-meteo.com/v1/forecast?latitude=" + p.getDouble("latitude") + "&longitude=" + p.getDouble("longitude")
                        + "&current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=auto&forecast_days=1");
                JSONObject j = new JSONObject(f), cu = j.getJSONObject("current"), d = j.getJSONObject("daily");
                sp.edit().putString("city", q).apply();
                cb.accept("الجو في " + nm + " " + wdesc(cu.optInt("weather_code")) + "، الحرارة الآن " + Math.round(cu.getDouble("temperature_2m"))
                        + " درجة، والعظمى " + Math.round(d.getJSONArray("temperature_2m_max").getDouble(0)) + " والصغرى " + Math.round(d.getJSONArray("temperature_2m_min").getDouble(0))
                        + "، واحتمال المطر " + d.getJSONArray("precipitation_probability_max").optInt(0) + " بالمئة");
            } catch (Throwable t) { cb.accept("ما قدرتش أجيب الطقس، اتأكد من الإنترنت"); }
        }).start();
        return true;
    }

    // ---------- يوتيوب: فتح أول فيديو مباشرة ----------
    /** أول videoId من نتائج بحث يوتيوب (من غير مفتاح API). null لو فشل الجلب أو الصفحة اتغيّرت. */
    static String ytFirstId(String q) {
        java.net.HttpURLConnection cn = null;
        try {
            cn = (java.net.HttpURLConnection) new java.net.URL("https://www.youtube.com/results?hl=ar&search_query=" + Uri.encode(q)).openConnection();
            cn.setConnectTimeout(5000); cn.setReadTimeout(7000);
            cn.setRequestProperty("User-Agent", "Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Mobile Safari/537.36");
            cn.setRequestProperty("Accept-Language", "ar-EG,ar;q=0.9,en;q=0.5");
            cn.setRequestProperty("Cookie", "CONSENT=YES+1; SOCS=CAI");
            StringBuilder sb = new StringBuilder();
            try (java.io.BufferedReader br = new java.io.BufferedReader(new java.io.InputStreamReader(cn.getInputStream(), "UTF-8"))) {
                char[] buf = new char[8192]; int k;
                while ((k = br.read(buf)) > 0 && sb.length() < 900000) sb.append(buf, 0, k);
            }
            return ytId(sb.toString());
        } catch (Throwable t) { return null; } finally { if (cn != null) cn.disconnect(); }
    }

    static String ytId(String html) {
        if (html == null) return null;
        Matcher m = Pattern.compile("\"videoRenderer\":\\{\"videoId\":\"([\\w-]{11})\"").matcher(html);
        if (m.find()) return m.group(1);
        m = Pattern.compile("\"videoId\":\"([\\w-]{11})\"").matcher(html);
        return m.find() ? m.group(1) : null;
    }

    /** يشغّل أول نتيجة على يوتيوب. الرد فوري، والفتح الفعلي بعد جلب الفيديو؛ لو فشل الجلب نفتح صفحة النتائج ونجرّب الضغط على أول نتيجة. */
    static String ytPlay(final Context c, final String q) {
        final String ok = "جارٍ تشغيل " + q + " على يوتيوب";
        final Context cc = c.getApplicationContext();
        new Thread(() -> {
            final String id = ytFirstId(q);
            new Handler(Looper.getMainLooper()).post(() -> {
                Intent y = new Intent(Intent.ACTION_VIEW, Uri.parse(id != null ? "https://www.youtube.com/watch?v=" + id : "https://www.youtube.com/results?search_query=" + Uri.encode(q)));
                try { cc.getPackageManager().getPackageInfo("com.google.android.youtube", 0); y.setPackage("com.google.android.youtube"); } catch (Throwable ignored) { }
                String r = launch(cc, y, ok);
                if (!ok.equals(r)) { SirenService.say(r); return; }
                SirenAccessibilityService.watchAds(75000);
                if (id == null) {
                    new Handler(Looper.getMainLooper()).postDelayed(() -> {
                        SirenAccessibilityService sv = SirenAccessibilityService.inst;
                        boolean done = sv != null && sv.clickResult(q);
                        SirenService.say(done ? "شغّلت " + q : "فتحت نتائج " + q + " بس ما قدرتش أختار الفيديو، اختاره بنفسك");
                    }, 4500);
                }
            });
        }).start();
        return ok;
    }

    // ---------- تشغيل أغنية ----------
    private static String song(Context c, String n, String cl) {
        mediaKeyAt = System.currentTimeMillis();
        int[] yts = SirenYtLogic.span(n);
        if (yts != null && yts[1] <= cl.length()) {
            String yq = cl.substring(yts[0], yts[1]).trim();
            if (!yq.isEmpty()) return ytPlay(c, yq);
        }
        Matcher m = mt(n, "^(?:شغل|شغلي|هات|سمعني|اسمعني|ابدا|شغللي)\\s*(?:لي)?\\s*(?:اغنيه|اغنيت|اغنيتي|مقطع|فيديو|موسيقي|مزيكا|اغاني|اغنيات|قران|القران|سوره|سور|تلاوه|تلاوات|اغنيه ل|اغنيه لل)\\s*(?:ل|لل)?\\s*(.+)$");
        if (m == null) return null;
        String q = cl.substring(m.start(1), m.end(1)).trim();
        if (q.isEmpty()) return null;
        // «على يوتيوب» صريحة: ما نبحثش في ملفات الجهاز، وما نكتبش الكلمة جوه البحث
        final boolean yt = has(n, "(?:يوتيوب|youtube)");
        if (yt) {
            q = q.replaceAll("(?i)(?:^|\\s)(?:علي|على|في|من|ع|عن طريق|ب)?\\s*(?:ال)?(?:يوتيوب|youtube)(?=\\s|$)", " ").replaceAll("\\s+", " ").trim();
            if (q.isEmpty()) return null;
        }
        // فهم النية: «من عندي / في الجهاز / من التنزيلات» = ملف محلي، مش جزء من اسم الأغنية
        final String LOC = "(?:من عندي|عندي|من الي عندي|من اللي عندي|في الجهاز|ع الجهاز|علي الجهاز|على الجهاز|من الجهاز|في الموبايل|علي الموبايل|على الموبايل|من الموبايل|في التليفون|من التليفون|من التنزيلات|في التنزيلات|من الملفات|في الملفات|المحمله|المحملة|المحمل|الي نزلتها|اللي نزلتها|الي حملتها|اللي حملتها)";
        boolean localOnly = has(n, LOC.replace("على", "علي").replace("اللي", "الي"));
        boolean quran = has(n, "(?:سوره|سور|قران|تلاوه|تلاوات)");
        boolean many = has(n, "(?:اغاني|اغنيات|سور|تلاوات|مقاطع|كلها|كل ال|قائمه)");
        boolean inDl = has(n, "(?:التنزيلات|الداونلود|download|التحميلات|المحمل)");
        String sq = q.replaceAll(LOC, " ").replaceAll("(?:^|\\s)(?:لي|ليا|لو سمحت|من فضلك|يا سايرون|دلوقتي|بسرعه|بسرعة|ممكن|دي|ده)(?=\\s|$)", " ").replaceAll("\\s+", " ").trim();
        q = sq;
        String lq = SirenMediaLogic.nrm(q);
        if (sq.isEmpty() || lq.replaceAll("(?:^|\\s)(?:ال)?(?:كل|كلها|اي|حاجه|حاجات|شويه)(?=\\s|$)", " ").trim().isEmpty()) q = "";
        String lr = yt ? null : localSong(c, q, quran, many, inDl);
        if (lr != null) return lr;
        if (yt) return ytPlay(c, q);
        if (q.isEmpty()) {
            String perm0 = Build.VERSION.SDK_INT >= 33 ? "android.permission.READ_MEDIA_AUDIO" : "android.permission.READ_EXTERNAL_STORAGE";
            if (c.checkSelfPermission(perm0) != PackageManager.PERMISSION_GRANTED) return "محتاج إذن الوصول لملفات الصوت عشان أشغّل اللي عندك. فعّله من إعدادات التطبيق وقولي تاني";
            return "ما لقيتش " + (quran ? "سور" : "أغاني") + (inDl ? " في التنزيلات" : " في ملفات الموبايل") + ". تأكد إن الملفات موجودة وإنها صوتية (mp3/m4a)";
        }
        if (quran && !has(norm(q), "^سوره")) q = "سورة " + q;
        if (localOnly) {
            String perm = Build.VERSION.SDK_INT >= 33 ? "android.permission.READ_MEDIA_AUDIO" : "android.permission.READ_EXTERNAL_STORAGE";
            if (c.checkSelfPermission(perm) != PackageManager.PERMISSION_GRANTED)
                return "محتاج إذن الوصول لملفات الصوت عشان ألاقي «" + q + "» عندك. فعّله من إعدادات التطبيق وقولي تاني";
            return "دورت على «" + q + "» في ملفات الجهاز وما لقيتهاش. لو عايزني أشغّلها من يوتيوب قول: شغل " + q + " على يوتيوب";
        }
        PackageManager pm = c.getPackageManager();
        Intent i = new Intent(android.provider.MediaStore.INTENT_ACTION_MEDIA_PLAY_FROM_SEARCH);
        i.putExtra(SearchManager.QUERY, q);
        i.putExtra(android.provider.MediaStore.EXTRA_MEDIA_FOCUS, "vnd.android.cursor.item/*");
        if (i.resolveActivity(pm) != null) {
            String ok = "جارٍ تشغيل " + q;
            String r = launch(c, i, ok);
            if (ok.equals(r)) verifyMusic(c, q, true);
            return r;
        }
        return ytPlay(c, q);
    }

    /** تحقق فعلي إن الصوت اشتغل (مش مجرد إن الأمر اتبعت). لو لأ يجرّب يوتيوب مرة، وبعدها يبلّغ بصدق. */
    private static void verifyMusic(final Context c, final String q, final boolean tryYt) {
        new Handler(Looper.getMainLooper()).postDelayed(() -> {
            AudioManager am = (AudioManager) c.getSystemService(Context.AUDIO_SERVICE);
            boolean on = false;
            try { on = am.isMusicActive() || SirenService.mp != null && SirenService.mp.isPlaying(); } catch (Throwable ignored) { }
            if (on) return;
            if (!tryYt) { SirenService.say("الأغنية ما اشتغلتش. افتح تطبيق الموسيقى أو يوتيوب وشغّلها، أو قولي اسم تاني"); return; }
            ytPlay(c, q);
            new Handler(Looper.getMainLooper()).postDelayed(() -> verifyMusic(c, q, false), 9000);
        }, 6500);
    }

    /** بيدور على الأغنية في ملفات الموبايل (التنزيلات/الموسيقى) ويشغّلها مباشرة. */
    private static final class Item {
        Uri u; String name, artist, album, path; int sc;
    }

    private static final String AUDIO_EXT = ".*\\.(mp3|m4a|aac|ogg|opus|wav|flac|amr|wma|mka)$";

    private static void addItem(List<Item> out, java.util.HashSet<String> seen, Uri u, String name, String artist, String album, String path) {
        if (name == null) name = "";
        String key = (path == null ? "" : path.toLowerCase(Locale.ROOT)) + "|" + name.toLowerCase(Locale.ROOT);
        if (!seen.add(key)) return;
        seen.add("n:" + name.toLowerCase(Locale.ROOT));
        Item it = new Item();
        it.u = u; it.name = name.replaceFirst("\\.[A-Za-z0-9]{2,4}$", ""); it.artist = artist == null ? "" : artist; it.album = album == null ? "" : album; it.path = path == null ? "" : path;
        out.add(it);
    }

    private static void walk(java.io.File d, int depth, List<Item> out, java.util.HashSet<String> seen) {
        if (d == null || depth > 4 || out.size() > 4000) return;
        java.io.File[] fs = d.listFiles();
        if (fs == null) return;
        for (java.io.File f : fs) {
            if (f.isDirectory()) { if (!f.getName().startsWith(".")) walk(f, depth + 1, out, seen); }
            else if (f.getName().toLowerCase(Locale.ROOT).matches(AUDIO_EXT) && !seen.contains("n:" + f.getName().toLowerCase(Locale.ROOT))) addItem(out, seen, Uri.fromFile(f), f.getName(), "", "", f.getParent() + "/");
        }
    }

    /** كل الملفات الصوتية: فهرس الصوت + التنزيلات (MediaStore) + مسح مباشر للمجلدات لو ناقص. */
    private static List<Item> audioItems(Context c, boolean deep) {
        List<Item> out = new ArrayList<>();
        java.util.HashSet<String> seen = new java.util.HashSet<>();
        String pathCol = Build.VERSION.SDK_INT >= 29 ? android.provider.MediaStore.MediaColumns.RELATIVE_PATH : "_data";
        try (Cursor cu = c.getContentResolver().query(android.provider.MediaStore.Audio.Media.EXTERNAL_CONTENT_URI,
                new String[]{android.provider.MediaStore.Audio.Media._ID, android.provider.MediaStore.Audio.Media.TITLE, android.provider.MediaStore.Audio.Media.ARTIST,
                        android.provider.MediaStore.Audio.Media.ALBUM, android.provider.MediaStore.Audio.Media.DISPLAY_NAME, pathCol}, null, null, null)) {
            while (cu != null && cu.moveToNext()) {
                String f = cu.getString(4), t = cu.getString(1);
                addItem(out, seen, android.content.ContentUris.withAppendedId(android.provider.MediaStore.Audio.Media.EXTERNAL_CONTENT_URI, cu.getLong(0)),
                        f != null ? f : t, cu.getString(2), cu.getString(3) == null ? t : cu.getString(3) + " " + (t == null ? "" : t), cu.getString(5));
            }
        } catch (Throwable ignored) { }
        if (Build.VERSION.SDK_INT >= 29) {
            try (Cursor cu = c.getContentResolver().query(android.provider.MediaStore.Downloads.EXTERNAL_CONTENT_URI,
                    new String[]{android.provider.MediaStore.MediaColumns._ID, android.provider.MediaStore.MediaColumns.DISPLAY_NAME, android.provider.MediaStore.MediaColumns.MIME_TYPE,
                            android.provider.MediaStore.MediaColumns.RELATIVE_PATH}, null, null, null)) {
                while (cu != null && cu.moveToNext()) {
                    String f = cu.getString(1) == null ? "" : cu.getString(1), mi = cu.getString(2) == null ? "" : cu.getString(2);
                    if (!(mi.startsWith("audio/") || mi.equals("application/ogg") || f.toLowerCase(Locale.ROOT).matches(AUDIO_EXT))) continue;
                    addItem(out, seen, android.content.ContentUris.withAppendedId(android.provider.MediaStore.Downloads.EXTERNAL_CONTENT_URI, cu.getLong(0)), f, "", "", cu.getString(3));
                }
            } catch (Throwable ignored) { }
        }
        // احتياطي: مسح مباشر (ملفات لسه ما اتفهرستش أو الفهرس ناقص)
        if (deep) try {
            String[] dirs = {android.os.Environment.DIRECTORY_DOWNLOADS, android.os.Environment.DIRECTORY_MUSIC, android.os.Environment.DIRECTORY_PODCASTS, android.os.Environment.DIRECTORY_DOCUMENTS};
            for (String d : dirs) walk(android.os.Environment.getExternalStoragePublicDirectory(d), 0, out, seen);
        } catch (Throwable ignored) { }
        return out;
    }

    private static boolean inDownloads(Item it) {
        String p = it.path.toLowerCase(Locale.ROOT);
        return p.contains("download") || p.contains("تنزيل") || p.contains("تحميل");
    }

    private static String localSong(Context c, String q) { return localSong(c, q, false, false, false); }

    /** بيدور في ملفات الموبايل (من غير ما يعتمد على اسم واحد بالظبط) ويشغّل: أفضل نتيجة مع بدائل، أو قائمة تشغيل لو الطلب جمع (سور/أغاني). */
    private static String localSong(Context c, String q, boolean quran, boolean many, boolean inDl) {
        String r = localSong(c, q, quran, many, inDl, false);
        return r != null ? r : localSong(c, q, quran, many, inDl, true);
    }

    private static String localSong(Context c, String q, boolean quran, boolean many, boolean inDl, boolean deep) {
        String perm = Build.VERSION.SDK_INT >= 33 ? "android.permission.READ_MEDIA_AUDIO" : "android.permission.READ_EXTERNAL_STORAGE";
        if (c.checkSelfPermission(perm) != PackageManager.PERMISSION_GRANTED) return null;
        String qq = SirenMediaLogic.nrm(q);
        int sn = SirenMediaLogic.findSura(qq);
        boolean generic = qq.replaceAll("(?:^|\\s)(?:ال)?(?:اغاني|اغنيه|اغنيات|سور|سوره|قران|كريم|الكريم|موسيقي|مزيكا|تلاوات|تلاوه|مقاطع|ملفات|صوتيات|كلها|كل|الكل|كامله|حاجه|اي|حاجات)(?=\\s|$)", " ").trim().isEmpty();
        if (sn > 0) generic = false;
        if (generic && !many) many = true;
        String[] rec = sn > 0 ? SirenMediaLogic.reciter(qq, sn) : new String[0];
        List<Item> all = audioItems(c, deep);
        if (all.isEmpty()) return null;
        boolean wantQuran = quran || sn > 0 || has(qq, "(?:سور|سوره|قران|تلاوه)");
        List<Item> hit = new ArrayList<>();
        for (Item it : all) {
            if (inDl && !inDownloads(it)) continue;
            String raw = it.name + " " + it.artist + " " + it.album + " " + it.path;
            String hay = SirenMediaLogic.nrm(raw), lat = SirenMediaLogic.lat(raw), fname = SirenMediaLogic.nrm(it.name);
            int sc;
            if (sn > 0) sc = SirenMediaLogic.suraScore(hay, lat, fname, sn, rec);
            else if (generic) {
                boolean qh = SirenMediaLogic.quranHint(hay, lat);
                sc = wantQuran ? (qh ? 70 : 0) : (qh ? 0 : 60);
            } else {
                String nf = norm(clean(it.name));
                sc = Math.max(score(nf, qq), Math.max(score(norm(clean(it.name + " " + it.artist)), qq), score(norm(clean(it.album)), qq)));
                if (sc >= 51 && sc < 55) sc = 62; // كل كلمات الطلب موجودة (كان بيتحسب أقل من الحد وبيضيع)
                sc = Math.max(sc, SirenMediaLogic.fuzzy(qq, it.name + " " + it.artist + " " + it.album));
                if (sc < 60) { int w = score(" " + SirenMediaLogic.nrm(it.path + " " + it.artist), qq); if (w >= 60) sc = Math.max(sc, 56); }
            }
            if (sc > 0 && inDownloads(it)) sc += 2;
            it.sc = sc;
            if (sc >= 55) hit.add(it);
        }
        if (hit.isEmpty()) return null;
        java.util.Collections.sort(hit, (x, y) -> y.sc != x.sc ? y.sc - x.sc : x.name.compareToIgnoreCase(y.name));
        List<Uri> us = new ArrayList<>(); List<String> ts = new ArrayList<>();
        boolean cont = many || generic;
        if (cont) {
            if (sn == 0) java.util.Collections.sort(hit, (x, y) -> x.name.compareToIgnoreCase(y.name));
            for (Item it : hit) { if (us.size() >= 300) break; us.add(it.u); ts.add(it.name); }
        } else {
            int top = hit.get(0).sc;
            for (Item it : hit) { if (us.size() >= 5 || it.sc < top - 20) break; us.add(it.u); ts.add(it.name); }
        }
        if (!SirenService.playQueue(c, us, ts, cont)) return null;
        verifyMusic(c, ts.get(0), false);
        return cont && us.size() > 1 ? "جارٍ تشغيل " + us.size() + " ملف من الموبايل، بادئًا بـ«" + ts.get(0) + "»" : "جارٍ تشغيل «" + ts.get(0) + "» من ملفات الموبايل";
    }

    // ---------- فتح تطبيق ----------
    private static final Map<String, String> ALIAS = new HashMap<>();
    static {
        String[][] a = {{"واتساب", "whatsapp"}, {"واتس اب", "whatsapp"}, {"واتس", "whatsapp"}, {"فيسبوك", "facebook"}, {"فيس بوك", "facebook"},
            {"يوتيوب", "youtube"}, {"تيليجرام", "telegram"}, {"تلجرام", "telegram"}, {"انستجرام", "instagram"}, {"انستا", "instagram"},
            {"كروم", "chrome"}, {"جيميل", "gmail"}, {"الخرائط", "maps"}, {"خرائط", "maps"}, {"الكاميرا", "camera"}, {"كاميرا", "camera"},
            {"الحاسبه", "calculator"}, {"الاله الحاسبه", "calculator"}, {"ماسنجر", "messenger"}, {"تويتر", "twitter"},
            {"تيك توك", "tiktok"}, {"سناب", "snapchat"}, {"نتفليكس", "netflix"}, {"سبوتيفاي", "spotify"}, {"المعرض", "gallery"},
            {"الصور", "photos"}, {"الساعه", "clock"}, {"التقويم", "calendar"}, {"الملاحظات", "notes"}, {"الرسائل", "messages"},
            {"اكس", "twitter"}, {"جوجل", "google"}, {"جوجل بلاي", "play"}, {"بلاي ستور", "play"}, {"متجر بلاي", "play"}, {"درايف", "drive"}, {"جوجل درايف", "drive"},
            {"ميت", "meet"}, {"زوم", "zoom"}, {"تيمز", "teams"}, {"لينكدان", "linkedin"}, {"بنتريست", "pinterest"}, {"ريديت", "reddit"}, {"ديسكورد", "discord"},
            {"اوبر", "uber"}, {"كريم", "careem"}, {"طلبات", "talabat"}, {"انغامي", "anghami"}, {"سبوتيفي", "spotify"}, {"شاهد", "shahid"}, {"ويندوز", "windows"},
            {"الهاتف", "phone"}, {"التليفون", "phone"}, {"الاتصال", "phone"}, {"جهات الاتصال", "contacts"}, {"الاسماء", "contacts"}, {"المنبه", "clock"}, {"الاعدادات", "settings"},
            {"الملفات", "files"}, {"مدير الملفات", "files"}, {"المتصفح", "chrome"}, {"الانترنت", "chrome"}, {"فودافون كاش", "vodafone"}, {"انستاباي", "instapay"}, {"اورنج", "orange"}, {"اتصالات", "etisalat"}, {"وي", "we"},
            {"ملاحظات", "notes"}, {"حاسبه", "calculator"}, {"الة حاسبه", "calculator"}, {"مسجل الصوت", "recorder"}, {"المسجل", "recorder"}, {"الراديو", "radio"}, {"القران", "quran"}, {"المصحف", "quran"}};
        for (String[] x : a) ALIAS.put(norm(x[0]), x[1]);
    }

    private static String openApp(Context c, String n) {
        Matcher m = mt(n, "^(?:افتح|فتح|شغل|روح علي|روح ل|هات|دخلني علي|دخلني ع|ادخل علي|ادخل ع)\\s*(?:لي)?\\s*(?:تطبيق|برنامج|ابليكيشن|اب)?\\s*(.+)$");
        if (m == null) return null;
        String q = m.group(1).trim().replaceFirst("\\s+(?:ده|دا|دى|لو سمحت|يا سايرون)$", "").trim();
        if (has(q, "(?:عاده|العادات|عادات|تبويب|صفحه|شاشه|التطبيق|احصائيات|الاحصائيات|التخطيط|خطه|هدف|اهداف)")) return null;
        String bare = q.replaceFirst("^ال(?=\\S{3,})", "");
        List<String> keys = new ArrayList<>();
        for (String k : new String[]{q, bare}) {
            if (ALIAS.containsKey(k)) keys.add(ALIAS.get(k));
            if (!keys.contains(k)) keys.add(k);
        }
        PackageManager pm = c.getPackageManager();
        Intent li = new Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER);
        List<ResolveInfo> l = pm.queryIntentActivities(li, 0);
        ResolveInfo best = null;
        int bs = 0;
        for (ResolveInfo ri : l) {
            String lb = norm(clean(String.valueOf(ri.loadLabel(pm)))).replaceFirst("^ال(?=\\S{3,})", "");
            String pk = ri.activityInfo.packageName.toLowerCase(Locale.ROOT);
            int sc = 0;
            for (String key : keys) {
                if (key.isEmpty()) continue;
                int x = 0;
                if (lb.equals(key)) x = 6;
                else if (lb.startsWith(key)) x = 5;
                else if (key.length() >= 4 && lb.contains(key)) x = 4;
                else if (key.length() >= 4 && key.matches("[a-z0-9.]+") && pk.contains(key)) x = 3;
                else if (key.length() >= 4 && lb.length() >= 4 && lev(lb, key) <= (key.length() >= 7 ? 2 : 1)) x = 2;
                if (x > sc) sc = x;
            }
            if (sc > bs) { bs = sc; best = ri; }
        }
        if (best == null) return (q.split(" ").length <= 3 && !has(q, "(?:موبايل|تليفون|هاتف|جهاز|قفل|شاشه|صوت|اضاءه|سطوع|اشعارات|اعدادات)")) ? "ما لقيتش تطبيق اسمه «" + q + "» على الموبايل" : null;
        Intent i = pm.getLaunchIntentForPackage(best.activityInfo.packageName);
        if (i == null) return null;
        return launch(c, i, "تم فتح " + best.loadLabel(pm));
    }
}
'''

# =====================================================================
JAVA['SirenConfirm'] = r'''package com.habitmentality.app;

import java.util.List;

/** منطق «تأكيد قبل التنفيذ» للأوامر الحساسة (اتصال/رسائل). نقي (من غير Android) عشان يتختبر بـ javac عادي. */
final class SirenConfirm {
    static final long TTL_MS = 25000L;

    interface Sens { boolean test(String cmd); }

    /** أمر معلّق بانتظار «أيوه/لأ». steps من نوع org.json.JSONArray لو الأمر من خطة الذكاء الاصطناعي. */
    static final class Pending {
        final String text; final List<String> parts; final Object steps; final int idx; final boolean observe; final long ts;
        Pending(String text, List<String> parts, Object steps, int idx, boolean observe, long ts) {
            this.text = text; this.parts = parts; this.steps = steps; this.idx = idx; this.observe = observe; this.ts = ts;
        }
        boolean fresh(long now) { return now - ts <= TTL_MS; }
    }

    private static final String YES = "^(?:(?:ايوه|ايوا|ايوة|اه|اها|نعم|تمام|ماشي|اوكي|اوكيه|اوك|اكيد|نفذ|نفذها|ابعت|ابعتها|اتصل|يلا|صح|موافق|yes|ok|okay)(?:\\s+(?:كده|يلا|نفذ|ابعت|اتصل|يا سايرون))?)$";
    private static final String NO = "^(?:(?:لا|لاء|الغ|الغي|الغاء|بلاش|خلاص|كنسل|cancel|no|stop|وقف|مش عايز|متعملش|ماتعملش|لا تنفذ|لا تبعت|لا تتصل)(?:\\s+(?:كده|خلاص|يا سايرون))?)$";

    /** n لازم يكون نص مطبّع (SirenCommands.norm(clean(..))). */
    static boolean isYes(String n) { return n != null && n.trim().matches(YES); }
    static boolean isNo(String n) { return n != null && n.trim().matches(NO); }

    /** هل أي أمر في القايمة حساس؟ (on=false يعني الميزة مقفولة). */
    static boolean needs(boolean on, List<String> cmds, Sens sens) {
        if (!on || cmds == null || sens == null) return false;
        for (String c : cmds) { if (c != null && !c.trim().isEmpty() && sens.test(c)) return true; }
        return false;
    }

    /** السؤال المنطوق: بيعيد قراءة الأمر زي ما اتفهم (فلو الاسم اتفهم غلط تلحق تقول لأ). */
    static String question(String cleaned) {
        String c = cleaned == null ? "" : cleaned.trim().replaceAll("\\s+", " ");
        if (c.length() > 140) c = c.substring(0, 140);
        return "تأكيد: " + c + ". قول أيوه للتنفيذ، أو لأ للإلغاء";
    }
}
'''

JAVA['SirenBarge'] = r'''package com.habitmentality.app;

/** منطق «قاطعني وقت الكلام»: كلمات الوقف القصيرة بس، وتجاهل صدى كلام سايرون نفسه. نقي (من غير Android) عشان يتختبر. */
final class SirenBarge {
    private static final String STOP = "^(?:(?:هاي |يا )?سايرون )?(?:استني|استنى|اسكت|سكوت|وقف|قف|كفايه|بس|خلاص|لحظه|ثانيه|هس|stop|wait)(?: كده| شويه| لحظه| ثانيه| يا سايرون| خلاص| بقي| بقى)?$";
    private static final String WAKEPFX = "^(?:(?:هاي |يا )?سايرون )";

    /** n نص مطبّع. قصير (حتى 3 كلمات و28 حرف) ومن مفردات الوقف بس. */
    static boolean isStop(String n) {
        if (n == null) return false;
        String t = n.trim();
        if (t.isEmpty() || t.length() > 28) return false;
        if (t.split("\\s+").length > 3) return false;
        return t.matches(STOP);
    }

    /** لو اللي اتسمع جزء من كلام سايرون نفسه (صدى السماعة)، منعتبرهوش مقاطعة. */
    static boolean echoOf(String heardNorm, String spokenNorm) {
        if (heardNorm == null || spokenNorm == null) return false;
        String core = heardNorm.trim().replaceFirst(WAKEPFX, "").trim();
        if (core.isEmpty()) core = heardNorm.trim();
        return !core.isEmpty() && spokenNorm.contains(core);
    }

    /** نعيد المحاولة بس للأخطاء العادية (مفيش كلام/مفيش تطابق)، وبحد أقصى لكل جملة. */
    static boolean retry(int err, int tries) { return (err == 0 || err == 6 || err == 7) && tries < 40; }

    /**
     * التعرف عالق؟ eosAt>0: خلّص كلام ومجاش رد لأكتر من 8 ثواني. غير كده: لو الجهاز بيبعت مستوى صوت (rmsSeen)
     * ووقف أكتر من 6 ثواني. الأجهزة اللي مش بتبعت مستوى صوت أصلًا ما بتتعدّش عالقة (علشان ما نقطعش كلامك).
     */
    static boolean stuck(long now, long eosAt, boolean rmsSeen, long lastRms) {
        if (eosAt > 0) return now - eosAt > 8000L;
        return rmsSeen && now - lastRms > 6000L;
    }

    /** دورة الاستماع ميتة؟ (ما بدأتش دورة جديدة لأكتر من دقيقتين وهو مش موقوف) → إعادة تشغيل كاملة. */
    static boolean dead(long now, long lastCycle, boolean paused) {
        return !paused && lastCycle > 0 && now - lastCycle > 120000L;
    }

    /** بعد ما وقّفنا الأغنية عشان نسمعك: 0 استنى، 1 كمّلها، 2 سيبها (إنت غيّرت الميديا أو فات وقت طويل). */
    static int mediaResume(boolean pausedByUs, long pausedAt, long mediaKeyAt, boolean mediaActive, boolean inSession, boolean speaking, boolean busy, long lastAct, long now) {
        if (!pausedByUs) return 2;
        if (mediaKeyAt > pausedAt || mediaActive || now - pausedAt > 240000L) return 2;
        if (inSession || speaking || busy || now - lastAct < 2500L) return 0;
        return 1;
    }
}
'''

JAVA['SirenYtLogic'] = r'''package com.habitmentality.app;

import java.util.regex.Matcher;
import java.util.regex.Pattern;

/** منطق نقي (بيتختبر محليًا): فهم «افتح/شغل ... على يوتيوب» وتمييز زر تخطّي الإعلان. */
public final class SirenYtLogic {
    private SirenYtLogic() {}

    private static final String V = "(?:شغل|شغلي|شغللي|افتح|افتحلي|فتح|حط|حطلي|هات|هاتلي|سمعني|اسمعني|ابدا|ابدأ)";
    private static final String YT = "(?:علي|على|في|من|ع|عن طريق|ب)\\s*(?:ال)?(?:يوتيوب|youtube)";
    private static final Pattern P1 = Pattern.compile("^" + V + "\\s*(?:لي)?\\s*(?:اغنيه|اغنيت|اغنيتي|اغنية|فيديو|مقطع|كليب|موسيقي|مزيكا)\\s*(?:ل|لل)?\\s*(.+?)\\s+" + YT + "\\s*$", Pattern.CASE_INSENSITIVE);
    private static final Pattern P2 = Pattern.compile("^" + V + "\\s+(.+?)\\s+" + YT + "\\s*$", Pattern.CASE_INSENSITIVE);

    /** مكان اسم الأغنية/الفيديو داخل الجملة المطبّعة، أو null لو الجملة مش «تشغيل على يوتيوب». */
    public static int[] span(String n) {
        if (n == null) return null;
        Matcher m = P1.matcher(n);
        if (!m.find()) { m = P2.matcher(n); if (!m.find()) return null; }
        String q = m.group(1).trim();
        if (q.isEmpty() || q.matches("(?i)(?:ال)?(?:يوتيوب|youtube)")) return null;
        return new int[]{m.start(1), m.end(1)};
    }

    private static String fold(String s) {
        if (s == null) return "";
        return s.replaceAll("[\\u064B-\\u0652\\u0640]", "").replace('أ', 'ا').replace('إ', 'ا').replace('آ', 'ا').replace('ى', 'ي').replace('ة', 'ه')
                .toLowerCase(java.util.Locale.ROOT).replaceAll("[\\p{Punct}\\u060C\\u061B\\u061F…]", " ").replaceAll("\\s+", " ").trim();
    }

    /** زر «تخطي الإعلان» في يوتيوب: بالـid أو بنص/وصف مطابق بالكامل (بلا لمس أي زر تاني). */
    public static boolean isSkip(String text, String desc, String viewId) {
        if (viewId != null && viewId.toLowerCase(java.util.Locale.ROOT).contains("skip_ad")) return true;
        for (String x : new String[]{text, desc}) {
            String f = fold(x);
            if (f.isEmpty()) continue;
            if (f.matches("(?:تخطي|تخط|تجاوز)(?: ال)?(?:اعلان|اعلانات)")) return true;
            if (f.matches("(?:تخطي|تخط)")) return true;
            if (f.matches("skip(?: ads?| ad)?")) return true;
        }
        return false;
    }

    /** أمر صوتي «تخطي الإعلان». */
    public static boolean isSkipCommand(String n) {
        return n != null && n.matches("^(?:يا سايرون\\s*)?(?:تخطي|اتخطي|تخطى|عدي|عديلي|سكيب|skip)\\s*(?:ال)?(?:اعلان|اعلانات|الاعلان|الاعلانات)\\s*(?:ده|دي|دا|دلوقتي)?$");
    }
}
'''

JAVA['SirenMediaLogic'] = r'''package com.habitmentality.app;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

/** منطق مطابقة الملفات الصوتية (سور القرآن/أغاني) — Java صرف من غير Android عشان يتختبر لوحده. */
final class SirenMediaLogic {
    private SirenMediaLogic() { }

    static final String[] SURA = {"الفاتحه","البقره","ال عمران","النساء","المائده","الانعام","الاعراف","الانفال","التوبه","يونس","هود","يوسف","الرعد","ابراهيم","الحجر","النحل","الاسراء","الكهف","مريم","طه","الانبياء","الحج","المؤمنون","النور","الفرقان","الشعراء","النمل","القصص","العنكبوت","الروم","لقمان","السجده","الاحزاب","سبا","فاطر","يس","الصافات","ص","الزمر","غافر","فصلت","الشوري","الزخرف","الدخان","الجاثيه","الاحقاف","محمد","الفتح","الحجرات","ق","الذاريات","الطور","النجم","القمر","الرحمن","الواقعه","الحديد","المجادله","الحشر","الممتحنه","الصف","الجمعه","المنافقون","التغابن","الطلاق","التحريم","الملك","القلم","الحاقه","المعارج","نوح","الجن","المزمل","المدثر","القيامه","الانسان","المرسلات","النبا","النازعات","عبس","التكوير","الانفطار","المطففين","الانشقاق","البروج","الطارق","الاعلي","الغاشيه","الفجر","البلد","الشمس","الليل","الضحي","الشرح","التين","العلق","القدر","البينه","الزلزله","العاديات","القارعه","التكاثر","العصر","الهمزه","الفيل","قريش","الماعون","الكوثر","الكافرون","النصر","المسد","الاخلاص","الفلق","الناس"};
    static final String[] SURA_EN = {
        "fatiha|fatihah|fateha|faatiha",
        "baqara|baqarah|bakara|baqra",
        "imran|imraan|aal imran",
        "nisa|nisaa|nissa",
        "maida|maidah|maeda|mayda",
        "anam|anaam",
        "araf|aaraf",
        "anfal|anfaal",
        "tawba|tawbah|tauba|taubah",
        "yunus|yonus|younus",
        "hud|hood",
        "yusuf|yousuf|yousef|yosuf",
        "rad|raad",
        "ibrahim|ibraheem",
        "hijr",
        "nahl",
        "isra|israa|bani israel|bani israil",
        "kahf|kahaf|kehf",
        "maryam|mariam|marium",
        "taha|taaha",
        "anbiya|anbiyaa|ambiya",
        "hajj|haj",
        "muminun|muminoon|mominoon|muminun",
        "nur|noor|nuur",
        "furqan|furqaan",
        "shuara|shuaraa",
        "naml",
        "qasas|qasass",
        "ankabut|ankaboot",
        "rum|room",
        "luqman|lukman",
        "sajda|sajdah|sajadah",
        "ahzab|ahzaab",
        "saba|sabaa",
        "fatir|faatir",
        "yasin|yaseen|yaasin",
        "saffat|saaffat",
        "sad|saad",
        "zumar",
        "ghafir|gafir|mumin",
        "fussilat|fusilat",
        "shura|shuraa",
        "zukhruf|zukhruff",
        "dukhan|dukhaan",
        "jathiya|jathiyah|jaathiya",
        "ahqaf|ahqaaf",
        "muhammad",
        "fath|fatah",
        "hujurat|hujuraat",
        "qaf|qaaf",
        "dhariyat|dhariyaat|zariyat",
        "tur|toor",
        "najm",
        "qamar",
        "rahman|rehman|rahmaan",
        "waqia|waqiah|waqiya",
        "hadid|hadeed",
        "mujadila|mujadilah|mujadala",
        "hashr",
        "mumtahina|mumtahanah|mumtahana",
        "saff|saf",
        "jumua|jumuah|jumah|juma",
        "munafiqun|munafiqoon",
        "taghabun|taghabon",
        "talaq|talaaq",
        "tahrim|tahreem",
        "mulk|mulq|tabarak|tabaarak",
        "qalam",
        "haqqa|haqqah|haaqqa",
        "maarij|maaarij",
        "nuh|nooh",
        "jinn",
        "muzzammil|muzammil",
        "muddathir|mudathir|muddaththir",
        "qiyama|qiyamah|qiyaamah",
        "insan|insaan|dahr",
        "mursalat|mursalaat",
        "naba|nabaa|amma",
        "naziat|naziaat|naaziaat",
        "abasa",
        "takwir|takweer",
        "infitar|infitaar",
        "mutaffifin|mutaffifeen|tatfif",
        "inshiqaq|inshiqaaq",
        "buruj|burooj",
        "tariq|taariq",
        "ala|aala",
        "ghashiya|ghashiyah|gashiya",
        "fajr",
        "balad",
        "shams",
        "layl|lail",
        "duha|dhuha|zuha",
        "sharh|inshirah|alam nashrah",
        "tin|teen",
        "alaq|alaqa",
        "qadr",
        "bayyina|bayyinah|bayyinat",
        "zalzala|zilzal|zilzalah|zalzalah",
        "adiyat|aadiyat",
        "qaria|qariah|qaariah",
        "takathur|takasur",
        "asr|asar",
        "humaza|humazah",
        "fil|feel",
        "quraysh|quraish|quraiysh",
        "maun|maoon|maaoon",
        "kawthar|kauthar|kausar|kawsar",
        "kafirun|kafiroon",
        "nasr",
        "masad|lahab|tabbat",
        "ikhlas|ikhlaas|tawheed|tauhid",
        "falaq|falak",
        "nas|naas"
    };
    static final String[][] SURA_AR_ALT = new String[115][];
    static {
        SURA_AR_ALT[36] = new String[]{"ياسين","يس"};
        SURA_AR_ALT[67] = new String[]{"تبارك"};
        SURA_AR_ALT[78] = new String[]{"عم","النبا العظيم"};
        SURA_AR_ALT[106] = new String[]{"قريش"};
        SURA_AR_ALT[111] = new String[]{"تبت","المسد","اللهب"};
        SURA_AR_ALT[112] = new String[]{"قل هو الله احد","الاخلاص"};
        SURA_AR_ALT[1] = new String[]{"فاتحه الكتاب","الفاتحه"};
        SURA_AR_ALT[3] = new String[]{"عمران","ال عمران"};
        SURA_AR_ALT[18] = new String[]{"الكهف"};
        SURA_AR_ALT[55] = new String[]{"الرحمن"};
        SURA_AR_ALT[56] = new String[]{"الواقعه"};
        SURA_AR_ALT[32] = new String[]{"السجده"};
        SURA_AR_ALT[17] = new String[]{"بني اسرائيل","الاسراء"};
        SURA_AR_ALT[9] = new String[]{"براءه","التوبه"};
        SURA_AR_ALT[40] = new String[]{"غافر","المؤمن"};
        SURA_AR_ALT[41] = new String[]{"فصلت","حم السجده"};
        SURA_AR_ALT[76] = new String[]{"الانسان","الدهر"};
        SURA_AR_ALT[94] = new String[]{"الشرح","الم نشرح"};
        SURA_AR_ALT[113] = new String[]{"الفلق"};
        SURA_AR_ALT[114] = new String[]{"الناس"};
        SURA_AR_ALT[109] = new String[]{"الكافرون"};
        SURA_AR_ALT[110] = new String[]{"النصر"};
        SURA_AR_ALT[108] = new String[]{"الكوثر"};
        SURA_AR_ALT[93] = new String[]{"الضحي"};
    }

    static String nrm(String s) {
        if (s == null) return "";
        StringBuilder sb = new StringBuilder(s.length());
        for (int i = 0; i < s.length(); i++) {
            char c = s.charAt(i);
            if ((c >= 0x064B && c <= 0x065F) || c == 0x0670 || c == 0x0640) continue;
            if (c == 'أ' || c == 'إ' || c == 'آ') c = 'ا';
            else if (c == 'ى') c = 'ي';
            else if (c == 'ة') c = 'ه';
            else if (c >= 0x0660 && c <= 0x0669) c = (char) ('0' + (c - 0x0660));
            else if (c >= 0x06F0 && c <= 0x06F9) c = (char) ('0' + (c - 0x06F0));
            sb.append(Character.toLowerCase(c));
        }
        return sb.toString().replaceAll("[_\\-.,()\\[\\]{}|/\\\\:;!?\"']+", " ").replaceAll("\\s+", " ").trim();
    }

    /** حروف لاتينية صغيرة فقط، الباقي مسافات. */
    static String lat(String s) {
        return s == null ? "" : s.toLowerCase(Locale.ROOT).replaceAll("[^a-z0-9]+", " ").trim();
    }

    private static String noAl(String w) { return w.startsWith("ال") && w.length() > 3 ? w.substring(2) : w; }

    private static boolean word(String hay, String v) {
        return v.length() > 0 && (" " + hay + " ").contains(" " + v + " ");
    }

    /** أسماء السورة (عربي مطبّع) اللي ممكن تتقال. */
    static List<String> arNames(int sn) {
        List<String> l = new ArrayList<>();
        String nm = nrm(SURA[sn - 1]);
        l.add(nm); l.add(noAl(nm));
        if (SURA_AR_ALT[sn] != null) for (String a : SURA_AR_ALT[sn]) { String x = nrm(a); l.add(x); l.add(noAl(x)); }
        return l;
    }

    /** رقم السورة (1..114) المذكورة في الطلب، أو 0. بياخد أطول اسم متطابق ككلمات كاملة. */
    static int findSura(String qq) {
        String q = nrm(qq); int best = 0, bl = 0;
        for (int sn = 1; sn <= 114; sn++) {
            for (String v : arNames(sn)) {
                if (v.length() < 2) continue;
                if (word(q, v) && v.length() > bl) { bl = v.length(); best = sn; }
            }
        }
        return best;
    }

    /** باقي كلمات الطلب بعد شيل «سورة» واسم السورة والكلام الزيادة = اسم القارئ غالبًا. */
    static String[] reciter(String qq, int sn) {
        String q = " " + nrm(qq) + " ";
        if (sn > 0) for (String v : arNames(sn)) q = q.replace(" " + v + " ", " ");
        q = q.replaceAll(" (?:سوره|سور|قران|القران|كريم|الكريم|للشيخ|الشيخ|بصوت|صوت|القارئ|القاري|قاري|تلاوه|تلاوات|قراءه|ترتيل|مرتل|من|عندي|ال|ل|لل|ب|و|في|علي|على) ", " ");
        q = q.replaceAll(" (?:سوره|سور|قران|القران|للشيخ|الشيخ|بصوت|القارئ|للقارئ|من|ل|لل) ", " ").trim();
        if (q.isEmpty()) return new String[0];
        List<String> t = new ArrayList<>();
        for (String w : q.split(" ")) if (w.length() >= 3) t.add(w);
        return t.toArray(new String[0]);
    }

    private static String fz(String s) {
        return s.replace('ذ', 'ز').replace('ث', 'س').replace('ظ', 'ض').replace('ق', 'ك').replace('ء', 'ا').replace('ؤ', 'و').replace('ئ', 'ي');
    }

    /** الاسم الإنجليزي بيطابق اسم الملف؟ (مع بادئات al/an/ar/… وحرف h في الآخر). */
    static boolean enMatch(String latName, int sn) {
        if (latName.isEmpty()) return false;
        String joined = latName.replace(" ", "");
        String[] toks = latName.split(" ");
        for (String alt : SURA_EN[sn - 1].split("\\|")) {
            String a = alt.replace(" ", "");
            if (a.length() >= 5 && joined.contains(a)) return true;
            for (String t : toks)
                if (t.matches("(?:sura[ht]?|surat)?(?:al|an|ar|as|ash|ad|at|az|adh|ath)?" + a + "h?")) return true;
        }
        return false;
    }

    static boolean quranHint(String hay, String lat) {
        return hay.contains("قران") || hay.contains("سوره") || hay.contains("تلاوه") || hay.contains("مصحف") || hay.contains("ترتيل")
                || lat.contains("quran") || lat.contains("koran") || lat.contains("surah") || lat.contains("surat") || lat.contains("sura ") || lat.contains("tilawa") || lat.contains("recitation");
    }

    /** درجة تطابق الملف مع سورة معينة (0 = مش مطابق). hay = اسم+فنان+ألبوم+مسار مطبّع، lat = نفس النص لاتيني، fname = اسم الملف فقط مطبّع. */
    static int suraScore(String hay, String lat, String fname, int sn, String[] rec) {
        int sc = 0;
        for (String v : arNames(sn)) {
            if (v.length() < 2) continue;
            if (word(fname, "سوره " + v) || word(fname, "سوره " + noAl(v)) || word(hay, "سوره " + v)) sc = Math.max(sc, 95);
            else if (word(fname, v)) sc = Math.max(sc, 90);
            else if (v.length() > 3 && word(hay, v)) sc = Math.max(sc, 80);
        }
        if (sc == 0 && enMatch(lat, sn)) sc = 88;
        if (sc == 0) {
            String num = String.format(Locale.US, "%03d", sn);
            if (fname.matches(".*(?<!\\d)" + num + "(?!\\d).*") || lat.matches(".*(?<!\\d)" + num + "(?!\\d).*")) sc = quranHint(hay, lat) ? 84 : 70;
        }
        if (sc == 0) return 0;
        if (rec != null && rec.length > 0) {
            int hit = 0; String fh = fz(hay);
            for (String r : rec) if (fh.contains(fz(r)) || (r.length() > 3 && fh.contains(fz(noAl(r))))) hit++;
            sc += Math.min(12, hit * 6);
            if (hit == 0) sc -= 4;
        }
        return Math.min(100, sc);
    }

    // ---------- مطابقة صوتية عربي <-> لاتيني (بتوحشيني = Betwahashny، وائل جسار = Wael Jassar) ----------
    private static final java.util.HashSet<String> STOP = new java.util.HashSet<>(java.util.Arrays.asList(
            "شغل", "شغلي", "شغللي", "هات", "سمعني", "اسمعني", "اغنيه", "اغنيات", "اغاني", "اغنيتي", "مقطع", "موسيقي", "مزيكا", "ملف", "من", "عندي", "الي", "اللي", "في", "علي", "على",
            "التنزيلات", "التحميلات", "الداونلود", "الجهاز", "الموبايل", "الهاتف", "التليفون", "لي", "ليا", "يا", "سايرون", "ال", "لو", "سمحت", "فضلك", "ممكن", "بتاعت", "بتاع", "للمطرب", "المطرب", "الفنان", "للفنان", "غناء", "بصوت", "song", "play", "music"));

    /** هيكل صوتي: حروف ساكنة موحّدة (عربي ولاتيني بنفس الحروف) عشان الاختلاف في الكتابة ما يضيّعش المطابقة. */
    static String skel(String w) {
        String s = w.toLowerCase(Locale.ROOT).replace("sh", "S").replace("kh", "K").replace("th", "T").replace("gh", "G").replace("ch", "S").replace("ph", "f")
                .replace("ou", "u").replace("oo", "u").replace("ee", "i");
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < s.length(); i++) {
            char c = s.charAt(i), o;
            switch (c) {
                case 'ب': case 'p': case 'b': o = 'b'; break;
                case 'ت': case 'ط': case 't': case 'T': case 'ث': case 'س': case 'ص': case 'ذ': case 'ز': case 'ظ': case 's': case 'z': case 'S': case 'ش': o = (c == 't' || c == 'ت' || c == 'ط') ? 't' : 's'; break;
                case 'ج': case 'j': case 'g': case 'G': case 'غ': o = 'j'; break;
                case 'ح': case 'ه': case 'h': o = 'h'; break;
                case 'خ': case 'K': case 'ق': case 'ك': case 'k': case 'q': case 'c': o = 'k'; break;
                case 'د': case 'ض': case 'd': o = 'd'; break;
                case 'ر': case 'r': o = 'r'; break;
                case 'ف': case 'f': case 'v': o = 'f'; break;
                case 'ل': case 'l': o = 'l'; break;
                case 'م': case 'm': o = 'm'; break;
                case 'ن': case 'n': o = 'n'; break;
                case 'x': sb.append('k'); o = 's'; break;
                default: o = 0;
            }
            if (o != 0 && (sb.length() == 0 || sb.charAt(sb.length() - 1) != o)) sb.append(o);
        }
        return sb.toString();
    }

    static int lev(String a, String b) {
        int[] p = new int[b.length() + 1], q = new int[b.length() + 1];
        for (int j = 0; j <= b.length(); j++) p[j] = j;
        for (int i = 1; i <= a.length(); i++) {
            q[0] = i;
            for (int j = 1; j <= b.length(); j++) q[j] = Math.min(Math.min(q[j - 1] + 1, p[j] + 1), p[j - 1] + (a.charAt(i - 1) == b.charAt(j - 1) ? 0 : 1));
            int[] t = p; p = q; q = t;
        }
        return p[b.length()];
    }

    /** درجة تطابق «اسم الأغنية/الفنان المطلوب» مع اسم الملف/الفنان/الألبوم، بغض النظر عن لغة الكتابة. 0 = مش مطابق. */
    static int fuzzy(String query, String hayRaw) {
        List<String> qs = new ArrayList<>();
        for (String t : nrm(query).split(" ")) {
            if (t.isEmpty() || STOP.contains(t)) continue;
            String k = skel(t);
            if (k.length() >= 2 || (k.length() == 1 && t.length() >= 3)) qs.add(k);
        }
        if (qs.isEmpty()) return 0;
        String hay = nrm(hayRaw);
        // تقسيم الـCamelCase اللاتيني (BetwahashnyWaelJassar)
        hay = nrm(hayRaw.replaceAll("([a-z])([A-Z])", "$1 $2")) + " " + hay;
        List<String> hs = new ArrayList<>();
        StringBuilder all = new StringBuilder();
        for (String t : hay.split(" ")) { if (t.isEmpty()) continue; String k = skel(t); if (!k.isEmpty()) { hs.add(k); all.append(k).append('|'); } }
        int hit = 0, best = 0;
        for (String k : qs) {
            boolean ok = false;
            for (String h : hs) {
                int m = Math.max(k.length(), h.length());
                if (k.equals(h) || (m >= 5 && 1.0 - (double) lev(k, h) / m >= 0.8)) { ok = true; break; }
            }
            if (!ok && k.length() >= 3 && all.toString().contains(k)) ok = true;
            if (ok) { hit++; best = Math.max(best, k.length()); }
        }
        int tot = qs.size();
        if (hit == tot) return tot == 1 && qs.get(0).length() < 3 ? 0 : 92;
        if (hit >= 2 && hit * 3 >= tot * 2) return 78;
        if (hit == 1 && tot <= 3 && best >= 4) return 56; // اسم الأغنية بس موجود في الملف (الفنان مش مكتوب)
        return 0;
    }
}
'''

JAVA['SirenNlu'] = r'''package com.habitmentality.app;

import java.util.regex.Matcher;
import java.util.regex.Pattern;

/** يحوّل صياغات الكلام العامية/المهذبة («ممكن تفتحلي الواتس؟») لأمر مباشر («افتح الواتس»). Java صرف وبيتجرّب لوحده. */
final class SirenNlu {
    private SirenNlu() { }

    private static final Pattern FILLER = Pattern.compile("^(?:(?:يا\\s*)?سايرون|لو سمحت|من فضلك|ممكن|يا ?ريت|طيب|يلا|بقي|بقى|هاي|اه|ايوه|اسمع|بص|تعالي|تعال|دلوقتي|لحظه|لحظة|ثانيه|ثانية|معلش|لو تسمح|اوعي|ها)\\s+");
    private static final Pattern MODAL = Pattern.compile("^(?:تقدر|ينفع|تنفع|يمكنك|تستطيع|عايزك|عاوزك|عايز|عاوز|نفسي|محتاج|اريدك|أريدك|اريد|أريد|بدي|حابب|ودي|مش تفتح)\\s*(?:منك)?\\s*(?:ان|أن|انك|إنك|إن|انت)?\\s+");
    private static final Pattern VERB = Pattern.compile("^[تانين]?(فتح|شغل|كلم|بعت|ضبط|طفي|قفل|رفع|وطي|دور|صور|ذكرني|فكرني|وصلني|وديني|سمعني|رجع|قولي|ابعت)(لي|ليا|لنا|ي)?(?=\\s|$)");
    private static final String[][] IMP = {
        {"فتح", "افتح", "1"}, {"شغل", "شغل", "1"}, {"كلم", "كلم", "0"}, {"بعت", "ابعت", "0"}, {"ابعت", "ابعت", "0"}, {"ضبط", "اضبط", "1"},
        {"طفي", "اطفي", "1"}, {"قفل", "اقفل", "1"}, {"رفع", "ارفع", "1"}, {"وطي", "وطي", "1"}, {"دور", "دور", "1"}, {"صور", "صور", "1"},
        {"ذكرني", "ذكرني", "0"}, {"فكرني", "فكرني", "0"}, {"وصلني", "وصلني", "0"}, {"وديني", "وديني", "0"}, {"سمعني", "سمعني", "0"},
        {"رجع", "ارجع", "1"}, {"قولي", "قولي", "0"}
    };

    private static String sn(String s) {
        return s.replace('أ', 'ا').replace('إ', 'ا').replace('آ', 'ا').replace('ى', 'ي').replace('ة', 'ه');
    }

    /** cl: نص منظّف (من clean()). بيرجّع نفس النص لو مفيش حاجة تتغيّر. */
    static String rewrite(String cl) {
        if (cl == null) return "";
        String s = cl.trim().replaceAll("[؟?!،,.]+$", "").trim();
        boolean ch = !s.equals(cl.trim());
        for (int i = 0; i < 6; i++) {
            Matcher m = FILLER.matcher(sn(s));
            if (m.find()) { s = s.substring(m.end()).trim(); ch = true; continue; }
            m = MODAL.matcher(sn(s));
            if (m.find()) { s = s.substring(m.end()).trim(); ch = true; continue; }
            break;
        }
        // «روح على الواتس / ادخل على يوتيوب» = افتح
        Matcher g = Pattern.compile("^(?:روح|ادخل|اخش|دخلني|خدني)\\s*(?:على|علي|ع|ل|في|الي|الى)?\\s+(.+)$").matcher(sn(s));
        if (g.find() && !sn(s).matches("^(?:روح|خدني)\\s*(?:لل|ل|الي)?\\s*(?:ال)?(?:بيت|شغل|مكان).*")) { s = "افتح " + s.substring(s.length() - g.group(1).length()); ch = true; }
        // «قولي الساعة كام / عرفني الجو» = سؤال مباشر
        Matcher q = Pattern.compile("^(?:اعرف|تعرفني|عرفني|تقولي|قولي(?:لي)?|اعرفلي)\\s+((?:ال)?(?:ساعه|جو|طقس|بطاريه|تاريخ|نهارده|وقت|درجه).*)$").matcher(sn(s));
        if (q.find()) { s = s.substring(s.length() - q.group(1).length()); ch = true; }
        Matcher v = VERB.matcher(sn(s));
        if (v.find()) {
            String stem = v.group(1), suf = v.group(2);
            for (String[] e : IMP) if (e[0].equals(stem)) {
                String rest = s.substring(v.end()).trim();
                String keep = (suf != null && e[2].equals("0")) ? suf : "";
                String out = e[1] + keep + (rest.isEmpty() ? "" : " " + rest);
                if (!out.equals(s)) ch = true;
                s = out;
                break;
            }
        }
        // «اتصل/كلم» بصيغ المضارع: تكلم/تتصل
        Matcher c = Pattern.compile("^(?:ت|ا|ن)?(?:تصل|كلم)\\s*(?:ب|ل|مع)?\\s+(.+)$").matcher(sn(s));
        if (!s.startsWith("اتصل") && c.find() && sn(s).matches("^[تان]تصل\\s.*")) { s = "اتصل ب" + s.substring(s.indexOf(' ')).trim().replaceFirst("^(?:ب|ل|مع)\\s*", ""); ch = true; }
        return ch ? s.trim() : cl;
    }
}
'''

JAVA['SirenAccessibilityService'] = r'''package com.habitmentality.app;
import android.os.Handler;
import android.os.Looper;

import android.accessibilityservice.AccessibilityService;
import android.content.Intent;
import android.os.Bundle;
import android.view.accessibility.AccessibilityEvent;
import android.view.accessibility.AccessibilityNodeInfo;

/** خدمة الإتاحة: ضغط/تمرير/كتابة/أزرار النظام في أي تطبيق. بتتفعّل يدويًا من إعدادات الإتاحة. */
public class SirenAccessibilityService extends AccessibilityService {
    public static volatile SirenAccessibilityService inst;

    @Override protected void onServiceConnected() {
        inst = this;
        try {
            android.accessibilityservice.AccessibilityServiceInfo i = getServiceInfo();
            if (i != null) {
                i.flags |= android.accessibilityservice.AccessibilityServiceInfo.FLAG_RETRIEVE_INTERACTIVE_WINDOWS
                        | android.accessibilityservice.AccessibilityServiceInfo.FLAG_REPORT_VIEW_IDS;
                setServiceInfo(i);
            }
        } catch (Throwable ignored) { }
    }
    @Override public void onAccessibilityEvent(AccessibilityEvent e) { }
    @Override public void onInterrupt() { }
    @Override public boolean onUnbind(Intent i) { inst = null; return super.onUnbind(i); }
    @Override public void onDestroy() { inst = null; super.onDestroy(); }

    public boolean global(int a) {
        try { return performGlobalAction(a); } catch (Throwable t) { return false; }
    }

    private static boolean tryClick(AccessibilityNodeInfo nd) {
        AccessibilityNodeInfo p = nd;
        for (int i = 0; i < 6 && p != null; i++) {
            if (p.isClickable() && p.isEnabled()) return p.performAction(AccessibilityNodeInfo.ACTION_CLICK);
            p = p.getParent();
        }
        return false;
    }

    private static boolean matches(AccessibilityNodeInfo nd, String q) {
        CharSequence t = nd.getText(), d = nd.getContentDescription();
        if (t != null && SirenCommands.norm(SirenCommands.clean(t.toString())).contains(q)) return true;
        return d != null && SirenCommands.norm(SirenCommands.clean(d.toString())).contains(q);
    }

    private static AccessibilityNodeInfo find(AccessibilityNodeInfo nd, String q, int depth) {
        if (nd == null || depth > 40) return null;
        if (matches(nd, q)) return nd;
        for (int i = 0; i < nd.getChildCount(); i++) {
            AccessibilityNodeInfo r = find(nd.getChild(i), q, depth + 1);
            if (r != null) return r;
        }
        return null;
    }

    /** بيرسم نمط القفل (أرقام الخلايا ١-٩ بالترتيب) بإيماءة واحدة. بيرجّع true لو النظام قبل الإيماءة. */
    public static boolean drawPattern(String digits) {
        final SirenAccessibilityService sv = inst;
        if (sv == null || digits == null || digits.length() < 4 || android.os.Build.VERSION.SDK_INT < 24) return false;
        try {
            android.graphics.Rect b = null;
            java.util.ArrayList<AccessibilityNodeInfo> roots = new java.util.ArrayList<>();
            try { for (android.view.accessibility.AccessibilityWindowInfo w : sv.getWindows()) { AccessibilityNodeInfo r = w.getRoot(); if (r != null) roots.add(r); } } catch (Throwable ignored) { }
            for (AccessibilityNodeInfo r : roots) {
                java.util.ArrayList<AccessibilityNodeInfo> all = new java.util.ArrayList<>();
                collect(r, all, 0);
                for (AccessibilityNodeInfo n : all) {
                    String cn = String.valueOf(n.getClassName()), id = String.valueOf(n.getViewIdResourceName());
                    if (cn.toLowerCase().contains("lockpattern") || id.toLowerCase().contains("lockpattern")) {
                        android.graphics.Rect t = new android.graphics.Rect(); n.getBoundsInScreen(t);
                        if (t.width() > 200 && t.height() > 200) { b = t; break; }
                    }
                }
                if (b != null) break;
            }
            android.util.DisplayMetrics dm = sv.getResources().getDisplayMetrics();
            if (b == null) {
                int side = (int) (dm.widthPixels * 0.78f), cx = dm.widthPixels / 2, cy = (int) (dm.heightPixels * 0.66f);
                b = new android.graphics.Rect(cx - side / 2, cy - side / 2, cx + side / 2, cy + side / 2);
            }
            android.graphics.Path path = new android.graphics.Path();
            for (int i = 0; i < digits.length(); i++) {
                int d = digits.charAt(i) - '1';
                if (d < 0 || d > 8) return false;
                float x = b.left + b.width() * (d % 3 * 2 + 1) / 6f, y = b.top + b.height() * (d / 3 * 2 + 1) / 6f;
                if (i == 0) path.moveTo(x, y); else path.lineTo(x, y);
            }
            android.accessibilityservice.GestureDescription.Builder gb = new android.accessibilityservice.GestureDescription.Builder();
            gb.addStroke(new android.accessibilityservice.GestureDescription.StrokeDescription(path, 0, 400 + 150L * digits.length()));
            boolean ok = sv.dispatchGesture(gb.build(), null, null);
            SirenService.dg("🖐️ رسم النمط: " + (ok ? "اتبعت" : "النظام رفض الإيماءة") + " | إذن الإيماءات=" + ((sv.getServiceInfo().getCapabilities() & 32) != 0) + " | الشبكة=" + (b == null ? "?" : b.width() + "x" + b.height()));
            return ok;
        } catch (Throwable t) { SirenService.dg("🖐️ رسم النمط فشل: " + t); return false; }
    }

    /** بيكتب الـ PIN على لوحة القفل (لو النظام سمح للخدمة تشوفها). بيرجّع false لو ما لقاش الأزرار. */
    public static boolean enterPin(final String pin) {
        final SirenAccessibilityService sv = inst;
        if (sv == null || pin == null || pin.isEmpty()) return false;
        try {
            java.util.ArrayList<AccessibilityNodeInfo> roots = new java.util.ArrayList<>();
            try { for (android.view.accessibility.AccessibilityWindowInfo w : sv.getWindows()) { AccessibilityNodeInfo r = w.getRoot(); if (r != null) roots.add(r); } } catch (Throwable ignored) { }
            AccessibilityNodeInfo ar = sv.getRootInActiveWindow();
            if (ar != null) roots.add(ar);
            AccessibilityNodeInfo[] keys = new AccessibilityNodeInfo[10];
            int found = 0;
            for (AccessibilityNodeInfo r : roots) {
                java.util.ArrayList<AccessibilityNodeInfo> all = new java.util.ArrayList<>();
                collect(r, all, 0);
                for (AccessibilityNodeInfo nd : all) {
                    CharSequence t = nd.getText(), d = nd.getContentDescription();
                    String x = t != null ? t.toString().trim() : (d != null ? d.toString().trim() : "");
                    if (x.length() == 1 && Character.isDigit(x.charAt(0))) {
                        int k = x.charAt(0) - '0';
                        if (keys[k] == null) { keys[k] = nd; found++; }
                    }
                }
                if (found >= 9) break;
            }
            if (found < 9) return false;
            final Handler hd = new Handler(Looper.getMainLooper());
            for (int i = 0; i < pin.length(); i++) {
                final AccessibilityNodeInfo nd = keys[pin.charAt(i) - '0'];
                if (nd == null) return false;
                final long dl = 180L * (i + 1);
                hd.postDelayed(() -> tryClick(nd), dl);
            }
            hd.postDelayed(() -> {
                for (String l : new String[]{"Enter", "إدخال", "OK", "موافق", "تأكيد", "Confirm"}) { if (sv.clickText(l)) break; }
            }, 180L * (pin.length() + 2));
            return true;
        } catch (Throwable t) { return false; }
    }

    /** بيضغط على أول نتيجة فيديو/أغنية بتطابق كلمات البحث (مش خانة البحث). */
    public boolean clickResult(String query) {
        try {
            AccessibilityNodeInfo root = getRootInActiveWindow();
            if (root == null) return false;
            String[] tk = SirenCommands.norm(SirenCommands.clean(query)).split(" ");
            java.util.ArrayList<AccessibilityNodeInfo> all = new java.util.ArrayList<>();
            collect(root, all, 0);
            AccessibilityNodeInfo best = null; int bs = 0;
            for (AccessibilityNodeInfo nd : all) {
                if (nd.isEditable() || String.valueOf(nd.getClassName()).contains("EditText")) continue;
                CharSequence d = nd.getContentDescription(), t = nd.getText();
                String x = SirenCommands.norm(SirenCommands.clean((d == null ? "" : d.toString()) + " " + (t == null ? "" : t.toString())));
                if (x.trim().isEmpty()) continue;
                int k = 0, need = 0;
                for (String w : tk) { if (w.length() < 2) continue; need++; if (x.contains(w)) k++; }
                if (need == 0 || k * 2 < need) continue;
                int sc = k * 10 + (x.matches(".*(?:دقيقه|دقائق|ثانيه|minute|second|مشاهده|view).*") ? 6 : 0);
                if (sc > bs) { bs = sc; best = nd; }
            }
            return best != null && tryClick(best);
        } catch (Throwable t) { return false; }
    }

    private static void collect(AccessibilityNodeInfo nd, java.util.ArrayList<AccessibilityNodeInfo> out, int depth) {
        if (nd == null || depth > 40 || out.size() > 600) return;
        out.add(nd);
        for (int i = 0; i < nd.getChildCount(); i++) collect(nd.getChild(i), out, depth + 1);
    }

    private static long adUntil = 0;
    private static boolean adLoop = false;
    private static long adLastClick = 0;

    /** يراقب شاشة يوتيوب المدة المحددة ويضغط «تخطي الإعلان» أول ما يظهر (الإعلانات اللي مفيهاش تخطي بتتجاوز لوحدها بعد ما تخلص). */
    public static void watchAds(long ms) {
        adUntil = Math.max(adUntil, System.currentTimeMillis() + ms);
        if (adLoop) return;
        adLoop = true;
        final Handler h = new Handler(Looper.getMainLooper());
        h.postDelayed(new Runnable() {
            @Override public void run() {
                try {
                    SirenAccessibilityService sv = inst;
                    if (sv != null && System.currentTimeMillis() - adLastClick > 1200 && sv.skipAdOnce()) adLastClick = System.currentTimeMillis();
                } catch (Throwable ignored) { }
                if (System.currentTimeMillis() < adUntil) h.postDelayed(this, 500); else adLoop = false;
            }
        }, 1200);
    }

    private boolean skipAdOnce() {
        try {
            AccessibilityNodeInfo root = getRootInActiveWindow();
            if (root == null || !"com.google.android.youtube".contentEquals(String.valueOf(root.getPackageName()))) return false;
            java.util.ArrayList<AccessibilityNodeInfo> all = new java.util.ArrayList<>();
            collect(root, all, 0);
            for (AccessibilityNodeInfo nd : all) {
                CharSequence t = nd.getText(), d = nd.getContentDescription();
                if (SirenYtLogic.isSkip(t == null ? null : t.toString(), d == null ? null : d.toString(), nd.getViewIdResourceName()) && tryClick(nd)) return true;
            }
        } catch (Throwable ignored) { }
        return false;
    }

    public static String activePkg() {
        try {
            SirenAccessibilityService sv = inst;
            if (sv == null) return null;
            AccessibilityNodeInfo r = sv.getRootInActiveWindow();
            return r == null ? null : String.valueOf(r.getPackageName());
        } catch (Throwable t) { return null; }
    }

    public boolean clickText(String text) {
        try {
            AccessibilityNodeInfo root = getRootInActiveWindow();
            if (root == null) return false;
            for (AccessibilityNodeInfo nd : root.findAccessibilityNodeInfosByText(text)) {
                if (tryClick(nd)) return true;
            }
            String q = SirenCommands.norm(SirenCommands.clean(text));
            AccessibilityNodeInfo nd = find(root, q, 0);
            return nd != null && tryClick(nd);
        } catch (Throwable t) { return false; }
    }

    private static AccessibilityNodeInfo scrollable(AccessibilityNodeInfo nd, int depth) {
        if (nd == null || depth > 40) return null;
        if (nd.isScrollable()) return nd;
        for (int i = 0; i < nd.getChildCount(); i++) {
            AccessibilityNodeInfo r = scrollable(nd.getChild(i), depth + 1);
            if (r != null) return r;
        }
        return null;
    }

    public boolean scroll(boolean forward) {
        try {
            AccessibilityNodeInfo s = scrollable(getRootInActiveWindow(), 0);
            if (s == null) return false;
            return s.performAction(forward ? AccessibilityNodeInfo.ACTION_SCROLL_FORWARD : AccessibilityNodeInfo.ACTION_SCROLL_BACKWARD);
        } catch (Throwable t) { return false; }
    }

    private static void collect(AccessibilityNodeInfo nd, StringBuilder sb, int depth) {
        if (nd == null || depth > 40 || sb.length() > 1800) return;
        if (nd.isVisibleToUser()) {
            CharSequence t = nd.getText(), d = nd.getContentDescription();
            String x = t != null && t.length() > 0 ? t.toString() : (d != null ? d.toString() : "");
            if (!x.isEmpty()) sb.append(nd.isClickable() ? "[زر] " : "").append(x.length() > 80 ? x.substring(0, 80) : x).append(" | ");
        }
        for (int i = 0; i < nd.getChildCount(); i++) collect(nd.getChild(i), sb, depth + 1);
    }

    /** نصوص الشاشة الظاهرة (للقراءة ولخطوات الذكاء الاصطناعي). */
    public String dump() {
        try {
            StringBuilder sb = new StringBuilder();
            collect(getRootInActiveWindow(), sb, 0);
            return sb.toString();
        } catch (Throwable t) { return ""; }
    }

    public boolean typeText(String text) {
        try {
            AccessibilityNodeInfo root = getRootInActiveWindow();
            if (root == null) return false;
            AccessibilityNodeInfo f = root.findFocus(AccessibilityNodeInfo.FOCUS_INPUT);
            if (f == null) return false;
            Bundle b = new Bundle();
            b.putCharSequence(AccessibilityNodeInfo.ACTION_ARGUMENT_SET_TEXT_CHARSEQUENCE, text);
            return f.performAction(AccessibilityNodeInfo.ACTION_SET_TEXT, b);
        } catch (Throwable t) { return false; }
    }
}
'''

# =====================================================================
JAVA['SirenService'] = r'''package com.habitmentality.app;

import android.Manifest;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.content.pm.ServiceInfo;
import android.net.ConnectivityManager;
import android.net.NetworkCapabilities;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
import android.os.PowerManager;
import android.speech.RecognitionListener;
import android.net.Uri;
import android.media.AudioManager;
import android.speech.RecognizerIntent;
import android.speech.SpeechRecognizer;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.io.ByteArrayInputStream;
import java.io.InputStream;
import java.util.ArrayList;
import java.util.List;
import java.util.HashMap;
import java.util.Locale;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import org.json.JSONObject;

/**
 * سايرون: خدمة أمامية (إشعار دائم قابل للإيقاف) بتسمع كلمة «هاي سايرون».
 * بعد النداء: بترد صوتيًا، تسمع الأمر، تنفّذه (SirenCommands) أو تحوّله لتنفيذ عادات التطبيق (WebView مخفي).
 */
public class SirenService extends Service {
    static final String CH = "hm_siren";
    static final int NID = 7310;
    static final String ACT_STOP = "com.habitmentality.app.SIREN_STOP";
    static final String ACT_STOPAUDIO = "com.habitmentality.app.SIREN_STOPAUDIO";
    static volatile SirenService inst;
    static volatile String diag = "";
    static volatile long diagAt = 0;
    static void dg(String t) { diag = t; diagAt = System.currentTimeMillis(); }
    static volatile boolean running = false, appVisible = false, pausedApp = false, pausedExt = false;

    private static final Pattern WAKE = Pattern.compile(
            "(?:^|\\s)(?:(?:هاي|هي|هيي|يا|اوكي|هاى|hey|hi|high|hay|ok|okay)\\s*)?(?:سايرون|سايرن|سيرون|سيرين|سايرين|صايرون|سيرن|ساييرون|ساريون|سيريون|سايرو|زايرون|شايرون|ثايرون|سايرونه|ساي رون|سي رون|سايروم|siren|sirin|cyren|sirens)(?![\\p{L}])");

    private final Handler h = new Handler(Looper.getMainLooper());
    private SpeechRecognizer sr;
    private TextToSpeech tts;
    private boolean ttsReady = false, speaking = false, commandMode = false, listening = false;
    private int errs = 0, uid = 0;
    private PowerManager.WakeLock wl;
    private WebView wv;
    private boolean webBusy = false;
    private SirenVosk.Loop vloop;
    private int vgen = 0;
    private long forceOffUntil = 0;
    private static final long SESSION_MS = 300000L;
    private long cmdFreshUntil = 0;
    private boolean inSession = false;
    private long authUntil = 0;
    private long sessionUntil = 0;
    private boolean sessionLive() { return inSession && System.currentTimeMillis() < sessionUntil; }

    // ---------- تشغيل/تنبيه (إعادة التشغيل) ----------
    static boolean tryStart(Context c, boolean visible) {
        try {
            Intent i = new Intent(c, SirenService.class).putExtra("app_visible", visible);
            if (Build.VERSION.SDK_INT >= 26) c.startForegroundService(i); else c.startService(i);
            return true;
        } catch (Throwable t) { return false; }
    }

    /** إشعار بزر «شغّل سايرون» — الضغط على زر إشعار مسموح يبدأ خدمة الميكروفون حتى من الخلفية (أندرويد 14+). */
    static void promptStart(Context c) {
        try {
            NotificationManager nm = (NotificationManager) c.getSystemService(NOTIFICATION_SERVICE);
            if (Build.VERSION.SDK_INT >= 26 && nm.getNotificationChannel("hm_siren_act") == null)
                nm.createNotificationChannel(new NotificationChannel("hm_siren_act", "تنفيذ سايرون", NotificationManager.IMPORTANCE_HIGH));
            Intent si = new Intent(c, SirenService.class).putExtra("app_visible", false);
            int fl = PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE;
            PendingIntent go = Build.VERSION.SDK_INT >= 26 ? PendingIntent.getForegroundService(c, 7313, si, fl) : PendingIntent.getService(c, 7313, si, fl);
            Intent oi = new Intent(c, MainActivity.class).setAction(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER);
            PendingIntent open = PendingIntent.getActivity(c, 7314, oi, fl);
            Notification.Builder b = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(c, "hm_siren_act") : new Notification.Builder(c);
            b.setSmallIcon(R.drawable.hm_ic_notif).setContentTitle("🎙️ سايرون متوقف بعد إعادة التشغيل")
                    .setContentText("اضغط «شغّل سايرون» ليرجع يسمعك").setContentIntent(open).setAutoCancel(true)
                    .addAction(new Notification.Action.Builder(null, "شغّل سايرون", go).build());
            nm.notify(7315, b.build());
        } catch (Throwable ignored) { }
    }

    private boolean online() {
        try {
            ConnectivityManager cm = (ConnectivityManager) getSystemService(Context.CONNECTIVITY_SERVICE);
            NetworkCapabilities nc = cm.getNetworkCapabilities(cm.getActiveNetwork());
            return nc != null && nc.hasCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET) && nc.hasCapability(NetworkCapabilities.NET_CAPABILITY_VALIDATED);
        } catch (Throwable t) { return true; }
    }

    private long mediaSeen = 0, mediaHint = 0, mediaLast = 0;

    /** في صوت ميديا شغّال دلوقتي من أي تطبيق؟ (isMusicActive + قائمة التشغيل النشطة) مع مهلة 7 ثواني عشان فواصل الفيديو/تحميله ما تخلّيناش نخطف الصوت. */
    private boolean mediaPlaying(AudioManager am) {
        long now = System.currentTimeMillis();
        boolean on = false;
        try { on = am.isMusicActive(); } catch (Throwable ignored) { }
        if (!on && Build.VERSION.SDK_INT >= 26) {
            try {
                for (android.media.AudioPlaybackConfiguration pc : am.getActivePlaybackConfigurations()) {
                    int u = pc.getAudioAttributes().getUsage();
                    if (u == android.media.AudioAttributes.USAGE_MEDIA || u == android.media.AudioAttributes.USAGE_GAME || u == android.media.AudioAttributes.USAGE_UNKNOWN) { on = true; break; }
                }
            } catch (Throwable ignored) { }
        }
        if (on) mediaLast = now;
        return on || now - mediaLast < 7000L;
    }

    /** في ميديا (فيديو/أغنية) شغّالة قريب؟ التعرف أونلاين بيخطف الصوت ويوقفها، فنستخدم Vosk اللي بيسجّل من غير ما يطلب تركيز الصوت. */
    private boolean mediaMode() {
        try {
            AudioManager am = (AudioManager) getSystemService(AUDIO_SERVICE);
            long now = System.currentTimeMillis();
            if (mediaPlaying(am)) mediaSeen = now;
            return now - mediaSeen < 600000L;
        } catch (Throwable t) { return false; }
    }

    private boolean offlineMode() {
        return !online() || System.currentTimeMillis() < forceOffUntil || getSharedPreferences("siren", MODE_PRIVATE).getBoolean("offline_only", false);
    }

    // ---------- مكالمات ورسائل واردة ----------
    private android.content.BroadcastReceiver phoneRx, smsRx;
    private String ringNum = null;
    private boolean ringPending = false;

    private void announce(final String msg) {
        h.post(() -> {
            if (!running) return;
            inSession = true; sessionUntil = System.currentTimeMillis() + 60000L; followUp = true;
            note(msg); speak(msg);
        });
    }

    private void reg(android.content.BroadcastReceiver r, android.content.IntentFilter f) {
        try {
            if (Build.VERSION.SDK_INT >= 33) registerReceiver(r, f, Context.RECEIVER_EXPORTED); else registerReceiver(r, f);
        } catch (Throwable ignored) { }
    }

    private void registerRx() {
        if (phoneRx != null) return;
        phoneRx = new android.content.BroadcastReceiver() {
            @Override public void onReceive(Context c, Intent in) {
                try {
                    String st = in.getStringExtra(android.telephony.TelephonyManager.EXTRA_STATE);
                    String num = in.getStringExtra(android.telephony.TelephonyManager.EXTRA_INCOMING_NUMBER);
                    if (android.telephony.TelephonyManager.EXTRA_STATE_RINGING.equals(st)) {
                        if (num != null) ringNum = num;
                        if (ringPending) return;
                        ringPending = true;
                        h.postDelayed(() -> {
                            String who = SirenCommands.nameOf(SirenService.this, ringNum);
                            String sp = ringNum == null ? "رقم غير معروف" : who != null ? who : "رقم " + ringNum.replaceAll("(?<=\\d)(?=\\d)", " ");
                            announce(sp + " بيتصل بيك. أرد ولا أرفض؟");
                        }, 800);
                    } else if (android.telephony.TelephonyManager.EXTRA_STATE_IDLE.equals(st) || android.telephony.TelephonyManager.EXTRA_STATE_OFFHOOK.equals(st)) {
                        ringPending = false; ringNum = null;
                    }
                } catch (Throwable ignored) { }
            }
        };
        reg(phoneRx, new android.content.IntentFilter(android.telephony.TelephonyManager.ACTION_PHONE_STATE_CHANGED));
        smsRx = new android.content.BroadcastReceiver() {
            @Override public void onReceive(Context c, Intent in) {
                try {
                    android.telephony.SmsMessage[] ms = android.provider.Telephony.Sms.Intents.getMessagesFromIntent(in);
                    if (ms == null || ms.length == 0) return;
                    StringBuilder b = new StringBuilder();
                    for (android.telephony.SmsMessage m : ms) b.append(m.getMessageBody());
                    String from = ms[0].getOriginatingAddress();
                    SirenCommands.lastSms = from; SirenCommands.lastSmsText = b.toString(); SirenCommands.smsAsk = true;
                    String who = SirenCommands.nameOf(SirenService.this, from);
                    announce("وصلتك رسالة من " + (who != null ? who : "رقم " + from) + ". أقراها؟");
                } catch (Throwable ignored) { }
            }
        };
        reg(smsRx, new android.content.IntentFilter("android.provider.Telephony.SMS_RECEIVED"));
    }

    private void unregisterRx() {
        try { if (phoneRx != null) unregisterReceiver(phoneRx); } catch (Throwable ignored) { }
        try { if (smsRx != null) unregisterReceiver(smsRx); } catch (Throwable ignored) { }
        phoneRx = null; smsRx = null;
    }

    // ---------- تحكم خارجي ----------
    static void setAppVisible(boolean v) {
        appVisible = v; // بيسمع حتى والتطبيق مفتوح؛ الإيقاف المؤقت بس لما ميزة صوت تانية تاخد الميكروفون
        SirenService s = inst;
        if (s != null) s.h.post(s::applyPause);
    }

    // ---------- مشغّل محلي (بيشتغل حتى والموبايل مقفول) ----------
    static android.media.MediaPlayer mp = null;
    static volatile String mpTitle = "";

    static List<Uri> qU = null; static List<String> qT = null; static int qi = -1; static boolean qCont = false; static Context qc = null;

    /** يشغّل قائمة: cont=true تكمّل للي بعده، false = بدائل بتتجرّب لو الأول فشل بس. */
    static boolean playQueue(Context c, List<Uri> us, List<String> ts, boolean cont) {
        if (us == null || us.isEmpty()) return false;
        qU = new ArrayList<>(us); qT = new ArrayList<>(ts); qCont = cont; qc = c.getApplicationContext(); qi = -1;
        if (advance(1)) return true;
        qU = null; return false;
    }

    static boolean advance(int d) {
        List<Uri> us = qU;
        if (us == null || qc == null) return false;
        for (int n = qi + d; n >= 0 && n < us.size(); n += d) {
            qi = n;
            if (playLocal(qc, us.get(n), qT.get(n))) return true;
        }
        return false;
    }

    /** التالي/السابق في قائمة التشغيل المحلية. */
    static boolean stepLocal(int d) { return localActive() && qCont && qU != null && advance(d); }

    static boolean playLocal(Context c, Uri u, String title) {
        try {
            releaseLocal();
            AudioManager am = (AudioManager) c.getSystemService(Context.AUDIO_SERVICE);
            try { am.requestAudioFocus(null, AudioManager.STREAM_MUSIC, AudioManager.AUDIOFOCUS_GAIN); } catch (Throwable ignored) { }
            try { if (am.getStreamVolume(AudioManager.STREAM_MUSIC) == 0) am.setStreamVolume(AudioManager.STREAM_MUSIC, Math.max(1, am.getStreamMaxVolume(AudioManager.STREAM_MUSIC) / 3), AudioManager.FLAG_SHOW_UI); } catch (Throwable ignored) { }
            android.media.MediaPlayer m = new android.media.MediaPlayer();
            m.setAudioAttributes(new android.media.AudioAttributes.Builder().setUsage(android.media.AudioAttributes.USAGE_MEDIA)
                    .setContentType(android.media.AudioAttributes.CONTENT_TYPE_MUSIC).build());
            m.setWakeMode(c.getApplicationContext(), PowerManager.PARTIAL_WAKE_LOCK);
            m.setDataSource(c.getApplicationContext(), u);
            m.setOnPreparedListener(x -> x.start());
            m.setOnCompletionListener(x -> { if (qCont && advance(1)) return; stopLocal(); });
            m.setOnErrorListener((x, w, e) -> { if (advance(1)) return true; stopLocal(); say("ما قدرتش أشغّل الملف ده"); return true; });
            mp = m; mpTitle = title;
            m.prepareAsync();
            final SirenService sv = inst;
            if (sv != null) sv.h.post(() -> sv.note("🔊 " + title));
            return true;
        } catch (Throwable t) { releaseLocal(); return false; }
    }

    static boolean localActive() { return mp != null; }

    static void stopLocal() { qU = null; qT = null; qi = -1; releaseLocal(); }

    private static void releaseLocal() {
        android.media.MediaPlayer m = mp; mp = null;
        if (m != null) { try { m.stop(); } catch (Throwable ignored) { } try { m.release(); } catch (Throwable ignored) { } }
        final SirenService sv = inst;
        if (m != null && sv != null) sv.h.post(() -> sv.note(sv.statusText()));
    }

    static boolean pauseLocal() { try { if (mp != null && mp.isPlaying()) { mp.pause(); return true; } } catch (Throwable ignored) { } return false; }

    static boolean resumeLocal() { try { if (mp != null && !mp.isPlaying()) { mp.start(); return true; } } catch (Throwable ignored) { } return false; }

    static void say(final String t) {
        final SirenService s = inst;
        if (s != null) s.h.post(() -> { s.note(t); s.speak(t); });
    }

    static void setExternal(boolean v) {
        pausedExt = v;
        SirenService s = inst;
        if (s != null) s.h.post(s::applyPause);
    }

    // ---------- دورة الحياة ----------
    @Override public IBinder onBind(Intent i) { return null; }

    @Override
    public int onStartCommand(Intent in, int flags, int startId) {
        if (in != null && ACT_STOP.equals(in.getAction())) {
            getSharedPreferences("siren", MODE_PRIVATE).edit().putBoolean("on", false).apply();
            stopSelf();
            return START_NOT_STICKY;
        }
        if (in != null && ACT_STOPAUDIO.equals(in.getAction())) { stopLocal(); }
        if (in != null && in.hasExtra("app_visible")) { appVisible = in.getBooleanExtra("app_visible", false); }
        try {
            Notification n = buildNotif(statusText());
            if (Build.VERSION.SDK_INT >= 29) startForeground(NID, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_MICROPHONE);
            else startForeground(NID, n);
        } catch (Throwable t) {
            promptStart(this);
            stopSelf();
            return START_NOT_STICKY;
        }
        if (inst == null) {
            inst = this;
            running = true;
            try {
                PowerManager pm = (PowerManager) getSystemService(Context.POWER_SERVICE);
                wl = pm.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "habit:siren");
                wl.setReferenceCounted(false);
                wl.acquire();
            } catch (Throwable ignored) { }
            initTts();
            registerRx();
            h.postDelayed(health, 10000L);
            h.post(this::applyPause);
            h.postDelayed(() -> { if (running && !isPaused()) warmWeb(); }, 4000); // صفحة العقل جاهزة قبل أول أمر
        }
        return START_NOT_STICKY;
    }

    @Override
    public void onDestroy() {
        running = false;
        inst = null;
        h.removeCallbacksAndMessages(null);
        unregisterRx();
        killRecognizer(true);
        try { if (tts != null) { tts.stop(); tts.shutdown(); } } catch (Throwable ignored) { }
        destroyWeb();
        SirenVosk.release();
        try { if (wl != null && wl.isHeld()) wl.release(); } catch (Throwable ignored) { }
        super.onDestroy();
    }

    // ---------- الإشعار ----------
    private String statusText() {
        if (pausedApp) return "متوقف مؤقتًا لأن التطبيق مفتوح — هيرجع يسمعك لما تقفله";
        if (pausedExt) return "متوقف مؤقتًا — الميكروفون مشغول";
        return "قول «هاي سايرون» وبعدها أمرك";
    }

    private Notification buildNotif(String text) {
        NotificationManager nm = (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
        if (Build.VERSION.SDK_INT >= 26 && nm.getNotificationChannel(CH) == null) {
            NotificationChannel c = new NotificationChannel(CH, "سايرون (استماع)", NotificationManager.IMPORTANCE_LOW);
            c.setShowBadge(false);
            nm.createNotificationChannel(c);
        }
        Intent oi = new Intent(this, MainActivity.class);
        oi.setAction(Intent.ACTION_MAIN);
        oi.addCategory(Intent.CATEGORY_LAUNCHER);
        PendingIntent open = PendingIntent.getActivity(this, 7311, oi, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        Intent si = new Intent(this, SirenService.class).setAction(ACT_STOP);
        PendingIntent stop = PendingIntent.getService(this, 7312, si, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        Notification.Builder b = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(this, CH) : new Notification.Builder(this);
        b.setSmallIcon(R.drawable.hm_ic_notif).setContentTitle("🎙️ سايرون شغّال").setContentText(text)
                .setStyle(new Notification.BigTextStyle().bigText(text))
                .setOngoing(true).setContentIntent(open)
                .addAction(new Notification.Action.Builder(null, "إيقاف سايرون", stop).build());
        if (mp != null) {
            Intent ai = new Intent(this, SirenService.class).setAction(ACT_STOPAUDIO);
            PendingIntent sa = PendingIntent.getService(this, 7313, ai, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
            b.addAction(new Notification.Action.Builder(null, "⏹ إيقاف الصوت", sa).build());
        }
        return b.build();
    }

    private void note(String text) {
        try { ((NotificationManager) getSystemService(NOTIFICATION_SERVICE)).notify(NID, buildNotif(text)); } catch (Throwable ignored) { }
    }

    // ---------- النطق ----------
    private void initTts() {
        tts = new TextToSpeech(getApplicationContext(), st -> {
            if (st != TextToSpeech.SUCCESS) return;
            try {
                int r = tts.setLanguage(new Locale("ar", "EG"));
                if (r < 0) tts.setLanguage(new Locale("ar"));
                applyVoice(tts, getApplicationContext());
                try { if (Build.VERSION.SDK_INT >= 26) tts.setAudioAttributes(ttsAttrs()); } catch (Throwable ignored) { }
                tts.setOnUtteranceProgressListener(new UtteranceProgressListener() {
                    @Override public void onStart(String id) { }
                    @Override public void onDone(String id) { h.post(() -> doneSpeaking()); }
                    @Override public void onError(String id) { h.post(() -> doneSpeaking()); }
                });
                ttsReady = true;
            } catch (Throwable ignored) { }
        });
    }

    /** صوت رجالي؟ بالاسم (male) أو بأكواد أصوات جوجل العربية الرجالية (ard/arc) — مش بالنبرة بس. */
    static boolean isMale(android.speech.tts.Voice v) {
        String n = v.getName().toLowerCase(Locale.ROOT);
        if (n.contains("female")) return false;
        if (n.contains("male")) return true;
        return n.matches(".*-x-(?:ard|arc)(?:-.*)?$") || n.contains("-ard-") || n.contains("-arc-");
    }

    /** بيختار صوت عربي رجالي فقط: المصري أولًا، وبعده أي عربي رجالي. لو مفيش، بيستعمل الافتراضي بنبرة أخفض بكتير. */
    static void applyVoice(TextToSpeech t, Context c) {
        try {
            android.content.SharedPreferences sp = c.getSharedPreferences("siren", Context.MODE_PRIVATE);
            String vn = sp.getString("voice_name", "");
            android.speech.tts.Voice pick = null, chosen = null;
            java.util.Set<android.speech.tts.Voice> vs = t.getVoices();
            if (vs != null) for (android.speech.tts.Voice v : vs) {
                if (!"ar".equals(v.getLocale().getLanguage()) || !isMale(v)) continue;
                if (!vn.isEmpty() && v.getName().equals(vn)) chosen = v;
                if (pick == null || ("EG".equals(v.getLocale().getCountry()) && !"EG".equals(pick.getLocale().getCountry()))) pick = v;
            }
            if (chosen != null) pick = chosen;
            if (pick != null) t.setVoice(pick);
            t.setPitch(pick != null ? sp.getFloat("pitch", 1.0f) : Math.min(sp.getFloat("pitch", 0.72f), 0.8f));
            t.setSpeechRate(sp.getFloat("rate", pick != null ? 0.97f : 0.92f));
        } catch (Throwable ignored) { }
    }

    private void doneSpeaking() {
        lastAct = System.currentTimeMillis();
        if (!speaking) return;
        speaking = false;
        duckMedia(false);
        if (bargeMode) { bargeMode = false; killRecognizer(false); }
        if (inSession) sessionUntil = System.currentTimeMillis() + SESSION_MS;
        if (followUp || sessionLive()) { if (followUp) cmdFreshUntil = System.currentTimeMillis() + 15000L; followUp = false; commandMode = true; }
        startListening();
    }

    private android.media.AudioFocusRequest ttsFocus;

    private static android.media.AudioAttributes ttsAttrs() {
        return new android.media.AudioAttributes.Builder().setUsage(android.media.AudioAttributes.USAGE_ASSISTANT)
                .setContentType(android.media.AudioAttributes.CONTENT_TYPE_SPEECH).build();
    }

    /** نطق سايرون يخفّض صوت الأغنية/الفيديو (duck) بدل ما يوقفها، وبيرجّعه أول ما يخلّص. */
    private void duckMedia(boolean on) {
        try {
            AudioManager am = (AudioManager) getSystemService(AUDIO_SERVICE);
            if (Build.VERSION.SDK_INT >= 26) {
                if (on) {
                    if (ttsFocus == null) ttsFocus = new android.media.AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN_TRANSIENT_MAY_DUCK)
                            .setAudioAttributes(ttsAttrs()).setWillPauseWhenDucked(false).setOnAudioFocusChangeListener(x -> { }).build();
                    am.requestAudioFocus(ttsFocus);
                } else if (ttsFocus != null) am.abandonAudioFocusRequest(ttsFocus);
            }
        } catch (Throwable ignored) { }
    }

    private void speak(String msg) {
        String t = msg == null ? "" : msg.replaceAll("[^\\p{L}\\p{N}\\s.,،:%/\\-؟?!]", " ").replaceAll("\\s+", " ").trim();
        if (t.length() > 600) t = t.substring(0, 600);
        if (!ttsReady || t.isEmpty()) { speaking = true; doneSpeaking(); return; }
        speaking = true;
        bargeMode = false; bargeTries = 0;
        spokenNorm = SirenCommands.norm(SirenCommands.clean(t));
        killRecognizer(false);
        final int my = ++uid;
        try {
            Bundle p = new Bundle();
            duckMedia(true);
            tts.speak(t, TextToSpeech.QUEUE_FLUSH, p, "s" + my);
        } catch (Throwable e) { doneSpeaking(); return; }
        if (bargeOn()) h.postDelayed(() -> { if (speaking && my == uid) startBarge(); }, 450);
        h.postDelayed(() -> { if (speaking && my == uid) doneSpeaking(); }, 6000 + t.length() * 120L);
    }

    // ---------- الاستماع ----------
    private boolean isPaused() { return pausedApp || pausedExt; }

    private void applyPause() {
        if (!running) return;
        note(statusText());
        if (isPaused()) { killRecognizer(false); commandMode = false; inSession = false; authUntil = 0; }
        else if (!speaking) startListening();
    }

    private void killRecognizer(boolean destroy) {
        listening = false; hush(false);
        vgen++;
        if (vloop != null) { vloop.halt(); vloop = null; }
        try { if (sr != null) { sr.cancel(); if (destroy) { sr.destroy(); sr = null; } } } catch (Throwable ignored) { }
    }

    private boolean rec = false;
    private long lastAct = 0, lastCycle = 0;
    private boolean pausedByUs = false;
    private long pausedAt = 0;

    /** أول ما تنادي «سايرون» والأغنية/الفيديو شغّال: نوقّفه عشان يسمعك كويس، ونكمّله بعد ما نخلّص (إلا لو إنت غيّرت الميديا). */
    private void pauseForListen() {
        try {
            AudioManager am = (AudioManager) getSystemService(AUDIO_SERVICE);
            if (pausedByUs || !am.isMusicActive()) return;
            am.dispatchMediaKeyEvent(new android.view.KeyEvent(android.view.KeyEvent.ACTION_DOWN, android.view.KeyEvent.KEYCODE_MEDIA_PAUSE));
            am.dispatchMediaKeyEvent(new android.view.KeyEvent(android.view.KeyEvent.ACTION_UP, android.view.KeyEvent.KEYCODE_MEDIA_PAUSE));
            pausedByUs = true; pausedAt = System.currentTimeMillis();
            h.postDelayed(this::mediaResumeTick, 2000);
        } catch (Throwable ignored) { }
    }

    private void mediaResumeTick() {
        if (!pausedByUs) return;
        try {
            AudioManager am = (AudioManager) getSystemService(AUDIO_SERVICE);
            int d = SirenBarge.mediaResume(pausedByUs, pausedAt, SirenCommands.mediaKeyAt, am.isMusicActive(), inSession || commandMode, speaking, webBusy, lastAct, System.currentTimeMillis());
            if (d == 1) {
                pausedByUs = false;
                am.dispatchMediaKeyEvent(new android.view.KeyEvent(android.view.KeyEvent.ACTION_DOWN, android.view.KeyEvent.KEYCODE_MEDIA_PLAY));
                am.dispatchMediaKeyEvent(new android.view.KeyEvent(android.view.KeyEvent.ACTION_UP, android.view.KeyEvent.KEYCODE_MEDIA_PLAY));
                return;
            }
            if (d == 2) { pausedByUs = false; return; }
        } catch (Throwable ignored) { pausedByUs = false; return; }
        h.postDelayed(this::mediaResumeTick, 1500);
    }
    private int lgen = 0;
    private long lastRms = 0, eosAt = 0;
    private boolean rmsSeen = false;

    /** مراقب: لو الاستماع وقف أو الميكروفون ما فتحش، يعيد تشغيله من الصفر. */
    private final Runnable health = new Runnable() {
        @Override public void run() {
            if (!running) return;
            try {
                long idle = System.currentTimeMillis() - lastAct;
                if (SirenBarge.dead(System.currentTimeMillis(), lastCycle, isPaused())) {
                    dg("⚠️ الاستماع واقف من أكتر من دقيقتين، إعادة تشغيل كاملة");
                    lastCycle = System.currentTimeMillis();
                    speaking = false; webBusy = false; webGen++; commandMode = false; inSession = false; bargeMode = false;
                    duckMedia(false);
                    killRecognizer(true);
                    startListening();
                } else if (!listening && !speaking && !webBusy && !isPaused() && idle > 15000L) {
                    killRecognizer(true);
                    startListening();
                } else if (listening && vloop == null && !speaking && !webBusy && !isPaused() && idle > 40000L) {
                    dg("⚠️ التعرف علّق، بعيد تشغيله");
                    listening = false;
                    killRecognizer(true);
                    startListening();
                }
            } catch (Throwable ignored) { }
            h.postDelayed(this, 10000L);
        }
    };

    private void restart(long delay) {
        h.postDelayed(this::startListening, delay);
    }

    /** حارس التعليق: لو التعرف وقف يبعت صوت (6 ث) أو خلّص كلام ومجاش رد (8 ث)، يعيد تشغيله فورًا بدل ما نستنى مراقب الـ40 ثانية. */
    private void recGuard(final int mg) {
        if (!running || mg != lgen || !listening || bargeMode || vloop != null) return;
        long now = System.currentTimeMillis();
        boolean stuck = SirenBarge.stuck(now, eosAt, rmsSeen, lastRms);
        if (stuck) {
            dg("⚠️ التعرف وقف يرد، بعيد تشغيله فورًا");
            killRecognizer(true);
            restart(150);
            return;
        }
        h.postDelayed(() -> recGuard(mg), 2000);
    }

    private void startListening() {
        if (!running || isPaused() || (speaking && !bargeMode) || listening || webBusy) return;
        if (checkSelfPermission(Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) {
            note("محتاج صلاحية الميكروفون — افتح إعدادات سايرون في التطبيق");
            return;
        }
        boolean off = offlineMode();
        boolean vk = SirenVosk.installed(this);
        if (!bargeMode && (off || mediaMode()) && vk) { startVosk(); return; }
        // فيديو/أغنية شغّالة من تطبيق تاني ومفيش نموذج أوفلاين: التعرف أونلاين بيخطف الصوت ويقطعها كل كام ثانية،
        // فنوقف الاستماع مؤقتًا ونرجع أول ما تخلص (سايرون نفسه لما يشغّل ملف مش بيتقطع).
        try {
            AudioManager amq = (AudioManager) getSystemService(AUDIO_SERVICE);
            if (!bargeMode && !vk && mediaPlaying(amq) && System.currentTimeMillis() > cmdFreshUntil) {
                // جلسة الأوامر المفتوحة (5 دقايق) كانت بتعيد تشغيل المايك كل كام ثانية وتقطع الصوت: نقفلها طول ما فيه ميديا شغّالة
                commandMode = false; inSession = false;
                if (System.currentTimeMillis() - mediaHint > 300000L) {
                    mediaHint = System.currentTimeMillis();
                    note("🎵 وقفت الاستماع مؤقتًا عشان الفيديو/الأغنية ما تتقطعش، وهرجع أسمعك أول ما تخلص. لو عايزني أسمعك وهي شغّالة نزّل نموذج الأوفلاين من كارت سايرون");
                }
                dg("🎵 ميديا شغّالة — استماع متوقف مؤقتًا");
                restart(4000);
                return;
            }
        } catch (Throwable ignored) { }
        if (!SpeechRecognizer.isRecognitionAvailable(this)) { note("خدمة التعرف على الكلام مش متاحة على الجهاز"); return; }
        try {
            if (sr == null) {
                sr = SpeechRecognizer.createSpeechRecognizer(this);
                sr.setRecognitionListener(new RecognitionListener() {
                    @Override public void onReadyForSpeech(Bundle p) { rec = true; lastRms = System.currentTimeMillis(); dg(commandMode ? "🎙️ سامعك — اتكلم" : "🎙️ مستني «سايرون»"); }
                    @Override public void onBeginningOfSpeech() { rec = true; }
                    @Override public void onRmsChanged(float v) { rec = true; rmsSeen = true; lastRms = System.currentTimeMillis(); }
                    @Override public void onBufferReceived(byte[] b) { }
                    @Override public void onEndOfSpeech() { eosAt = System.currentTimeMillis(); }
                    @Override public void onPartialResults(Bundle p) {
                        if (bargeMode) { bargeHeard(p == null ? null : p.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION)); return; }
                        if (commandMode || !listening) return;
                        ArrayList<String> pl = p == null ? null : p.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION);
                        if (pl == null || pl.isEmpty()) return;
                        Matcher m = WAKE.matcher(SirenCommands.norm(SirenCommands.clean(pl.get(0))));
                        if (m.find()) {
                            warmWeb(); // حمّل العقل مقدمًا أول ما اسم «سايرون» يظهر
                            pauseForListen();
                            if (SirenCommands.clean(pl.get(0)).substring(m.end()).trim().isEmpty()) { try { sr.stopListening(); } catch (Throwable ignored) { } }
                        }
                    }
                    @Override public void onEvent(int t, Bundle b) { }
                    @Override public void onError(int e) { if (bargeMode) { bargeEnded(e); return; } listening = false; onRecError(e); }
                    @Override public void onResults(Bundle r) {
                        if (bargeMode) { bargeHeard(r == null ? null : r.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION)); bargeEnded(0); return; }
                        listening = false;
                        errs = 0;
                        onRecResults(r == null ? null : r.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION));
                    }
                });
            }
            Intent i = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
            i.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
            i.putExtra(RecognizerIntent.EXTRA_LANGUAGE, "ar-EG");
            i.putExtra(RecognizerIntent.EXTRA_LANGUAGE_PREFERENCE, "ar-EG");
            i.putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 3);
            i.putExtra(RecognizerIntent.EXTRA_CALLING_PACKAGE, getPackageName());
            if (off) i.putExtra(RecognizerIntent.EXTRA_PREFER_OFFLINE, true);
            i.putExtra(RecognizerIntent.EXTRA_SPEECH_INPUT_COMPLETE_SILENCE_LENGTH_MILLIS, commandMode ? 1400L : 1000L);
            i.putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, true);
            hush(true);
            rec = false; lastAct = System.currentTimeMillis(); lastCycle = lastAct; eosAt = 0; rmsSeen = false; lastRms = lastAct;
            final int mg = ++lgen;
            sr.startListening(i);
            listening = true;
            h.postDelayed(() -> recGuard(mg), 2000);
            h.postDelayed(() -> { if (running && listening && mg == lgen && !rec) { dg("⚠️ الميكروفون ما فتحش، بعيد المحاولة"); killRecognizer(true); restart(300); } }, 9000);
            h.postDelayed(() -> hush(false), 900);
        } catch (Throwable t) {
            listening = false;
            killRecognizer(true);
            restart(2500);
        }
    }

    private static final int[] QUIET = {AudioManager.STREAM_NOTIFICATION, AudioManager.STREAM_SYSTEM};
    private boolean hushed = false;
    /** بيكتم صفّارة بدء/نهاية التعرّف (اللي بتتسمع كل شوية) لحظة فتح الميكروفون بس. */
    private void hush(boolean on) {
        if (on == hushed) return;
        try {
            AudioManager am = (AudioManager) getSystemService(AUDIO_SERVICE);
            boolean music = am.isMusicActive(); // ما نكتمش المزيكا اللي شغّالة
            for (int st : QUIET) {
                if (st == AudioManager.STREAM_MUSIC && music) continue;
                try { am.adjustStreamVolume(st, on ? AudioManager.ADJUST_MUTE : AudioManager.ADJUST_UNMUTE, 0); } catch (Throwable ignored) { }
            }
            hushed = on;
        } catch (Throwable ignored) { }
    }

    private static String errName(int e) {
        switch (e) {
            case 1: return "انتهت مهلة الشبكة"; case 2: return "مشكلة شبكة"; case 3: return "مشكلة في تسجيل الصوت";
            case 4: return "خطأ من خدمة التعرف"; case 5: return "خطأ في عميل التعرف"; case 6: return "ما سمعتش كلام";
            case 7: return "ما فهمتش الكلام"; case 8: return "خدمة التعرف مشغولة"; case 9: return "صلاحية الميكروفون ناقصة";
            default: return "خطأ " + e;
        }
    }

    private void onRecError(int e) {
        hush(false);
        if (e != 6 && e != 7) dg("⚠️ " + errName(e)); else dg("🎙️ مستني «سايرون»");
        if (!running) return;
        if (e == SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS) { note("محتاج صلاحية الميكروفون — افتح إعدادات سايرون"); return; }
        boolean keep = commandMode && sessionLive() && e != SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS && errs < 4;
        if (commandMode) { commandMode = keep; if (!keep) inSession = false; }
        if (keep) { if (e == SpeechRecognizer.ERROR_RECOGNIZER_BUSY || e == SpeechRecognizer.ERROR_CLIENT) killRecognizer(true); if (e != SpeechRecognizer.ERROR_NO_MATCH && e != SpeechRecognizer.ERROR_SPEECH_TIMEOUT) errs++; restart(e == SpeechRecognizer.ERROR_NO_MATCH || e == SpeechRecognizer.ERROR_SPEECH_TIMEOUT ? 150 : 700); return; }
        if (e == 1 || e == 2 || e == 4 || e == 12 || e == 13) forceOffUntil = System.currentTimeMillis() + 120000L;
        if (e == SpeechRecognizer.ERROR_NO_MATCH || e == SpeechRecognizer.ERROR_SPEECH_TIMEOUT) { restart(250); return; }
        errs++;
        if (e == SpeechRecognizer.ERROR_RECOGNIZER_BUSY || e == SpeechRecognizer.ERROR_CLIENT || errs > 4) killRecognizer(true);
        restart(Math.min(8000, 700L * errs));
    }

    private void onRecResults(ArrayList<String> l) {
        if (!running) return;
        if (l != null && !l.isEmpty()) dg("👂 سمعت: «" + l.get(0) + "»");
        if (l == null || l.isEmpty()) { commandMode = sessionLive(); if (!commandMode) inSession = false; restart(250); return; }
        if (commandMode) {
            commandMode = false;
            handle(l.get(0));
            return;
        }
        for (String cand : l) {
            String cl = SirenCommands.clean(cand);
            String n = SirenCommands.norm(cl);
            Matcher m = WAKE.matcher(n);
            if (m.find()) {
                warmWeb(); pauseForListen();
                String cmd = cl.substring(m.end()).replaceFirst("^[\\s,،.:]+", "").trim();
                if (cmd.length() >= 3) handle(cmd);
                else enterCommand();
                return;
            }
        }
        restart(200);
    }

    // ---------- بدون إنترنت (Vosk) ----------
    private void startVosk() {
        listening = true; lastCycle = System.currentTimeMillis();
        final int g = ++vgen;
        final boolean cmdMode = commandMode;
        vloop = new SirenVosk.Loop(this, cmdMode ? 9000L : 60000L, new SirenVosk.Cb() {
            @Override public boolean onText(final String t) {
                if (cmdMode) { h.post(() -> { if (g != vgen) return; listening = false; vloop = null; commandMode = false; handle(t); }); return true; }
                String cl = SirenCommands.clean(t);
                Matcher m = WAKE.matcher(SirenCommands.norm(cl));
                if (!m.find()) return false;
                warmWeb(); h.post(() -> pauseForListen());
                final String cmd = cl.substring(m.end()).replaceFirst("^[\\s,،.:]+", "").trim();
                h.post(() -> { if (g != vgen) return; listening = false; vloop = null; if (cmd.length() >= 3) handle(cmd); else enterCommand(); });
                return true;
            }
            @Override public void onEnd(final String why) {
                h.post(() -> { if (g != vgen) return; listening = false; vloop = null; commandMode = sessionLive() && why == null; if (!commandMode) inSession = false;
                    if (why != null) note(why);
                    restart(why != null ? 4000 : 300); });
            }
        });
        vloop.start();
    }

    private void enterCommand() {
        commandMode = true; inSession = true; sessionUntil = System.currentTimeMillis() + SESSION_MS; cmdFreshUntil = System.currentTimeMillis() + 15000L;
        warmWeb();
        note("أسمعك… تفضّل بأمرك");
        speak("نعم");
    }

    // ---------- التنفيذ ----------
    private static final Pattern BYE = Pattern.compile("^(?:يلا |خلاص |تمام )?(?:كفايه|كفايه كده|خلاص|خلاص كده|شكرا|شكرا ليك|شكرا يا سايرون|تسلم|سلام|مع السلامه|باي|بس كده|مش عايز حاجه|وقف المحادثه|انهي المحادثه)(?: يا سايرون)?$");

    private String lastQ = "";

    private void logCmd(String q, String a) {
        try {
            SharedPreferences sp = getSharedPreferences("siren", MODE_PRIVATE);
            org.json.JSONArray old = new org.json.JSONArray(sp.getString("cmdlog", "[]")), nw = new org.json.JSONArray();
            for (int i = Math.max(0, old.length() - 29); i < old.length(); i++) nw.put(old.get(i));
            JSONObject o = new JSONObject();
            o.put("t", System.currentTimeMillis()); o.put("q", q == null ? "" : q); o.put("a", a == null ? "" : a);
            nw.put(o);
            sp.edit().putString("cmdlog", nw.toString()).apply();
        } catch (Throwable ignored) { }
    }

    private void handle(String text) {
        lastAct = System.currentTimeMillis();
        final boolean skip = skipConfirm; skipConfirm = false;
        Matcher wm = WAKE.matcher(SirenCommands.norm(SirenCommands.clean(text)));
        if (wm.find() && wm.start() <= 1) {
            String rest = SirenCommands.clean(text).substring(wm.end()).replaceFirst("^[\\s,،.:]+", "").trim();
            if (!rest.isEmpty()) text = rest;
        }
        if (pend != null) {
            SirenConfirm.Pending pc = pend; pend = null;
            String nt = SirenCommands.norm(SirenCommands.clean(text));
            if (pc.fresh(System.currentTimeMillis())) {
                if (SirenConfirm.isYes(nt)) { confirmRun(pc); return; }
                if (SirenConfirm.isNo(nt)) { note("تم الإلغاء"); logCmd(pc.text, "ألغيت قبل التنفيذ"); speak("تمام، لغيت الأمر"); return; }
            }
        }
        if (SirenVault.hasPhrase(this)) {
            String[] au = SirenVault.strip(this, text);
            long nowT = System.currentTimeMillis();
            if ("1".equals(au[1])) {
                authUntil = nowT + SESSION_MS;
                text = au[0];
                if (text.trim().isEmpty()) { note("🔓 تم التحقق"); inSession = true; sessionUntil = nowT + SESSION_MS; speak("تمام، أنا سامعك"); return; }
            }
            boolean locked = false;
            try { locked = ((android.app.KeyguardManager) getSystemService(KEYGUARD_SERVICE)).isKeyguardLocked(); } catch (Throwable ignored) { }
            boolean gateAll = getSharedPreferences("siren", MODE_PRIVATE).getBoolean("phrase_all", false);
            boolean open = nowT < authUntil;
            boolean exempt = SirenCommands.norm(SirenCommands.clean(text)).matches("^(?:رد|ارد|اقبل|ارفض|رفض|كفايه|خلاص|سلام)$");
            if ((gateAll || locked) && !open && !exempt) {
                note("🔒 محتاج كلمة السر");
                speak("محتاج كلمة السر");
                return;
            }
            if (open) authUntil = nowT + SESSION_MS;
        }
        note("«" + text + "»");
        lastQ = text;
        if (BYE.matcher(SirenCommands.norm(SirenCommands.clean(text))).matches()) {
            inSession = false; commandMode = false; followUp = false; authUntil = 0;
            note("انتهت المحادثة");
            speak("تمام، ناديني وقت ما تحتاجني");
            return;
        }
        inSession = true; sessionUntil = System.currentTimeMillis() + SESSION_MS;
        String rc = null;
        try { rc = SirenCommands.routineCmds(this, text); } catch (Throwable ignored) { }
        java.util.List<String> parts = SirenCommands.chain(rc != null ? rc : text);
        if (!skip) {
            java.util.List<String> chk = new java.util.ArrayList<>(parts); chk.add(text);
            if (SirenConfirm.needs(confirmOn(), chk, SirenCommands::sensitive)) { askConfirm(text, text, parts, null, 0, false); return; }
        }
        if (rc != null || parts.size() > 1) { runChain(rc != null ? "روتين" : text, parts); return; }
        String r;
        try { r = SirenCommands.run(this, text); } catch (Throwable t) { r = "حدثت مشكلة أثناء التنفيذ"; }
        if (r != null) ctxAdd(text, r);
        if (r != null) { logCmd(text, r.isEmpty() ? "فتح القفل" : r); note(r.isEmpty() ? "🔓 جارٍ فتح الموبايل" : r); if (r.isEmpty()) restart(400); else speak(r); return; }
        if (SirenCommands.async(this, text, rep -> h.post(() -> { if (!running) return; logCmd(lastQ, rep); note(rep); speak(rep); }))) return;
        runWeb(text);
    }

    private static final String FAILRX = "^(?:لم |تنقصني|فعّل|تعذّر|حدثت|ما |لازم|خدمة الإتاحة|النظام منع|محتاج|مفيش|مقدرش).*";

    /** ينفّذ أوامر متتابعة (مع مهلة بين كل أمر) ثم يقول ملخصًا صادقًا: إيه نجح وإيه فشل وليه. */
    private void runChain(final String label, final java.util.List<String> parts) {
        final java.util.List<String> ok = new java.util.ArrayList<>(), bad = new java.util.ArrayList<>();
        runChainStep(label, parts, 0, ok, bad);
    }

    private void runChainStep(final String label, final java.util.List<String> parts, final int i, final java.util.List<String> ok, final java.util.List<String> bad) {
        if (!running) return;
        if (i >= parts.size()) {
            String say;
            if (bad.isEmpty()) say = "تمام، نفّذت " + ok.size() + (ok.size() == 1 ? " أمر" : " أوامر");
            else say = (ok.isEmpty() ? "" : "نفّذت " + ok.size() + " وفشل " + bad.size() + ". ") + String.join(". ", bad);
            logCmd(lastQ, say); note(say); speak(say);
            ctxAdd(label, say);
            return;
        }
        String p = parts.get(i), r;
        try { r = SirenCommands.run(this, p); } catch (Throwable t) { r = "حدثت مشكلة أثناء التنفيذ"; }
        if (r == null) bad.add("ما فهمتش «" + p + "»");
        else if (r.matches(FAILRX)) bad.add("«" + p + "»: " + r);
        else ok.add(r);
        // مهلة قصيرة بين الأوامر السريعة (صوت/كشاف/إعدادات)، وطويلة بس لما الأمر بيفتح تطبيق أو شاشة
        boolean slow = p != null && SirenCommands.norm(p).matches(".*(?:افتح|شغل|اتصل|كلم|ابعت|ارسل|واتساب|روح|ادخل|خرائط|يوتيوب|كاميرا).*");
        h.postDelayed(() -> runChainStep(label, parts, i + 1, ok, bad), slow ? 1800 : 600);
    }

    /** آخر الأوامر المنفّذة محليًا — بتتبعت للعقل عشان يفهم «ابعتله» و«كمّلها». */
    private void ctxAdd(String q, String a) {
        try {
            android.content.SharedPreferences sp = getSharedPreferences("siren", MODE_PRIVATE);
            org.json.JSONArray old = new org.json.JSONArray(sp.getString("ctx", "[]")), nu = new org.json.JSONArray();
            for (int i = Math.max(0, old.length() - 5); i < old.length(); i++) nu.put(old.get(i));
            nu.put(new JSONObject().put("t", System.currentTimeMillis()).put("u", q).put("a", a == null || a.isEmpty() ? "تم" : a));
            sp.edit().putString("ctx", nu.toString()).apply();
        } catch (Throwable ignored) { }
    }

    private int webGen = 0, round = 0;
    private boolean followUp = false;
    private String stepFail = null;
    private SirenConfirm.Pending pend = null;
    private boolean bargeMode = false;
    private int bargeTries = 0;
    private String spokenNorm = "";

    private boolean bargeOn() { return getSharedPreferences("siren", MODE_PRIVATE).getBoolean("barge_on", false); }

    /** يبدأ سماع كلمات الوقف وسايرون بيتكلم (تجريبي). بيستعمل نفس المعرّف، وأي خطأ غير عادي يسيبه ساكت. */
    private void startBarge() {
        if (!running || !speaking || isPaused() || bargeMode || !bargeOn()) return;
        try { if (mediaPlaying((AudioManager) getSystemService(AUDIO_SERVICE))) return; } catch (Throwable ignored) { }
        bargeMode = true;
        startListening();
        if (!listening) bargeMode = false;
    }

    private void bargeHeard(java.util.List<String> heard) {
        if (!bargeMode || heard == null) return;
        for (String x : heard) {
            String n = SirenCommands.norm(SirenCommands.clean(x));
            if (SirenBarge.isStop(n) && !SirenBarge.echoOf(n, spokenNorm)) { bargeStop(); return; }
        }
    }

    private void bargeEnded(int err) {
        listening = false;
        if (!bargeMode) return;
        bargeMode = false;
        if (speaking && SirenBarge.retry(err, ++bargeTries)) h.postDelayed(this::startBarge, 250);
    }

    private void bargeStop() {
        bargeMode = false;
        killRecognizer(false);
        try { if (tts != null) tts.stop(); } catch (Throwable ignored) { }
        uid++;
        note("⏹ وقفت الكلام");
        followUp = true;
        doneSpeaking();
    }
    private boolean skipConfirm = false;
    private int confirmedStep = -1;

    private boolean confirmOn() { return getSharedPreferences("siren", MODE_PRIVATE).getBoolean("confirm_on", true); }

    /** يسأل «أيوه/لأ» قبل أمر حساس، ويخلّي الجملة الجاية هي الإجابة. */
    private void askConfirm(String label, String text, java.util.List<String> parts, org.json.JSONArray steps, int idx, boolean observe) {
        pend = new SirenConfirm.Pending(text, parts, steps, idx, observe, System.currentTimeMillis());
        String q = SirenConfirm.question(SirenCommands.clean(label));
        note("❓ " + q);
        logCmd(lastQ, "بانتظار تأكيدك");
        followUp = true;
        speak(q);
    }

    /** بعد «أيوه»: يكمّل الأمر المعلّق من غير ما يسأل تاني. */
    private void confirmRun(SirenConfirm.Pending pc) {
        inSession = true; sessionUntil = System.currentTimeMillis() + SESSION_MS;
        if (pc.steps != null) { confirmedStep = pc.idx; runSteps((org.json.JSONArray) pc.steps, pc.idx, pc.observe); return; }
        skipConfirm = true;
        handle(pc.text);
    }

    private void runWeb(final String text) {
        if (webBusy) { note("⏳ لسه بنفّذ الأمر اللي قبله…"); return; }
        round = 0;
        // من غير نطق «لحظة»: النطق كان بيقاطع الأغنية/الفيديو وبيضايق. مؤشر الانتظار في الإشعار بس.
        killRecognizer(false); commandMode = false;
        note("⏳ بفكّر في طلبك…");
        askBrain(text, null);
    }

    private void askBrain(final String text, final String screen) {
        webBusy = true;
        final int g = ++webGen;
        try {
            if (wv == null) initWeb();
            h.postDelayed(() -> { if (webBusy && g == webGen) webDone("{\"ok\":false,\"msg\":\"انتهت المهلة\"}"); }, 35000);
            waitAndRun(text, screen, 0, g);
        } catch (Throwable t) {
            webDone("{\"ok\":false,\"msg\":\"لم أستطع تنفيذ الطلب\"}");
        }
    }

    private void waitAndRun(final String text, final String screen, final int tries, final int g) {
        if (!webBusy || wv == null || g != webGen) return;
        wv.evaluateJavascript("typeof window.hmSirenBrain==='function'||typeof window.hmBgRun==='function'", v -> {
            if (!webBusy || g != webGen) return;
            if ("true".equals(v)) {
                String js = "(function(){var f=window.hmSirenBrain||window.hmBgRun;try{f(" + JSONObject.quote(text) + "," + (screen == null ? "null" : JSONObject.quote(screen)) + "," + round + ","
                        + JSONObject.quote(getSharedPreferences("siren", MODE_PRIVATE).getString("ctx", "[]")) + ").then(function(r){HmSiren.done(JSON.stringify(r||{}))},function(e){HmSiren.done(JSON.stringify({ok:false,msg:String(e)}))})}catch(e){HmSiren.done(JSON.stringify({ok:false,msg:String(e)}))}})()";
                wv.evaluateJavascript(js, null);
            } else if (tries < 600) {
                h.postDelayed(() -> waitAndRun(text, screen, tries + 1, g), 50);
            } else {
                webDone("{\"ok\":false,\"msg\":\"التطبيق غير جاهز بعد\"}");
            }
        });
    }

    private void webDone(String json) {
        if (!webBusy) return;
        webBusy = false;
        String msg = "لم أفهم الطلب";
        org.json.JSONArray steps = null;
        boolean more = false, observe = false;
        try {
            JSONObject o = new JSONObject(json);
            String m = o.optString("msg", "");
            if (!m.isEmpty()) msg = m;
            else if (o.optBoolean("ok", false)) msg = "تم";
            steps = o.optJSONArray("steps");
            more = o.optBoolean("more", false);
            observe = o.optBoolean("observe", false);
        } catch (Throwable ignored) { }
        String[] lines = msg.split("\n");
        String say = lines.length > 2 ? lines[0] + ". " + lines[1] : msg.replace('\n', '.');
        note(msg.replace('\n', ' '));
        logCmd(lastQ, msg);
        followUp = more;
        speak(say);
        stepFail = null;
        if (steps != null && steps.length() > 0) runSteps(steps, 0, observe);
        scheduleDestroy();
    }

    /** ينفّذ خطوات خطة الذكاء الاصطناعي بالترتيب (على الخيط الرئيسي مع مهلة بين الخطوات). */
    private void runSteps(final org.json.JSONArray st, final int i, final boolean observe) {
        if (!running) return;
        if (i >= st.length()) {
            if (stepFail != null && !speaking) speak(stepFail);
            if (observe && round < 4) h.postDelayed(this::observeScreen, 2000);
            return;
        }
        org.json.JSONObject s = st.optJSONObject(i);
        long wait = 400;
        if (s != null) {
            String c = s.optString("c", "");
            wait = Math.max(300, s.optLong("wait", 400));
            if (!c.isEmpty() && !(round > 0 && SirenCommands.sensitive(c))) {
                if (confirmedStep == i) confirmedStep = -1;
                else if (SirenConfirm.needs(confirmOn(), java.util.Collections.singletonList(c), SirenCommands::sensitive)) { askConfirm(c, lastQ, null, st, i, observe); return; }
                try {
                    String r = SirenCommands.run(this, c);
                    if (r != null && stepFail == null && r.matches(FAILRX)) stepFail = r;
                } catch (Throwable ignored) { }
            }
        }
        final long w = wait;
        h.postDelayed(() -> runSteps(st, i + 1, observe), w);
    }

    private void observeScreen() {
        if (!running || webBusy) return;
        SirenAccessibilityService sv = SirenAccessibilityService.inst;
        String d = sv == null ? "(خدمة الإتاحة غير مفعّلة)" : sv.dump();
        round++;
        askBrain("", d.isEmpty() ? "(الشاشة فارغة)" : d);
    }

    /** يحمّل صفحة العقل مقدمًا أول ما اسم «سايرون» يتقال، فالرد ما يستناش تحميل الصفحة. */
    private void warmWeb() {
        h.post(() -> { try { if (wv == null && !webBusy) { initWeb(); scheduleDestroy(); } } catch (Throwable ignored) { } });
    }

    private void initWeb() {
        wv = new WebView(getApplicationContext());
        WebSettings s = wv.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        wv.addJavascriptInterface(new Object() {
            @JavascriptInterface public void done(final String json) { h.post(() -> webDone(json)); }
            @JavascriptInterface public void lex(final String json) { SirenCommands.lexMerge(getApplicationContext(), json); }
        }, "HmSiren");
        wv.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
                try {
                    if (!"localhost".equals(r.getUrl().getHost())) return null;
                    String p = r.getUrl().getPath();
                    if (p == null || p.equals("/") || p.isEmpty()) p = "/index.html";
                    InputStream in = getAssets().open("public" + p);
                    HashMap<String, String> hd = new HashMap<>();
                    hd.put("Access-Control-Allow-Origin", "*");
                    return new WebResourceResponse(mime(p), "utf-8", 200, "OK", hd, in);
                } catch (Exception e) {
                    return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", new HashMap<String, String>(), new ByteArrayInputStream(new byte[0]));
                }
            }
        });
        wv.loadUrl("https://localhost/index.html?hmbg=1");
    }

    /** تدمير صفحة العقل بعد 45 دقيقة خمول (واحد بس بيتجدد). قبل كده كان كل أمر يجدول تدمير منفصل بعد 10 دقايق، فالصفحة كانت بتتقفل وأنت لسه شغّال وأول أمر بعدها يستنى تحميلها. */
    private final Runnable destroyR = new Runnable() { @Override public void run() { destroyWeb(); } };
    private void scheduleDestroy() { h.removeCallbacks(destroyR); h.postDelayed(destroyR, 2700000L); }

    private void destroyWeb() {
        if (webBusy) { scheduleDestroy(); return; }
        try { if (wv != null) { wv.stopLoading(); wv.destroy(); } } catch (Throwable ignored) { }
        wv = null;
    }

    private static String mime(String p) {
        String x = p.toLowerCase();
        if (x.endsWith(".html") || x.endsWith(".htm")) return "text/html";
        if (x.endsWith(".js") || x.endsWith(".mjs")) return "text/javascript";
        if (x.endsWith(".css")) return "text/css";
        if (x.endsWith(".json") || x.endsWith(".webmanifest")) return "application/json";
        if (x.endsWith(".png")) return "image/png";
        if (x.endsWith(".svg")) return "image/svg+xml";
        if (x.endsWith(".woff2")) return "font/woff2";
        return "application/octet-stream";
    }
}
'''

# =====================================================================
JAVA['SirenPlugin'] = r'''package com.habitmentality.app;

import android.Manifest;
import android.app.Activity;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.os.PowerManager;
import android.provider.Settings;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.util.ArrayList;

@CapacitorPlugin(name = "Siren")
public class SirenPlugin extends Plugin {
    private boolean granted(String p) {
        return getContext().checkSelfPermission(p) == PackageManager.PERMISSION_GRANTED;
    }

    private boolean accOn() {
        if (SirenAccessibilityService.inst != null) return true;
        try {
            String s = Settings.Secure.getString(getContext().getContentResolver(), Settings.Secure.ENABLED_ACCESSIBILITY_SERVICES);
            return s != null && s.contains(getContext().getPackageName() + "/");
        } catch (Throwable t) { return false; }
    }

    @PluginMethod
    public void status(PluginCall call) {
        Context c = getContext();
        JSObject r = new JSObject();
        r.put("running", SirenService.running);
        r.put("on", c.getSharedPreferences("siren", Context.MODE_PRIVATE).getBoolean("on", false));
        r.put("diag", SirenService.diag);
        r.put("phraseSet", SirenVault.hasPhrase(c));
        r.put("phraseAll", c.getSharedPreferences("siren", Context.MODE_PRIVATE).getBoolean("phrase_all", false));
        { String sv0 = SirenVault.load(c); r.put("patSaved", sv0 != null && sv0.startsWith("P")); }
        r.put("notifAccess", SirenNotifListener.enabled(c));
        r.put("oem", (Build.MANUFACTURER + " " + Build.BRAND).toLowerCase());
        { SharedPreferences bp = c.getSharedPreferences("siren", Context.MODE_PRIVATE); r.put("briefOn", bp.getBoolean("brief_on", false)); r.put("briefH", bp.getInt("brief_h", 8)); r.put("briefM", bp.getInt("brief_m", 0)); }
        r.put("pinSaved", SirenVault.has(c) && c.getSharedPreferences("siren", Context.MODE_PRIVATE).getBoolean("pin_unlock", false));
        r.put("diagAge", SirenService.diagAt == 0 ? -1 : (System.currentTimeMillis() - SirenService.diagAt) / 1000);
        r.put("mic", granted(Manifest.permission.RECORD_AUDIO));
        r.put("call", granted(Manifest.permission.CALL_PHONE));
        r.put("sms", granted(Manifest.permission.SEND_SMS));
        r.put("contacts", granted(Manifest.permission.READ_CONTACTS));
        r.put("accessibility", accOn());
        r.put("accLive", SirenAccessibilityService.inst != null);
        r.put("extra", granted(Manifest.permission.READ_PHONE_STATE) && granted(Manifest.permission.ANSWER_PHONE_CALLS) && granted(Manifest.permission.RECEIVE_SMS) && granted(Manifest.permission.READ_CALENDAR) && granted(Manifest.permission.WRITE_CALENDAR));
        r.put("overlay", Build.VERSION.SDK_INT < 23 || Settings.canDrawOverlays(c));
        boolean bat = false;
        try { bat = ((PowerManager) c.getSystemService(Context.POWER_SERVICE)).isIgnoringBatteryOptimizations(c.getPackageName()); } catch (Throwable ignored) { }
        r.put("battery", bat);
        r.put("vosk", SirenVosk.installed(c));
        r.put("offlineOnly", c.getSharedPreferences("siren", Context.MODE_PRIVATE).getBoolean("offline_only", false));
        r.put("confirmOn", c.getSharedPreferences("siren", Context.MODE_PRIVATE).getBoolean("confirm_on", true));
        r.put("rate", c.getSharedPreferences("siren", Context.MODE_PRIVATE).getFloat("rate", 0.97f));
        r.put("barge", c.getSharedPreferences("siren", Context.MODE_PRIVATE).getBoolean("barge_on", false));
        call.resolve(r);
    }

    @PluginMethod
    public void start(PluginCall call) {
        try {
            Context c = getContext();
            if (!granted(Manifest.permission.RECORD_AUDIO)) { call.reject("mic"); return; }
            c.getSharedPreferences("siren", Context.MODE_PRIVATE).edit().putBoolean("on", true).apply();
            Intent i = new Intent(c, SirenService.class).putExtra("app_visible", call.getBoolean("visible", true));
            if (Build.VERSION.SDK_INT >= 26) c.startForegroundService(i); else c.startService(i);
            call.resolve();
        } catch (Throwable t) { call.reject("start: " + t.getMessage()); }
    }

    @PluginMethod
    public void voices(final PluginCall call) {
        final Context c = getContext();
        final android.speech.tts.TextToSpeech[] box = new android.speech.tts.TextToSpeech[1];
        box[0] = new android.speech.tts.TextToSpeech(c, st -> {
            try {
                com.getcapacitor.JSArray arr = new com.getcapacitor.JSArray();
                if (st == android.speech.tts.TextToSpeech.SUCCESS && box[0].getVoices() != null) {
                    for (android.speech.tts.Voice v : box[0].getVoices()) {
                        if (!"ar".equals(v.getLocale().getLanguage()) || !SirenService.isMale(v)) continue;
                        JSObject o = new JSObject();
                        o.put("name", v.getName());
                        o.put("locale", v.getLocale().toString());
                        o.put("male", SirenService.isMale(v));
                        arr.put(o);
                    }
                }
                JSObject r = new JSObject();
                r.put("voices", arr);
                r.put("current", c.getSharedPreferences("siren", Context.MODE_PRIVATE).getString("voice_name", ""));
                call.resolve(r);
            } catch (Throwable t) { call.reject("voices: " + t.getMessage()); }
            try { box[0].shutdown(); } catch (Throwable ignored) { }
        });
    }

    @PluginMethod
    public void setVoice(PluginCall call) {
        Context c = getContext();
        android.content.SharedPreferences.Editor e = c.getSharedPreferences("siren", Context.MODE_PRIVATE).edit();
        e.putString("voice_name", call.getString("name", ""));
        if (call.hasOption("pitch")) e.putFloat("pitch", call.getFloat("pitch", 1.0f));
        e.apply();
        call.resolve();
    }

    @PluginMethod
    public void setOpts(PluginCall call) {
        android.content.SharedPreferences.Editor e = getContext().getSharedPreferences("siren", Context.MODE_PRIVATE).edit();
        if (call.hasOption("confirm")) e.putBoolean("confirm_on", Boolean.TRUE.equals(call.getBoolean("confirm", true)));
        if (call.hasOption("barge")) e.putBoolean("barge_on", Boolean.TRUE.equals(call.getBoolean("barge", false)));
        if (call.hasOption("rate")) { float rt = call.getFloat("rate", 0.97f); e.putFloat("rate", Math.max(0.6f, Math.min(1.4f, rt))); }
        e.apply();
        call.resolve();
    }

    @PluginMethod
    public void preview(final PluginCall call) {
        final Context c = getContext();
        final String txt = call.getString("text", "مرحبًا، أنا سايرون، مساعدك الشخصي");
        final String vn = call.getString("name", "");
        final android.speech.tts.TextToSpeech[] box = new android.speech.tts.TextToSpeech[1];
        box[0] = new android.speech.tts.TextToSpeech(c, st -> {
            try {
                if (st != android.speech.tts.TextToSpeech.SUCCESS) { call.reject("tts"); return; }
                box[0].setLanguage(new java.util.Locale("ar", "EG"));
                SirenService.applyVoice(box[0], c);
                if (!vn.isEmpty() && box[0].getVoices() != null) for (android.speech.tts.Voice v : box[0].getVoices()) if (v.getName().equals(vn)) box[0].setVoice(v);
                box[0].setOnUtteranceProgressListener(new android.speech.tts.UtteranceProgressListener() {
                    @Override public void onStart(String id) { }
                    @Override public void onDone(String id) { try { box[0].shutdown(); } catch (Throwable ignored) { } }
                    @Override public void onError(String id) { try { box[0].shutdown(); } catch (Throwable ignored) { } }
                });
                box[0].speak(txt, android.speech.tts.TextToSpeech.QUEUE_FLUSH, null, "pv");
                call.resolve();
            } catch (Throwable t) { call.reject("preview: " + t.getMessage()); }
        });
    }

    @PluginMethod
    public void lexGet(PluginCall call) {
        JSObject r = new JSObject();
        r.put("lex", SirenCommands.lexAll(getContext()).toString());
        call.resolve(r);
    }

    @PluginMethod
    public void lexClear(PluginCall call) { SirenCommands.lexMerge(getContext(), "{\"clear\":1}"); call.resolve(); }

    @PluginMethod
    public void voskStatus(PluginCall call) {
        JSObject r = new JSObject();
        r.put("installed", SirenVosk.installed(getContext()));
        r.put("offlineOnly", getContext().getSharedPreferences("siren", Context.MODE_PRIVATE).getBoolean("offline_only", false));
        call.resolve(r);
    }

    @PluginMethod
    public void voskDownload(final PluginCall call) {
        final Context c = getContext();
        new Thread(() -> {
            try {
                SirenVosk.download(c, pct -> { JSObject o = new JSObject(); o.put("pct", pct); notifyListeners("sirenDl", o); });
                call.resolve();
            } catch (Throwable t) { call.reject("dl: " + t.getMessage()); }
        }).start();
    }

    @PluginMethod
    public void voskRemove(PluginCall call) { SirenVosk.remove(getContext()); call.resolve(); }

    @PluginMethod
    public void setPin(PluginCall call) {
        String p = call.getString("pin", "");
        if (p == null || !p.matches("\\d{4,8}")) { call.reject("pin"); return; }
        if (!SirenVault.save(getContext(), p)) { call.reject("vault"); return; }
        getContext().getSharedPreferences("siren", Context.MODE_PRIVATE).edit().putBoolean("pin_unlock", true).apply();
        call.resolve();
    }

    @PluginMethod
    public void setBrief(PluginCall call) {
        getContext().getSharedPreferences("siren", Context.MODE_PRIVATE).edit().putString("brief_days", call.getString("days", "{}")).apply();
        call.resolve();
    }

    @PluginMethod
    public void briefCfg(PluginCall call) {
        Context c = getContext();
        c.getSharedPreferences("siren", Context.MODE_PRIVATE).edit().putBoolean("brief_on", call.getBoolean("on", false))
                .putInt("brief_h", call.getInt("h", 8)).putInt("brief_m", call.getInt("m", 0)).apply();
        SirenBriefReceiver.schedule(c);
        call.resolve();
    }

    /** بيفتح شاشة «التشغيل التلقائي/الخلفية» الخاصة بصانع الموبايل لو لقاها، وإلا إعدادات التطبيق. */
    @PluginMethod
    public void openOem(PluginCall call) {
        Context c = getContext();
        String mf = (Build.MANUFACTURER + " " + Build.BRAND).toLowerCase();
        String[][] L = {
            {"xiaomi|redmi|poco", "com.miui.securitycenter", "com.miui.permcenter.autostart.AutoStartManagementActivity"},
            {"oppo|realme|oneplus", "com.coloros.safecenter", "com.coloros.safecenter.permission.startup.StartupAppListActivity"},
            {"oppo|realme|oneplus", "com.coloros.safecenter", "com.coloros.safecenter.startupapp.StartupAppListActivity"},
            {"oppo|realme|oneplus", "com.oppo.safe", "com.oppo.safe.permission.startup.StartupAppListActivity"},
            {"oppo|realme|oneplus", "com.oneplus.security", "com.oneplus.security.chainlaunch.view.ChainLaunchAppListActivity"},
            {"vivo|iqoo", "com.vivo.permissionmanager", "com.vivo.permissionmanager.activity.BgStartUpManagerActivity"},
            {"vivo|iqoo", "com.iqoo.secure", "com.iqoo.secure.ui.phoneoptimize.AddWhiteListActivity"},
            {"huawei|honor", "com.huawei.systemmanager", "com.huawei.systemmanager.startupmgr.ui.StartupNormalAppListActivity"},
            {"huawei|honor", "com.huawei.systemmanager", "com.huawei.systemmanager.optimize.process.ProtectActivity"},
            {"samsung", "com.samsung.android.lool", "com.samsung.android.sm.ui.battery.BatteryActivity"},
            {"asus", "com.asus.mobilemanager", "com.asus.mobilemanager.powersaver.PowerSaverSettings"},
            {"tecno|infinix|itel", "com.transsion.phonemaster", "com.cyin.himgr.autostart.AutoStartActivity"},
        };
        for (String[] e : L) {
            if (!java.util.regex.Pattern.compile(e[0]).matcher(mf).find()) continue;
            try {
                Intent i = new Intent();
                i.setComponent(new android.content.ComponentName(e[1], e[2]));
                i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                c.startActivity(i);
                call.resolve();
                return;
            } catch (Throwable ignored) { }
        }
        try {
            Intent d = new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, android.net.Uri.parse("package:" + c.getPackageName()));
            d.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            c.startActivity(d);
        } catch (Throwable ignored) { }
        call.resolve();
    }

    @PluginMethod
    public void openNotifAccess(PluginCall call) {
        try {
            Intent i = new Intent(Settings.ACTION_NOTIFICATION_LISTENER_SETTINGS);
            i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            getContext().startActivity(i);
        } catch (Throwable ignored) { }
        call.resolve();
    }

    @PluginMethod
    public void cmdLog(PluginCall call) {
        JSObject r = new JSObject();
        r.put("log", getContext().getSharedPreferences("siren", Context.MODE_PRIVATE).getString("cmdlog", "[]"));
        call.resolve(r);
    }

    @PluginMethod
    public void clearLog(PluginCall call) {
        getContext().getSharedPreferences("siren", Context.MODE_PRIVATE).edit().remove("cmdlog").apply();
        call.resolve();
    }

    @PluginMethod
    public void setPattern(PluginCall call) {
        String p = call.getString("pattern", "");
        if (p == null || !p.matches("[1-9]{4,9}") || p.chars().distinct().count() != p.length()) { call.reject("pattern"); return; }
        if (!SirenVault.save(getContext(), "P" + p)) { call.reject("vault"); return; }
        getContext().getSharedPreferences("siren", Context.MODE_PRIVATE).edit().putBoolean("pin_unlock", true).putBoolean("pin_blocked", false).apply();
        call.resolve();
    }

    @PluginMethod
    public void setPhrase(PluginCall call) {
        String p = call.getString("phrase", "");
        if (p == null || !SirenVault.setPhrase(getContext(), p)) { call.reject("phrase"); return; }
        getContext().getSharedPreferences("siren", Context.MODE_PRIVATE).edit().putBoolean("phrase_all", call.getBoolean("all", false)).apply();
        call.resolve();
    }

    @PluginMethod
    public void clearPhrase(PluginCall call) {
        SirenVault.clearPhrase(getContext());
        call.resolve();
    }

    @PluginMethod
    public void clearPin(PluginCall call) {
        SirenVault.clear(getContext());
        getContext().getSharedPreferences("siren", Context.MODE_PRIVATE).edit().putBoolean("pin_unlock", false).apply();
        call.resolve();
    }

    @PluginMethod
    public void offlineOnly(PluginCall call) {
        getContext().getSharedPreferences("siren", Context.MODE_PRIVATE).edit().putBoolean("offline_only", call.getBoolean("v", false)).apply();
        call.resolve();
    }

    @PluginMethod
    public void stop(PluginCall call) {
        Context c = getContext();
        c.getSharedPreferences("siren", Context.MODE_PRIVATE).edit().putBoolean("on", false).apply();
        c.stopService(new Intent(c, SirenService.class));
        call.resolve();
    }

    @PluginMethod
    public void visible(PluginCall call) {
        SirenService.setAppVisible(call.getBoolean("v", true));
        call.resolve();
    }

    @PluginMethod
    public void perms(PluginCall call) {
        Activity a = getActivity();
        ArrayList<String> l = new ArrayList<>();
        l.add(Manifest.permission.RECORD_AUDIO);
        l.add(Manifest.permission.CALL_PHONE);
        l.add(Manifest.permission.SEND_SMS);
        l.add(Manifest.permission.READ_CONTACTS);
        l.add(Manifest.permission.READ_PHONE_STATE);
        l.add(Manifest.permission.READ_CALL_LOG);
        l.add(Manifest.permission.ANSWER_PHONE_CALLS);
        l.add(Manifest.permission.RECEIVE_SMS);
        l.add(Manifest.permission.READ_CALENDAR);
        l.add(Manifest.permission.WRITE_CALENDAR);
        l.add(Build.VERSION.SDK_INT >= 33 ? "android.permission.READ_MEDIA_AUDIO" : "android.permission.READ_EXTERNAL_STORAGE");
        if (Build.VERSION.SDK_INT >= 33) l.add(Manifest.permission.POST_NOTIFICATIONS);
        a.requestPermissions(l.toArray(new String[0]), 7301);
        call.resolve();
    }

    private void open(PluginCall call, String action, boolean pkg) {
        try {
            Intent i = new Intent(action);
            if (pkg) i.setData(Uri.parse("package:" + getContext().getPackageName()));
            i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            getContext().startActivity(i);
            call.resolve();
        } catch (Throwable t) { call.reject("open: " + t.getMessage()); }
    }

    @PluginMethod public void openAccessibility(PluginCall call) { open(call, Settings.ACTION_ACCESSIBILITY_SETTINGS, false); }
    @PluginMethod public void openOverlay(PluginCall call) { open(call, Settings.ACTION_MANAGE_OVERLAY_PERMISSION, true); }
    @PluginMethod public void openBattery(PluginCall call) { open(call, Settings.ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS, false); }

    /** تجربة أمر نصي بدون ميكروفون. */
    @PluginMethod
    public void run(final PluginCall call) {
        final String text = call.getString("text", "");
        getActivity().runOnUiThread(() -> {
            JSObject r = new JSObject();
            try {
                String rep = SirenCommands.run(getContext(), text);
                r.put("handled", rep != null);
                r.put("reply", rep == null ? "" : rep);
                call.resolve(r);
            } catch (Throwable t) { call.reject("run: " + t.getMessage()); }
        });
    }
}
'''


# =====================================================================
JAVA['SirenVosk'] = r'''package com.habitmentality.app;

import android.content.Context;
import android.media.AudioFormat;
import android.media.AudioRecord;
import android.media.MediaRecorder;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.zip.ZipEntry;
import java.util.zip.ZipInputStream;
import org.json.JSONObject;
import org.vosk.Model;
import org.vosk.Recognizer;

/** تعرّف على الكلام بدون إنترنت (Vosk) لسايرون: تنزيل النموذج + حلقة استماع. */
public class SirenVosk {
    static final String URL_ZIP = "https://alphacephei.com/vosk/models/vosk-model-small-ar-tn-0.1-linto.zip";
    private static Model model;
    private static final Object LK = new Object();

    interface Cb {
        /** يرجّع true لو الحلقة تقف (النص اتستهلك). */
        boolean onText(String t);
        /** الحلقة خلصت بدون ما تستهلك نص (مهلة/خطأ). why=null يعني مهلة عادية. */
        void onEnd(String why);
    }

    interface Prog { void on(int pct); }

    static File dir(Context c) { return new File(c.getFilesDir(), "vosk/ar"); }

    static boolean installed(Context c) {
        File d = dir(c);
        return new File(d, "am/final.mdl").exists() && new File(d, "graph").isDirectory();
    }

    static void release() {
        synchronized (LK) { try { if (model != null) model.close(); } catch (Throwable ignored) { } model = null; }
    }

    static void remove(Context c) {
        release();
        del(new File(c.getFilesDir(), "vosk"));
    }

    private static void del(File f) {
        if (f.isDirectory()) { File[] l = f.listFiles(); if (l != null) for (File x : l) del(x); }
        f.delete();
    }

    private static Model load(Context c) throws Exception {
        synchronized (LK) {
            if (model == null) model = new Model(dir(c).getAbsolutePath());
            return model;
        }
    }

    /** تنزيل وفك ضغط النموذج (بيرمي Exception عند الفشل). */
    static void download(Context c, Prog p) throws Exception {
        File base = new File(c.getFilesDir(), "vosk");
        File tmp = new File(base, "tmp");
        del(tmp);
        tmp.mkdirs();
        File zip = new File(c.getCacheDir(), "siren_vosk.zip");
        HttpURLConnection cn = (HttpURLConnection) new URL(URL_ZIP).openConnection();
        cn.setConnectTimeout(15000);
        cn.setReadTimeout(30000);
        long total = cn.getContentLengthLong();
        try (InputStream in = cn.getInputStream(); OutputStream out = new FileOutputStream(zip)) {
            byte[] b = new byte[65536];
            long got = 0;
            int n, last = -1;
            while ((n = in.read(b)) > 0) {
                out.write(b, 0, n);
                got += n;
                if (total > 0) { int pc = (int) (got * 90 / total); if (pc != last) { last = pc; p.on(pc); } }
            }
        } finally { cn.disconnect(); }
        p.on(92);
        String root = tmp.getCanonicalPath() + File.separator;
        try (ZipInputStream zi = new ZipInputStream(new java.io.BufferedInputStream(new java.io.FileInputStream(zip)))) {
            ZipEntry e;
            byte[] b = new byte[65536];
            while ((e = zi.getNextEntry()) != null) {
                String nm = e.getName();
                int k = nm.indexOf('/');
                if (k < 0) continue;
                nm = nm.substring(k + 1);
                if (nm.isEmpty()) continue;
                File o = new File(tmp, nm);
                if (!o.getCanonicalPath().startsWith(root)) throw new Exception("zip path");
                if (e.isDirectory()) { o.mkdirs(); continue; }
                o.getParentFile().mkdirs();
                try (OutputStream out = new FileOutputStream(o)) { int n; while ((n = zi.read(b)) > 0) out.write(b, 0, n); }
            }
        }
        zip.delete();
        if (!new File(tmp, "am/final.mdl").exists()) { del(tmp); throw new Exception("النموذج ناقص"); }
        release();
        File dst = dir(c);
        del(dst);
        dst.getParentFile().mkdirs();
        if (!tmp.renameTo(dst)) throw new Exception("تعذّر حفظ النموذج");
        p.on(100);
    }

    static class Loop extends Thread {
        private volatile boolean stop = false;
        private final Context c;
        private final long maxMs;
        private final Cb cb;

        Loop(Context c, long maxMs, Cb cb) { this.c = c.getApplicationContext(); this.maxMs = maxMs; this.cb = cb; setName("siren-vosk"); }

        void halt() { stop = true; }

        @Override
        public void run() {
            AudioRecord ar = null;
            Recognizer rc = null;
            String why = null;
            boolean consumed = false;
            try {
                Model m = load(c);
                rc = new Recognizer(m, 16000.0f);
                int min = AudioRecord.getMinBufferSize(16000, AudioFormat.CHANNEL_IN_MONO, AudioFormat.ENCODING_PCM_16BIT);
                ar = new AudioRecord(MediaRecorder.AudioSource.VOICE_RECOGNITION, 16000, AudioFormat.CHANNEL_IN_MONO, AudioFormat.ENCODING_PCM_16BIT, Math.max(min, 16000));
                if (ar.getState() != AudioRecord.STATE_INITIALIZED) throw new Exception("الميكروفون مشغول");
                ar.startRecording();
                short[] buf = new short[2000];
                long t0 = System.currentTimeMillis();
                while (!stop && System.currentTimeMillis() - t0 < maxMs) {
                    int n = ar.read(buf, 0, buf.length);
                    if (n <= 0) { Thread.sleep(20); continue; }
                    if (rc.acceptWaveForm(buf, n)) {
                        String t = new JSONObject(rc.getResult()).optString("text", "").trim();
                        if (!t.isEmpty() && cb.onText(t)) { consumed = true; break; }
                    }
                }
                if (!stop && !consumed) {
                    String t = new JSONObject(rc.getFinalResult()).optString("text", "").trim();
                    if (!t.isEmpty() && cb.onText(t)) consumed = true;
                }
            } catch (Throwable e) {
                why = "الاستماع بدون نت فشل: " + e.getMessage();
            } finally {
                try { if (ar != null) { ar.stop(); ar.release(); } } catch (Throwable ignored) { }
                try { if (rc != null) rc.close(); } catch (Throwable ignored) { }
            }
            if (!stop && !consumed) cb.onEnd(why);
        }
    }
}
'''

JAVA['SirenVault'] = r'''package com.habitmentality.app;

import android.content.Context;
import android.content.SharedPreferences;
import android.security.keystore.KeyGenParameterSpec;
import android.security.keystore.KeyProperties;
import android.util.Base64;
import java.security.KeyStore;
import javax.crypto.Cipher;
import javax.crypto.KeyGenerator;
import javax.crypto.SecretKey;
import javax.crypto.spec.GCMParameterSpec;

/** تخزين الـ PIN مشفّر بمفتاح Android Keystore (مش بيطلع من الجهاز). */
final class SirenVault {
    private static final String ALIAS = "hm_siren_pin";

    private static SecretKey key() throws Exception {
        KeyStore ks = KeyStore.getInstance("AndroidKeyStore");
        ks.load(null);
        if (!ks.containsAlias(ALIAS)) {
            KeyGenerator g = KeyGenerator.getInstance(KeyProperties.KEY_ALGORITHM_AES, "AndroidKeyStore");
            g.init(new KeyGenParameterSpec.Builder(ALIAS, KeyProperties.PURPOSE_ENCRYPT | KeyProperties.PURPOSE_DECRYPT)
                    .setBlockModes(KeyProperties.BLOCK_MODE_GCM).setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE).setKeySize(256).build());
            return g.generateKey();
        }
        return (SecretKey) ks.getKey(ALIAS, null);
    }

    static boolean save(Context c, String pin) {
        try {
            Cipher ci = Cipher.getInstance("AES/GCM/NoPadding");
            ci.init(Cipher.ENCRYPT_MODE, key());
            byte[] enc = ci.doFinal(pin.getBytes("UTF-8"));
            c.getSharedPreferences("siren_vault", Context.MODE_PRIVATE).edit()
                    .putString("iv", Base64.encodeToString(ci.getIV(), Base64.NO_WRAP)).putString("p", Base64.encodeToString(enc, Base64.NO_WRAP)).apply();
            return true;
        } catch (Throwable t) { return false; }
    }

    static String load(Context c) {
        try {
            SharedPreferences sp = c.getSharedPreferences("siren_vault", Context.MODE_PRIVATE);
            String iv = sp.getString("iv", null), p = sp.getString("p", null);
            if (iv == null || p == null) return null;
            Cipher ci = Cipher.getInstance("AES/GCM/NoPadding");
            ci.init(Cipher.DECRYPT_MODE, key(), new GCMParameterSpec(128, Base64.decode(iv, Base64.NO_WRAP)));
            return new String(ci.doFinal(Base64.decode(p, Base64.NO_WRAP)), "UTF-8");
        } catch (Throwable t) { return null; }
    }

    static boolean has(Context c) { return c.getSharedPreferences("siren_vault", Context.MODE_PRIVATE).getString("p", null) != null; }

    // ---------- كلمة السر الصوتية (بتتخزّن كـ hash مملّح، مش نص) ----------
    private static String hash(String salt, String s) {
        try {
            java.security.MessageDigest md = java.security.MessageDigest.getInstance("SHA-256");
            return Base64.encodeToString(md.digest((salt + "|" + s).getBytes("UTF-8")), Base64.NO_WRAP);
        } catch (Throwable t) { return ""; }
    }

    static boolean setPhrase(Context c, String phrase) {
        String n = SirenCommands.norm(SirenCommands.clean(phrase)).trim().replaceAll("\\s+", " ");
        int cnt = n.isEmpty() ? 0 : n.split(" ").length;
        if (n.length() < 4 || cnt > 5) return false;
        byte[] sb = new byte[16];
        new java.security.SecureRandom().nextBytes(sb);
        String salt = Base64.encodeToString(sb, Base64.NO_WRAP);
        c.getSharedPreferences("siren_vault", Context.MODE_PRIVATE).edit().putString("salt", salt).putString("ph", hash(salt, n)).putInt("ph_n", cnt).apply();
        return true;
    }

    static boolean hasPhrase(Context c) { return c.getSharedPreferences("siren_vault", Context.MODE_PRIVATE).getString("ph", null) != null; }

    static void clearPhrase(Context c) { c.getSharedPreferences("siren_vault", Context.MODE_PRIVATE).edit().remove("ph").remove("salt").remove("ph_n").apply(); }

    /** بيدوّر على كلمة السر جوّه الكلام. بيرجّع {الكلام من غير الكلمة, "1" لو لقاها}. */
    static String[] strip(Context c, String raw) {
        SharedPreferences sp = c.getSharedPreferences("siren_vault", Context.MODE_PRIVATE);
        String ph = sp.getString("ph", null), salt = sp.getString("salt", "");
        int cnt = sp.getInt("ph_n", 0);
        String cl = SirenCommands.clean(raw).trim();
        if (ph == null || cnt <= 0) return new String[]{cl, "0"};
        String[] nt = SirenCommands.norm(cl).split("\\s+"), rt = cl.split("\\s+");
        if (nt.length != rt.length) return new String[]{cl, "0"};
        for (int i = 0; i + cnt <= nt.length; i++) {
            StringBuilder b = new StringBuilder();
            for (int k = 0; k < cnt; k++) b.append(k > 0 ? " " : "").append(nt[i + k]);
            if (hash(salt, b.toString()).equals(ph)) {
                StringBuilder o = new StringBuilder();
                for (int k = 0; k < rt.length; k++) if (k < i || k >= i + cnt) o.append(o.length() > 0 ? " " : "").append(rt[k]);
                return new String[]{o.toString(), "1"};
            }
        }
        return new String[]{cl, "0"};
    }

    static void clear(Context c) { c.getSharedPreferences("siren_vault", Context.MODE_PRIVATE).edit().clear().apply(); }
}
'''

JAVA['SirenUnlockActivity'] = r'''package com.habitmentality.app;

import android.app.Activity;
import android.app.KeyguardManager;
import android.content.Intent;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.view.WindowManager;

/** شاشة شفافة بتشغّل الشاشة وتطلب من النظام يتخطّى القفل (لو Smart Lock/بدون قفل)، أو تدخل الـ PIN المحفوظ لو المستخدم فعّله، وبعدها تفتح الأمر. */
public class SirenUnlockActivity extends Activity {
    static volatile Intent pending = null;
    private final Handler h = new Handler(Looper.getMainLooper());
    private boolean finished = false;
    private int tries = 0;
    private boolean typed = false;
    private String why = "";

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        if (Build.VERSION.SDK_INT >= 27) { setShowWhenLocked(true); setTurnScreenOn(true); }
        else getWindow().addFlags(WindowManager.LayoutParams.FLAG_SHOW_WHEN_LOCKED | WindowManager.LayoutParams.FLAG_TURN_SCREEN_ON | WindowManager.LayoutParams.FLAG_DISMISS_KEYGUARD);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        final KeyguardManager km = (KeyguardManager) getSystemService(KEYGUARD_SERVICE);
        if (!km.isKeyguardLocked()) { go(); return; }
        if (Build.VERSION.SDK_INT >= 26) { askDismiss(); } else { h.postDelayed(this::go, 1200); }
        if (SirenVault.has(this) && getSharedPreferences("siren", MODE_PRIVATE).getBoolean("pin_unlock", false)) h.postDelayed(this::typePin, 900);
        h.postDelayed(this::fail, getSharedPreferences("siren", MODE_PRIVATE).getBoolean("pin_blocked", false) ? 9000 : 30000);
    }

    private int reqs = 0, drawn = 0;

    private boolean hasSecret() { return SirenVault.has(this) && getSharedPreferences("siren", MODE_PRIVATE).getBoolean("pin_unlock", false); }

    private void askDismiss() {
        if (finished) return;
        final KeyguardManager km = (KeyguardManager) getSystemService(KEYGUARD_SERVICE);
        reqs++;
        km.requestDismissKeyguard(this, new KeyguardManager.KeyguardDismissCallback() {
            @Override public void onDismissSucceeded() { go(); }
            @Override public void onDismissCancelled() {
                why = "cancel"; SirenService.dg("🔓 النظام ألغى طلب فتح القفل (محاولة " + reqs + ")");
                if (hasSecret() && reqs < 5 && !finished) h.postDelayed(() -> askDismiss(), 700); else if (!typed) fail();
            }
            @Override public void onDismissError() { why = "error"; SirenService.dg("🔓 خطأ في طلب فتح القفل"); fail(); }
        });
    }

    private void typePin() {
        if (finished) return;
        String pin = SirenVault.load(this);
        if (pin == null) return;
        if (pin.startsWith("P") ? SirenAccessibilityService.drawPattern(pin.substring(1)) : SirenAccessibilityService.enterPin(pin)) {
            typed = true; drawn++; SirenService.dg("🔐 دخلت الـ PIN/النمط (محاولة " + drawn + ")");
            h.postDelayed(() -> { if (!finished && drawn < 3) { typed = false; tries = 0; typePin(); } }, 3000);
        } else if (++tries < 14) h.postDelayed(this::typePin, 700);
    }

    private void go() {
        if (finished) return;
        finished = true;
        Intent t = pending; pending = null;
        try { if (t != null) startActivity(t); } catch (Throwable ignored) { }
        finish();
    }

    private void fail() {
        if (finished) return;
        finished = true;
        pending = null;
        KeyguardManager km = (KeyguardManager) getSystemService(KEYGUARD_SERVICE);
        boolean secure = Build.VERSION.SDK_INT >= 23 && km.isDeviceSecure();
        boolean pin = SirenVault.has(this) && getSharedPreferences("siren", MODE_PRIVATE).getBoolean("pin_unlock", false);
        String m;
        if (secure && !pin) m = "قفل موبايلك محمي ومفيش PIN محفوظ. احفظ الـ PIN من كارت سايرون، أو فعّل Smart Lock، أو خلي القفل سحب";
        else if (pin && SirenAccessibilityService.inst == null) m = "خدمة الإتاحة مش شغالة فما قدرتش أدخل الـ PIN. فعّلها أو اقفلها وافتحها تاني";
        else if (pin && !typed) { m = "موبايلك بيمنع إدخال الـ PIN على شاشة القفل. الحل الوحيد Smart Lock أو قفل سحب"; getSharedPreferences("siren", MODE_PRIVATE).edit().putBoolean("pin_blocked", true).apply(); }
        else if (pin) m = "دخلت الـ PIN بس القفل ما اتفتحش. اتأكد إن الـ PIN المحفوظ صح";
        else m = "ما قدرتش أتخطّى القفل. فعّل Smart Lock أو خلي القفل سحب";
        SirenService.dg("⚠️ " + m);
        SirenService.say(m);
        finish();
    }

    @Override
    protected void onDestroy() { h.removeCallbacksAndMessages(null); super.onDestroy(); }
}
'''

JAVA['SirenNotifListener'] = r'''package com.habitmentality.app;

import android.app.Notification;
import android.app.PendingIntent;
import android.app.RemoteInput;
import android.content.Context;
import android.content.Intent;
import android.os.Bundle;
import android.provider.Settings;
import android.service.notification.NotificationListenerService;
import android.service.notification.StatusBarNotification;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.Map;

/** بيحتفظ بآخر إشعارات واتساب عشان نقراها ونرد عليها بالصوت من غير فتح التطبيق. */
public class SirenNotifListener extends NotificationListenerService {
    static final Map<String, Notification.Action> ACT = new LinkedHashMap<>();
    static final ArrayList<String> RECENT = new ArrayList<>();

    static boolean enabled(Context c) {
        try {
            String s = Settings.Secure.getString(c.getContentResolver(), "enabled_notification_listeners");
            return s != null && s.contains(c.getPackageName());
        } catch (Throwable t) { return false; }
    }

    @Override public void onNotificationPosted(StatusBarNotification sbn) {
        try {
            String pk = sbn.getPackageName();
            if (!"com.whatsapp".equals(pk) && !"com.whatsapp.w4b".equals(pk)) return;
            Notification n = sbn.getNotification();
            if ((n.flags & Notification.FLAG_GROUP_SUMMARY) != 0) return;
            Bundle e = n.extras;
            CharSequence t = e.getCharSequence(Notification.EXTRA_TITLE), x = e.getCharSequence(Notification.EXTRA_TEXT);
            if (t == null || x == null) return;
            String who = t.toString().trim();
            synchronized (ACT) {
                RECENT.add(who + ": " + x);
                while (RECENT.size() > 12) RECENT.remove(0);
                if (n.actions != null) for (Notification.Action a : n.actions) {
                    if (a.getRemoteInputs() != null && a.getRemoteInputs().length > 0) { ACT.remove(who); ACT.put(who, a); break; }
                }
                while (ACT.size() > 25) { String k = ACT.keySet().iterator().next(); ACT.remove(k); }
            }
        } catch (Throwable ignored) { }
    }

    static String recent(int n) {
        synchronized (ACT) {
            if (RECENT.isEmpty()) return "";
            StringBuilder b = new StringBuilder();
            for (int i = Math.max(0, RECENT.size() - n); i < RECENT.size(); i++) b.append(RECENT.get(i)).append(". ");
            return b.toString();
        }
    }

    /** بيرد على آخر إشعار من الشخص. بيرجّع اسم الشخص لو نجح أو null. */
    static String reply(Context c, String name, String msg) {
        Notification.Action a = null; String who = null;
        String q = SirenCommands.norm(name);
        synchronized (ACT) {
            for (Map.Entry<String, Notification.Action> en : ACT.entrySet()) {
                String k = SirenCommands.norm(en.getKey());
                if (k.equals(q) || k.contains(q) || q.contains(k)) { a = en.getValue(); who = en.getKey(); }
            }
        }
        if (a == null) return null;
        try {
            RemoteInput[] ris = a.getRemoteInputs();
            Intent i = new Intent();
            Bundle b = new Bundle();
            for (RemoteInput ri : ris) b.putCharSequence(ri.getResultKey(), msg);
            RemoteInput.addResultsToIntent(ris, i, b);
            a.actionIntent.send(c, 0, i);
            return who;
        } catch (Throwable t) { return null; }
    }
}
'''

JAVA['SirenBriefReceiver'] = r'''package com.habitmentality.app;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Build;
import java.text.SimpleDateFormat;
import java.util.Calendar;
import java.util.Date;
import java.util.Locale;
import org.json.JSONObject;

/** ملخص الصبح: إشعار + نطق (لو سايرون شغّال) بعادات اليوم، في الوقت اللي اخترته. */
public class SirenBriefReceiver extends BroadcastReceiver {
    private static PendingIntent pi(Context c) {
        return PendingIntent.getBroadcast(c, 7711, new Intent(c, SirenBriefReceiver.class),
                PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 23 ? PendingIntent.FLAG_IMMUTABLE : 0));
    }

    static void schedule(Context c) {
        try {
            SharedPreferences sp = c.getSharedPreferences("siren", Context.MODE_PRIVATE);
            AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
            PendingIntent p = pi(c);
            am.cancel(p);
            if (!sp.getBoolean("brief_on", false)) return;
            Calendar t = Calendar.getInstance();
            t.set(Calendar.HOUR_OF_DAY, sp.getInt("brief_h", 8)); t.set(Calendar.MINUTE, sp.getInt("brief_m", 0));
            t.set(Calendar.SECOND, 0); t.set(Calendar.MILLISECOND, 0);
            if (t.getTimeInMillis() <= System.currentTimeMillis() + 5000) t.add(Calendar.DAY_OF_YEAR, 1);
            if (Build.VERSION.SDK_INT >= 23) am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, t.getTimeInMillis(), p);
            else am.set(AlarmManager.RTC_WAKEUP, t.getTimeInMillis(), p);
        } catch (Throwable ignored) { }
    }

    static String today(Context c) {
        String txt = "صباح الخير. افتح التطبيق وشوف عاداتك النهاردة";
        try {
            String key = new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(new Date());
            JSONObject o = new JSONObject(c.getSharedPreferences("siren", Context.MODE_PRIVATE).getString("brief_days", "{}"));
            if (o.has(key) && !o.getString(key).isEmpty()) txt = "صباح الخير. " + o.getString(key);
        } catch (Throwable ignored) { }
        return txt;
    }

    @Override public void onReceive(Context c, Intent in) {
        try {
            if (!c.getSharedPreferences("siren", Context.MODE_PRIVATE).getBoolean("brief_on", false)) return;
            String txt = today(c);
            NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
            Notification.Builder b;
            if (Build.VERSION.SDK_INT >= 26) {
                nm.createNotificationChannel(new NotificationChannel("siren_brief", "ملخص الصبح", NotificationManager.IMPORTANCE_DEFAULT));
                b = new Notification.Builder(c, "siren_brief");
            } else b = new Notification.Builder(c);
            Intent li = c.getPackageManager().getLaunchIntentForPackage(c.getPackageName());
            if (li != null) b.setContentIntent(PendingIntent.getActivity(c, 7712, li, PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 23 ? PendingIntent.FLAG_IMMUTABLE : 0)));
            b.setSmallIcon(c.getApplicationInfo().icon).setContentTitle("ملخص الصبح").setContentText(txt)
                    .setStyle(new Notification.BigTextStyle().bigText(txt)).setAutoCancel(true);
            nm.notify(7713, b.build());
            if (SirenService.running) SirenService.say(txt);
        } catch (Throwable ignored) { }
        finally { schedule(c); }
    }
}
'''

JAVA['SirenAlarmReceiver'] = r'''package com.habitmentality.app;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.media.AudioAttributes;
import android.media.RingtoneManager;
import android.net.Uri;
import android.os.Build;
import android.os.PowerManager;
import java.util.Calendar;
import java.util.Iterator;
import java.util.Locale;
import org.json.JSONObject;

/** منبه سايرون الخاص: بيتضبط بـ AlarmManager.setAlarmClock من غير ما يفتح أي شاشة (ولا يحتاج الموبايل يتفتح)، ويرن بإشعار منبه. */
public class SirenAlarmReceiver extends BroadcastReceiver {
    static final String ACT_RING = "com.habitmentality.app.ALARM_RING";
    static final String ACT_STOP = "com.habitmentality.app.ALARM_STOP";
    static final String ACT_SNOOZE = "com.habitmentality.app.ALARM_SNOOZE";
    private static final int NID = 7721;

    private static int flags() { return PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 23 ? PendingIntent.FLAG_IMMUTABLE : 0); }

    private static PendingIntent ringPi(Context c, long when) {
        Intent i = new Intent(c, SirenAlarmReceiver.class).setAction(ACT_RING).setData(Uri.parse("siren://alarm/" + when)).putExtra("t", when);
        return PendingIntent.getBroadcast(c, (int) (when / 60000L), i, flags());
    }

    private static SharedPreferences sp(Context c) { return c.getSharedPreferences("siren_alarms", Context.MODE_PRIVATE); }

    private static void store(Context c, long when, String label, boolean add) {
        try {
            JSONObject o = new JSONObject(sp(c).getString("a", "{}"));
            if (add) o.put(String.valueOf(when), label == null ? "" : label); else o.remove(String.valueOf(when));
            sp(c).edit().putString("a", o.toString()).apply();
        } catch (Throwable ignored) { }
    }

    /** يضبط المنبه. بيرجّع null لو نجح، أو "perm" لو إذن «المنبهات والتذكيرات» ناقص، أو "err". */
    static String schedule(Context c, long when, String label) {
        try {
            AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
            if (Build.VERSION.SDK_INT >= 31 && !am.canScheduleExactAlarms()) return "perm";
            Intent li = c.getPackageManager().getLaunchIntentForPackage(c.getPackageName());
            PendingIntent show = li == null ? null : PendingIntent.getActivity(c, 7722, li, flags());
            am.setAlarmClock(new AlarmManager.AlarmClockInfo(when, show), ringPi(c, when));
            store(c, when, label, true);
            return null;
        } catch (SecurityException e) { return "perm";
        } catch (Throwable t) { return "err"; }
    }

    /** وصف منبهات سايرون الجاية. */
    static String describe(Context c) {
        try {
            JSONObject o = new JSONObject(sp(c).getString("a", "{}"));
            long now = System.currentTimeMillis();
            java.util.ArrayList<Long> l = new java.util.ArrayList<>();
            for (Iterator<String> it = o.keys(); it.hasNext(); ) { long w = Long.parseLong(it.next()); if (w > now) l.add(w); }
            if (l.isEmpty()) return "مفيش منبهات من سايرون جاية";
            java.util.Collections.sort(l);
            StringBuilder sb = new StringBuilder("منبهات سايرون: ");
            for (int i = 0; i < l.size() && i < 5; i++) {
                Calendar k = Calendar.getInstance(); k.setTimeInMillis(l.get(i));
                int hh = k.get(Calendar.HOUR_OF_DAY);
                boolean today = k.get(Calendar.DAY_OF_YEAR) == Calendar.getInstance().get(Calendar.DAY_OF_YEAR);
                if (i > 0) sb.append("، ");
                sb.append(hh % 12 == 0 ? 12 : hh % 12).append(':').append(String.format(Locale.US, "%02d", k.get(Calendar.MINUTE)))
                  .append(hh >= 12 ? " مساءً" : " صباحًا").append(today ? "" : " بكرة");
            }
            return sb.toString();
        } catch (Throwable t) { return "مقدرتش أقرأ المنبهات"; }
    }

    /** يلغي كل منبهات سايرون الجاية ويرجّع عددها. */
    static int cancelAll(Context c) {
        int k = 0;
        try {
            AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
            JSONObject o = new JSONObject(sp(c).getString("a", "{}"));
            long now = System.currentTimeMillis();
            for (Iterator<String> it = o.keys(); it.hasNext(); ) {
                long w = Long.parseLong(it.next());
                try { am.cancel(ringPi(c, w)); } catch (Throwable ignored) { }
                if (w > now) k++;
            }
            sp(c).edit().putString("a", "{}").apply();
        } catch (Throwable ignored) { }
        return k;
    }

    /** بعد إعادة تشغيل الموبايل: رجّع كل المنبهات اللي لسه جاية. */
    static void rescheduleAll(Context c) {
        try {
            JSONObject o = new JSONObject(sp(c).getString("a", "{}"));
            long now = System.currentTimeMillis();
            for (Iterator<String> it = o.keys(); it.hasNext(); ) {
                String k = it.next();
                long w = Long.parseLong(k);
                if (w > now + 1000) schedule(c, w, o.optString(k)); else store(c, w, null, false);
            }
        } catch (Throwable ignored) { }
    }

    private static PendingIntent actPi(Context c, String act, int rc) {
        return PendingIntent.getBroadcast(c, rc, new Intent(c, SirenAlarmReceiver.class).setAction(act), flags());
    }

    private static void ring(Context c, long when, String label) {
        NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        Uri snd = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_ALARM);
        if (snd == null) snd = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_RINGTONE);
        Notification.Builder b;
        if (Build.VERSION.SDK_INT >= 26) {
            NotificationChannel ch = new NotificationChannel("siren_alarm_v1", "منبه سايرون", NotificationManager.IMPORTANCE_HIGH);
            ch.setSound(snd, new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_ALARM).setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build());
            ch.enableVibration(true);
            ch.setVibrationPattern(new long[]{0, 700, 400, 700, 400, 700});
            ch.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
            nm.createNotificationChannel(ch);
            b = new Notification.Builder(c, "siren_alarm_v1");
            b.setTimeoutAfter(5 * 60 * 1000L);
        } else {
            b = new Notification.Builder(c);
            b.setSound(snd, android.media.AudioManager.STREAM_ALARM).setVibrate(new long[]{0, 700, 400, 700}).setPriority(Notification.PRIORITY_MAX);
        }
        Intent li = c.getPackageManager().getLaunchIntentForPackage(c.getPackageName());
        if (li != null) b.setContentIntent(PendingIntent.getActivity(c, 7723, li, flags()));
        String txt = (label == null || label.isEmpty() || label.equals("سايرون")) ? "حان وقت المنبه" : label;
        b.setSmallIcon(c.getApplicationInfo().icon).setContentTitle("⏰ المنبه").setContentText(txt)
                .setCategory(Notification.CATEGORY_ALARM).setOngoing(true).setAutoCancel(false).setVisibility(Notification.VISIBILITY_PUBLIC)
                .addAction(0, "إيقاف", actPi(c, ACT_STOP, 7724)).addAction(0, "غفوة 10 دقائق", actPi(c, ACT_SNOOZE, 7725));
        Notification n = b.build();
        n.flags |= Notification.FLAG_INSISTENT;
        nm.notify(NID, n);
        try {
            PowerManager pm = (PowerManager) c.getSystemService(Context.POWER_SERVICE);
            PowerManager.WakeLock wl = pm.newWakeLock(PowerManager.SCREEN_BRIGHT_WAKE_LOCK | PowerManager.ACQUIRE_CAUSES_WAKEUP, "habit:alarm");
            wl.acquire(8000);
        } catch (Throwable ignored) { }
    }

    @Override public void onReceive(Context c, Intent in) {
        try {
            String a = in == null ? null : in.getAction();
            NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
            if (ACT_RING.equals(a)) {
                long w = in.getLongExtra("t", 0);
                String label = "";
                try { label = new JSONObject(sp(c).getString("a", "{}")).optString(String.valueOf(w), ""); } catch (Throwable ignored) { }
                store(c, w, null, false);
                ring(c, w, label);
            } else if (ACT_STOP.equals(a)) {
                nm.cancel(NID);
            } else if (ACT_SNOOZE.equals(a)) {
                nm.cancel(NID);
                schedule(c, System.currentTimeMillis() + 10 * 60 * 1000L, "غفوة");
            }
        } catch (Throwable ignored) { }
    }
}
'''

JAVA['SirenBootReceiver'] = r'''package com.habitmentality.app;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.os.Build;

/** بعد إعادة التشغيل/التحديث: لو سايرون كان مفعّل يرجّعه. أندرويد 14+ بيمنع بدء خدمة الميكروفون من هنا فبنطلّع إشعار بزر «شغّل سايرون». */
public class SirenBootReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context c, Intent in) {
        try {
            SirenBriefReceiver.schedule(c);
            SirenAlarmReceiver.rescheduleAll(c);
            if (!c.getSharedPreferences("siren", Context.MODE_PRIVATE).getBoolean("on", false)) return;
            if (Build.VERSION.SDK_INT >= 34 || !SirenService.tryStart(c, false)) SirenService.promptStart(c);
        } catch (Throwable ignored) { }
    }
}
'''

for name, src in JAVA.items():
    wr(os.path.join(PK, name + '.java'), src)

# ---------- موارد ----------
wr(os.path.join(APP, 'res/xml/siren_accessibility.xml'),
   '<?xml version="1.0" encoding="utf-8"?>\n'
   '<accessibility-service xmlns:android="http://schemas.android.com/apk/res/android"\n'
   '    android:description="@string/hm_siren_acc_desc"\n'
   '    android:accessibilityEventTypes="typeWindowStateChanged"\n'
   '    android:accessibilityFeedbackType="feedbackGeneric"\n'
   '    android:accessibilityFlags="flagDefault"\n'
   '    android:canRetrieveWindowContent="true"\n'
   '    android:canPerformGestures="true"\n'
   '    android:notificationTimeout="200" />\n')

S = os.path.join(APP, 'res/values/strings.xml')
s = rd(S)
s = re.sub(r'(<string name="hm_voice_short">)[^<]*(</string>)', r'\1سايرون\2', s)
s = re.sub(r'(<string name="hm_voice_long">)[^<]*(</string>)', r'\1سايرون - اطلب أي حاجة\2', s)
add = {
    'hm_siren_label': 'سايرون',
    'hm_siren_acc_desc': 'تسمح لسايرون (مساعدك الصوتي الشامل للهاتف) بالضغط والتمرير والرجوع وفتح الإشعارات داخل التطبيقات الأخرى بناءً على أوامرك الصوتية فقط. لا يتم جمع أو إرسال أي محتوى من الشاشة.',
}
ins = ''.join('<string name="%s">%s</string>' % (k, v) for k, v in add.items() if 'name="%s"' % k not in s)
if ins:
    s = s.replace('</resources>', ins + '</resources>', 1)
wr(S, s)

# تسمية اختصار التثبيت
pin = os.path.join(PK, 'HmVoicePinPlugin.java')
if os.path.exists(pin):
    t = rd(pin)
    t = t.replace('.setShortLabel("صوتي")', '.setShortLabel("سايرون")').replace('.setLongLabel("صوتي - اطلب أي حاجة")', '.setLongLabel("سايرون - اطلب أي حاجة")')
    wr(pin, t)

# النافذة الصوتية القديمة توقّف سايرون مؤقتًا (تعارض الميكروفون)
vo = os.path.join(PK, 'VoiceOverlayActivity.java')
t = rd(vo)
if 'SirenService.setExternal' not in t:
    t = t.replace('super.onCreate(b);\n        initWeb();', 'super.onCreate(b);\n        SirenService.setExternal(true);\n        initWeb();', 1)
    t = t.replace('        closed = true;\n        try { if (sr != null) sr.destroy(); }', '        closed = true;\n        SirenService.setExternal(false);\n        try { if (sr != null) sr.destroy(); }', 1)
    if t.count('SirenService.setExternal') != 2:
        die('تعذّر ربط VoiceOverlayActivity بسايرون')
    wr(vo, t)

# ---------- المانيفست ----------
m = rd(M)
perms = ['RECORD_AUDIO', 'FOREGROUND_SERVICE', 'FOREGROUND_SERVICE_MICROPHONE', 'WAKE_LOCK', 'CALL_PHONE', 'SEND_SMS',
         'READ_CONTACTS', 'READ_PHONE_STATE', 'READ_CALL_LOG', 'ANSWER_PHONE_CALLS', 'RECEIVE_SMS', 'READ_CALENDAR', 'WRITE_CALENDAR', 'READ_MEDIA_AUDIO', 'READ_EXTERNAL_STORAGE', 'SET_ALARM', 'SCHEDULE_EXACT_ALARM', 'SYSTEM_ALERT_WINDOW', 'POST_NOTIFICATIONS', 'RECEIVE_BOOT_COMPLETED', 'ACCESS_NETWORK_STATE', 'INTERNET']
addp = ''.join('    <uses-permission android:name="android.permission.%s" />\n' % p for p in perms if 'android.permission.%s"' % p not in m)
if 'android.hardware.telephony' not in m:
    addp += '    <uses-feature android:name="android.hardware.telephony" android:required="false" />\n'
if '<queries>' not in m:
    addp += ('    <queries>\n        <intent><action android:name="android.intent.action.MAIN" /><category android:name="android.intent.category.LAUNCHER" /></intent>\n'
             '    </queries>\n')
if addp:
    m = m.replace('<application', addp + '    <application', 1)
svc = ''
if 'SirenService' not in m:
    svc += '<service android:name=".SirenService" android:exported="false" android:foregroundServiceType="microphone" />'
if 'SirenAccessibilityService' not in m:
    svc += ('<service android:name=".SirenAccessibilityService" android:exported="true" android:label="@string/hm_siren_label" '
            'android:permission="android.permission.BIND_ACCESSIBILITY_SERVICE"><intent-filter>'
            '<action android:name="android.accessibilityservice.AccessibilityService" /></intent-filter>'
            '<meta-data android:name="android.accessibilityservice" android:resource="@xml/siren_accessibility" /></service>')
if 'SirenUnlockActivity' not in m:
    svc += '<activity android:name=".SirenUnlockActivity" android:exported="false" android:showWhenLocked="true" android:turnScreenOn="true" android:excludeFromRecents="true" android:taskAffinity="" android:theme="@android:style/Theme.Translucent.NoTitleBar" />'
if 'SirenNotifListener' not in m:
    svc += ('<service android:name=".SirenNotifListener" android:exported="true" android:label="@string/hm_siren_label" '
            'android:permission="android.permission.BIND_NOTIFICATION_LISTENER_SERVICE"><intent-filter>'
            '<action android:name="android.service.notification.NotificationListenerService" /></intent-filter></service>')
if 'SirenAlarmReceiver' not in m:
    svc += '<receiver android:name=".SirenAlarmReceiver" android:exported="false" />'
if 'SirenBriefReceiver' not in m:
    svc += '<receiver android:name=".SirenBriefReceiver" android:exported="false" />'
if 'SirenBootReceiver' not in m:
    svc += ('<receiver android:name=".SirenBootReceiver" android:exported="true"><intent-filter>'
            '<action android:name="android.intent.action.BOOT_COMPLETED" />'
            '<action android:name="android.intent.action.QUICKBOOT_POWERON" />'
            '<action android:name="android.intent.action.MY_PACKAGE_REPLACED" /></intent-filter></receiver>')
if svc:
    m = m.replace('</application>', svc + '</application>', 1)
wr(M, m)
for k in ('SirenService', 'SirenAccessibilityService', 'FOREGROUND_SERVICE_MICROPHONE', 'siren_accessibility', 'SirenBootReceiver', 'RECEIVE_BOOT_COMPLETED'):
    if k not in m:
        die('المانيفست ناقص: ' + k)

# ---------- تسجيل الإضافة ----------
mp = os.path.join(PK, 'MainActivity.java')
t = rd(mp)
if 'SirenPlugin' not in t:
    t, n = re.subn(r'super\.onCreate\(', 'registerPlugin(SirenPlugin.class); super.onCreate(', t, count=1)
    if n != 1:
        die('super.onCreate مش موجود في MainActivity')
    wr(mp, t)
# ---------- Vosk (أوفلاين) ----------
gp = os.path.join(ROOT, 'app/build.gradle')
g = rd(gp)
if 'vosk-android' not in g:
    g2, n = re.subn(r'(^dependencies\s*\{)', "\\1\n    implementation 'net.java.dev.jna:jna:5.13.0@aar'\n    implementation 'com.alphacephei:vosk-android:0.3.47'", g, count=1, flags=re.M)
    if n != 1:
        die('dependencies block مش موجود في app/build.gradle')
    wr(gp, g2)
pp = os.path.join(ROOT, 'app/proguard-rules.pro')
pr = rd(pp) if os.path.exists(pp) else ''
if 'com.sun.jna' not in pr:
    wr(pp, pr + '\n-keep class com.sun.jna.* { *; }\n-keepclassmembers class * extends com.sun.jna.* { public *; }\n-keep class org.vosk.** { *; }\n-dontwarn java.awt.*\n')
print('Siren setup OK')
