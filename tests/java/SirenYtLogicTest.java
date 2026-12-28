package com.habitmentality.app;

public class SirenYtLogicTest {
    static int ok = 0, bad = 0;
    static void t(String n, boolean c) { if (c) ok++; else { bad++; System.out.println("✗ " + n); } }
    static String q(String s) { int[] p = SirenYtLogic.span(s); return p == null ? null : s.substring(p[0], p[1]); }
    public static void main(String[] x) {
        t("افتح اغنية على يوتيوب", "كل يوم لعمرو دياب".equals(q("افتح اغنيه كل يوم لعمرو دياب علي اليوتيوب")));
        t("افتح أغنية (ة)", "تامر حسني".equals(q("افتح اغنية تامر حسني على يوتيوب")));
        t("شغل X على يوتيوب بدون اسم نوع", "عمرو دياب نور العين".equals(q("شغل عمرو دياب نور العين علي يوتيوب")));
        t("افتحلي فيديو", "طريقة عمل الكيك".equals(q("افتحلي فيديو طريقة عمل الكيك علي اليوتيوب")));
        t("حط", "القران سوره الكهف".equals(q("حط القران سوره الكهف في يوتيوب")));
        t("بدون يوتيوب لا", q("افتح اغنيه كل يوم") == null);
        t("افتح يوتيوب لوحدها لا", q("افتح يوتيوب") == null && q("افتح علي يوتيوب") == null);
        t("تطبيق تاني لا", q("افتح الواتس علي الموبايل") == null);
        t("skip ids", SirenYtLogic.isSkip(null, null, "com.google.android.youtube:id/skip_ad_button"));
        t("skip ar text", SirenYtLogic.isSkip("تخطي الإعلان", null, null) && SirenYtLogic.isSkip(null, "تخطّي الإعلانات", null) && SirenYtLogic.isSkip("تخطي", null, null));
        t("skip en", SirenYtLogic.isSkip("Skip ads", null, null) && SirenYtLogic.isSkip("Skip", null, null) && SirenYtLogic.isSkip("Skip Ad", null, null));
        t("مش skip", !SirenYtLogic.isSkip("تخطي الإعلان بعد 5 ثواني", null, null) && !SirenYtLogic.isSkip("Subscribe", null, null) && !SirenYtLogic.isSkip("اشترك", null, null) && !SirenYtLogic.isSkip("", "", "x:id/title"));
        t("أمر صوتي", SirenYtLogic.isSkipCommand("تخطي الاعلان") && SirenYtLogic.isSkipCommand("يا سايرون عدي الاعلانات") && SirenYtLogic.isSkipCommand("skip الاعلان"));
        t("أمر صوتي سلبي", !SirenYtLogic.isSkipCommand("تخطي") && !SirenYtLogic.isSkipCommand("افتح اغنيه"));
        System.out.println(bad == 0 ? "OK " + ok + "/0" : "FAIL " + bad);
        if (bad != 0) System.exit(1);
    }
}
