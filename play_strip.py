#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
play_strip.py — يشيل ميزة قفل التطبيقات (Accessibility) ووقت الشاشة (Usage Stats) من نسخة Google Play.
بيشتغل في الـ workflow بعد notif_apply.py وقبل `npx cap sync` لما PLAY_BUILD=1:
    - name: Play build - strip app lock + screen time
      if: ${{ env.PLAY_BUILD == '1' }}
      run: python3 play_strip.py
مفيش تعديل في notif_apply.py / harden_lock.py / screentime_apply.py.
"""
import glob, os, re, sys

ROOT = os.getcwd()
MAIN = os.path.join(ROOT, "android", "app", "src", "main")
MAN = os.path.join(MAIN, "AndroidManifest.xml")

def die(m):
    print("ERROR play_strip: " + m); sys.exit(1)

def rd(p):
    return open(p, encoding="utf-8").read()

def wr(p, s):
    open(p, "w", encoding="utf-8", newline="\n").write(s)

if not os.path.isfile(MAN): die("AndroidManifest.xml not found")
mas = glob.glob(os.path.join(MAIN, "java", "**", "MainActivity.java"), recursive=True)
if not mas: die("MainActivity.java not found")
PK = os.path.dirname(mas[0])

# 1) delete the generated classes/resources
for f in ("HabitBlockService.java", "HabitBlockPlugin.java", "HmScreenTime.java", "HmScreenTimePlugin.java"):
    p = os.path.join(PK, f)
    if os.path.isfile(p):
        os.remove(p); print("removed", f)
for rel in (("res", "xml", "hm_block_service.xml"), ("res", "values", "hm_block_strings.xml"), ("res", "values-en", "hm_block_strings.xml")):
    p = os.path.join(MAIN, *rel)
    if os.path.isfile(p):
        os.remove(p); print("removed", "/".join(rel))

# 2) manifest: service, usage-stats permission, launcher-apps query
man = rd(MAN)
man = re.sub(r"\s*<service\b[^>]*HabitBlockService.*?</service>", "", man, flags=re.S)
man = re.sub(r"\s*<uses-permission[^>]*PACKAGE_USAGE_STATS[^>]*/>", "", man)
man = re.sub(r'<intent><action android:name="android.intent.action.MAIN"\s*/><category android:name="android.intent.category.LAUNCHER"\s*/></intent><!-- hm_block_queries -->', "", man)
man = re.sub(r"\s*<queries>\s*</queries>", "", man)
wr(MAN, man)

# 3) MainActivity: unregister the removed plugins
ma = rd(mas[0])
ma = re.sub(r"[ \t]*registerPlugin\((HabitBlockPlugin|HmScreenTimePlugin)\.class\);\n?", "", ma)
wr(mas[0], ma)

# 4) verify nothing is left (build fails loudly otherwise)
left = []
for needle, text, where in (
    ("BIND_ACCESSIBILITY_SERVICE", man, "manifest"), ("HabitBlockService", man, "manifest"),
    ("PACKAGE_USAGE_STATS", man, "manifest"), ("hm_block_queries", man, "manifest"),
    ("HabitBlockPlugin", ma, "MainActivity"), ("HmScreenTimePlugin", ma, "MainActivity"),
):
    if needle in text: left.append(needle + " in " + where)
for p in glob.glob(os.path.join(PK, "*.java")):
    if re.search(r"HabitBlockService|HmScreenTime\b", rd(p)): left.append("reference in " + os.path.basename(p))
if left: die("leftovers: " + ", ".join(left))
print("Play build: app lock + screen time removed")
