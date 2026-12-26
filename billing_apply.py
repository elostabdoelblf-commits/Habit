#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
billing_apply.py — جسر Google Play Billing لـ Pro (Capacitor plugin اسمه HmBilling).
يشتغل في CI بعد screentime_apply.py وقبل cap sync:   python3 billing_apply.py android
ما بيغيّرش أي حاجة في الواجهة: 310-hm-pro.js بيستدعي HmBilling.purchase({plan}) و HmBilling.restore().

منتجات Play Console (لازم تتعمل بنفس الـ IDs):
  اشتراك  hm_pro_monthly   (شهري)
  اشتراك  hm_pro_yearly    (سنوي)
  منتج لمرة واحدة  hm_pro_lifetime  (مدى الحياة)
"""
import glob, os, re, sys

ROOT = os.getcwd()
MAIN = os.path.join(ROOT, "android", "app", "src", "main")
GRADLE = os.path.join(ROOT, "android", "app", "build.gradle")
DEP = 'com.android.billingclient:billing:7.1.1'

JAVA = {}

JAVA['HmBillingLogic'] = r'''package com.habitmentality.app;

/** منطق الباقات (نقي، بدون Android) — بيتختبر محليًا بـ javac. */
public final class HmBillingLogic {
    private HmBillingLogic() {}

    public static final String ID_M = "hm_pro_monthly";
    public static final String ID_Y = "hm_pro_yearly";
    public static final String ID_L = "hm_pro_lifetime";
    private static final long DAY = 86400000L;

    /** كود الباقة (m/y/l) ← معرّف المنتج، أو null لو الكود غلط. */
    public static String productId(String plan) {
        if ("m".equals(plan)) return ID_M;
        if ("y".equals(plan)) return ID_Y;
        if ("l".equals(plan)) return ID_L;
        return null;
    }

    /** معرّف المنتج ← كود الباقة، أو null. */
    public static String planOf(String productId) {
        if (ID_M.equals(productId)) return "m";
        if (ID_Y.equals(productId)) return "y";
        if (ID_L.equals(productId)) return "l";
        return null;
    }

    public static boolean isSub(String plan) {
        return "m".equals(plan) || "y".equals(plan);
    }

    /**
     * تاريخ انتهاء الصلاحية المحلي (ms). الاشتراك: فترة + سماح، وبيتجدد كل ما التطبيق يعمل restore.
     * مدى الحياة: 0 (من غير انتهاء).
     */
    public static long untilFor(String plan, long nowMs) {
        if ("m".equals(plan)) return nowMs + 35 * DAY;
        if ("y".equals(plan)) return nowMs + 370 * DAY;
        return 0L;
    }

    private static int rank(String p) {
        if ("l".equals(p)) return 3;
        if ("y".equals(p)) return 2;
        if ("m".equals(p)) return 1;
        return 0;
    }

    /** أفضل باقتين: مدى الحياة > سنوي > شهري. */
    public static String better(String a, String b) {
        return rank(b) > rank(a) ? b : a;
    }
}
'''

JAVA['HmBillingPlugin'] = r'''package com.habitmentality.app;

import com.android.billingclient.api.AcknowledgePurchaseParams;
import com.android.billingclient.api.BillingClient;
import com.android.billingclient.api.BillingClientStateListener;
import com.android.billingclient.api.BillingFlowParams;
import com.android.billingclient.api.BillingResult;
import com.android.billingclient.api.PendingPurchasesParams;
import com.android.billingclient.api.ProductDetails;
import com.android.billingclient.api.Purchase;
import com.android.billingclient.api.PurchasesUpdatedListener;
import com.android.billingclient.api.QueryProductDetailsParams;
import com.android.billingclient.api.QueryPurchasesParams;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

/** جسر Google Play Billing لـ Pro. الاشتراكات شهري/سنوي + مدى الحياة. */
@CapacitorPlugin(name = "HmBilling")
public class HmBillingPlugin extends Plugin implements PurchasesUpdatedListener {
    private BillingClient bc;
    private PluginCall pending;
    private String pendingPlan;

    private void withClient(final PluginCall call, final Runnable go) {
        try {
            if (bc == null) {
                bc = BillingClient.newBuilder(getContext())
                        .setListener(this)
                        .enablePendingPurchases(PendingPurchasesParams.newBuilder().enableOneTimeProducts().build())
                        .build();
            }
            if (bc.isReady()) { go.run(); return; }
            bc.startConnection(new BillingClientStateListener() {
                @Override public void onBillingSetupFinished(BillingResult br) {
                    if (br.getResponseCode() == BillingClient.BillingResponseCode.OK) go.run();
                    else call.reject("billing_unavailable:" + br.getResponseCode());
                }
                @Override public void onBillingServiceDisconnected() { }
            });
        } catch (Throwable t) {
            call.reject("billing_error:" + t.getClass().getSimpleName());
        }
    }

    @PluginMethod
    public void purchase(final PluginCall call) {
        final String plan = call.getString("plan");
        final String pid = HmBillingLogic.productId(plan);
        if (pid == null) { call.reject("bad_plan"); return; }
        if (getActivity() == null) { call.reject("no_activity"); return; }
        withClient(call, new Runnable() { @Override public void run() {
            final String type = HmBillingLogic.isSub(plan) ? BillingClient.ProductType.SUBS : BillingClient.ProductType.INAPP;
            List<QueryProductDetailsParams.Product> ps = new ArrayList<>();
            ps.add(QueryProductDetailsParams.Product.newBuilder().setProductId(pid).setProductType(type).build());
            bc.queryProductDetailsAsync(QueryProductDetailsParams.newBuilder().setProductList(ps).build(),
                (br, list) -> {
                    if (br.getResponseCode() != BillingClient.BillingResponseCode.OK || list == null || list.isEmpty()) {
                        call.reject("product_unavailable"); return;
                    }
                    final ProductDetails pd = list.get(0);
                    BillingFlowParams.ProductDetailsParams.Builder pb = BillingFlowParams.ProductDetailsParams.newBuilder().setProductDetails(pd);
                    if (HmBillingLogic.isSub(plan)) {
                        List<ProductDetails.SubscriptionOfferDetails> offers = pd.getSubscriptionOfferDetails();
                        if (offers == null || offers.isEmpty()) { call.reject("offer_unavailable"); return; }
                        pb.setOfferToken(offers.get(0).getOfferToken());
                    }
                    final BillingFlowParams fp = BillingFlowParams.newBuilder()
                            .setProductDetailsParamsList(Collections.singletonList(pb.build())).build();
                    pending = call; pendingPlan = plan;
                    getBridge().saveCall(call);
                    getActivity().runOnUiThread(new Runnable() { @Override public void run() {
                        BillingResult r = bc.launchBillingFlow(getActivity(), fp);
                        if (r.getResponseCode() != BillingClient.BillingResponseCode.OK) {
                            PluginCall c = pending; pending = null;
                            if (c != null) c.reject("launch_failed:" + r.getResponseCode());
                        }
                    }});
                });
        }});
    }

    @Override
    public void onPurchasesUpdated(BillingResult br, List<Purchase> purchases) {
        final PluginCall c = pending; pending = null;
        if (c == null) return;
        int rc = br.getResponseCode();
        if (rc == BillingClient.BillingResponseCode.USER_CANCELED) {
            JSObject o = new JSObject(); o.put("ok", false); o.put("canceled", true); c.resolve(o); return;
        }
        if (rc == BillingClient.BillingResponseCode.ITEM_ALREADY_OWNED) {
            // اشتراها قبل كده: نخليه يعمل استعادة
            JSObject o = new JSObject(); o.put("ok", false); o.put("owned", true); c.resolve(o); return;
        }
        if (rc != BillingClient.BillingResponseCode.OK || purchases == null) { c.reject("purchase_failed:" + rc); return; }
        for (final Purchase p : purchases) {
            if (p.getPurchaseState() == Purchase.PurchaseState.PENDING) {
                JSObject o = new JSObject(); o.put("ok", false); o.put("pending", true); c.resolve(o); return;
            }
            if (p.getPurchaseState() != Purchase.PurchaseState.PURCHASED) continue;
            String plan = p.getProducts().isEmpty() ? pendingPlan : HmBillingLogic.planOf(p.getProducts().get(0));
            if (plan == null) plan = pendingPlan;
            final String fplan = plan;
            final Runnable done = new Runnable() { @Override public void run() {
                JSObject o = new JSObject(); o.put("ok", true); o.put("plan", fplan);
                o.put("until", HmBillingLogic.untilFor(fplan, System.currentTimeMillis()));
                c.resolve(o);
            }};
            if (!p.isAcknowledged()) {
                bc.acknowledgePurchase(AcknowledgePurchaseParams.newBuilder().setPurchaseToken(p.getPurchaseToken()).build(),
                        ackRes -> done.run());
            } else done.run();
            return;
        }
        JSObject o = new JSObject(); o.put("ok", false); c.resolve(o);
    }

    /** استعادة/تحديث: بيرجّع أفضل اشتراك أو شراء نشط. none:true = متأكدين إن مفيش. أي خطأ اتصال = reject (من غير سحب Pro). */
    @PluginMethod
    public void restore(final PluginCall call) {
        withClient(call, new Runnable() { @Override public void run() {
            bc.queryPurchasesAsync(QueryPurchasesParams.newBuilder().setProductType(BillingClient.ProductType.SUBS).build(),
                (brS, subs) -> {
                    if (brS.getResponseCode() != BillingClient.BillingResponseCode.OK) { call.reject("query_failed:" + brS.getResponseCode()); return; }
                    final String bestSub = bestOf(subs);
                    bc.queryPurchasesAsync(QueryPurchasesParams.newBuilder().setProductType(BillingClient.ProductType.INAPP).build(),
                        (brI, inapp) -> {
                            if (brI.getResponseCode() != BillingClient.BillingResponseCode.OK) { call.reject("query_failed:" + brI.getResponseCode()); return; }
                            String best = HmBillingLogic.better(bestSub, bestOf(inapp));
                            JSObject o = new JSObject();
                            if (best == null) { o.put("ok", false); o.put("none", true); }
                            else {
                                o.put("ok", true); o.put("plan", best);
                                o.put("until", HmBillingLogic.untilFor(best, System.currentTimeMillis()));
                            }
                            call.resolve(o);
                        });
                });
        }});
    }

    private String bestOf(List<Purchase> list) {
        String best = null;
        if (list == null) return null;
        for (Purchase p : list) {
            if (p.getPurchaseState() != Purchase.PurchaseState.PURCHASED) continue;
            if (!p.isAcknowledged()) {
                try { bc.acknowledgePurchase(AcknowledgePurchaseParams.newBuilder().setPurchaseToken(p.getPurchaseToken()).build(), r -> { }); } catch (Throwable t) { }
            }
            for (String id : p.getProducts()) best = HmBillingLogic.better(best, HmBillingLogic.planOf(id));
        }
        return best;
    }
}
'''


def die(m):
    print("ERROR billing_apply: " + m); sys.exit(1)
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

    # ---- gradle dependency ----
    if not os.path.isfile(GRADLE): die("app/build.gradle not found")
    g = rd(GRADLE)
    if "com.android.billingclient:billing" not in g:
        g, n = re.subn(r"(dependencies\s*\{)", r"\1\n    implementation '" + DEP + "'", g, count=1)
        if n != 1: die("dependencies block not found in build.gradle")
        wr(GRADLE, g)

    # ---- register plugin ----
    ma = rd(MA)
    if "HmBillingPlugin" not in ma:
        ma, n = re.subn(r"super\.onCreate\(", "registerPlugin(HmBillingPlugin.class); super.onCreate(", ma, count=1)
        if n != 1: die("super.onCreate not found in MainActivity")
        wr(MA, ma)

    for need, f in (("HmBillingPlugin", MA), ("billingclient", GRADLE),
                    ("class HmBillingPlugin", os.path.join(PK, "HmBillingPlugin.java")),
                    ("class HmBillingLogic", os.path.join(PK, "HmBillingLogic.java"))):
        if need not in rd(f): die("verification failed: " + need)
    print("billing installed")


if __name__ == "__main__":
    main()
