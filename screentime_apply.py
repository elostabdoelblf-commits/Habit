#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
screentime_apply.py — وقت الشاشة وحدود التطبيقات (حد يومي / فترات قفل) فوق خدمة القفل الموجودة (HabitBlockService).
يشتغل بعد notif_apply.py (اللي بيولّد HabitBlockService) وقبل cap sync:   python3 screentime_apply.py
"""
import glob, os, re, sys

ROOT = os.getcwd()
MAIN = os.path.join(ROOT, "android", "app", "src", "main")
MANIFEST = os.path.join(MAIN, "AndroidManifest.xml")

def die(m):
    print("ERROR screentime_apply: " + m); sys.exit(1)
def rd(p):
    return open(p, encoding="utf-8").read()
def wr(p, s):
    os.makedirs(os.path.dirname(p), exist_ok=True)
    open(p, "w", encoding="utf-8", newline="\n").write(s)

mas = glob.glob(os.path.join(MAIN, "java", "**", "MainActivity.java"), recursive=True)
if not mas: die("MainActivity.java not found")
MA = mas[0]
pkg = re.search(r"^\s*package\s+([\w.]+)\s*;", rd(MA), re.M).group(1)
PK = os.path.dirname(MA)

CORE = r'''package __PKG__;

import android.app.usage.UsageEvents;
import android.app.usage.UsageStatsManager;
import android.content.Context;
import android.content.SharedPreferences;
import java.util.Calendar;
import java.util.HashMap;
import java.util.Map;
import org.json.JSONArray;
import org.json.JSONObject;

/** قواعد وقت الشاشة: حد يومي بالدقايق و/أو فترات قفل. تُقرأ من خدمة القفل. */
public class HmScreenTime {
    static final String PREFS = "hm_st";
    private static long cacheT = 0;
    private static Map<String, Long> cache = new HashMap<String, Long>();

    static SharedPreferences sp(Context c) {
        return c.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
    }

    /** مللي ثانية استخدام لكل تطبيق من بداية اليوم (من أحداث النظام). */
    static synchronized Map<String, Long> usageToday(Context c) {
        long now = System.currentTimeMillis();
        if (now - cacheT < 10000) return cache;
        Map<String, Long> m = new HashMap<String, Long>();
        try {
            UsageStatsManager u = (UsageStatsManager) c.getSystemService(Context.USAGE_STATS_SERVICE);
            Calendar cal = Calendar.getInstance();
            cal.set(Calendar.HOUR_OF_DAY, 0);
            cal.set(Calendar.MINUTE, 0);
            cal.set(Calendar.SECOND, 0);
            cal.set(Calendar.MILLISECOND, 0);
            long start = cal.getTimeInMillis();
            UsageEvents ev = u.queryEvents(start, now);
            UsageEvents.Event e = new UsageEvents.Event();
            Map<String, Long> open = new HashMap<String, Long>();
            while (ev.hasNextEvent()) {
                ev.getNextEvent(e);
                String p = e.getPackageName();
                int t = e.getEventType();
                if (t == UsageEvents.Event.MOVE_TO_FOREGROUND) {
                    if (!open.containsKey(p)) open.put(p, e.getTimeStamp());
                } else if (t == UsageEvents.Event.MOVE_TO_BACKGROUND) {
                    Long s = open.remove(p);
                    if (s != null && e.getTimeStamp() > s) {
                        Long o = m.get(p);
                        m.put(p, (o == null ? 0L : o) + (e.getTimeStamp() - s));
                    }
                }
            }
            for (Map.Entry<String, Long> en : open.entrySet()) {
                Long o = m.get(en.getKey());
                m.put(en.getKey(), (o == null ? 0L : o) + Math.max(0, now - en.getValue()));
            }
        } catch (Throwable t) {
        }
        cache = m;
        cacheT = now;
        return m;
    }

    static String hhmm(int m) {
        return String.format(java.util.Locale.US, "%02d:%02d", m / 60, m % 60);
    }

    /** null = مسموح. غير كده = سبب المنع (يتعرض على شاشة القفل). */
    static String reason(Context c, String pkg) {
        try {
            SharedPreferences p = sp(c);
            if (!p.getBoolean("enabled", false)) return null;
            JSONArray a = new JSONArray(p.getString("rules", "[]"));
            for (int i = 0; i < a.length(); i++) {
                JSONObject o = a.optJSONObject(i);
                if (o == null || !pkg.equals(o.optString("pkg"))) continue;
                Calendar cal = Calendar.getInstance();
                int now = cal.get(Calendar.HOUR_OF_DAY) * 60 + cal.get(Calendar.MINUTE);
                JSONArray w = o.optJSONArray("win");
                if (w != null) {
                    for (int j = 0; j < w.length(); j++) {
                        JSONObject x = w.optJSONObject(j);
                        if (x == null) continue;
                        int f = x.optInt("f", -1), t = x.optInt("t", -1);
                        if (f < 0 || t < 0 || f == t) continue;
                        boolean in = f < t ? (now >= f && now < t) : (now >= f || now < t);
                        if (in) return "التطبيق ده مقفول في الفترة " + hhmm(f) + " – " + hhmm(t);
                    }
                }
                int lim = o.optInt("lim", 0);
                if (lim > 0) {
                    Long ms = usageToday(c).get(pkg);
                    long used = ms == null ? 0 : ms / 60000L;
                    if (used >= lim) return "وصلت للحد اليومي (" + lim + " دقيقة) — استخدمته " + used + " دقيقة النهاردة. هيتفتح من بكرة.";
                }
            }
        } catch (Throwable t) {
        }
        return null;
    }
}
'''

PLUGIN = r'''package __PKG__;

import android.app.AppOpsManager;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Process;
import android.provider.Settings;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.Map;

@CapacitorPlugin(name = "HmScreenTime")
public class HmScreenTimePlugin extends Plugin {

    private boolean granted() {
        try {
            Context c = getContext();
            AppOpsManager ao = (AppOpsManager) c.getSystemService(Context.APP_OPS_SERVICE);
            int m = ao.checkOpNoThrow(AppOpsManager.OPSTR_GET_USAGE_STATS, Process.myUid(), c.getPackageName());
            return m == AppOpsManager.MODE_ALLOWED;
        } catch (Throwable t) {
            return false;
        }
    }

    @PluginMethod
    public void status(PluginCall call) {
        JSObject r = new JSObject();
        r.put("granted", granted());
        call.resolve(r);
    }

    @PluginMethod
    public void openSettings(PluginCall call) {
        try {
            Intent i = new Intent(Settings.ACTION_USAGE_ACCESS_SETTINGS);
            i.setData(Uri.parse("package:" + getContext().getPackageName()));
            i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            getContext().startActivity(i);
            call.resolve();
        } catch (Throwable t) {
            try {
                Intent i = new Intent(Settings.ACTION_USAGE_ACCESS_SETTINGS);
                i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                getContext().startActivity(i);
                call.resolve();
            } catch (Throwable t2) {
                call.reject("failed");
            }
        }
    }

    @PluginMethod
    public void setRules(PluginCall call) {
        try {
            JSArray rules = call.getArray("rules");
            Boolean en = call.getBoolean("enabled", false);
            HmScreenTime.sp(getContext()).edit()
                    .putBoolean("enabled", en != null && en)
                    .putString("rules", rules == null ? "[]" : rules.toString())
                    .apply();
            call.resolve();
        } catch (Throwable t) {
            call.reject("setRules failed: " + t.getMessage());
        }
    }

    @PluginMethod
    public void usage(final PluginCall call) {
        final Context c = getContext();
        new Thread(new Runnable() {
            @Override
            public void run() {
                try {
                    JSObject r = new JSObject();
                    boolean g = granted();
                    r.put("granted", g);
                    JSArray arr = new JSArray();
                    if (g) {
                        PackageManager pm = c.getPackageManager();
                        ArrayList<Map.Entry<String, Long>> l = new ArrayList<Map.Entry<String, Long>>(HmScreenTime.usageToday(c).entrySet());
                        Collections.sort(l, new Comparator<Map.Entry<String, Long>>() {
                            @Override
                            public int compare(Map.Entry<String, Long> a, Map.Entry<String, Long> b) {
                                return Long.compare(b.getValue(), a.getValue());
                            }
                        });
                        int n = 0;
                        for (Map.Entry<String, Long> e : l) {
                            if (n >= 40) break;
                            String p = e.getKey();
                            long min = e.getValue() / 60000L;
                            if (min < 1 || p.equals(c.getPackageName())) continue;
                            if (pm.getLaunchIntentForPackage(p) == null) continue;
                            String label = p;
                            try {
                                label = pm.getApplicationLabel(pm.getApplicationInfo(p, 0)).toString();
                            } catch (Throwable t) {
                            }
                            JSObject o = new JSObject();
                            o.put("pkg", p);
                            o.put("label", label);
                            o.put("min", min);
                            arr.put(o);
                            n++;
                        }
                    }
                    r.put("apps", arr);
                    call.resolve(r);
                } catch (Throwable t) {
                    call.reject("usage failed: " + t.getMessage());
                }
            }
        }).start();
    }
}
'''

wr(os.path.join(PK, "HmScreenTime.java"), CORE.replace("__PKG__", pkg))
wr(os.path.join(PK, "HmScreenTimePlugin.java"), PLUGIN.replace("__PKG__", pkg))
print("wrote HmScreenTime*.java")

# ---- patch HabitBlockService (generated by notif_apply.py) ----
SV = os.path.join(PK, "HabitBlockService.java")
if not os.path.isfile(SV): die("HabitBlockService.java missing - notif_apply.py must run first")
s = rd(SV)
if "HmScreenTime" not in s:
    def rep(old, new):
        global s
        if s.count(old) != 1: die("anchor not found exactly once in HabitBlockService: " + old[:60])
        s = s.replace(old, new)
    rep("    private final Handler h = new Handler(Looper.getMainLooper());\n",
'''    private final Handler h = new Handler(Looper.getMainLooper());
    private String hmCur, hmOvPkg;
    private final Runnable hmChk = new Runnable() {
        @Override
        public void run() {
            try {
                if (hmCur != null) {
                    String r = HmScreenTime.reason(HabitBlockService.this, hmCur);
                    if (r != null && overlay == null) showLimit(hmCur, r);
                }
            } catch (Throwable t) {
            }
            hmSchedule();
        }
    };

    private void hmSchedule() {
        h.removeCallbacks(hmChk);
        if (hmCur != null) h.postDelayed(hmChk, 20000);
    }
''')
    rep('''            if (shouldBlock(pkg)) showOverlay(pkg);
            else hideOverlay();
''', '''            if (overlay != null && !pkg.equals(hmOvPkg)) hideOverlay();
            String hmr = HmScreenTime.reason(this, pkg);
            if (shouldBlock(pkg)) {
                hmCur = null;
                showOverlay(pkg);
            } else if (hmr != null) {
                hmCur = pkg;
                if (overlay == null) showLimit(pkg, hmr);
                hmSchedule();
            } else {
                hideOverlay();
                hmCur = pkg;
                hmSchedule();
            }
''')
    rep("    private void hideOverlay() {\n", '''    private void showLimit(String pkg, String why) {
        if (overlay != null) return;
        try {
            wm = (WindowManager) getSystemService(WINDOW_SERVICE);
            String label = pkg;
            try {
                label = getPackageManager().getApplicationLabel(getPackageManager().getApplicationInfo(pkg, 0)).toString();
            } catch (Throwable t) {
            }
            LinearLayout root = new LinearLayout(this);
            root.setOrientation(LinearLayout.VERTICAL);
            root.setGravity(Gravity.CENTER);
            root.setBackgroundColor(0xF2070B14);
            root.setPadding(dp(28), dp(28), dp(28), dp(28));
            root.setLayoutDirection(View.LAYOUT_DIRECTION_RTL);
            root.addView(tv("⏱️", 54, Color.WHITE, false));
            root.addView(tv("«" + label + "» مقفول", 22, Color.WHITE, true));
            root.addView(tv(why, 16, 0xFFE2E8F0, false));
            root.addView(btn("🏠 رجوع للرئيسية", 0xFF334155, new View.OnClickListener() {
                @Override
                public void onClick(View v) {
                    hmCur = null;
                    goHomeThenApp(false);
                }
            }));
            WindowManager.LayoutParams lp = new WindowManager.LayoutParams(
                    WindowManager.LayoutParams.MATCH_PARENT,
                    WindowManager.LayoutParams.MATCH_PARENT,
                    WindowManager.LayoutParams.TYPE_ACCESSIBILITY_OVERLAY,
                    WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE | WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN,
                    PixelFormat.TRANSLUCENT);
            wm.addView(root, lp);
            overlay = root;
            shownAt = System.currentTimeMillis();
            hmOvPkg = pkg;
        } catch (Throwable t) {
            overlay = null;
        }
    }

    private void hideOverlay() {
''')
    wr(SV, s)
    print("patched HabitBlockService")
else:
    print("HabitBlockService already patched")

# ---- manifest ----
man = rd(MANIFEST)
if "xmlns:tools" not in man:
    man, n = re.subn(r"<manifest\b", '<manifest xmlns:tools="http://schemas.android.com/tools"', man, count=1)
    if n != 1: die("<manifest> tag not found")
if "PACKAGE_USAGE_STATS" not in man:
    man, n = re.subn(r"(\s*)<application", r'\n    <uses-permission android:name="android.permission.PACKAGE_USAGE_STATS" tools:ignore="ProtectedPermissions" />\1<application', man, count=1)
    if n != 1: die("<application> not found")
wr(MANIFEST, man)

# ---- register plugin ----
ma = rd(MA)
if "HmScreenTimePlugin" not in ma:
    ma, n = re.subn(r"super\.onCreate\(", "registerPlugin(HmScreenTimePlugin.class); super.onCreate(", ma, count=1)
    if n != 1: die("super.onCreate not found in MainActivity")
    wr(MA, ma)
for need, f in (("HmScreenTimePlugin", MA), ("PACKAGE_USAGE_STATS", MANIFEST), ("HmScreenTime.reason", SV)):
    if need not in rd(f): die("verification failed: " + need)
print("screentime installed")
