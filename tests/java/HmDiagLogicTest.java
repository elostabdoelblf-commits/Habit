package com.habitmentality.app;

public class HmDiagLogicTest {
    static int ok = 0, bad = 0;
    static void t(String n, boolean c) { if (c) ok++; else { bad++; System.out.println("✗ " + n); } }
    public static void main(String[] x) {
        t("names", "CRASH".equals(HmDiagLogic.reasonName(4)) && "CRASH_NATIVE".equals(HmDiagLogic.reasonName(5)) && "ANR".equals(HmDiagLogic.reasonName(6)) && "LOW_MEMORY".equals(HmDiagLogic.reasonName(3)) && "USER_REQUESTED".equals(HmDiagLogic.reasonName(10)));
        t("unknown number", "REASON_99".equals(HmDiagLogic.reasonName(99)));
        t("abnormal", HmDiagLogic.abnormal(4) && HmDiagLogic.abnormal(5) && HmDiagLogic.abnormal(6) && HmDiagLogic.abnormal(3) && HmDiagLogic.abnormal(7));
        t("normal exits are not abnormal", !HmDiagLogic.abnormal(10) && !HmDiagLogic.abnormal(1) && !HmDiagLogic.abnormal(11) && !HmDiagLogic.abnormal(0));
        t("explain has arabic for crash and lowmem", HmDiagLogic.explain(4).length() > 3 && HmDiagLogic.explain(3).length() > 3 && HmDiagLogic.explain(0).isEmpty());
        System.out.println(bad == 0 ? "OK " + ok + "/0" : "FAIL " + bad);
        if (bad != 0) System.exit(1);
    }
}
