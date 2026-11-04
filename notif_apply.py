#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
notif_card_apply.py (v3) — بطاقة شاشة القفل الذكية والملوّنة.
نفس مكانه في main.yml بعد notif_apply.py (آمن للتكرار):
    python3 notif_apply.py android
    python3 notif_card_apply.py android

الجديد في v3 عن v2:
  • الشكل المصغّر (اللي بيظهر على شاشة القفل) بقى فيه حلقة + عنوان + شريط مقاطع ملوّن، مش بس نص
  • شريط لون علوي بلون الحالة + حلقة بتدرّج وقرص شفاف داخلها
  • سطر مقارنة ذكي بمتوسط أسبوعك: «فوق متوسطك بـ 12%» / «فاضل 18% وتعدّيه»
  • خط متوسط الأسبوع منقّط داخل الرسم البياني + اليوم بلون الحالة
  • سطر ختامي أذكى: متأخر ⚠️ / قريب ⏳ / ضغط آخر اليوم 🌙 / يوم مثالي 🏆
  • «＋ N عادات أخرى» لو العادات المتبقية أكتر من 3
  • زر «📱 فتح» بجانب «⏭ تخطي» + 5 حالات لونية (رمادي/برتقالي/أصفر/أخضر/ذهبي)
مفيش تغيير في index.html ولا HabitNotifCore: نفس البيانات (card) ونفس الـ API.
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
import android.graphics.DashPathEffect;
import android.graphics.Paint;
import android.graphics.RectF;
import android.graphics.SweepGradient;
import android.graphics.Typeface;
import android.view.View;
import android.widget.RemoteViews;
import androidx.core.app.NotificationCompat;
import androidx.core.app.NotificationManagerCompat;
import java.util.Calendar;
import org.json.JSONArray;
import org.json.JSONObject;

/** بطاقة شاشة القفل v3: حلقة + شريط مقاطع + أسبوع + مقارنة ذكية + الجاي الآن بأزرار «تم»، كلها بلون الحالة */
public class HabitCard {
    static final int[] ROW = {R.id.hc_r1, R.id.hc_r2, R.id.hc_r3};
    static final int[] TM = {R.id.hc_t1, R.id.hc_t2, R.id.hc_t3};
    static final int[] NM = {R.id.hc_n1, R.id.hc_n2, R.id.hc_n3};
    static final int[] BT = {R.id.hc_b1, R.id.hc_b2, R.id.hc_b3};
    static final int GOOD = 0xFF34D399, AMBER = 0xFFFBBF24, ORANGE = 0xFFF97316, GRAY = 0xFF64748B, GOLD = 0xFFFACC15;
    static final int TRACK = 0x33FFFFFF, MUTED = 0xFF9FB0CC;
    static final String[] DAYS = {"", "ح", "ن", "ث", "ر", "خ", "ج", "س"}; // Calendar.DAY_OF_WEEK: 1=الأحد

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

    static String toneKey(JSONObject card, int pct, int due) {
        if (due <= 0) return "idle";
        return pct >= 100 ? "done" : pct >= 60 ? "good" : pct >= 30 ? "mid" : "low";
    }

    static int toneColor(String k) {
        switch (k) {
            case "done": return GOLD;
            case "good": return GOOD;
            case "mid": return AMBER;
            case "low": return ORANGE;
            default: return GRAY;
        }
    }

    static int mins(String t) {
        try {
            String[] p = t.split(":");
            return Integer.parseInt(p[0].trim()) * 60 + Integer.parseInt(p[1].trim());
        } catch (Exception e) {
            return -1;
        }
    }

    static String dur(int m) {
        if (m < 60) return m + " د";
        int h = m / 60, r = m % 60;
        return r == 0 ? h + " س" : h + " س " + r + " د";
    }

    static Bitmap ring(float d, int pct, int col) {
        int px = Math.round(54 * d);
        Bitmap b = Bitmap.createBitmap(px, px, Bitmap.Config.ARGB_8888);
        Canvas cv = new Canvas(b);
        float sw = 6.5f * d, in = sw / 2f + 1;
        RectF r = new RectF(in, in, px - in, px - in);
        Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);
        p.setColor((col & 0x00FFFFFF) | 0x18000000);
        cv.drawCircle(px / 2f, px / 2f, px / 2f - sw, p);
        p.setStyle(Paint.Style.STROKE);
        p.setStrokeWidth(sw);
        p.setStrokeCap(Paint.Cap.ROUND);
        p.setColor(TRACK);
        cv.drawArc(r, 0, 360, false, p);
        if (pct > 0) {
            float f = Math.min(100, pct) / 100f, ff = Math.max(0.03f, Math.min(0.999f, f));
            cv.save();
            cv.rotate(-90, px / 2f, px / 2f);
            p.setShader(new SweepGradient(px / 2f, px / 2f, new int[]{(col & 0x00FFFFFF) | 0x88000000, col, col}, new float[]{0f, ff, 1f}));
            cv.drawArc(r, 0, 360f * f, false, p);
            cv.restore();
            p.setShader(null);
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
            if (due > 0 && done > 0) {
                float fw = Math.max(h, w * Math.min(done, due) / (float) due);
                p.setColor(col);
                cv.drawRoundRect(new RectF(w - fw, 0, w, h), rad, rad, p);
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

    /** رسم آخر 7 أيام: اليوم في أقصى اليمين + خط متوسط الأسبوع المنقّط */
    static Bitmap week(float d, JSONArray w, int col, int avg) {
        int W = Math.round(340 * d), H = Math.round(54 * d);
        Bitmap b = Bitmap.createBitmap(W, H, Bitmap.Config.ARGB_8888);
        Canvas cv = new Canvas(b);
        Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);
        Paint t = new Paint(Paint.ANTI_ALIAS_FLAG);
        t.setTextAlign(Paint.Align.CENTER);
        t.setTextSize(10 * d);
        int n = 7;
        float gap = 10 * d, cw = (W - gap * (n - 1)) / n, lab = 14 * d, maxH = H - lab - 2 * d;
        Calendar cal = Calendar.getInstance();
        for (int k = 0; k < n; k++) { // k=0 اليوم (يمين) … k=6 قبل 6 أيام (يسار)
            int idx = w.length() - 1 - k;
            int v = idx >= 0 ? w.optInt(idx, -1) : -1;
            float left = W - k * (cw + gap) - cw;
            RectF track = new RectF(left, 0, left + cw, maxH);
            p.setColor(0x14FFFFFF);
            cv.drawRoundRect(track, cw / 2.5f, cw / 2.5f, p);
            if (v > 0) {
                float hh = Math.max(cw * 0.7f, maxH * Math.min(100, v) / 100f);
                p.setColor(v >= 60 ? GOOD : v >= 30 ? AMBER : ORANGE);
                if (k == 0) p.setColor(col);
                cv.drawRoundRect(new RectF(left, maxH - hh, left + cw, maxH), cw / 2.5f, cw / 2.5f, p);
            }
            Calendar c2 = (Calendar) cal.clone();
            c2.add(Calendar.DAY_OF_YEAR, -k);
            t.setColor(k == 0 ? Color.WHITE : MUTED);
            t.setTypeface(k == 0 ? Typeface.DEFAULT_BOLD : Typeface.DEFAULT);
            cv.drawText(DAYS[c2.get(Calendar.DAY_OF_WEEK)], left + cw / 2f, H - 2 * d, t);
        }
        if (avg > 0) {
            Paint l = new Paint(Paint.ANTI_ALIAS_FLAG);
            l.setStyle(Paint.Style.STROKE);
            l.setStrokeWidth(1.2f * d);
            l.setColor(0xAAFFFFFF);
            l.setPathEffect(new DashPathEffect(new float[]{4 * d, 4 * d}, 0));
            float y = maxH - maxH * Math.min(100, avg) / 100f;
            cv.drawLine(0, y, W, y, l);
        }
        return b;
    }

    static void head(RemoteViews v, Bitmap ring, String head, String sub) {
        v.setImageViewBitmap(R.id.hc_ring, ring);
        v.setTextViewText(R.id.hc_head, head);
        v.setTextViewText(R.id.hc_sub, sub);
    }

    static int res(Context c, String type, String name) {
        return c.getResources().getIdentifier(name, type, c.getPackageName());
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
            int pct = Math.round(100f * dn / due), left = Math.max(0, due - dn);
            String tn = toneKey(card, pct, due);
            int col = toneColor(tn);
            boolean all = dn >= due;
            Calendar now = Calendar.getInstance();
            int hour = now.get(Calendar.HOUR_OF_DAY);
            int nowM = hour * 60 + now.get(Calendar.MINUTE);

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

            JSONArray next = card.optJSONArray("next"), dl = card.optJSONArray("doneList"), wkb = card.optJSONArray("wkb");
            String date = card.optString("date");

            // ===== السطر الذكي =====
            String foot;
            String overdueName = null;
            int soonM = Integer.MAX_VALUE;
            String soonName = null;
            if (!all && next != null) {
                for (int i = 0; i < next.length(); i++) {
                    JSONObject o = next.optJSONObject(i);
                    if (o == null) continue;
                    int m = mins(o.optString("t"));
                    if (m < 0) continue;
                    if (m < nowM) { if (overdueName == null) overdueName = o.optString("name"); }
                    else if (m < soonM) { soonM = m; soonName = o.optString("name"); }
                }
            }
            if (all) foot = "🌙 خلصت اليوم — حافظ على نفس الروتين بكرة";
            else if (overdueName != null) foot = "⚠️ فات ميعاد «" + overdueName + "» — سجّلها دلوقتي";
            else if (soonName != null) foot = "⏳ «" + soonName + "» بعد " + dur(soonM - nowM);
            else if (hour >= 21) foot = "🌙 فاضل " + left + " قبل ما اليوم يخلص — خطوة صغيرة تكفي";
            else foot = "✨ ابدأ بأسهل عادة — خطوة صغيرة تكفي";

            // ===== مقارنة بمتوسط الأسبوع =====
            String trend = null;
            int trCol = MUTED;
            if (wk > 0) {
                int df = pct - wk;
                if (all) { trend = "🏅 يوم كامل — متوسط أسبوعك " + wk + "%"; trCol = GOLD; }
                else if (df > 0) { trend = "🚀 فوق متوسط أسبوعك (" + wk + "%) بـ " + df + "%"; trCol = GOOD; }
                else if (df < 0) { trend = "📈 متوسط أسبوعك " + wk + "% — فاضل " + (-df) + "% وتعدّيه"; trCol = AMBER; }
                else { trend = "═ زي متوسط أسبوعك (" + wk + "%)"; trCol = MUTED; }
            }

            int bgRes = res(c, "drawable", "hm_card_bg_" + tn), btRes = res(c, "drawable", "hm_card_btn_" + tn);
            Bitmap ring = ring(d, pct, col);
            Bitmap bar = bar(d, dn, due, col);

            // ===== الشكل المصغّر (شاشة القفل) =====
            RemoteViews small = new RemoteViews(c.getPackageName(), R.layout.hm_card_small);
            head(small, ring, head, sub.toString() + (soonName != null && !all ? "  •  ⏳ " + dur(soonM - nowM) : ""));
            small.setImageViewBitmap(R.id.hc_bar, bar);
            if (bgRes != 0) small.setInt(R.id.hc_root, "setBackgroundResource", bgRes);

            // ===== الشكل الموسّع =====
            RemoteViews big = new RemoteViews(c.getPackageName(), R.layout.hm_card_big);
            head(big, ring, head, sub.toString());
            if (bgRes != 0) big.setInt(R.id.hc_root, "setBackgroundResource", bgRes);
            big.setInt(R.id.hc_acc, "setBackgroundColor", col);
            big.setImageViewBitmap(R.id.hc_bar, bar);
            if (trend != null) {
                big.setViewVisibility(R.id.hc_tr, View.VISIBLE);
                big.setTextViewText(R.id.hc_tr, trend);
                big.setTextColor(R.id.hc_tr, trCol);
            } else {
                big.setViewVisibility(R.id.hc_tr, View.GONE);
            }
            big.setTextViewText(R.id.hc_lbl, all ? "✓ أنجزتها اليوم" : "الجاي الآن");
            big.setTextColor(R.id.hc_lbl, col);
            if (wkb != null && wkb.length() > 0) {
                big.setViewVisibility(R.id.hc_wk, View.VISIBLE);
                big.setImageViewBitmap(R.id.hc_wk, week(d, wkb, col, wk));
            } else {
                big.setViewVisibility(R.id.hc_wk, View.GONE);
            }
            big.setTextViewText(R.id.hc_ft, foot);
            big.setTextColor(R.id.hc_ft, overdueName != null && !all ? ORANGE : MUTED);

            JSONObject first = null;
            int shown = 0;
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
                    big.setViewVisibility(ROW[i], View.VISIBLE);
                    big.setViewVisibility(TM[i], View.GONE);
                    big.setViewVisibility(BT[i], View.GONE);
                    big.setTextViewText(NM[i], names.toString());
                } else if (o == null) {
                    big.setViewVisibility(ROW[i], View.GONE);
                } else {
                    if (first == null) first = o;
                    shown++;
                    String t = o.optString("t"), hid = o.optString("id");
                    String id = "card|" + hid + "|" + date;
                    boolean late = t.length() > 0 && mins(t) >= 0 && mins(t) < nowM;
                    big.setViewVisibility(ROW[i], View.VISIBLE);
                    big.setViewVisibility(BT[i], View.VISIBLE);
                    big.setTextViewText(NM[i], o.optString("name"));
                    big.setViewVisibility(TM[i], t.length() > 0 ? View.VISIBLE : View.GONE);
                    big.setTextViewText(TM[i], late ? "⏰ " + t : t);
                    big.setTextColor(TM[i], late ? ORANGE : AMBER);
                    big.setTextColor(BT[i], col);
                    if (btRes != 0) big.setInt(BT[i], "setBackgroundResource", btRes);
                    big.setOnClickPendingIntent(BT[i], HabitNotifCore.bc(c,
                            HabitNotifCore.mk(c, HabitNotifCore.A_DONE, id, hid, date, "", "", HabitNotifCore.CARD_ID), "D" + id));
                }
            }
            int more = all ? 0 : left - shown;
            if (more > 0) {
                big.setViewVisibility(R.id.hc_more, View.VISIBLE);
                big.setTextViewText(R.id.hc_more, "＋ " + more + " عادات أخرى — افتح التطبيق");
            } else {
                big.setViewVisibility(R.id.hc_more, View.GONE);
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
            if (openPi != null) b.addAction(0, "📱 فتح", openPi);
            nm.notify(HabitNotifCore.CARD_ID, b.build());
        } catch (Exception ignored) {
        }
    }
}
'''

NS = 'xmlns:android="http://schemas.android.com/apk/res/android"'
HEAD = '''<ImageView android:id="@+id/hc_ring" android:layout_width="54dp" android:layout_height="54dp" android:scaleType="fitCenter" />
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
  '    android:orientation="vertical" android:layoutDirection="rtl"\n'
  '    android:paddingStart="10dp" android:paddingEnd="10dp" android:paddingTop="8dp" android:paddingBottom="9dp"\n'
  '    android:background="@drawable/hm_card_bg_mid">\n'
  '    <LinearLayout android:layout_width="match_parent" android:layout_height="wrap_content"\n'
  '        android:orientation="horizontal" android:gravity="center_vertical">\n        ' + HEAD + '\n    </LinearLayout>\n'
  '    <ImageView android:id="@+id/hc_bar" android:layout_width="match_parent" android:layout_height="6dp"\n'
  '        android:layout_marginTop="8dp" android:scaleType="fitXY" />\n'
  '</LinearLayout>\n')

rows = ''
for i in (1, 2, 3):
    rows += ('    <LinearLayout android:id="@+id/hc_r%d" android:layout_width="match_parent" android:layout_height="36dp"\n'
      '        android:orientation="horizontal" android:gravity="center_vertical" android:layoutDirection="rtl" android:visibility="gone">\n'
      '        <TextView android:id="@+id/hc_t%d" android:layout_width="wrap_content" android:layout_height="wrap_content"\n'
      '            android:layout_marginEnd="8dp" android:textColor="#FBBF24" android:textSize="11.5sp" android:textStyle="bold" />\n'
      '        <TextView android:id="@+id/hc_n%d" android:layout_width="0dp" android:layout_height="wrap_content" android:layout_weight="1"\n'
      '            android:gravity="start" android:singleLine="true" android:ellipsize="end" android:textColor="#E8F0FF" android:textSize="13sp" />\n'
      '        <TextView android:id="@+id/hc_b%d" android:layout_width="wrap_content" android:layout_height="wrap_content"\n'
      '            android:paddingStart="14dp" android:paddingEnd="14dp" android:paddingTop="6dp" android:paddingBottom="6dp"\n'
      '            android:text="✓ تم" android:textColor="#34D399" android:textSize="12sp" android:textStyle="bold"\n'
      '            android:background="@drawable/hm_card_btn_good" />\n    </LinearLayout>\n' % (i, i, i, i))

BIG = ('<?xml version="1.0" encoding="utf-8"?>\n<LinearLayout ' + NS + '\n'
  '    android:id="@+id/hc_root" android:layout_width="match_parent" android:layout_height="wrap_content"\n'
  '    android:orientation="vertical" android:layoutDirection="rtl"\n'
  '    android:background="@drawable/hm_card_bg_mid">\n'
  '    <View android:id="@+id/hc_acc" android:layout_width="match_parent" android:layout_height="3dp" android:background="#FBBF24" />\n'
  '    <LinearLayout android:layout_width="match_parent" android:layout_height="wrap_content"\n'
  '        android:orientation="vertical" android:padding="12dp">\n'
  '    <LinearLayout android:layout_width="match_parent" android:layout_height="wrap_content"\n'
  '        android:orientation="horizontal" android:gravity="center_vertical">\n        ' + HEAD + '\n    </LinearLayout>\n'
  '    <ImageView android:id="@+id/hc_bar" android:layout_width="match_parent" android:layout_height="8dp"\n'
  '        android:layout_marginTop="10dp" android:scaleType="fitXY" />\n'
  '    <TextView android:id="@+id/hc_tr" android:layout_width="match_parent" android:layout_height="wrap_content"\n'
  '        android:layout_marginTop="8dp" android:gravity="start" android:singleLine="true" android:ellipsize="end"\n'
  '        android:textColor="#9FB0CC" android:textSize="11.5sp" android:textStyle="bold" android:visibility="gone" />\n'
  '    <ImageView android:id="@+id/hc_wk" android:layout_width="match_parent" android:layout_height="wrap_content"\n'
  '        android:layout_marginTop="8dp" android:adjustViewBounds="true" android:scaleType="fitCenter" android:visibility="gone" />\n'
  '    <TextView android:id="@+id/hc_lbl" android:layout_width="match_parent" android:layout_height="wrap_content"\n'
  '        android:layout_marginTop="8dp" android:gravity="start" android:textColor="#9FB0CC" android:textSize="11sp" android:textStyle="bold" />\n'
  + rows +
  '    <TextView android:id="@+id/hc_more" android:layout_width="match_parent" android:layout_height="wrap_content"\n'
  '        android:layout_marginTop="2dp" android:gravity="start" android:singleLine="true" android:ellipsize="end"\n'
  '        android:textColor="#9FB0CC" android:textSize="11.5sp" android:visibility="gone" />\n'
  '    <TextView android:id="@+id/hc_ft" android:layout_width="match_parent" android:layout_height="wrap_content"\n'
  '        android:layout_marginTop="6dp" android:gravity="start" android:singleLine="true" android:ellipsize="end"\n'
  '        android:textColor="#9FB0CC" android:textSize="11.5sp" />\n'
  '    </LinearLayout>\n'
  '</LinearLayout>\n')

# ===== ألوان الحالات =====
TONES = {
    'idle': (0x64, 0x74, 0x8B),
    'low':  (0xF9, 0x73, 0x16),
    'mid':  (0xFB, 0xBF, 0x24),
    'good': (0x34, 0xD3, 0x99),
    'done': (0xFA, 0xCC, 0x15),
}
BASE_A, BASE_B = (0x0A, 0x12, 0x22), (0x14, 0x30, 0x50)

def mix(a, b, t):
    return tuple(round(a[i] + (b[i] - a[i]) * t) for i in range(3))
def hx(c, a=0xFF):
    return '#%02X%02X%02X%02X' % (a, c[0], c[1], c[2])

def bg(c):
    return ('<?xml version="1.0" encoding="utf-8"?>\n<shape ' + NS + ' android:shape="rectangle">\n'
            '    <gradient android:angle="315" android:startColor="' + hx(mix(BASE_A, c, 0.10)) + '" android:endColor="' + hx(mix(BASE_B, c, 0.30)) + '" />\n'
            '    <corners android:radius="18dp" />\n    <stroke android:width="1.5dp" android:color="' + hx(c, 0x77) + '" />\n</shape>\n')

def btn(c):
    return ('<?xml version="1.0" encoding="utf-8"?>\n<shape ' + NS + ' android:shape="rectangle">\n'
            '    <solid android:color="' + hx(c, 0x26) + '" />\n    <corners android:radius="12dp" />\n'
            '    <stroke android:width="1dp" android:color="' + hx(c, 0xAA) + '" />\n</shape>\n')

res = os.path.join(MAIN, 'res')
wr(os.path.join(res, 'layout', 'hm_card_small.xml'), SMALL)
wr(os.path.join(res, 'layout', 'hm_card_big.xml'), BIG)
for k, c in TONES.items():
    wr(os.path.join(res, 'drawable', 'hm_card_bg_%s.xml' % k), bg(c))
    wr(os.path.join(res, 'drawable', 'hm_card_btn_%s.xml' % k), btn(c))
wr(os.path.join(pdir, 'HabitCard.java'), HABIT_CARD.replace('__PKG__', PKG))
print('✔ كُتبت HabitCard.java (v3) + layouts + 5 حالات لونية')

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
