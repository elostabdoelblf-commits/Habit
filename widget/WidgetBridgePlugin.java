package com.habitmentality.app;

import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "WidgetBridge")
public class WidgetBridgePlugin extends Plugin {

    @PluginMethod
    public void update(PluginCall call) {
        String json = call.getString("json", "");
        Context c = getContext().getApplicationContext();
        c.getSharedPreferences("hm_widget", Context.MODE_PRIVATE)
                .edit().putString("data", json).apply();
        HmWidgets.refreshAll(c);
        call.resolve();
    }

    /** إشعار لما التطبيق يتفتح من الودجت على يوم معيّن (التطبيق شغّال في الخلفية) */
    @Override
    protected void handleOnNewIntent(Intent intent) {
        super.handleOnNewIntent(intent);
        try {
            String g = intent == null ? null : intent.getStringExtra("hm_go");
            if (g != null) {
                getContext().getApplicationContext().getSharedPreferences("hm_widget", Context.MODE_PRIVATE)
                        .edit().putString("go", g).apply();
            }
        } catch (Exception ignored) { }
    }

    /** يرجّع تسجيلات الودجت + اليوم المطلوب فتحه (لو فيه) ويفضّيهم */
    @PluginMethod
    public void drain(PluginCall call) {
        Context c = getContext().getApplicationContext();
        SharedPreferences sp = c.getSharedPreferences("hm_widget", Context.MODE_PRIVATE);
        String q = sp.getString("q", "[]");
        String go = sp.getString("go", "");
        try {
            Intent ai = getActivity() == null ? null : getActivity().getIntent();
            if (ai != null && ai.hasExtra("hm_go")) {
                go = ai.getStringExtra("hm_go");
                ai.removeExtra("hm_go");
            }
        } catch (Exception ignored) { }
        sp.edit().putString("q", "[]").putString("go", "").apply();
        JSObject r = new JSObject();
        r.put("json", q);
        r.put("go", go == null ? "" : go);
        call.resolve(r);
    }

    @PluginMethod
    public void pin(PluginCall call) {
        String type = call.getString("type", "today");
        Context c = getContext().getApplicationContext();
        boolean ok = HmWidgets.pin(c, type);
        JSObject r = new JSObject();
        r.put("supported", ok);
        call.resolve(r);
    }
}
