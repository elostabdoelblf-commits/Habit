package com.habitmentality.app;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.widget.RemoteViews;

public class HabitWidget extends AppWidgetProvider {

    @Override
    public void onUpdate(Context c, AppWidgetManager m, int[] ids) {
        for (int id : ids) m.updateAppWidget(id, build(c));
    }

    static void refreshAll(Context c) {
        try {
            AppWidgetManager m = AppWidgetManager.getInstance(c);
            int[] ids = m.getAppWidgetIds(new ComponentName(c, HabitWidget.class));
            if (ids != null && ids.length > 0) m.updateAppWidget(ids, build(c));
        } catch (Exception ignored) { }
    }

    static RemoteViews build(Context c) {
        RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.habit_widget);
        HmWidgets.Data d = HmWidgets.load(c);
        int tone = d.fresh ? HmWidgets.col(d.pct) : HmWidgets.MUTED;

        // العادات: ❌ المتبقية الأول ثم ✅ المنجزة
        StringBuilder sb = new StringBuilder();
        if (d.fresh && d.names.length > 0) {
            int shown = 0;
            int[] o = HmWidgets.order(d);
            for (int i = 0; i < o.length && shown < 4; i++, shown++) {
                if (shown > 0) sb.append("\n");
                sb.append(d.ok[o[i]] ? "✅  " : "❌  ").append(d.names[o[i]]);
            }
            if (o.length > shown) sb.append("\n+").append(o.length - shown).append(" عادات أخرى");
        } else if (d.fresh) {
            sb.append("مفيش عادات مستحقة النهاردة 😌");
        } else {
            sb.append("افتح التطبيق لتحديث اليوم");
        }

        v.setTextViewText(R.id.w_count, d.fresh ? (d.done + " / " + d.due) : "— / —");
        v.setTextColor(R.id.w_count, tone);
        v.setTextViewText(R.id.w_streak, "🔥 " + d.streak);
        v.setTextViewText(R.id.w_msg, HmWidgets.msg(d));
        v.setTextViewText(R.id.w_next, sb.toString());
        v.setProgressBar(R.id.w_progress, 100, d.fresh ? d.pct : 0, false);

        Intent li = c.getPackageManager().getLaunchIntentForPackage(c.getPackageName());
        if (li != null) {
            PendingIntent pi = PendingIntent.getActivity(c, 0, li,
                    PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
            v.setOnClickPendingIntent(R.id.w_root, pi);
        }
        return v;
    }
}
