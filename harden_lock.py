#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
harden_lock.py — تحصين قفل التطبيقات (HabitBlockService).

مكانه في main.yml: بعد خطوة notif_apply.py وقبل notif_card و screentime_apply.py:

    - name: Harden app lock
      run: python3 harden_lock.py

بيستبدل HabitBlockService.java + إعداد خدمة إمكانية الوصول بنسخة بتفحص:
  • نوافذ الشاشة الفعلية (مش الأحداث بس) → سجل المهام/الرجوع من الأخيرة/شريط الإشعارات/تقسيم الشاشة مايفتحوش التطبيق المقفول
  • فحص دوري كل 0.7 ثانية كشبكة أمان
  • لو تاريخ المزامنة قديم (يوم جديد ولسه ما فتحتش التطبيق) القفل يفضل شغال
نقاط الربط اللي بيعتمد عليها screentime_apply.py محفوظة كما هي.
"""
import glob, os, re, sys

ROOT = os.getcwd()
MAIN = os.path.join(ROOT, "android", "app", "src", "main")

def die(m):
    print("ERROR harden_lock: " + m); sys.exit(1)

mas = glob.glob(os.path.join(MAIN, "java", "**", "MainActivity.java"), recursive=True)
if not mas: die("MainActivity.java not found")
pkg = re.search(r"^\s*package\s+([\w.]+)\s*;", open(mas[0], encoding="utf-8").read(), re.M).group(1)
PK = os.path.dirname(mas[0])

SERVICE = r'''package __PKG__;

import android.accessibilityservice.AccessibilityService;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Color;
import android.graphics.PixelFormat;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.os.Handler;
import android.os.Looper;
import android.os.PowerManager;
import android.view.Gravity;
import android.view.View;
import android.view.WindowManager;
import android.view.accessibility.AccessibilityEvent;
import android.view.accessibility.AccessibilityNodeInfo;
import android.view.accessibility.AccessibilityWindowInfo;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.TextView;

import org.json.JSONArray;

import java.text.SimpleDateFormat;
import java.util.Calendar;
import java.util.Date;
import java.util.List;
import java.util.Locale;

public class HabitBlockService extends AccessibilityService {
    static final String PREFS = "hm_block";
    private WindowManager wm;
    private View overlay;
    private long shownAt = 0;
    private boolean blkShown = false;
    private String blkPkg = null;
    private long quietUntil = 0;
    private final Handler h = new Handler(Looper.getMainLooper());

    /** فحص دوري: شبكة أمان لو فات حدث (الرجوع من سجل المهام مثلًا) */
    private final Runnable blkPoll = new Runnable() {
        @Override
        public void run() {
            try {
                PowerManager pm = (PowerManager) getSystemService(Context.POWER_SERVICE);
                if (pm == null || pm.isInteractive()) pollOnce();
            } catch (Throwable t) {
            }
            h.postDelayed(this, 700);
        }
    };

    private void pollOnce() {
        if (!cfgActive()) {
            if (overlay != null && blkShown) hideOverlay();
            return;
        }
        String b = blockedWindow();
        String cur = currentPkg();
        String t = b != null ? b : (cur != null && shouldBlock(cur) ? cur : null);
        if (t != null) {
            if (overlay == null) showOverlay(t);
        } else if (overlay != null && blkShown && System.currentTimeMillis() - shownAt > 1200
                && cur != null && !cur.equals("com.android.systemui")) {
            hideOverlay();
        }
    }

    @Override
    protected void onServiceConnected() {
        super.onServiceConnected();
        h.removeCallbacks(blkPoll);
        h.postDelayed(blkPoll, 800);
    }

    private SharedPreferences sp() {
        return getSharedPreferences(PREFS, MODE_PRIVATE);
    }

    private String today() {
        return new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(new Date());
    }

    private int dp(int v) {
        return Math.round(v * getResources().getDisplayMetrics().density);
    }

    /** أول نافذة تطبيق ظاهرة تخص تطبيقًا مقفولًا (حتى لو تحت شريط الإشعارات أو في تقسيم الشاشة) */
    private String blockedWindow() {
        try {
            List<AccessibilityWindowInfo> ws = getWindows();
            if (ws == null) return null;
            for (AccessibilityWindowInfo w : ws) {
                if (w.getType() != AccessibilityWindowInfo.TYPE_APPLICATION) continue;
                AccessibilityNodeInfo r = w.getRoot();
                if (r == null) continue;
                CharSequence c = r.getPackageName();
                try {
                    r.recycle();
                } catch (Throwable t) {
                }
                if (c != null && shouldBlock(c.toString())) return c.toString();
            }
        } catch (Throwable t) {
        }
        return null;
    }

    /** التطبيق اللي في الواجهة فعليًا */
    private String currentPkg() {
        try {
            List<AccessibilityWindowInfo> ws = getWindows();
            if (ws != null) {
                for (AccessibilityWindowInfo w : ws) {
                    if (w.getType() != AccessibilityWindowInfo.TYPE_APPLICATION) continue;
                    if (!(w.isActive() || w.isFocused())) continue;
                    AccessibilityNodeInfo r = w.getRoot();
                    if (r == null) continue;
                    CharSequence c = r.getPackageName();
                    try {
                        r.recycle();
                    } catch (Throwable t) {
                    }
                    if (c != null) return c.toString();
                }
            }
            AccessibilityNodeInfo r = getRootInActiveWindow();
            if (r != null) {
                CharSequence c = r.getPackageName();
                try {
                    r.recycle();
                } catch (Throwable t) {
                }
                if (c != null) return c.toString();
            }
        } catch (Throwable t) {
        }
        return null;
    }

    @Override
    public void onAccessibilityEvent(AccessibilityEvent ev) {
        try {
            if (ev == null) return;
            int et = ev.getEventType();
            if (et != AccessibilityEvent.TYPE_WINDOW_STATE_CHANGED && et != AccessibilityEvent.TYPE_WINDOWS_CHANGED) return;
            CharSequence cs = ev.getPackageName();
            String evPkg = cs == null ? null : cs.toString();
            String pkg = blockedWindow();
            if (pkg == null && evPkg != null && et == AccessibilityEvent.TYPE_WINDOW_STATE_CHANGED && shouldBlock(evPkg)) pkg = evPkg;
            if (pkg == null) pkg = currentPkg();
            if (pkg == null) pkg = evPkg;
            if (pkg == null) return;
            if (pkg.equals(getPackageName())) {
                if (overlay != null && System.currentTimeMillis() - shownAt > 600) hideOverlay();
                return;
            }
            if (pkg.equals("com.android.systemui")) return;
            if (overlay != null && blkShown && pkg.equals(blkPkg)) return;
            if (shouldBlock(pkg)) showOverlay(pkg);
            else hideOverlay();
        } catch (Throwable t) {
        }
    }

    private boolean cfgActive() {
        try {
            SharedPreferences p = sp();
            if (!p.getBoolean("enabled", false)) return false;
            boolean stale = !today().equals(p.getString("date", ""));
            return stale || p.getBoolean("locked", false);
        } catch (Throwable t) {
            return false;
        }
    }

    private boolean shouldBlock(String pkg) {
        try {
            SharedPreferences p = sp();
            if (!p.getBoolean("enabled", false)) return false;
            // تاريخ قديم = يوم جديد ولسه ما اتزامنش → القفل يفضل شغال (مفيش ثغرة منتصف الليل)
            boolean stale = !today().equals(p.getString("date", ""));
            if (!stale && !p.getBoolean("locked", false)) return false;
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
        quietUntil = System.currentTimeMillis() + 1500;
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
        if (System.currentTimeMillis() < quietUntil) return;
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
                if (!today().equals(p.getString("date", ""))) {
                    rem.append("افتح Habit Mentality لتحديث مهام اليوم");
                } else {
                    JSONArray a = new JSONArray(p.getString("remaining", "[]"));
                    for (int i = 0; i < a.length() && i < 6; i++) rem.append("• ").append(a.optString(i)).append("\n");
                    int total = p.getInt("total", a.length());
                    if (total > a.length()) rem.append("… و").append(total - a.length()).append(" كمان\n");
                }
            } catch (Throwable t) {
            }

            LinearLayout root = new LinearLayout(this);
            root.setOrientation(LinearLayout.VERTICAL);
            root.setGravity(Gravity.CENTER);
            root.setBackgroundColor(0xFF070B14);
            root.setPadding(dp(28), dp(28), dp(28), dp(28));
            root.setLayoutDirection(View.LAYOUT_DIRECTION_RTL);
            root.setClickable(true);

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
            blkShown = true;
            blkPkg = pkg;
        } catch (Throwable t) {
            overlay = null;
            blkShown = false;
        }
    }

    private void hideOverlay() {
        try {
            if (overlay != null && wm != null) wm.removeView(overlay);
        } catch (Throwable t) {
        }
        overlay = null;
        blkShown = false;
        blkPkg = null;
    }

    @Override
    public void onInterrupt() {
        hideOverlay();
    }

    @Override
    public void onDestroy() {
        h.removeCallbacks(blkPoll);
        hideOverlay();
        super.onDestroy();
    }
}
'''

XML = '''<?xml version="1.0" encoding="utf-8"?>
<accessibility-service xmlns:android="http://schemas.android.com/apk/res/android"
    android:accessibilityEventTypes="typeWindowStateChanged|typeWindowsChanged"
    android:accessibilityFeedbackType="feedbackGeneric"
    android:accessibilityFlags="flagDefault|flagRetrieveInteractiveWindows"
    android:canRetrieveWindowContent="true"
    android:notificationTimeout="50"
    android:description="@string/hm_acc_desc" />
'''

STR = '''<?xml version="1.0" encoding="utf-8"?>
<resources>
    <string name="hm_acc_desc">يقرأ اسم التطبيق الظاهر على الشاشة فقط (دون نصوصه أو محتواه) ليعرض شاشة قفل على التطبيقات التي اخترتها حتى تنفّذ عاداتك. لا يجمع ولا يرسل أي بيانات.</string>
</resources>
'''

# تأكد إن نقاط الربط اللي screentime_apply.py بيعدّل عليها لسه موجودة مرة واحدة بالظبط
anchors = [
    "    private final Handler h = new Handler(Looper.getMainLooper());\n",
    "            if (shouldBlock(pkg)) showOverlay(pkg);\n            else hideOverlay();\n",
    "    private void hideOverlay() {\n",
]
for a in anchors:
    if SERVICE.count(a) != 1:
        die("anchor mismatch (screentime_apply.py would break): " + a[:50])

svc = SERVICE.replace("__PKG__", pkg)
for path, txt in (
    (os.path.join(PK, "HabitBlockService.java"), svc),
    (os.path.join(MAIN, "res", "xml", "hm_block_service.xml"), XML),
    (os.path.join(MAIN, "res", "values", "hm_block_strings.xml"), STR),
):
    if not os.path.isdir(os.path.dirname(path)): die("missing dir: " + os.path.dirname(path))
    open(path, "w", encoding="utf-8", newline="\n").write(txt)
    print("wrote", os.path.relpath(path, ROOT))
print("app lock hardened")
