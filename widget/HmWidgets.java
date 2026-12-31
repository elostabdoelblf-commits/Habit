package com.habitmentality.app;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.SharedPreferences;
import android.content.Intent;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.LinearGradient;
import android.graphics.Paint;
import android.graphics.Path;
import android.graphics.RadialGradient;
import android.graphics.RectF;
import android.graphics.Shader;
import android.graphics.SweepGradient;
import android.graphics.Typeface;
import android.os.Build;
import android.os.Bundle;
import android.text.Layout;
import android.text.StaticLayout;
import android.text.TextDirectionHeuristics;
import android.text.TextPaint;
import android.text.TextUtils;
import android.widget.RemoteViews;
import org.json.JSONArray;
import org.json.JSONObject;
import java.text.SimpleDateFormat;
import java.util.Calendar;
import java.util.Date;
import java.util.Locale;

public class HmWidgets {

    static final int TEXT = 0xFFE8F0FF, MUTED = 0xFF9FB0CC, ACC = 0xFF3CC2BD;
    static final int GOOD = 0xFF34D399, MID = 0xFFFBBF24, BAD = 0xFFEF6F87, FIRE = 0xFFFB923C;
    static final int DARK = 0xFF06141F;
    static final String[] DAYS = {"أحد", "اثن", "ثلا", "أرب", "خمي", "جمع", "سبت"};
    static final String[] DAYS_FULL = {"الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"};
    static final String[] WK_HEAD = {"س", "ح", "ن", "ث", "ر", "خ", "ج"}; // الأسبوع يبدأ السبت
    static final String[] MONTHS = {"يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو",
            "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"};

    static class Data {
        boolean fresh;
        int done, due, pct, streak, pw, pm;
        boolean hasPrev;
        String d = "";
        String[] names = new String[0];
        boolean[] ok = new boolean[0];
        int[] st = new int[0];
        int[] wk = new int[0];
        int[] mo = new int[0];
    }

    static Data load(Context c) {
        Data x = new Data();
        try {
            String raw = c.getSharedPreferences("hm_widget", Context.MODE_PRIVATE).getString("data", "");
            if (raw == null || raw.length() < 3) return x;
            JSONObject o = new JSONObject(raw);
            x.d = o.optString("d");
            x.streak = o.optInt("streak");
            String today = new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(new Date());
            x.fresh = today.equals(x.d);
            x.done = o.optInt("done");
            x.due = o.optInt("due");
            x.pct = o.optInt("pct");
            x.pw = o.optInt("pw");
            x.pm = o.optInt("pm");
            x.hasPrev = o.has("pw");
            JSONArray l = o.optJSONArray("list");
            if (l != null) {
                x.names = new String[l.length()];
                x.ok = new boolean[l.length()];
                x.st = new int[l.length()];
                for (int i = 0; i < l.length(); i++) {
                    JSONArray r = l.optJSONArray(i);
                    x.names[i] = r == null ? "" : r.optString(0);
                    x.st[i] = r == null ? 0 : r.optInt(1);
                    x.ok[i] = x.st[i] == 1;
                }
            }
            JSONArray w = o.optJSONArray("wk");
            if (w != null) {
                x.wk = new int[w.length()];
                for (int i = 0; i < w.length(); i++) x.wk[i] = w.optInt(i);
            }
            JSONArray m = o.optJSONArray("mo");
            if (m != null) {
                x.mo = new int[m.length()];
                for (int i = 0; i < m.length(); i++) x.mo[i] = m.optInt(i, -1);
            }
        } catch (Exception ignored) { }
        return x;
    }

    // ---------- helpers ----------
    static int col(int pct) {
        return pct >= 70 ? GOOD : (pct >= 40 ? MID : BAD);
    }

    static int al(int color, int alpha) {
        return (color & 0x00FFFFFF) | (alpha << 24);
    }

    static Paint P(int color) {
        Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);
        p.setColor(color);
        return p;
    }

    static Calendar parse(String d) {
        Calendar cal = Calendar.getInstance();
        try {
            String[] p = d.split("-");
            cal.set(Integer.parseInt(p[0]), Integer.parseInt(p[1]) - 1, Integer.parseInt(p[2]), 12, 0, 0);
        } catch (Exception ignored) { }
        return cal;
    }

    static float mw(String s, float size, boolean bold) {
        TextPaint p = new TextPaint(Paint.ANTI_ALIAS_FLAG);
        p.setTextSize(size);
        p.setTypeface(bold ? Typeface.DEFAULT_BOLD : Typeface.DEFAULT);
        return p.measureText(s);
    }

    static int txt(Canvas c, String s, float x, float y, int w, float size, int color,
                   boolean bold, boolean center, boolean rtl, int maxLines, boolean strike) {
        if (s == null || s.length() == 0) return 0;
        TextPaint p = new TextPaint(Paint.ANTI_ALIAS_FLAG);
        p.setTextSize(size);
        p.setColor(color);
        p.setTypeface(bold ? Typeface.DEFAULT_BOLD : Typeface.DEFAULT);
        if (strike) p.setFlags(p.getFlags() | Paint.STRIKE_THRU_TEXT_FLAG);
        StaticLayout l = StaticLayout.Builder.obtain(s, 0, s.length(), p, Math.max(1, w))
                .setAlignment(center ? Layout.Alignment.ALIGN_CENTER : Layout.Alignment.ALIGN_NORMAL)
                .setTextDirection(rtl ? TextDirectionHeuristics.RTL : TextDirectionHeuristics.LTR)
                .setMaxLines(maxLines)
                .setEllipsize(TextUtils.TruncateAt.END)
                .build();
        c.save();
        c.translate(x, y);
        l.draw(c);
        c.restore();
        return l.getHeight();
    }

    /** نص في منتصف نقطة (cx,cy) */
    static void ctr(Canvas c, String s, float cx, float cy, float size, int color, boolean bold, boolean rtl) {
        int w = (int) (mw(s, size, bold) + size * 2);
        txt(c, s, cx - w / 2f, cy - size * 0.62f, w, size, color, bold, true, rtl, 1, false);
    }

    static void bg(Canvas c, int W, int H, float dn, int accent) {
        float r = 22 * dn;
        Path path = new Path();
        path.addRoundRect(new RectF(0, 0, W, H), r, r, Path.Direction.CW);
        c.save();
        c.clipPath(path);
        Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);
        p.setShader(new LinearGradient(0, 0, W * 0.8f, H, 0xF50A1222, 0xF5143050, Shader.TileMode.CLAMP));
        c.drawRect(0, 0, W, H, p);
        Paint g = new Paint(Paint.ANTI_ALIAS_FLAG);
        g.setShader(new RadialGradient(W, 0, Math.max(W, H) * 0.8f, al(accent, 0x50), al(accent, 0), Shader.TileMode.CLAMP));
        c.drawRect(0, 0, W, H, g);
        Paint g2 = new Paint(Paint.ANTI_ALIAS_FLAG);
        g2.setShader(new RadialGradient(0, H, Math.max(W, H) * 0.6f, 0x2E8B5CF6, 0x008B5CF6, Shader.TileMode.CLAMP));
        c.drawRect(0, 0, W, H, g2);
        c.restore();
        Paint s = P(0x33FFFFFF);
        s.setStyle(Paint.Style.STROKE);
        s.setStrokeWidth(dn);
        c.drawRoundRect(new RectF(dn / 2, dn / 2, W - dn / 2, H - dn / 2), r, r, s);
    }

    static void rr(Canvas c, float l, float t, float r, float b, float rad, int fill, int stroke, float sw) {
        RectF rf = new RectF(l, t, r, b);
        if (fill != 0) c.drawRoundRect(rf, rad, rad, P(fill));
        if (stroke != 0) {
            Paint s = P(stroke);
            s.setStyle(Paint.Style.STROKE);
            s.setStrokeWidth(sw);
            c.drawRoundRect(rf, rad, rad, s);
        }
    }

    /** ✓ دايرة خضرا */
    static void check(Canvas c, float cx, float cy, float r, float dn) {
        c.drawCircle(cx, cy, r, P(GOOD));
        Paint s = P(DARK);
        s.setStyle(Paint.Style.STROKE);
        s.setStrokeWidth(Math.max(1.3f * dn, r * 0.24f));
        s.setStrokeCap(Paint.Cap.ROUND);
        s.setStrokeJoin(Paint.Join.ROUND);
        Path t = new Path();
        t.moveTo(cx - r * 0.40f, cy + r * 0.02f);
        t.lineTo(cx - r * 0.08f, cy + r * 0.34f);
        t.lineTo(cx + r * 0.42f, cy - r * 0.30f);
        c.drawPath(t, s);
    }

    /** ✗ دايرة حمرا (soft = شفافة خفيفة) */
    static void cross(Canvas c, float cx, float cy, float r, float dn, boolean soft) {
        c.drawCircle(cx, cy, r, P(soft ? al(BAD, 0x33) : BAD));
        Paint s = P(soft ? BAD : 0xFF2A0B14);
        s.setStyle(Paint.Style.STROKE);
        s.setStrokeWidth(Math.max(1.3f * dn, r * 0.24f));
        s.setStrokeCap(Paint.Cap.ROUND);
        float k = r * 0.36f;
        c.drawLine(cx - k, cy - k, cx + k, cy + k, s);
        c.drawLine(cx + k, cy - k, cx - k, cy + k, s);
    }

    static void ring(Canvas c, float cx, float cy, float r, float sw, int pct, int color) {
        Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);
        p.setStyle(Paint.Style.STROKE);
        p.setStrokeWidth(sw);
        p.setStrokeCap(Paint.Cap.ROUND);
        RectF rf = new RectF(cx - r, cy - r, cx + r, cy + r);
        p.setColor(0x26FFFFFF);
        c.drawArc(rf, 0, 360, false, p);
        if (pct > 0) {
            float f = Math.min(100, pct) / 100f;
            float ff = Math.max(0.02f, Math.min(0.999f, f));
            c.save();
            c.rotate(-90, cx, cy);
            p.setShader(new SweepGradient(cx, cy, new int[]{al(color, 0x80), color, color}, new float[]{0f, ff, 1f}));
            c.drawArc(rf, 0, 360f * f, false, p);
            c.restore();
        }
    }

    /** كبسولة نص ملونة، تبدأ من left */
    static float pill(Canvas c, float left, float top, float h, String s, float fs, int color, float dn) {
        float w = mw(s, fs, true) + 18 * dn;
        rr(c, left, top, left + w, top + h, h / 2f, al(color, 0x2C), al(color, 0x77), dn);
        ctr(c, s, left + w / 2f, top + h / 2f, fs, color, true, false);
        return w;
    }

    static String greet() {
        int h = Calendar.getInstance().get(Calendar.HOUR_OF_DAY);
        return h < 5 ? "سهران؟ 🌙" : h < 12 ? "صباح الخير ☀️" : h < 17 ? "نهارك سعيد 🌤" : h < 21 ? "مساء الخير 🌆" : "ليلة سعيدة 🌙";
    }

    static String msg(Data d) {
        if (!d.fresh) return "افتح التطبيق لتحديث اليوم";
        int remain = Math.max(0, d.due - d.done);
        if (d.due == 0) return "يوم راحة 😌";
        if (remain == 0) return "ما شاء الله! خلّصت كل عاداتك 🎉";
        if (d.pct >= 70) return "قربت! فاضل " + remain + " بس 🔥";
        if (d.pct >= 40) return "ماشي كويس، كمّل 💪";
        if (d.done == 0) return "ابدأ بأسهل عادة دلوقتي 🚀";
        return "خطوة كمان وتولّع! ✨";
    }

    static String grade(int p) {
        return p >= 90 ? "ممتاز" : (p >= 70 ? "قوي" : (p >= 40 ? "متوسط" : "محتاج دفعة"));
    }

    static int[] order(Data d) {
        int n = d.names.length, k = 0;
        int[] o = new int[n];
        for (int i = 0; i < n; i++) if (d.st[i] == 0) o[k++] = i;
        for (int i = 0; i < n; i++) if (d.st[i] == 2) o[k++] = i;
        for (int i = 0; i < n; i++) if (d.st[i] == 1) o[k++] = i;
        return o;
    }

    static void empty(Canvas c, int W, float y, Data d, float dn) {
        String m = d.fresh ? "مفيش عادات مستحقة النهاردة 😌" : "افتح التطبيق لتحديث اليوم";
        txt(c, m, 0, y, W, 13 * dn, MUTED, false, true, true, 1, false);
    }

    /** ⏳ ساعة رملية برتقالية */
    static void hourglass(Canvas c, float cx, float cy, float r, float dn) {
        c.drawCircle(cx, cy, r, P(MID));
        float k = r * 0.40f, hh = k * 1.15f;
        Paint f = P(DARK);
        Path t = new Path();
        t.moveTo(cx - k, cy - hh); t.lineTo(cx + k, cy - hh); t.lineTo(cx, cy); t.close();
        t.moveTo(cx - k, cy + hh); t.lineTo(cx + k, cy + hh); t.lineTo(cx, cy); t.close();
        c.drawPath(t, f);
        Paint s = P(DARK);
        s.setStyle(Paint.Style.STROKE);
        s.setStrokeWidth(Math.max(1.2f * dn, r * 0.15f));
        s.setStrokeCap(Paint.Cap.ROUND);
        c.drawLine(cx - k * 1.2f, cy - hh, cx + k * 1.2f, cy - hh, s);
        c.drawLine(cx - k * 1.2f, cy + hh, cx + k * 1.2f, cy + hh, s);
    }

    // ---------- صف عادة: ⏳ متبقية / ✓ تمت / ✗ لم تُنفَّذ ----------
    static void row(Canvas c, float x, float y, float w, float h, String name, int st, float dn) {
        int tone = st == 1 ? GOOD : (st == 2 ? BAD : MID);
        rr(c, x, y, x + w, y + h, 10 * dn, al(tone, 0x18), al(tone, 0x40), dn * 0.8f);
        float r = h * 0.30f, cx = x + w - h * 0.5f, cy = y + h / 2f;
        if (st == 1) check(c, cx, cy, r, dn);
        else if (st == 2) cross(c, cx, cy, r, dn, false);
        else hourglass(c, cx, cy, r, dn);
        boolean tag = w >= 170 * dn;
        float fs = Math.min(13 * dn, h * 0.46f);
        float nx = x + (tag ? 62 * dn : 8 * dn);
        float nr = cx - r - 8 * dn;
        txt(c, name, nx, y + (h - fs * 1.25f) / 2f, (int) Math.max(10, nr - nx), fs,
                st == 1 ? MUTED : TEXT, st != 1, false, true, 1, st == 1);
        if (tag) {
            txt(c, st == 1 ? "تمت" : (st == 2 ? "لم تُنفَّذ" : "متبقية"), x + 8 * dn, y + (h - fs * 0.85f * 1.25f) / 2f,
                    (int) (54 * dn), fs * 0.85f, tone, true, false, true, 1, false);
        }
    }

    static void rows(Canvas c, int W, int H, Data d, float dn, float top, float pad, float rowH) {
        if (!d.fresh || d.names.length == 0) {
            empty(c, W, top + 8 * dn, d, dn);
            return;
        }
        float gap = 5 * dn;
        int cols = W >= 300 * dn ? 2 : 1;
        int maxRows = (int) ((H - pad * 0.8f - top + gap) / (rowH + gap));
        int cap = maxRows * cols;
        if (cap <= 0) return;
        int total = d.names.length;
        int[] o = order(d);
        boolean more = total > cap && cap >= 2;
        int shown = more ? cap - 1 : Math.min(total, cap);
        float cw = (W - 2 * pad - (cols - 1) * gap) / cols;
        for (int i = 0; i < shown; i++) {
            int col = i % cols, rw = i / cols;
            float x = W - pad - (col + 1) * cw - col * gap;
            row(c, x, top + rw * (rowH + gap), cw, rowH, d.names[o[i]], d.st[o[i]], dn);
        }
        if (more) {
            int col = shown % cols, rw = shown / cols;
            float x = W - pad - (col + 1) * cw - col * gap;
            float y = top + rw * (rowH + gap);
            rr(c, x, y, x + cw, y + rowH, 10 * dn, 0x12FFFFFF, 0, 0);
            ctr(c, "+" + (total - shown) + " عادات أخرى", x + cw / 2f, y + rowH / 2f, 11 * dn, MUTED, false, true);
        }
    }

    // ---------- 1) لوحة اليوم 4x3 ----------
    static void drawDash(Canvas c, int W, int H, Data d, float dn) {
        bg(c, W, H, dn, ACC);
        float pad = 14 * dn;
        int remain = Math.max(0, d.due - d.done);
        Calendar now = Calendar.getInstance();
        String date = DAYS_FULL[now.get(Calendar.DAY_OF_WEEK) - 1] + " " + now.get(Calendar.DAY_OF_MONTH) + " " + MONTHS[now.get(Calendar.MONTH)];
        int tw = (int) (W - 2 * pad - 70 * dn);
        txt(c, greet(), W - pad - tw, pad - 2 * dn, tw, 15 * dn, TEXT, true, false, true, 1, false);
        txt(c, date, W - pad - tw, pad + 18 * dn, tw, 11 * dn, MUTED, false, false, true, 1, false);
        pill(c, pad, pad, 26 * dn, "🔥 " + d.streak, 12 * dn, FIRE, dn);

        float y = pad + 44 * dn, hh = 66 * dn;
        int tone = d.fresh ? col(d.pct) : MUTED;
        rr(c, pad, y, W - pad, y + hh, 18 * dn, al(tone, 0x22), al(tone, 0x55), dn);
        float r = hh * 0.34f, sw = hh * 0.11f, cx = W - pad - hh / 2f - 2 * dn, cy = y + hh / 2f;
        ring(c, cx, cy, r, sw, d.fresh ? d.pct : 0, tone);
        ctr(c, d.fresh ? d.pct + "%" : "—", cx, cy, r * 0.62f, TEXT, true, false);
        float tx = pad + 12 * dn, tr = cx - r - sw - 10 * dn;
        txt(c, msg(d), tx, y + 9 * dn, (int) (tr - tx), 12 * dn, TEXT, true, false, true, 2, false);
        if (d.fresh) {
            txt(c, d.done + " من " + d.due + " • " + grade(d.pct), tx, y + hh - 21 * dn, (int) (tr - tx), 10.5f * dn, tone, false, false, true, 1, false);
        }
        rows(c, W, H, d, dn, y + hh + 10 * dn, pad, 28 * dn);
    }

    // ---------- 2) التقدم اليومي 2x2 ----------
    static void drawProgress(Canvas c, int W, int H, Data d, float dn) {
        int tone = d.fresh ? col(d.pct) : MUTED;
        bg(c, W, H, dn, tone);
        float pad = 10 * dn;
        txt(c, "اليوم", W - pad - 60 * dn, pad, (int) (60 * dn), 10.5f * dn, MUTED, true, false, true, 1, false);
        txt(c, "🔥 " + d.streak, pad, pad, (int) (60 * dn), 10.5f * dn, FIRE, true, false, false, 1, false);
        float topA = pad + 18 * dn, botA = 26 * dn + pad * 0.4f;
        float avail = H - topA - botA;
        float sw = Math.min(W, H) * 0.085f;
        float r = Math.min(avail / 2f, W * 0.5f - pad) - sw / 2f - 2 * dn;
        float cx = W / 2f, cy = topA + avail / 2f;
        ring(c, cx, cy, r, sw, d.fresh ? d.pct : 0, tone);
        ctr(c, d.fresh ? d.pct + "%" : "—", cx, cy, r * 0.62f, TEXT, true, false);
        float by = H - pad * 0.6f - 11 * dn;
        if (!d.fresh) {
            txt(c, "افتح التطبيق", 0, by - 7 * dn, W, 10.5f * dn, MUTED, false, true, true, 1, false);
        } else if (d.due == 0) {
            txt(c, "يوم راحة 😌", 0, by - 7 * dn, W, 11 * dn, MUTED, false, true, true, 1, false);
        } else {
            int remain = Math.max(0, d.due - d.done);
            float fs = 12 * dn, ir = 7.5f * dn;
            float w1 = ir * 2 + 4 * dn + mw(String.valueOf(d.done), fs, true);
            float w2 = ir * 2 + 4 * dn + mw(String.valueOf(remain), fs, true);
            float total = w1 + w2 + 14 * dn, x = cx + total / 2f;
            check(c, x - ir, by, ir, dn);
            txt(c, String.valueOf(d.done), x - ir * 2 - 4 * dn - 40 * dn, by - fs * 0.62f, (int) (40 * dn), fs, GOOD, true, false, false, 1, false);
            x -= w1 + 14 * dn;
            hourglass(c, x - ir, by, ir, dn);
            txt(c, String.valueOf(remain), x - ir * 2 - 4 * dn - 40 * dn, by - fs * 0.62f, (int) (40 * dn), fs, MID, true, false, false, 1, false);
        }
    }

    // ---------- 3) نظرة أسبوعية 4x2 ----------
    static void drawWeek(Canvas c, int W, int H, Data d, float dn) {
        bg(c, W, H, dn, 0xFF8B5CF6);
        float pad = 14 * dn;
        txt(c, "نظرة أسبوعية", pad, pad - 2 * dn, W - (int) (2 * pad), 14 * dn, TEXT, true, false, true, 1, false);
        int n = Math.min(7, d.wk.length);
        if (n == 0) {
            txt(c, "افتح التطبيق لتحديث البيانات", 0, H / 2f - 8 * dn, W, 13 * dn, MUTED, false, true, true, 1, false);
            return;
        }
        int sum = 0, full = 0;
        for (int i = 0; i < n; i++) {
            sum += d.wk[i];
            if (d.wk[i] >= 100) full++;
        }
        int avg = sum / n;
        pill(c, pad, pad - 3 * dn, 22 * dn, "متوسط " + avg + "%", 11 * dn, col(avg), dn);
        txt(c, "✓ " + full + " أيام كاملة", W - pad - 160 * dn, pad + 16 * dn, (int) (160 * dn), 10.5f * dn, MUTED, false, false, true, 1, false);

        float iconRow = 16 * dn, labH = 17 * dn;
        float top = pad + 38 * dn + iconRow, bottom = H - pad * 0.5f - labH;
        if (bottom - top < 16 * dn) bottom = top + 16 * dn;
        float step = (W - 2 * pad) / 7f, bw = Math.min(step * 0.56f, 26 * dn);
        Calendar base = parse(d.d);
        for (int i = 0; i < n; i++) {
            float x = W - pad - step * (i + 0.5f);
            int v = Math.max(0, Math.min(100, d.wk[i]));
            boolean isToday = i == n - 1;
            rr(c, x - bw / 2, top, x + bw / 2, bottom, 7 * dn, 0x16FFFFFF, 0, 0);
            if (v > 0) {
                float bh = Math.max(5 * dn, (bottom - top) * v / 100f);
                Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);
                p.setShader(new LinearGradient(0, bottom - bh, 0, bottom, col(v), al(col(v), 0x99), Shader.TileMode.CLAMP));
                c.drawRoundRect(new RectF(x - bw / 2, bottom - bh, x + bw / 2, bottom), 7 * dn, 7 * dn, p);
            }
            float iy = top - iconRow / 2f - 1 * dn;
            if (v >= 100) check(c, x, iy, 6.5f * dn, dn);
            else if (v <= 0) cross(c, x, iy, 6.5f * dn, dn, false);
            else ctr(c, v + "%", x, iy, 9.5f * dn, col(v), true, false);

            Calendar cal = (Calendar) base.clone();
            cal.add(Calendar.DAY_OF_MONTH, -(n - 1 - i));
            String lab = DAYS[cal.get(Calendar.DAY_OF_WEEK) - 1];
            if (isToday) rr(c, x - step * 0.45f, bottom + 2 * dn, x + step * 0.45f, bottom + labH, 8 * dn, al(ACC, 0x33), 0, 0);
            ctr(c, lab, x, bottom + 2 * dn + (labH - 2 * dn) / 2f, 10 * dn, isToday ? ACC : MUTED, isToday, true);
        }
    }

    // ---------- 4) التقويم الشهري 4x2 ----------
    static void drawMonth(Canvas c, int W, int H, Data d, float dn) {
        bg(c, W, H, dn, 0xFF60A5FA);
        float pad = 12 * dn;
        Calendar cal = parse(d.d);
        int y = cal.get(Calendar.YEAR), mth = cal.get(Calendar.MONTH), today = cal.get(Calendar.DAY_OF_MONTH);
        txt(c, MONTHS[mth] + " " + y, pad, pad - 3 * dn, W - (int) (2 * pad), 13 * dn, TEXT, true, false, true, 1, false);
        int days = d.mo.length;
        if (days == 0) {
            txt(c, "افتح التطبيق لتحديث البيانات", 0, H / 2f - 8 * dn, W, 13 * dn, MUTED, false, true, true, 1, false);
            return;
        }
        int perfect = 0, sum = 0, cnt = 0;
        for (int i = 0; i < days; i++) {
            if (d.mo[i] >= 0) {
                sum += d.mo[i];
                cnt++;
                if (d.mo[i] >= 100) perfect++;
            }
        }
        int avg = cnt == 0 ? 0 : sum / cnt;
        pill(c, pad, pad - 4 * dn, 20 * dn, "✓ " + perfect + " • " + avg + "%", 10.5f * dn, col(avg), dn);

        Calendar first = (Calendar) cal.clone();
        first.set(Calendar.DAY_OF_MONTH, 1);
        int col0 = first.get(Calendar.DAY_OF_WEEK) % 7;
        int rows = (col0 + days + 6) / 7;
        float gridTop = pad + 20 * dn, gridH = H - gridTop - pad * 0.5f;
        float headH = 12 * dn;
        boolean head = (gridH - headH) / rows >= 13 * dn;
        if (head) { gridTop += headH; gridH -= headH; }
        float cw = (W - 2 * pad) / 7f, ch = gridH / rows;
        if (head) {
            for (int k = 0; k < 7; k++) {
                ctr(c, WK_HEAD[k], W - pad - cw * (k + 0.5f), gridTop - headH * 0.5f, 9 * dn, MUTED, true, true);
            }
        }
        float rad = Math.min(cw, ch) * 0.46f, fs = Math.min(ch * 0.52f, 10.5f * dn);
        for (int day = 1; day <= days; day++) {
            int idx = col0 + day - 1;
            float cx = W - pad - cw * (idx % 7 + 0.5f);
            float cy = gridTop + ch * (idx / 7 + 0.5f);
            int v = d.mo[day - 1];
            if (v < 0) {
                c.drawCircle(cx, cy, rad, P(0x0DFFFFFF));
                ctr(c, String.valueOf(day), cx, cy, fs, al(MUTED, 0x99), false, false);
            } else if (v >= 100) {
                check(c, cx, cy, rad, dn);
            } else if (v > 0) {
                c.drawCircle(cx, cy, rad, P(al(col(v), 0xE0)));
                ctr(c, String.valueOf(day), cx, cy, fs, DARK, true, false);
            } else if (day < today) {
                cross(c, cx, cy, rad, dn, true);
            } else {
                c.drawCircle(cx, cy, rad, P(0x22FFFFFF));
                ctr(c, String.valueOf(day), cx, cy, fs, TEXT, true, false);
            }
            if (day == today) {
                Paint p = P(0xFFFFFFFF);
                p.setStyle(Paint.Style.STROKE);
                p.setStrokeWidth(1.7f * dn);
                c.drawCircle(cx, cy, rad + 1.2f * dn, p);
            }
        }
        if (!d.fresh) {
            txt(c, "افتح التطبيق للتحديث", W - pad - 150 * dn, pad - 1 * dn, (int) (150 * dn), 10 * dn, MUTED, false, false, true, 1, false);
        }
    }

    // ---------- 5) قائمة العادات 4x2 ----------
    static void drawList(Canvas c, int W, int H, Data d, float dn) {
        int tone = d.fresh ? col(d.pct) : ACC;
        bg(c, W, H, dn, tone);
        float pad = 14 * dn;
        txt(c, "قائمة العادات", pad, pad - 3 * dn, W - (int) (2 * pad), 14 * dn, TEXT, true, false, true, 1, false);
        if (d.fresh) pill(c, pad, pad - 5 * dn, 22 * dn, d.done + " / " + d.due, 11.5f * dn, tone, dn);
        float by = pad + 24 * dn;
        rr(c, pad, by, W - pad, by + 4 * dn, 2 * dn, 0x22FFFFFF, 0, 0);
        if (d.fresh && d.pct > 0) {
            float fw = (W - 2 * pad) * Math.min(100, d.pct) / 100f;
            Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);
            p.setShader(new LinearGradient(W - pad - fw, 0, W - pad, 0, al(tone, 0x99), tone, Shader.TileMode.CLAMP));
            c.drawRoundRect(new RectF(W - pad - fw, by, W - pad, by + 4 * dn), 2 * dn, 2 * dn, p);
        }
        rows(c, W, H, d, dn, by + 12 * dn, pad, 25 * dn);
    }


    // ---------- رؤوس الودجات التفاعلية (بتترسم شفافة فوق خلفية الودجت) ----------
    static void drawHeadSmall(Canvas c, int W, int H, Data d, float dn, String title) {
        int tone = d.fresh ? col(d.pct) : MUTED;
        txt(c, title, W - 150 * dn, 2 * dn, (int) (150 * dn), 14 * dn, TEXT, true, false, true, 1, false);
        if (d.fresh) {
            float w = pill(c, 0, 0, 20 * dn, d.done + " / " + d.due, 11 * dn, tone, dn);
            pill(c, w + 6 * dn, 0, 20 * dn, "🔥 " + d.streak, 11 * dn, FIRE, dn);
        }
        float by = H - 5 * dn;
        rr(c, 0, by, W, by + 4 * dn, 2 * dn, 0x22FFFFFF, 0, 0);
        if (d.fresh && d.pct > 0) {
            float fw = W * Math.min(100, d.pct) / 100f;
            Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);
            p.setShader(new LinearGradient(W - fw, 0, W, 0, al(tone, 0x99), tone, Shader.TileMode.CLAMP));
            c.drawRoundRect(new RectF(W - fw, by, W, by + 4 * dn), 2 * dn, 2 * dn, p);
        }
    }

    static void drawDashHead(Canvas c, int W, int H, Data d, float dn) {
        Calendar now = Calendar.getInstance();
        String date = DAYS_FULL[now.get(Calendar.DAY_OF_WEEK) - 1] + " " + now.get(Calendar.DAY_OF_MONTH) + " " + MONTHS[now.get(Calendar.MONTH)];
        int tw = (int) (W - 80 * dn);
        txt(c, greet(), W - tw, 0, tw, 15 * dn, TEXT, true, false, true, 1, false);
        txt(c, date, W - tw, 19 * dn, tw, 11 * dn, MUTED, false, false, true, 1, false);
        pill(c, 0, 0, 26 * dn, "🔥 " + d.streak, 12 * dn, FIRE, dn);
        float y = 40 * dn, hh = H - y - 2 * dn;
        int tone = d.fresh ? col(d.pct) : MUTED;
        rr(c, 0, y, W, y + hh, 18 * dn, al(tone, 0x22), al(tone, 0x55), dn);
        float r = hh * 0.34f, sw = hh * 0.11f, cx = W - hh / 2f - 2 * dn, cy = y + hh / 2f;
        ring(c, cx, cy, r, sw, d.fresh ? d.pct : 0, tone);
        ctr(c, d.fresh ? d.pct + "%" : "—", cx, cy, r * 0.62f, TEXT, true, false);
        float tx = 12 * dn, tr = cx - r - sw - 10 * dn;
        txt(c, msg(d), tx, y + 8 * dn, (int) (tr - tx), 12 * dn, TEXT, true, false, true, 2, false);
        if (d.fresh) {
            txt(c, d.done + " من " + d.due + " • " + grade(d.pct), tx, y + hh - 20 * dn, (int) (tr - tx), 10.5f * dn, tone, false, false, true, 1, false);
        }
    }


    // ---------- الأسبوعي والشهري التفاعليين ----------
    /** رأس فيه العنوان والمتوسط، وتحته سطر التطور/التراجع عن الفترة السابقة */
    static void drawHeadTrend(Canvas c, int W, int H, float dn, String title, int cur, boolean hasPrev, int prev, String vs) {
        int tone = col(cur);
        txt(c, title, W - 190 * dn, 0, (int) (190 * dn), 13 * dn, TEXT, true, false, true, 1, false);
        pill(c, 0, 0, 18 * dn, "متوسط " + cur + "%", 10.5f * dn, tone, dn);
        String t;
        int tc;
        if (!hasPrev) {
            t = "لسه مفيش بيانات كفاية للمقارنة";
            tc = MUTED;
        } else {
            int df = cur - prev;
            if (df > 0) { t = "▲ تحسّن " + df + "% " + vs; tc = GOOD; }
            else if (df < 0) { t = "▼ تراجع " + (-df) + "% " + vs; tc = BAD; }
            else { t = "═ ثابت " + vs; tc = MID; }
        }
        txt(c, t, 0, 20 * dn, W, 11 * dn, tc, true, false, true, 1, false);
    }

    /** عمود يوم في النظرة الأسبوعية */
    static void drawWeekCol(Canvas c, int W, int H, int v, String lab, boolean today, float dn) {
        v = Math.max(0, Math.min(100, v));
        float x = W / 2f, bw = Math.min(W * 0.56f, 26 * dn);
        float iconH = 15 * dn, labH = 15 * dn;
        float top = iconH, bottom = H - labH - dn;
        if (bottom - top < 10 * dn) bottom = top + 10 * dn;
        rr(c, x - bw / 2, top, x + bw / 2, bottom, 7 * dn, 0x16FFFFFF, 0, 0);
        if (v > 0) {
            float bh = Math.max(5 * dn, (bottom - top) * v / 100f);
            Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);
            p.setShader(new LinearGradient(0, bottom - bh, 0, bottom, col(v), al(col(v), 0x99), Shader.TileMode.CLAMP));
            c.drawRoundRect(new RectF(x - bw / 2, bottom - bh, x + bw / 2, bottom), 7 * dn, 7 * dn, p);
        }
        float iy = iconH / 2f;
        if (v >= 100) check(c, x, iy, 6.5f * dn, dn);
        else if (v <= 0) cross(c, x, iy, 6.5f * dn, dn, false);
        else ctr(c, v + "%", x, iy, 9.5f * dn, col(v), true, false);
        if (today) rr(c, x - W * 0.45f, bottom + 2 * dn, x + W * 0.45f, H - dn, 8 * dn, al(ACC, 0x33), 0, 0);
        ctr(c, lab, x, bottom + 2 * dn + (H - dn - bottom - 2 * dn) / 2f, 10 * dn, today ? ACC : MUTED, today, true);
    }

    /** خانة يوم في التقويم الشهري: رقم اليوم + تقييم اليوم (بدل ✓/✗) */
    static void drawMonthCell(Canvas c, int W, int H, int day, int v, boolean today, float dn) {
        float g = 1.2f * dn;
        if (v < 0) {
            rr(c, g, g, W - g, H - g, 6 * dn, 0x0DFFFFFF, 0, 0);
            ctr(c, String.valueOf(day), W / 2f, H / 2f, 9 * dn, al(MUTED, 0x99), false, false);
        } else {
            int tone = v == 0 ? BAD : col(v);
            rr(c, g, g, W - g, H - g, 6 * dn, v == 0 ? al(BAD, 0x30) : al(tone, 0xDC), 0, 0);
            ctr(c, String.valueOf(Math.min(100, v)), W / 2f, H / 2f + (H >= 15 * dn ? 1 * dn : 0), Math.min(10.5f * dn, H * 0.55f),
                    v == 0 ? BAD : DARK, true, false);
            if (H >= 15 * dn) {
                txt(c, String.valueOf(day), W - 18 * dn - 2 * dn, 1 * dn, (int) (18 * dn), 6.5f * dn,
                        v == 0 ? al(MUTED, 0xCC) : al(DARK, 0xAA), false, false, false, 1, false);
            }
        }
        if (today) {
            Paint p = P(0xFFFFFFFF);
            p.setStyle(Paint.Style.STROKE);
            p.setStrokeWidth(1.6f * dn);
            c.drawRoundRect(new RectF(g, g, W - g, H - g), 6 * dn, 6 * dn, p);
        }
    }

    static void drawMonthHead(Canvas c, int W, int H, float dn) {
        for (int k = 0; k < 7; k++) ctr(c, WK_HEAD[k], W - W / 7f * (k + 0.5f), H / 2f, 9 * dn, MUTED, true, true);
    }

    // ---------- providers ----------
    public abstract static class Base extends AppWidgetProvider {
        abstract void draw(Canvas c, int W, int H, Data d, float dn);

        @Override
        public void onUpdate(Context c, AppWidgetManager m, int[] ids) {
            for (int id : ids) upd(c, m, id, this);
        }

        @Override
        public void onAppWidgetOptionsChanged(Context c, AppWidgetManager m, int id, Bundle o) {
            upd(c, m, id, this);
        }
    }

    public static class Dash extends Base {
        @Override
        void draw(Canvas c, int W, int H, Data d, float dn) { drawDash(c, W, H, d, dn); }
    }

    public static class Progress extends Base {
        @Override
        void draw(Canvas c, int W, int H, Data d, float dn) { drawProgress(c, W, H, d, dn); }
    }

    public static class Week extends Base {
        @Override
        void draw(Canvas c, int W, int H, Data d, float dn) { drawWeek(c, W, H, d, dn); }
    }

    public static class Lst extends Base {
        @Override
        void draw(Canvas c, int W, int H, Data d, float dn) { drawList(c, W, H, d, dn); }
    }

    public static class Month extends Base {
        @Override
        void draw(Canvas c, int W, int H, Data d, float dn) { drawMonth(c, W, H, d, dn); }
    }

    static void upd(Context c, AppWidgetManager m, int id, Base b) {
        if (b instanceof Dash && HabitWidget.push(c, m, id, 2)) return;
        if (b instanceof Lst && HabitWidget.push(c, m, id, 1)) return;
        if (b instanceof Week && HabitWidget.push(c, m, id, 3)) return;
        if (b instanceof Month && HabitWidget.push(c, m, id, 4)) return;
        try {
            float dn = c.getResources().getDisplayMetrics().density;
            Bundle o = m.getAppWidgetOptions(id);
            int wdp = Math.max(80, o.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, 250));
            int hdp = Math.max(80, o.getInt(AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT, 110));
            int W = (int) (wdp * dn), H = (int) (hdp * dn);
            while ((long) W * H > 1400000L) { W = W * 9 / 10; H = H * 9 / 10; }
            float dn2 = dn * W / (wdp * dn);
            Bitmap bm = Bitmap.createBitmap(W, H, Bitmap.Config.ARGB_8888);
            b.draw(new Canvas(bm), W, H, load(c), dn2);
            RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.hm_widget_img);
            v.setImageViewBitmap(R.id.hm_img, bm);
            Intent li = c.getPackageManager().getLaunchIntentForPackage(c.getPackageName());
            if (li != null) {
                v.setOnClickPendingIntent(R.id.hm_root, PendingIntent.getActivity(c, 0, li,
                        PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE));
            }
            m.updateAppWidget(id, v);
        } catch (Exception ignored) { }
    }

    /** تسجيل عادة من الإشعار/الودجت: نحدّث بيانات الودجت فورًا (الحالة والنسبة واللون) من غير ما نستنى فتح التطبيق. */
    static void patchDone(Context c, String hid, String act) {
        try {
            SharedPreferences sp = c.getSharedPreferences("hm_widget", Context.MODE_PRIVATE);
            String raw = sp.getString("data", "");
            if (raw == null || raw.length() < 3 || hid == null) return;
            JSONObject o = new JSONObject(raw);
            String today = new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(new Date());
            if (!today.equals(o.optString("d"))) return;
            JSONArray l = o.optJSONArray("list");
            if (l == null) return;
            int idx = -1;
            for (int i = 0; i < l.length(); i++) {
                JSONArray r = l.optJSONArray(i);
                if (r != null && hid.equals(r.optString(2)) && r.optInt(1) == 0) { idx = i; break; }
            }
            if (idx < 0) return;
            int done = o.optInt("done"), due = o.optInt("due");
            JSONArray r = l.getJSONArray(idx);
            int nn = r.optInt(4, 0), cn = r.optInt(3, 0);
            if ("done".equals(act) && nn > 1 && cn + 1 < nn) {
                /* عادة عدّادية: +1 وتفضل غير منجزة لحد ما توصل للهدف */
                String old = r.optString(0), base = r.optString(5, old), nw = base + " (" + (cn + 1) + "/" + nn + ")";
                r.put(0, nw);
                r.put(3, cn + 1);
                JSONArray nx0 = o.optJSONArray("next");
                if (nx0 != null) for (int i = 0; i < nx0.length(); i++) if (old.equals(nx0.optString(i))) nx0.put(i, nw);
                sp.edit().putString("data", o.toString()).apply();
                refreshAll(c);
                return;
            }
            boolean fx = r.optInt(6, 0) == 1;
            if ("done".equals(act)) { r.put(1, 1); done++; if (fx) due++; }
            else if ("fail".equals(act)) r.put(1, 2);
            else if ("skip".equals(act)) { if (!fx) due = Math.max(0, due - 1); r.put(1, 1); }
            else return;
            int pct = due > 0 ? Math.min(100, Math.round(done * 100f / due)) : 0;
            o.put("done", done); o.put("due", due); o.put("pct", pct);
            JSONArray wk = o.optJSONArray("wk");
            if (wk != null && wk.length() > 0) wk.put(wk.length() - 1, pct);
            JSONArray mo = o.optJSONArray("mo");
            int dom = Integer.parseInt(today.substring(8, 10));
            if (mo != null && dom >= 1 && dom <= mo.length()) mo.put(dom - 1, pct);
            JSONArray nx = o.optJSONArray("next");
            if (nx != null) {
                JSONArray n2 = new JSONArray();
                String nm = r.optString(0);
                for (int i = 0; i < nx.length(); i++) if (!nm.equals(nx.optString(i))) n2.put(nx.opt(i));
                o.put("next", n2);
            }
            sp.edit().putString("data", o.toString()).apply();
            refreshAll(c);
        } catch (Throwable ignored) { }
    }

    static void refreshAll(Context c) {
        try {
            AppWidgetManager m = AppWidgetManager.getInstance(c);
            Class<?>[] ks = {Dash.class, Progress.class, Week.class, Lst.class, Month.class};
            Base[] bs = {new Dash(), new Progress(), new Week(), new Lst(), new Month()};
            for (int i = 0; i < ks.length; i++) {
                int[] ids = m.getAppWidgetIds(new ComponentName(c, ks[i]));
                if (ids != null) for (int id : ids) upd(c, m, id, bs[i]);
            }
        } catch (Exception ignored) { }
        HabitWidget.refreshAll(c);
    }

    static boolean pin(Context c, String type) {
        try {
            Class<?> k = "dash".equals(type) ? Dash.class
                    : "prog".equals(type) ? Progress.class
                    : "week".equals(type) ? Week.class
                    : "list".equals(type) ? Lst.class
                    : "month".equals(type) ? Month.class
                    : HabitWidget.class;
            AppWidgetManager m = AppWidgetManager.getInstance(c);
            if (Build.VERSION.SDK_INT >= 26 && m.isRequestPinAppWidgetSupported()) {
                return m.requestPinAppWidget(new ComponentName(c, k), null, null);
            }
        } catch (Exception ignored) { }
        return false;
    }
}
