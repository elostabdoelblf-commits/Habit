package com.habitmentality.app;

import java.util.Arrays;
import java.util.Collections;

/** تشغيل: bash tests/java/run.sh — بيختبر منطق التأكيد النقي (من غير Android). */
public class SirenConfirmTest {
    static int pass = 0, fail = 0;
    static void t(String n, boolean ok) { if (ok) pass++; else fail++; System.out.println((ok ? "✓ " : "✗ ") + n); }
    /** تطبيع مبسّط يحاكي SirenCommands.norm للاختبار فقط. */
    static String norm(String s) { return s.replaceAll("[أإآ]", "ا").replace('ى', 'ي').replace('ة', 'ه').replaceAll("[.،,!؟?]+$", "").trim().toLowerCase(); }
    public static void main(String[] a) {
        for (String y : new String[]{"أيوه", "ايوه كده", "تمام", "نعم", "ماشي", "اكيد", "نفذ", "yes", "اه", "ابعت", "يلا"}) t("yes: " + y, SirenConfirm.isYes(norm(y)));
        for (String n : new String[]{"لأ", "لا", "بلاش", "الغي", "خلاص", "cancel", "لا تبعت", "مش عايز"}) t("no: " + n, SirenConfirm.isNo(norm(n)));
        for (String x : new String[]{"ايه", "ممكن", "اتصل بماما والنبي", "افتح الكشاف", ""}) t("neither: [" + x + "]", !SirenConfirm.isYes(norm(x)) && !SirenConfirm.isNo(norm(x)));
        t("yes≠no", !SirenConfirm.isYes("لا") && !SirenConfirm.isNo("ايوه"));
        t("null-safe", !SirenConfirm.isYes(null) && !SirenConfirm.isNo(null));
        SirenConfirm.Sens s = c -> norm(c).matches("^(?:اتصل|كلم|رن|ابعت|ارسل).*");
        t("needs: call", SirenConfirm.needs(true, Collections.singletonList("اتصل بماما"), s));
        t("needs: sms in chain", SirenConfirm.needs(true, Arrays.asList("شغل الكشاف", "ابعت رسالة لبابا تقول وصلت"), s));
        t("needs: harmless", !SirenConfirm.needs(true, Arrays.asList("شغل الكشاف", "افتح يوتيوب"), s));
        t("needs: off switch", !SirenConfirm.needs(false, Collections.singletonList("اتصل بماما"), s));
        t("needs: null/empty", !SirenConfirm.needs(true, null, s) && !SirenConfirm.needs(true, Arrays.asList("", null), s) && !SirenConfirm.needs(true, Collections.singletonList("اتصل"), null));
        String q = SirenConfirm.question("  اتصل   بماما ");
        t("question re-reads command", q.contains("اتصل بماما") && q.contains("أيوه") && q.contains("لأ"));
        t("question truncates", SirenConfirm.question(new String(new char[400]).replace('\0', 'ا')).length() < 200);
        SirenConfirm.Pending p = new SirenConfirm.Pending("x", null, null, 0, false, 1000L);
        t("pending fresh/expired", p.fresh(1000L + SirenConfirm.TTL_MS) && !p.fresh(1000L + SirenConfirm.TTL_MS + 1));
        System.out.println((fail == 0 ? "OK" : "FAIL") + ": " + pass + "/" + fail);
        System.exit(fail == 0 ? 0 : 1);
    }
}
