package com.habitmentality.app;

/** منطق المقاطعة: كلمات الوقف + تجاهل الصدى + إعادة المحاولة. */
public class SirenBargeTest {
    static int pass = 0, fail = 0;
    static void t(String n, boolean ok) { if (ok) pass++; else fail++; System.out.println((ok ? "✓ " : "✗ ") + n); }
    static String norm(String s) { return s.replaceAll("[أإآ]", "ا").replace('ى', 'ي').replace('ة', 'ه').replaceAll("[.،,!؟?]+$", "").trim().toLowerCase(); }
    public static void main(String[] a) {
        for (String s : new String[]{"استنى", "استني شوية", "اسكت", "كفاية", "كفايه كده", "وقف", "خلاص", "سايرون استنى", "هاي سايرون وقف", "يا سايرون كفاية", "بس", "لحظة", "stop", "wait"})
            t("stop: " + s, SirenBarge.isStop(norm(s)));
        for (String s : new String[]{"", "ايه الاخبار", "اتصل بماما", "افتح الكشاف", "استنى لما اروح اجيب الموبايل بتاعي", "كفاية عليا النهارده جدا", "خلاص هروح", "سجل المشي", "سايرون"})
            t("not stop: [" + s + "]", !SirenBarge.isStop(norm(s)));
        t("null-safe", !SirenBarge.isStop(null) && !SirenBarge.echoOf(null, "x") && !SirenBarge.echoOf("x", null));
        String spoken = norm("تمام خلاص عملت لك كل حاجة ومفيش حاجة باقية");
        t("echo: stop word inside spoken text is ignored", SirenBarge.echoOf(norm("خلاص"), spoken));
        t("echo: with wake prefix", SirenBarge.echoOf(norm("سايرون خلاص"), spoken));
        t("not echo: real interruption", !SirenBarge.echoOf(norm("استنى"), spoken));
        t("not echo: wake + stop not in text", !SirenBarge.echoOf(norm("سايرون وقف"), spoken));
        t("retry: normal errors only", SirenBarge.retry(0, 0) && SirenBarge.retry(6, 5) && SirenBarge.retry(7, 39));
        t("retry: stops on busy/client/audio errors", !SirenBarge.retry(8, 0) && !SirenBarge.retry(5, 0) && !SirenBarge.retry(3, 0) && !SirenBarge.retry(2, 0));
        t("retry: capped", !SirenBarge.retry(7, 40));
        t("stuck: waiting for result after end of speech under 8s is fine", !SirenBarge.stuck(10000, 5000, true, 0));
        t("stuck: no result 8s+ after end of speech", SirenBarge.stuck(14000, 5000, true, 13000));
        t("stuck: rms stopped for 6s+", SirenBarge.stuck(20000, 0, true, 13000));
        t("stuck: rms fresh is fine", !SirenBarge.stuck(20000, 0, true, 18000));
        t("stuck: device without rms is never stuck", !SirenBarge.stuck(60000, 0, false, 0));
        System.out.println((fail == 0 ? "OK" : "FAIL") + ": " + pass + "/" + fail);
        System.exit(fail == 0 ? 0 : 1);
    }
}
