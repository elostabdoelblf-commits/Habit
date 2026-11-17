#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
security_apply.py — خطوة الأمان (1) لـ HABIT MENTALITY.

مكانه في main.yml: بعد خطوة "Security hardening + release signing"
(bash harden/setup.sh) وقبل `npx capacitor-assets generate`:

    - name: Security tighten (no eval, no backup, no cleartext)
      run: python3 security_apply.py

بيعمل 4 حاجات، وكل واحدة idempotent (تشغيله مرتين مش بيكسر حاجة)،
وبيوقف البناء بخطأ واضح لو حاجة مش زي المتوقع:
  1) يشيل eval من بلوك hm-quotefix (بيستخدم window[n] بدله)
  2) يشيل 'unsafe-eval' من CSP في www/index.html (بيسيب wasm-unsafe-eval لـ vosk)
  3) android:allowBackup="false" في AndroidManifest.xml
  4) android:usesCleartextTraffic="false"
"""
import os, re, sys

ROOT = os.getcwd()
INDEX = os.path.join(ROOT, "www", "index.html")
MANIFEST = os.path.join(ROOT, "android", "app", "src", "main", "AndroidManifest.xml")


def die(m):
    print("ERROR security_apply: " + m)
    sys.exit(1)


def rd(p):
    with open(p, encoding="utf-8") as f:
        return f.read()


def wr(p, s):
    with open(p, "w", encoding="utf-8") as f:
        f.write(s)


# ---------- 1) eval في hm-quotefix ----------
if not os.path.isfile(INDEX):
    die("www/index.html not found")
s = rd(INDEX)

OLD_GET = "const f=eval(n);"
OLD_SET = "eval(n+'=w')"
NEW_GET = "const f=window[n];"
NEW_SET = "window[n]=w"

if OLD_GET in s or OLD_SET in s:
    if s.count(OLD_GET) != 1 or s.count(OLD_SET) != 1:
        die("unexpected number of eval patterns (get=%d set=%d)" % (s.count(OLD_GET), s.count(OLD_SET)))
    s = s.replace(OLD_GET, NEW_GET).replace(OLD_SET, NEW_SET)
    print("patched: eval -> window[n] in hm-quotefix")
else:
    print("skip: hm-quotefix eval already patched")

# أي eval( أو new Function متبقي = وقف، عشان نعرف قبل ما نشيل unsafe-eval
left = re.findall(r"(?<![\w.$])eval\(|new Function\(", s)
if left:
    die("%d eval/new Function usage(s) still in www/index.html — can't drop unsafe-eval" % len(left))

# ---------- 2) CSP ----------
m = re.search(r'<meta[^>]*http-equiv="Content-Security-Policy"[^>]*>', s)
if not m:
    die("CSP meta not found in www/index.html (harden/setup.sh should have injected it)")
tag = m.group(0)
if "'unsafe-eval'" in tag:
    new_tag = tag.replace(" 'unsafe-eval'", "")
    assert "'unsafe-eval'" not in new_tag
    s = s.replace(tag, new_tag, 1)
    print("patched: removed 'unsafe-eval' from CSP")
else:
    print("skip: CSP has no 'unsafe-eval'")
if "'wasm-unsafe-eval'" not in s[m.start():m.start() + len(tag)]:
    print("note: CSP has no 'wasm-unsafe-eval' — vosk (WASM) would need it")
wr(INDEX, s)

# ---------- 3+4) manifest ----------
if not os.path.isfile(MANIFEST):
    die("AndroidManifest.xml not found (run after `npx cap add android`)")
x = rd(MANIFEST)
m = re.search(r"<application\b[^>]*>", x)
if not m:
    die("<application> tag not found")
app = m.group(0)
new = app


def setattr_(tag, name, val):
    if re.search(r'android:%s="[^"]*"' % name, tag):
        return re.sub(r'android:%s="[^"]*"' % name, 'android:%s="%s"' % (name, val), tag)
    return tag.replace("<application", '<application android:%s="%s"' % (name, val), 1)


new = setattr_(new, "allowBackup", "false")
new = setattr_(new, "usesCleartextTraffic", "false")
if new != app:
    x = x.replace(app, new, 1)
    wr(MANIFEST, x)
    print("patched: allowBackup=false, usesCleartextTraffic=false")
else:
    print("skip: manifest already hardened")

chk = rd(MANIFEST)
if 'android:allowBackup="false"' not in chk or 'android:usesCleartextTraffic="false"' not in chk:
    die("manifest check failed")
print("security_apply: OK")
