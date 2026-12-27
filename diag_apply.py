#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
diag_apply.py — تشخيص إغلاق/أعطال التطبيق (Capacitor plugin اسمه HmDiag).
يشتغل في CI بعد billing_apply.py وقبل cap sync:   python3 diag_apply.py android
- يسجّل آخر انهيار Java (stack) في SharedPreferences قبل ما العملية تموت.
- يقرا سجل أسباب خروج العملية من نظام أندرويد (ApplicationExitInfo، أندرويد 11+): crash / native crash / ANR / نقص ذاكرة / إغلاق من النظام...
- الواجهة (333-hm-diag.js) بتعرض التقرير مع زر نسخ. مفيش أي بيانات بتتبعت لأي مكان.
"""
import glob, os, re, sys

ROOT = os.getcwd()
MAIN = os.path.join(ROOT, "android", "app", "src", "main")

JAVA = {}

JAVA['HmDiagLogic'] = r'''package com.habitmentality.app;

/** أسماء أسباب خروج العملية (قيم ApplicationExitInfo) — نقي، بيتختبر محليًا. */
public final class HmDiagLogic {
    private HmDiagLogic() {}

    public static String reasonName(int r) {
        switch (r) {
            case 0: return "UNKNOWN";
            case 1: return "EXIT_SELF";
            case 2: return "SIGNALED";
            case 3: return "LOW_MEMORY";
            case 4: return "CRASH";
            case 5: return "CRASH_NATIVE";
            case 6: return "ANR";
            case 7: return "INITIALIZATION_FAILURE";
            case 8: return "PERMISSION_CHANGE";
            case 9: return "EXCESSIVE_RESOURCE_USAGE";
            case 10: return "USER_REQUESTED";
            case 11: return "USER_STOPPED";
            case 12: return "DEPENDENCY_DIED";
            case 13: return "OTHER";
            case 14: return "FREEZER";
            case 15: return "PACKAGE_STATE_CHANGE";
            case 16: return "PACKAGE_UPDATED";
            default: return "REASON_" + r;
        }
    }

    /** شرح بالعربي مختصر يفهمه المستخدم. */
    public static String explain(int r) {
        switch (r) {
            case 3: return "النظام قفل التطبيق لنقص الذاكرة";
            case 4: return "التطبيق وقع بخطأ (Java)";
            case 5: return "التطبيق وقع بخطأ نظام (native)";
            case 6: return "التطبيق علّق ولم يستجب (ANR)";
            case 7: return "فشل بدء التطبيق";
            case 9: return "استهلاك موارد زيادة";
            case 10: return "أنت قفلته (مسح من الأخيرة/إيقاف إجباري)";
            case 11: return "اتوقف من إعدادات الجهاز";
            case 14: return "النظام جمّده لتوفير البطارية";
            case 1: return "التطبيق قفل نفسه";
            case 2: return "العملية اتقتلت بإشارة من النظام";
            default: return "";
        }
    }

    /** هل ده سبب يستاهل الانتباه (مش إغلاق عادي)؟ */
    public static boolean abnormal(int r) {
        return r == 3 || r == 4 || r == 5 || r == 6 || r == 7 || r == 9 || r == 14 || r == 2;
    }
}
'''

JAVA['HmDiagPlugin'] = r'''package com.habitmentality.app;

import android.app.ActivityManager;
import android.app.ApplicationExitInfo;
import android.content.Context;
import android.content.SharedPreferences;
import android.content.pm.PackageInfo;
import android.os.Build;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.PrintWriter;
import java.io.StringWriter;
import java.util.List;
import org.json.JSONArray;
import org.json.JSONObject;

/** تشخيص الأعطال: آخر انهيار Java + سجل أسباب خروج العملية من أندرويد. محلي بالكامل. */
@CapacitorPlugin(name = "HmDiag")
public class HmDiagPlugin extends Plugin {
    static void installCrash(final Context app) {
        try {
            final Thread.UncaughtExceptionHandler prev = Thread.getDefaultUncaughtExceptionHandler();
            Thread.setDefaultUncaughtExceptionHandler(new Thread.UncaughtExceptionHandler() {
                @Override public void uncaughtException(Thread t, Throwable e) {
                    try {
                        StringWriter sw = new StringWriter();
                        e.printStackTrace(new PrintWriter(sw));
                        String s = sw.toString();
                        if (s.length() > 5000) s = s.substring(0, 5000);
                        app.getSharedPreferences("hm_diag", Context.MODE_PRIVATE).edit()
                                .putLong("t", System.currentTimeMillis())
                                .putString("thread", t == null ? "" : t.getName())
                                .putString("stack", s).commit();
                    } catch (Throwable ignored) { }
                    if (prev != null) prev.uncaughtException(t, e);
                }
            });
        } catch (Throwable ignored) { }
    }

    @PluginMethod
    public void report(PluginCall call) {
        JSObject o = new JSObject();
        try {
            Context c = getContext();
            try {
                PackageInfo pi = c.getPackageManager().getPackageInfo(c.getPackageName(), 0);
                o.put("version", pi.versionName);
                o.put("code", Build.VERSION.SDK_INT >= 28 ? pi.getLongVersionCode() : (long) pi.versionCode);
            } catch (Throwable ignored) { }
            o.put("sdk", Build.VERSION.SDK_INT);
            o.put("device", Build.MANUFACTURER + " " + Build.MODEL);
            SharedPreferences sp = c.getSharedPreferences("hm_diag", Context.MODE_PRIVATE);
            long ct = sp.getLong("t", 0L);
            if (ct > 0) {
                JSONObject cr = new JSONObject();
                cr.put("t", ct);
                cr.put("thread", sp.getString("thread", ""));
                cr.put("stack", sp.getString("stack", ""));
                o.put("crash", cr);
            }
            JSONArray ex = new JSONArray();
            if (Build.VERSION.SDK_INT >= 30) {
                ActivityManager am = (ActivityManager) c.getSystemService(Context.ACTIVITY_SERVICE);
                List<ApplicationExitInfo> l = am.getHistoricalProcessExitReasons(c.getPackageName(), 0, 8);
                if (l != null) {
                    for (ApplicationExitInfo i : l) {
                        JSONObject e = new JSONObject();
                        int r = i.getReason();
                        e.put("t", i.getTimestamp());
                        e.put("reason", HmDiagLogic.reasonName(r));
                        e.put("why", HmDiagLogic.explain(r));
                        e.put("bad", HmDiagLogic.abnormal(r));
                        e.put("desc", i.getDescription() == null ? "" : i.getDescription());
                        e.put("proc", i.getProcessName() == null ? "" : i.getProcessName());
                        e.put("importance", i.getImportance());
                        ex.put(e);
                    }
                }
            }
            o.put("exits", ex);
            call.resolve(o);
        } catch (Throwable t) {
            call.reject("diag_error:" + t.getClass().getSimpleName());
        }
    }

    @PluginMethod
    public void clear(PluginCall call) {
        try { getContext().getSharedPreferences("hm_diag", Context.MODE_PRIVATE).edit().clear().commit(); } catch (Throwable ignored) { }
        call.resolve();
    }
}
'''


def die(m):
    print("ERROR diag_apply: " + m); sys.exit(1)
def rd(p):
    return open(p, encoding="utf-8").read()
def wr(p, s):
    os.makedirs(os.path.dirname(p), exist_ok=True)
    open(p, "w", encoding="utf-8", newline="\n").write(s)


def main():
    mas = glob.glob(os.path.join(MAIN, "java", "**", "MainActivity.java"), recursive=True)
    if not mas: die("MainActivity.java not found")
    MA = mas[0]
    pkg = re.search(r"^\s*package\s+([\w.]+)\s*;", rd(MA), re.M).group(1)
    PK = os.path.dirname(MA)
    for name, src in JAVA.items():
        wr(os.path.join(PK, name + ".java"), src.replace("com.habitmentality.app", pkg))
    ma = rd(MA)
    if "HmDiagPlugin" not in ma:
        ma, n = re.subn(r"super\.onCreate\(", "registerPlugin(HmDiagPlugin.class); HmDiagPlugin.installCrash(getApplicationContext()); super.onCreate(", ma, count=1)
        if n != 1: die("super.onCreate not found in MainActivity")
        wr(MA, ma)
    for need, f in (("HmDiagPlugin", MA), ("class HmDiagPlugin", os.path.join(PK, "HmDiagPlugin.java")),
                    ("class HmDiagLogic", os.path.join(PK, "HmDiagLogic.java"))):
        if need not in rd(f): die("verification failed: " + need)
    print("diag installed")


if __name__ == "__main__":
    main()
