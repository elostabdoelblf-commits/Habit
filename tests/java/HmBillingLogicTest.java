package com.habitmentality.app;

public class HmBillingLogicTest {
    static int ok = 0, bad = 0;
    static void eq(String n, Object a, Object b) {
        if ((a == null && b == null) || (a != null && a.equals(b))) ok++;
        else { bad++; System.out.println("✗ " + n + " got=" + a + " want=" + b); }
    }
    public static void main(String[] x) {
        eq("pid m", HmBillingLogic.productId("m"), "hm_pro_monthly");
        eq("pid y", HmBillingLogic.productId("y"), "hm_pro_yearly");
        eq("pid l", HmBillingLogic.productId("l"), "hm_pro_lifetime");
        eq("pid bad", HmBillingLogic.productId("x"), null);
        eq("pid null", HmBillingLogic.productId(null), null);
        eq("plan m", HmBillingLogic.planOf("hm_pro_monthly"), "m");
        eq("plan y", HmBillingLogic.planOf("hm_pro_yearly"), "y");
        eq("plan l", HmBillingLogic.planOf("hm_pro_lifetime"), "l");
        eq("plan bad", HmBillingLogic.planOf("other"), null);
        eq("sub m", HmBillingLogic.isSub("m"), true);
        eq("sub y", HmBillingLogic.isSub("y"), true);
        eq("sub l", HmBillingLogic.isSub("l"), false);
        long d = 86400000L;
        eq("until m", HmBillingLogic.untilFor("m", 1000L), 1000L + 35 * d);
        eq("until y", HmBillingLogic.untilFor("y", 1000L), 1000L + 370 * d);
        eq("until l", HmBillingLogic.untilFor("l", 1000L), 0L);
        eq("best null,m", HmBillingLogic.better(null, "m"), "m");
        eq("best m,null", HmBillingLogic.better("m", null), "m");
        eq("best m,y", HmBillingLogic.better("m", "y"), "y");
        eq("best y,l", HmBillingLogic.better("y", "l"), "l");
        eq("best l,m", HmBillingLogic.better("l", "m"), "l");
        eq("best null,null", HmBillingLogic.better(null, null), null);
        System.out.println(bad == 0 ? "OK " + ok + "/0" : "FAIL " + bad);
        if (bad != 0) System.exit(1);
    }
}
