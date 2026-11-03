#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
notif_card_apply.py — تصميم جديد لبطاقة شاشة القفل (تقدّم اليوم).
شغّله مباشرة بعد notif_apply.py وقبل بناء الـAPK:
    python3 notif_apply.py
    python3 notif_card_apply.py          # يفترض المجلد ./android
آمن للتكرار (idempotent).
"""
import glob, os, re, sys

ROOT = sys.argv[1] if len(sys.argv) > 1 else 'android'
MAIN = os.path.join(ROOT, 'app', 'src', 'main')

def rd(p):
    with open(p, encoding='utf-8') as f: return f.read()
def wr(p, s):
    os.makedirs(os.path.dirname(p), exist_ok=True)
    with open(p, 'w', encoding='utf-8') as f: f.write(s)
def die(m):
    print('ERROR: ' + m); sys.exit(1)

cands = glob.glob(os.path.join(MAIN, 'java', '**', 'MainActivity.java'), recursive=True)
if not cands: die('لم أجد MainActivity.java')
pdir = os.path.dirname(cands[0])
PKG = re.search(r'^\s*package\s+([\w.]+)\s*;', rd(cands[0]), re.M).group(1)
core = os.path.join(pdir, 'HabitNotifCore.java')
if not os.path.isfile(core): die('شغّل notif_apply.py أولًا (HabitNotifCore.java غير موجود).')

HABIT_CARD = r'''package __PKG__;

import android.annotation.SuppressLint;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.Paint;
import android.graphics.RectF;
import android.graphics.Typeface;
import android.widget.RemoteViews;
import androidx.core.app.NotificationCompat;
import androidx.core.app.NotificationManagerCompat;
import org.json.JSONArray;
import org.json.JSONObject;

/** بطاقة شاشة القفل: حلقة تقدّم + شريط مقاطع (مقطع لكل عادة) + الجاي الآن بأزرار «تم» */
public class HabitCard {
    static final int[] ROW = {R.id.hc_r1, R.id.hc_r2, R.id.hc_r3};
    static final int[] TM = {R.id.hc_t1, R.id.hc_t2, R.id.hc_t3};
    static final int[] NM = {R.id.hc_n1, R.id.hc_n2, R.id.hc_n3};
    static final int[] BT = {R.id.hc_b1, R.id.hc_b2, R.id.hc_b3};
    static final int GOOD = 0xFF34D399, AMBER = 0xFFFBBF24, ORANGE = 0xFFF97316, GRAY = 0xFF64748B;
    static final int TRACK = 0x33FFFFFF;

    /** يضيف عادة منجزة لأول قائمة «أنجزتها اليوم» */
    static void pushDone(JSONObject card, JSONObject o) {
        try {
            JSONArray old = card.optJSONArray("doneList"), n = new JSONArray();
            n.put(o);
            if (old != null) for (int i = 0; i < old.length() && n.length() < 3; i++) n.put(old.opt(i));
            card.put("doneList", n);
        } catch (Exception ignored) {
        }
    }

    static int tone(JSONObject card, int pct, int due) {
        String s = card.optString("color", "");
        if (s.length() > 0) {
            try { return Color.parseColor(s); } catch (Exception ignored) { }
        }
        if (due <= 0) return GRAY;
        return pct >= 60 ? GOOD : pct >= 30 ? AMBER : ORANGE;
    }

    static Bitmap ring(float d, int pct, int col) {
        int px = Math.round(52 * d);
        Bitmap b = Bitmap.createBitmap(px, px, Bitmap.Config.ARGB_8888);
        Canvas cv = new Canvas(b);
        float sw = 6 * d, in = sw / 2f + 1;
        RectF r = new RectF(in, in, px - in, px - in);
        Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);
        p.setStyle(Paint.Style.STROKE);
        p.setStrokeWidth(sw);
        p.setStrokeCap(Paint.Cap.ROUND);
        p.setColor(TRACK);
        cv.drawArc(r, 0, 360, false, p);
        if (pct > 0) {
            p.setColor(col);
            cv.drawArc(r, -90, 360f * Math.min(100, pct) / 100f, false, p);
        }
        Paint t = new Paint(Paint.ANTI_ALIAS_FLAG);
        t.setColor(Color.WHITE);
        t.setTypeface(Typeface.DEFAULT_BOLD);
        t.setTextAlign(Paint.Align.CENTER);
        t.setTextSize((pct >= 100 ? 12 : 15) * d);
        cv.drawText(pct + "%", px / 2f, px / 2f - (t.descent() + t.ascent()) / 2f, t);
        return b;
    }

    /** شريط مقاطع (مقطع لكل عادة) يمتلئ من اليمين؛ لو العادات > 16 يتحول لشريط متصل */
    static Bitmap bar(float d, int done, int due, int col) {
        int w = Math.round(340 * d), h = Math.round(8 * d);
        Bitmap b = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888);
        Canvas cv = new Canvas(b);
        Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);
        float rad = h / 2f;
        p.setColor(TRACK);
        if (due <= 0 || due > 16) {
            cv.drawRoundRect(new RectF(0, 0, w, h), rad, rad, p);
            if (due > 0) {
                float fw = Math.max(h, w * Math.min(done, due) / (float) due);
                if (done > 0) {
                    p.setColor(col);
                    cv.drawRoundRect(new RectF(w - fw, 0, w, h), rad, rad, p);
                }
            }
            return b;
        }
        float gap = 3 * d, seg = (w - gap * (due - 1)) / due;
        for (int i = 0; i < due; i++) {
            float left = w - i * (seg + gap) - seg;
            p.setColor(i < done ? col : TRACK);
            cv.drawRoundRect(new RectF(left, 0, left + seg, h), rad, rad, p);
        }
        return b;
    }

    static void head(RemoteViews v, Bitmap ring, String head, String sub) {
        v.setImageViewBitmap(R.id.hc_ring, ring);
        v.setTextViewText(R.id.hc_head, head);
        v.setTextViewText(R.id.hc_sub, sub);
    }

    @SuppressLint("MissingPermission")
    static void show(Context c) {
        try {
            NotificationManagerCompat nm = NotificationManagerCompat.from(c);
            String s = HabitNotifCore.sp(c).getString("card", "");
            if (!HabitNotifCore.sp(c).getBoolean("lock", true) || s.length() == 0 || !HabitNotifCore.canPost(c)) {
                nm.cancel(HabitNotifCore.CARD_ID);
                return;
            }
            JSONObject card = new JSONObject(s);
            int due = card.optInt("due"), dn = card.optInt("done");
            if (due <= 0 || !HabitNotifCore.today().equals(card.optString("date"))) {
                nm.cancel(HabitNotifCore.CARD_ID);
                return;
            }
            HabitNotifCore.ensureChannels(c);
            float d = c.getResources().getDisplayMetrics().density;
            int pct = Math.round(100f * dn / due), left = Math.max(0, due - dn), col = tone(card, pct, due);
            boolean all = dn >= due;
            String head = card.optString("headline", "");
            if (head.length() == 0) {
                head = all ? "🏆 يوم مثالي — أنجزت كل شيء"
                        : pct >= 60 ? "🔥 قربت جدًا — باقي " + left
                        : pct >= 30 ? "💪 كمّل — باقي " + left
                        : "⏰ اليوم لسه أمامك — باقي " + left;
            }
            StringBuilder sub = new StringBuilder(dn + "/" + due + " عادة");
            int st = card.optInt("streak"), wk = card.optInt("week");
            if (st > 0) sub.append("  •  🔥 سلسلة ").append(st);
            if (wk > 0) sub.append("  •  أسبوع ").append(wk).append("%");

            Bitmap ring = ring(d, pct, col);
            RemoteViews small = new RemoteViews(c.getPackageName(), R.layout.hm_card_small);
            head(small, ring, head, sub.toString());
            RemoteViews big = new RemoteViews(c.getPackageName(), R.layout.hm_card_big);
            head(big, ring, head, sub.toString());
            big.setImageViewBitmap(R.id.hc_bar, bar(d, dn, due, col));
            big.setTextViewText(R.id.hc_lbl, all ? "✓ أنجزتها اليوم" : "الجاي الآن");

            JSONArray next = card.optJSONArray("next"), dl = card.optJSONArray("doneList");
            String date = card.optString("date");
            JSONObject first = null;
            for (int i = 0; i < 3; i++) {
                JSONObject o = (!all && next != null) ? next.optJSONObject(i) : null;
                if (all && i == 0 && dl != null && dl.length() > 0) {
                    StringBuilder names = new StringBuilder();
                    for (int k = 0; k < dl.length(); k++) {
                        JSONObject x = dl.optJSONObject(k);
                        if (x == null) continue;
                        if (names.length() > 0) names.append("  •  ");
                        names.append(x.optString("name"));
                    }
                    big.setViewVisibility(ROW[i], android.view.View.VISIBLE);
                    big.setViewVisibility(TM[i], android.view.View.GONE);
                    big.setViewVisibility(BT[i], android.view.View.GONE);
                    big.setTextViewText(NM[i], names.toString());
                } else if (o == null) {
                    big.setViewVisibility(ROW[i], android.view.View.GONE);
                } else {
                    if (first == null) first = o;
                    String t = o.optString("t"), hid = o.optString("id");
                    String id = "card|" + hid + "|" + date;
                    big.setViewVisibility(ROW[i], android.view.View.VISIBLE);
                    big.setViewVisibility(BT[i], android.view.View.VISIBLE);
                    big.setTextViewText(NM[i], o.optString("name"));
                    big.setViewVisibility(TM[i], t.length() > 0 ? android.view.View.VISIBLE : android.view.View.GONE);
                    big.setTextViewText(TM[i], t);
                    big.setOnClickPendingIntent(BT[i], HabitNotifCore.bc(c,
                            HabitNotifCore.mk(c, HabitNotifCore.A_DONE, id, hid, date, "", "", HabitNotifCore.CARD_ID), "D" + id));
                }
            }

            PendingIntent openPi = null;
            Intent open = c.getPackageManager().getLaunchIntentForPackage(c.getPackageName());
            if (open != null) {
                open.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
                openPi = PendingIntent.getActivity(c, HabitNotifCore.CARD_ID, open, HabitNotifCore.flags());
            }
            NotificationCompat.Builder b = new NotificationCompat.Builder(c, HabitNotifCore.CH_CARD)
                    .setSmallIcon(HabitNotifCore.smallIcon(c))
                    .setColor(col)
                    .setContentTitle(head)
                    .setContentText(sub.toString())
                    .setStyle(new NotificationCompat.DecoratedCustomViewStyle())
                    .setCustomContentView(small)
                    .setCustomBigContentView(big)
                    .setPriority(NotificationCompat.PRIORITY_LOW)
                    .setCategory(NotificationCompat.CATEGORY_PROGRESS)
                    .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
                    .setOngoing(true)
                    .setOnlyAlertOnce(true)
                    .setShowWhen(false)
                    .setContentIntent(openPi);
            if (!all && first != null) {
                String hid = first.optString("id"), id = "card|" + hid + "|" + date;
                b.addAction(0, "⏭ تخطي", HabitNotifCore.bc(c,
                        HabitNotifCore.mk(c, HabitNotifCore.A_SKIP, id, hid, date, "", "", HabitNotifCore.CARD_ID), "S" + id));
            }
            nm.notify(HabitNotifCore.CARD_ID, b.build());
        } catch (Exception ignored) {
        }
    }
}
'''

NS = 'xmlns:android="http://schemas.android.com/apk/res/android"'
HEAD = '''    <ImageView android:id="@+id/hc_ring" android:layout_width="52dp" android:layout_height="52dp" android:scaleType="fitCenter" />
        <LinearLayout android:layout_width="0dp" android:layout_height="wrap_content" android:layout_weight="1"
            android:layout_marginStart="12dp" android:orientation="vertical">
            <TextView android:id="@+id/hc_head" android:layout_width="match_parent" android:layout_height="wrap_content"
                android:gravity="start" android:singleLine="true" android:ellipsize="end"
                android:textColor="#FFFFFF" android:textSize="14.5sp" android:textStyle="bold" />
            <TextView android:id="@+id/hc_sub" android:layout_width="match_parent" android:layout_height="wrap_content"
                android:layout_marginTop="2dp" android:gravity="start" android:singleLine="true" android:ellipsize="end"
                android:textColor="#9FB0CC" android:textSize="11.5sp" />
        </LinearLayout>'''

SMALL = ('<?xml version="1.0" encoding="utf-8"?>\n<LinearLayout ' + NS + '\n'
  '    android:id="@+id/hc_root" android:layout_width="match_parent" android:layout_height="wrap_content"\n'
  '    android:orientation="horizontal" android:gravity="center_vertical" android:layoutDirection="rtl"\n'
  '    android:padding="10dp" android:background="@drawable/hm_card_bg">\n    ' + HEAD + '\n</LinearLayout>\n')

rows = ''
for i in (1, 2, 3):
    rows += ('    <LinearLayout android:id="@+id/hc_r%d" android:layout_width="match_parent" android:layout_height="34dp"\n'
      '        android:orientation="horizontal" android:gravity="center_vertical" android:layoutDirection="rtl" android:visibility="gone">\n'
      '        <TextView android:id="@+id/hc_t%d" android:layout_width="wrap_content" android:layout_height="wrap_content"\n'
      '            android:layout_marginEnd="8dp" android:textColor="#FBBF24" android:textSize="11.5sp" android:textStyle="bold" />\n'
      '        <TextView android:id="@+id/hc_n%d" android:layout_width="0dp" android:layout_height="wrap_content" android:layout_weight="1"\n'
      '            android:gravity="start" android:singleLine="true" android:ellipsize="end" android:textColor="#E8F0FF" android:textSize="13sp" />\n'
      '        <TextView android:id="@+id/hc_b%d" android:layout_width="wrap_content" android:layout_height="wrap_content"\n'
      '            android:paddingStart="14dp" android:paddingEnd="14dp" android:paddingTop="6dp" android:paddingBottom="6dp"\n'
      '            android:text="✓ تم" android:textColor="#34D399" android:textSize="12sp" android:textStyle="bold"\n'
      '            android:background="@drawable/hm_card_btn" />\n    </LinearLayout>\n' % (i, i, i, i))

BIG = ('<?xml version="1.0" encoding="utf-8"?>\n<LinearLayout ' + NS + '\n'
  '    android:id="@+id/hc_root" android:layout_width="match_parent" android:layout_height="wrap_content"\n'
  '    android:orientation="vertical" android:layoutDirection="rtl" android:padding="10dp"\n'
  '    android:background="@drawable/hm_card_bg">\n'
  '    <LinearLayout android:layout_width="match_parent" android:layout_height="wrap_content"\n'
  '        android:orientation="horizontal" android:gravity="center_vertical">\n        ' + HEAD + '\n    </LinearLayout>\n'
  '    <ImageView android:id="@+id/hc_bar" android:layout_width="match_parent" android:layout_height="8dp"\n'
  '        android:layout_marginTop="10dp" android:scaleType="fitXY" />\n'
  '    <TextView android:id="@+id/hc_lbl" android:layout_width="match_parent" android:layout_height="wrap_content"\n'
  '        android:layout_marginTop="8dp" android:gravity="start" android:textColor="#9FB0CC" android:textSize="11sp" android:textStyle="bold" />\n'
  + rows + '</LinearLayout>\n')

BG = ('<?xml version="1.0" encoding="utf-8"?>\n<shape ' + NS + ' android:shape="rectangle">\n'
  '    <gradient android:angle="315" android:startColor="#FF0A1222" android:endColor="#FF143050" />\n'
  '    <corners android:radius="18dp" />\n    <stroke android:width="1dp" android:color="#33FFFFFF" />\n</shape>\n')
BTN = ('<?xml version="1.0" encoding="utf-8"?>\n<shape ' + NS + ' android:shape="rectangle">\n'
  '    <solid android:color="#2234D399" />\n    <corners android:radius="12dp" />\n'
  '    <stroke android:width="1dp" android:color="#8034D399" />\n</shape>\n')

res = os.path.join(MAIN, 'res')
wr(os.path.join(res, 'layout', 'hm_card_small.xml'), SMALL)
wr(os.path.join(res, 'layout', 'hm_card_big.xml'), BIG)
wr(os.path.join(res, 'drawable', 'hm_card_bg.xml'), BG)
wr(os.path.join(res, 'drawable', 'hm_card_btn.xml'), BTN)
wr(os.path.join(pdir, 'HabitCard.java'), HABIT_CARD.replace('__PKG__', PKG))
print('✔ كُتبت HabitCard.java + layouts + drawables')

t = rd(core)
if 'HabitCard.show(c)' not in t:
    n = t.count('static void showCard(Context c) {')
    if n != 1: die('تعذّر إيجاد showCard في HabitNotifCore.java')
    t = t.replace('static void showCard(Context c) {',
                  'static void showCard(Context c) {\n        HabitCard.show(c);\n    }\n\n    @SuppressLint("MissingPermission")\n    static void showCardLegacy(Context c) {', 1)
if 'HabitCard.pushDone' not in t:
    t, k = re.subn(r'(found\s*=\s*true;)(\s*)(continue;)', r'\1\2if (done) HabitCard.pushDone(card, o);\2\3', t, count=1)
    if k != 1: die('تعذّر تعديل applyCardDelta')
    t = t.replace('card.put("next", nn);', 'card.put("next", nn);\n            card.remove("headline");\n            card.remove("color");\n            card.remove("tone");', 1)
wr(core, t)
print('✔ HabitNotifCore.showCard → HabitCard.show')
print('تم. ✅')
