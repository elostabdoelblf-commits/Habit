#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
play_siren.py — نسخة Google Play من سايرون: يشيل صلاحيات SMS/Call Log المقيّدة (سياسة جوجل: للتطبيق الافتراضي فقط)
مع الإبقاء على باقي الميزات. بيشتغل بعد siren_apply.py لما PLAY_BUILD=1:
    python3 play_siren.py android
التغيير:
  - إرسال/رد رسالة: يفتح تطبيق الرسائل بنص جاهز (ACTION_SENDTO) والمستخدم يضغط إرسال، بدل SmsManager.
  - قراءة الرسائل الواردة بالصوت (RECEIVE_SMS): متوقفة في نسخة Play.
  - «آخر رقم/المكالمة الفايتة» (READ_CALL_LOG): متوقفة في نسخة Play.
  - مفيش أي تعديل على باقي الصلاحيات (مايك، اتصال، جهات اتصال، تقويم، إتاحة، إشعارات...).
بيفشل بصوت عالي لو أي مرساة مش موجودة، عشان ما يتبنّاش AAB فيه الصلاحيات المقيّدة بالغلط.
"""
import glob, os, re, sys

RESTRICTED = ("SEND_SMS", "RECEIVE_SMS", "READ_CALL_LOG", "WRITE_CALL_LOG", "READ_SMS", "RECEIVE_MMS", "PROCESS_OUTGOING_CALLS")


def die(m):
    print("ERROR play_siren: " + m); sys.exit(1)


def rd(p):
    return open(p, encoding="utf-8").read()


def wr(p, s):
    open(p, "w", encoding="utf-8", newline="\n").write(s)


def sub1(s, old, new, what):
    if s.count(old) != 1:
        die("%s: expected 1 match, found %d" % (what, s.count(old)))
    return s.replace(old, new, 1)


COMPOSE = '''
    /** نسخة Play: بنفتح تطبيق الرسائل بنص جاهز والمستخدم هو اللي يضغط إرسال (من غير SEND_SMS). */
    private static void composeSms(Context c, String num, String body) {
        Intent i = new Intent(Intent.ACTION_SENDTO, Uri.parse("smsto:" + Uri.encode(num)));
        i.putExtra("sms_body", body);
        i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        c.startActivity(i);
    }

    // ---------- الرسائل ----------'''


def patch_commands(s):
    s = sub1(s, "\n    // ---------- الرسائل ----------", COMPOSE, "SirenCommands anchor")
    old = '''        if (c.checkSelfPermission(android.Manifest.permission.SEND_SMS) != PackageManager.PERMISSION_GRANTED)
            throw new SecurityException("sms");
        SmsManager sm = Build.VERSION.SDK_INT >= 31 ? c.getSystemService(SmsManager.class) : SmsManager.getDefault();
        ArrayList<String> parts = sm.divideMessage(body);
        sm.sendMultipartTextMessage(num, null, parts, null, null);
        return "تم إرسال الرسالة إلى " + name + ": " + body;'''
    new = '''        composeSms(c, num, body);
        return "فتحت الرسالة إلى " + name + " جاهزة بالنص: " + body + ". اضغط إرسال.";'''
    s = sub1(s, old, new, "sms()")
    old = '''            if (c.checkSelfPermission(android.Manifest.permission.SEND_SMS) != PackageManager.PERMISSION_GRANTED) throw new SecurityException("sms");
            String body = cl.substring(m.start(1), m.end(1));
            SmsManager sm = Build.VERSION.SDK_INT >= 31 ? c.getSystemService(SmsManager.class) : SmsManager.getDefault();
            sm.sendMultipartTextMessage(to, null, sm.divideMessage(body), null, null);
            String w = nameOf(c, to);
            return "تم الرد على " + (w != null ? w : to) + ": " + body;'''
    new = '''            String body = cl.substring(m.start(1), m.end(1));
            composeSms(c, to, body);
            String w = nameOf(c, to);
            return "فتحت الرد على " + (w != null ? w : to) + " جاهز بالنص: " + body + ". اضغط إرسال.";'''
    s = sub1(s, old, new, "reply")
    old = '''        if (c.checkSelfPermission(android.Manifest.permission.READ_CALL_LOG) != PackageManager.PERMISSION_GRANTED) throw new SecurityException("calllog");'''
    new = '''        if (true) return null; // نسخة Play: سجل المكالمات غير متاح (READ_CALL_LOG مقيّدة)'''
    s = sub1(s, old, new, "calllog")
    return s


def patch_service(s):
    old = 'reg(smsRx, new android.content.IntentFilter("android.provider.Telephony.SMS_RECEIVED"));'
    return sub1(s, old, "// نسخة Play: مفيش استقبال رسائل (RECEIVE_SMS مقيّدة)", "smsRx reg")


def patch_plugin(s):
    for p in ("SEND_SMS", "READ_CALL_LOG", "RECEIVE_SMS"):
        s = sub1(s, "        l.add(Manifest.permission.%s);\n" % p, "", "perms " + p)
    s = sub1(s, 'r.put("sms", granted(Manifest.permission.SEND_SMS));', 'r.put("sms", true);', "status sms")
    s = sub1(s, " && granted(Manifest.permission.RECEIVE_SMS)", "", "status extra")
    return s


def patch_manifest(m):
    for p in RESTRICTED:
        m = re.sub(r'[ \t]*<uses-permission[^>]*android\.permission\.%s"[^>]*/>\n?' % p, "", m)
    return m


def main(root):
    main_dir = os.path.join(root, "app", "src", "main")
    man = os.path.join(main_dir, "AndroidManifest.xml")
    if not os.path.isfile(man):
        die("AndroidManifest.xml not found under " + root)
    def one(name):
        r = glob.glob(os.path.join(main_dir, "java", "**", name), recursive=True)
        if len(r) != 1: die("%s: found %d" % (name, len(r)))
        return r[0]
    for name, fn in (("SirenCommands.java", patch_commands), ("SirenService.java", patch_service), ("SirenPlugin.java", patch_plugin)):
        p = one(name); wr(p, fn(rd(p))); print("patched", name)
    wr(man, patch_manifest(rd(man)))
    left = [p for p in RESTRICTED if re.search(r"android\.permission\.%s\b" % p, rd(man))]
    left += [n for n in ("SEND_SMS", "RECEIVE_SMS", "READ_CALL_LOG") for f in ("SirenCommands.java", "SirenService.java", "SirenPlugin.java")
             if re.search(r"permission\.%s\b" % n, rd(one(f)))]
    if left: die("leftovers: " + ", ".join(sorted(set(left))))
    print("Play build: SMS/Call Log restricted permissions removed")


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "android")
