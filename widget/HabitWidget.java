package com.habitmentality.app;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.Paint;
import android.graphics.Path;
import android.net.Uri;
import android.os.Bundle;
import android.text.SpannableString;
import android.text.Spanned;
import android.text.style.StrikethroughSpan;
import android.widget.RemoteViews;
import org.json.JSONArray;
import org.json.JSONObject;
import java.util.Calendar;
import java.util.Locale;

/**
 * الودجت التفاعلي (أنشطة اليوم / قائمة العادات / لوحة اليوم).
 * kind: 0 = أنشطة اليوم، 1 = قائمة العادات، 2 = لوحة اليوم
 * كل صف فيه ✓ (تمت) و ✗ (لم تُنفَّذ) ؛ الضغط تاني على نفس الزرار بيرجّع العادة "متبقية" ⏳
 */
public class HabitWidget extends AppWidgetProvider {

    static final String ACT = "com.habitmentality.app.HM_SET";
    static final int MAXR = 8;
    static final int[] WK = {R.id.wk0, R.id.wk1, R.id.wk2, R.id.wk3, R.id.wk4, R.id.wk5, R.id.wk6};
    static final int[] MR = {R.id.mr0, R.id.mr1, R.id.mr2, R.id.mr3, R.id.mr4, R.id.mr5};
    static final int[][] MC = {
        {R.id.m0_0, R.id.m0_1, R.id.m0_2, R.id.m0_3, R.id.m0_4, R.id.m0_5, R.id.m0_6},
        {R.id.m1_0, R.id.m1_1, R.id.m1_2, R.id.m1_3, R.id.m1_4, R.id.m1_5, R.id.m1_6},
        {R.id.m2_0, R.id.m2_1, R.id.m2_2, R.id.m2_3, R.id.m2_4, R.id.m2_5, R.id.m2_6},
        {R.id.m3_0, R.id.m3_1, R.id.m3_2, R.id.m3_3, R.id.m3_4, R.id.m3_5, R.id.m3_6},
        {R.id.m4_0, R.id.m4_1, R.id.m4_2, R.id.m4_3, R.id.m4_4, R.id.m4_5, R.id.m4_6},
        {R.id.m5_0, R.id.m5_1, R.id.m5_2, R.id.m5_3, R.id.m5_4, R.id.m5_5, R.id.m5_6}};
    static final int[] RW = {R.id.r1, R.id.r2, R.id.r3, R.id.r4, R.id.r5, R.id.r6, R.id.r7, R.id.r8};
    static final int[] RBG = {R.id.r1_bg, R.id.r2_bg, R.id.r3_bg, R.id.r4_bg, R.id.r5_bg, R.id.r6_bg, R.id.r7_bg, R.id.r8_bg};
    static final int[] RF = {R.id.r1_f, R.id.r2_f, R.id.r3_f, R.id.r4_f, R.id.r5_f, R.id.r6_f, R.id.r7_f, R.id.r8_f};
    static final int[] RD = {R.id.r1_d, R.id.r2_d, R.id.r3_d, R.id.r4_d, R.id.r5_d, R.id.r6_d, R.id.r7_d, R.id.r8_d};
    static final int[] RN = {R.id.r1_n, R.id.r2_n, R.id.r3_n, R.id.r4_n, R.id.r5_n, R.id.r6_n, R.id.r7_n, R.id.r8_n};
    static final int[] RT = {R.id.r1_t, R.id.r2_t, R.id.r3_t, R.id.r4_t, R.id.r5_t, R.id.r6_t, R.id.r7_t, R.id.r8_t};
    static final int[] RI = {R.id.r1_i, R.id.r2_i, R.id.r3_i, R.id.r4_i, R.id.r5_i, R.id.r6_i, R.id.r7_i, R.id.r8_i};

    @Override
    public void onUpdate(Context c, AppWidgetManager m, int[] ids) {
        for (int id : ids) push(c, m, id, 0);
    }

    @Override
    public void onAppWidgetOptionsChanged(Context c, AppWidgetManager m, int id, Bundle o) {
        push(c, m, id, 0);
    }

    @Override
    public void onReceive(Context c, Intent i) {
        if (i != null && ACT.equals(i.getAction())) {
            act(c, i.getIntExtra("i", -1), i.getIntExtra("t", 0));
            return;
        }
        super.onReceive(c, i);
    }

    static void refreshAll(Context c) {
        try {
            AppWidgetManager m = AppWidgetManager.getInstance(c);
            int[] ids = m.getAppWidgetIds(new ComponentName(c, HabitWidget.class));
            if (ids != null) for (int id : ids) push(c, m, id, 0);
        } catch (Exception ignored) { }
    }

    // ---------- تسجيل العادة من الودجت ----------
    static void act(Context c, int idx, int target) {
        try {
            SharedPreferences sp = c.getSharedPreferences("hm_widget", Context.MODE_PRIVATE);
            JSONObject o = new JSONObject(sp.getString("data", "{}"));
            String today = new java.text.SimpleDateFormat("yyyy-MM-dd", java.util.Locale.US).format(new java.util.Date());
            if (!today.equals(o.optString("d"))) return;
            JSONArray l = o.optJSONArray("list");
            if (l == null || idx < 0 || idx >= l.length()) return;
            JSONArray r = l.optJSONArray(idx);
            if (r == null || r.length() < 3) return; // محتاج نسخة التطبيق الجديدة (فيها id)
            int cur = r.optInt(1);
            int t = cur == target ? 0 : target;
            r.put(1, t);
            int done = Math.max(0, o.optInt("done") + (t == 1 ? 1 : 0) - (cur == 1 ? 1 : 0));
            int due = o.optInt("due");
            int pct = due > 0 ? Math.round(100f * done / due) : 0;
            o.put("done", done);
            o.put("pct", pct);
            JSONArray wk = o.optJSONArray("wk");
            if (wk != null && wk.length() > 0) wk.put(wk.length() - 1, pct);
            JSONArray mo = o.optJSONArray("mo");
            int day = Calendar.getInstance().get(Calendar.DAY_OF_MONTH);
            if (mo != null && day - 1 < mo.length()) mo.put(day - 1, pct);

            JSONArray q = new JSONArray(sp.getString("q", "[]"));
            JSONArray nq = new JSONArray();
            String sid = String.valueOf(r.opt(2));
            for (int k = 0; k < q.length(); k++) {
                JSONObject e = q.optJSONObject(k);
                if (e != null && !sid.equals(String.valueOf(e.opt("id")))) nq.put(e);
            }
            JSONObject e = new JSONObject();
            e.put("id", r.opt(2));
            e.put("s", t);
            e.put("d", o.optString("d"));
            nq.put(e);
            sp.edit().putString("data", o.toString()).putString("q", nq.toString()).apply();
            HmWidgets.refreshAll(c);
        } catch (Exception ignored) { }
    }

    // ---------- بناء الودجت ----------
    static boolean push(Context c, AppWidgetManager m, int id, int kind) {
        try {
            Bundle o = m.getAppWidgetOptions(id);
            int wdp = Math.max(120, o.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, 250));
            int hdp = Math.max(60, o.getInt(AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT, 110));
            m.updateAppWidget(id, kind >= 3 ? buildTrend(c, kind, wdp, hdp) : build(c, kind, wdp, hdp));
            return true;
        } catch (Throwable t) {
            return false;
        }
    }

    static PendingIntent openApp(Context c) {
        Intent li = c.getPackageManager().getLaunchIntentForPackage(c.getPackageName());
        if (li == null) return null;
        return PendingIntent.getActivity(c, 0, li, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    static PendingIntent setIntent(Context c, int idx, int t) {
        Intent i = new Intent(c, HabitWidget.class);
        i.setAction(ACT);
        i.setData(Uri.parse("hm://set/" + idx + "/" + t));
        i.putExtra("i", idx);
        i.putExtra("t", t);
        return PendingIntent.getBroadcast(c, idx * 4 + t, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    static Bitmap btn(boolean done, boolean on, int px, float dn) {
        Bitmap b = Bitmap.createBitmap(px, px, Bitmap.Config.ARGB_8888);
        Canvas c = new Canvas(b);
        float cx = px / 2f, r = px / 2f - 1.6f * dn;
        if (on) {
            if (done) HmWidgets.check(c, cx, cx, r, dn); else HmWidgets.cross(c, cx, cx, r, dn, false);
        } else {
            int tone = done ? HmWidgets.GOOD : HmWidgets.BAD;
            Paint s = HmWidgets.P(HmWidgets.al(tone, 0xC0));
            s.setStyle(Paint.Style.STROKE);
            s.setStrokeWidth(1.6f * dn);
            s.setStrokeCap(Paint.Cap.ROUND);
            s.setStrokeJoin(Paint.Join.ROUND);
            c.drawCircle(cx, cx, r, s);
            if (done) {
                Path t = new Path();
                t.moveTo(cx - r * 0.40f, cx + r * 0.02f);
                t.lineTo(cx - r * 0.08f, cx + r * 0.34f);
                t.lineTo(cx + r * 0.42f, cx - r * 0.30f);
                c.drawPath(t, s);
            } else {
                float k = r * 0.36f;
                c.drawLine(cx - k, cx - k, cx + k, cx + k, s);
                c.drawLine(cx + k, cx - k, cx - k, cx + k, s);
            }
        }
        return b;
    }

    static Bitmap icon(int st, int px, float dn) {
        Bitmap b = Bitmap.createBitmap(px, px, Bitmap.Config.ARGB_8888);
        Canvas c = new Canvas(b);
        float cx = px / 2f, r = px / 2f - 1.2f * dn;
        if (st == 1) HmWidgets.check(c, cx, cx, r, dn);
        else if (st == 2) HmWidgets.cross(c, cx, cx, r, dn, false);
        else HmWidgets.hourglass(c, cx, cx, r, dn);
        return b;
    }

    static Bitmap rowBg(int st, int w, int h, float dn) {
        Bitmap b = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888);
        Canvas c = new Canvas(b);
        int tone = st == 1 ? HmWidgets.GOOD : (st == 2 ? HmWidgets.BAD : HmWidgets.MID);
        HmWidgets.rr(c, dn, dn, w - dn, h - dn, 11 * dn, HmWidgets.al(tone, 0x1E), HmWidgets.al(tone, 0x55), dn);
        return b;
    }

    static RemoteViews build(Context c, int kind, int wdp, int hdp) {
        RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.habit_widget);
        HmWidgets.Data d = HmWidgets.load(c);
        float dn = c.getResources().getDisplayMetrics().density;
        int cw = (int) ((wdp - 16) * dn);
        boolean big = kind == 2;
        int headDp = big ? 106 : 36;

        if (big) {
            Bitmap hb = Bitmap.createBitmap(cw, (int) (headDp * dn), Bitmap.Config.ARGB_8888);
            HmWidgets.drawDashHead(new Canvas(hb), hb.getWidth(), hb.getHeight(), d, dn);
            v.setImageViewBitmap(R.id.w_head_b, hb);
            v.setViewVisibility(R.id.w_head_b, android.view.View.VISIBLE);
            v.setViewVisibility(R.id.w_head_s, android.view.View.GONE);
        } else {
            Bitmap hb = Bitmap.createBitmap(cw, (int) (headDp * dn), Bitmap.Config.ARGB_8888);
            HmWidgets.drawHeadSmall(new Canvas(hb), hb.getWidth(), hb.getHeight(), d, dn, kind == 1 ? "قائمة العادات" : "أنشطة اليوم");
            v.setImageViewBitmap(R.id.w_head_s, hb);
            v.setViewVisibility(R.id.w_head_s, android.view.View.VISIBLE);
            v.setViewVisibility(R.id.w_head_b, android.view.View.GONE);
        }

        int total = d.fresh ? d.names.length : 0;
        float avail = hdp - 16 - headDp - 3;
        int rows = Math.min(Math.min(total, MAXR), (int) (avail / 37f));
        boolean more = total > rows;
        if (more) rows = Math.min(rows, (int) ((avail - 15) / 37f));
        if (rows < 0) rows = 0;
        more = total > rows && rows > 0;

        v.setViewVisibility(R.id.w_empty, android.view.View.GONE);
        v.setViewVisibility(R.id.w_more, android.view.View.GONE);
        if (!d.fresh) {
            v.setTextViewText(R.id.w_empty, "افتح التطبيق لتحديث اليوم");
            v.setViewVisibility(R.id.w_empty, android.view.View.VISIBLE);
        } else if (total == 0) {
            v.setTextViewText(R.id.w_empty, "مفيش عادات مستحقة النهاردة 😌");
            v.setViewVisibility(R.id.w_empty, android.view.View.VISIBLE);
        }

        int[] ord = HmWidgets.order(d);
        int bw = cw, bh = (int) (34 * dn), bp = (int) (26 * dn), ip = (int) (22 * dn);
        Bitmap[] bgs = new Bitmap[3];
        Bitmap[] ics = new Bitmap[3];
        Bitmap doneOn = null, doneOff = null, failOn = null, failOff = null;
        if (rows > 0) {
            for (int s = 0; s < 3; s++) { bgs[s] = rowBg(s, bw, bh, dn); ics[s] = icon(s, ip, dn); }
            doneOn = btn(true, true, bp, dn); doneOff = btn(true, false, bp, dn);
            failOn = btn(false, true, bp, dn); failOff = btn(false, false, bp, dn);
        }
        for (int i = 0; i < MAXR; i++) {
            if (i >= rows) {
                v.setViewVisibility(RW[i], android.view.View.GONE);
                continue;
            }
            int idx = ord[i];
            int st = Math.max(0, Math.min(2, d.st[idx]));
            int tone = st == 1 ? HmWidgets.GOOD : (st == 2 ? HmWidgets.BAD : HmWidgets.MID);
            v.setViewVisibility(RW[i], android.view.View.VISIBLE);
            v.setImageViewBitmap(RBG[i], bgs[st]);
            v.setImageViewBitmap(RI[i], ics[st]);
            v.setImageViewBitmap(RD[i], st == 1 ? doneOn : doneOff);
            v.setImageViewBitmap(RF[i], st == 2 ? failOn : failOff);
            SpannableString nm = new SpannableString(d.names[idx]);
            if (st == 1) nm.setSpan(new StrikethroughSpan(), 0, nm.length(), Spanned.SPAN_EXCLUSIVE_EXCLUSIVE);
            v.setTextViewText(RN[i], nm);
            v.setTextColor(RN[i], st == 1 ? HmWidgets.MUTED : HmWidgets.TEXT);
            v.setTextViewText(RT[i], st == 1 ? "تمت ✓" : (st == 2 ? "لم تُنفَّذ" : "متبقية"));
            v.setTextColor(RT[i], tone);
            v.setOnClickPendingIntent(RD[i], setIntent(c, idx, 1));
            v.setOnClickPendingIntent(RF[i], setIntent(c, idx, 2));
        }
        if (more) {
            v.setTextViewText(R.id.w_more, "+" + (total - rows) + " عادات أخرى • كبّر الودجت لعرضها");
            v.setViewVisibility(R.id.w_more, android.view.View.VISIBLE);
        }

        PendingIntent open = openApp(c);
        if (open != null) {
            v.setOnClickPendingIntent(R.id.w_root, open);
            v.setOnClickPendingIntent(R.id.w_head_s, open);
            v.setOnClickPendingIntent(R.id.w_head_b, open);
        }
        return v;
    }

    // ---------- فتح يوم معيّن في التطبيق ----------
    static PendingIntent goDay(Context c, String date) {
        Intent li = c.getPackageManager().getLaunchIntentForPackage(c.getPackageName());
        if (li == null) return null;
        li.putExtra("hm_go", date);
        int rc;
        try { rc = Integer.parseInt(date.replace("-", "")); } catch (Exception e) { rc = 1; }
        return PendingIntent.getActivity(c, rc, li, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    static String ymd(Calendar cal) {
        return String.format(Locale.US, "%04d-%02d-%02d", cal.get(Calendar.YEAR), cal.get(Calendar.MONTH) + 1, cal.get(Calendar.DAY_OF_MONTH));
    }

    /** النظرة الأسبوعية (3) والتقويم الشهري (4): كل يوم بيتضغط عليه وبيفتح اليوم ده في التطبيق */
    static RemoteViews buildTrend(Context c, int kind, int wdp, int hdp) {
        RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.habit_widget);
        HmWidgets.Data d = HmWidgets.load(c);
        float dn = c.getResources().getDisplayMetrics().density;
        int cw = (int) ((wdp - 16) * dn);
        final int G = android.view.View.GONE;
        v.setViewVisibility(R.id.w_head_b, G);
        v.setViewVisibility(R.id.w_more, G);
        v.setViewVisibility(R.id.w_empty, G);
        v.setViewVisibility(R.id.w_week, G);
        v.setViewVisibility(R.id.w_month, G);
        v.setViewVisibility(R.id.w_mhead, G);
        for (int i = 0; i < MAXR; i++) v.setViewVisibility(RW[i], G);
        v.setViewVisibility(R.id.w_head_s, android.view.View.VISIBLE);

        PendingIntent open = openApp(c);
        if (open != null) {
            v.setOnClickPendingIntent(R.id.w_root, open);
            v.setOnClickPendingIntent(R.id.w_head_s, open);
        }
        boolean week = kind == 3;
        int len = week ? d.wk.length : d.mo.length;
        Bitmap hb = Bitmap.createBitmap(cw, (int) (36 * dn), Bitmap.Config.ARGB_8888);
        Canvas hc = new Canvas(hb);
        if (len == 0) {
            HmWidgets.drawHeadTrend(hc, hb.getWidth(), hb.getHeight(), dn, week ? "نظرة أسبوعية" : "التقويم الشهري", 0, false, 0, "");
            v.setImageViewBitmap(R.id.w_head_s, hb);
            v.setTextViewText(R.id.w_empty, "افتح التطبيق لتحديث البيانات");
            v.setViewVisibility(R.id.w_empty, android.view.View.VISIBLE);
            return v;
        }
        Calendar base = HmWidgets.parse(d.d);

        if (week) {
            int n = Math.min(7, d.wk.length), sum = 0;
            for (int i = 0; i < n; i++) sum += d.wk[i];
            int avg = n == 0 ? 0 : Math.round(sum / (float) n);
            HmWidgets.drawHeadTrend(hc, hb.getWidth(), hb.getHeight(), dn, "نظرة أسبوعية", avg, d.hasPrev, d.pw, "عن الأسبوع الماضي");
            v.setImageViewBitmap(R.id.w_head_s, hb);
            v.setViewVisibility(R.id.w_week, android.view.View.VISIBLE);
            int colW = Math.max(1, cw / 7), colH = (int) (Math.max(40, hdp - 16 - 36 - 3) * dn);
            for (int i = 0; i < 7; i++) {
                if (i >= n) { v.setViewVisibility(WK[i], android.view.View.INVISIBLE); continue; }
                Calendar cal = (Calendar) base.clone();
                cal.add(Calendar.DAY_OF_MONTH, -(n - 1 - i));
                Bitmap b = Bitmap.createBitmap(colW, colH, Bitmap.Config.ARGB_8888);
                HmWidgets.drawWeekCol(new Canvas(b), colW, colH, d.wk[i], HmWidgets.DAYS[cal.get(Calendar.DAY_OF_WEEK) - 1], i == n - 1, dn);
                v.setViewVisibility(WK[i], android.view.View.VISIBLE);
                v.setImageViewBitmap(WK[i], b);
                PendingIntent pi = goDay(c, ymd(cal));
                if (pi != null) v.setOnClickPendingIntent(WK[i], pi);
            }
            return v;
        }

        // ---- شهري ----
        int y = base.get(Calendar.YEAR), mth = base.get(Calendar.MONTH), today = base.get(Calendar.DAY_OF_MONTH);
        int days = d.mo.length, sum = 0, cnt = 0;
        for (int i = 0; i < days; i++) if (d.mo[i] >= 0) { sum += d.mo[i]; cnt++; }
        int avg = cnt == 0 ? 0 : Math.round(sum / (float) cnt);
        HmWidgets.drawHeadTrend(hc, hb.getWidth(), hb.getHeight(), dn, "التقويم الشهري · " + HmWidgets.MONTHS[mth], avg, d.hasPrev, d.pm, "عن الشهر الماضي");
        v.setImageViewBitmap(R.id.w_head_s, hb);

        Calendar first = (Calendar) base.clone();
        first.set(Calendar.DAY_OF_MONTH, 1);
        int col0 = first.get(Calendar.DAY_OF_WEEK) % 7;
        int rows = (col0 + days + 6) / 7;
        Bitmap mh = Bitmap.createBitmap(cw, (int) (12 * dn), Bitmap.Config.ARGB_8888);
        HmWidgets.drawMonthHead(new Canvas(mh), mh.getWidth(), mh.getHeight(), dn);
        v.setImageViewBitmap(R.id.w_mhead, mh);
        v.setViewVisibility(R.id.w_mhead, android.view.View.VISIBLE);
        v.setViewVisibility(R.id.w_month, android.view.View.VISIBLE);
        int cellW = Math.max(1, cw / 7);
        int cellH = Math.max(1, (int) (Math.max(40, hdp - 16 - 36 - 12 - 6) * dn / rows));
        for (int r = 0; r < 6; r++) {
            if (r >= rows) { v.setViewVisibility(MR[r], G); continue; }
            v.setViewVisibility(MR[r], android.view.View.VISIBLE);
            for (int k = 0; k < 7; k++) {
                int day = r * 7 + k - col0 + 1;
                if (day < 1 || day > days) { v.setViewVisibility(MC[r][k], android.view.View.INVISIBLE); continue; }
                Bitmap b = Bitmap.createBitmap(cellW, cellH, Bitmap.Config.ARGB_8888);
                HmWidgets.drawMonthCell(new Canvas(b), cellW, cellH, day, d.mo[day - 1], day == today, dn);
                v.setViewVisibility(MC[r][k], android.view.View.VISIBLE);
                v.setImageViewBitmap(MC[r][k], b);
                PendingIntent pi = goDay(c, String.format(Locale.US, "%04d-%02d-%02d", y, mth + 1, day));
                if (pi != null) v.setOnClickPendingIntent(MC[r][k], pi);
            }
        }
        return v;
    }
}
