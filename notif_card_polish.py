#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
notif_card_polish.py — لمسة أخيرة على بطاقة شاشة القفل (تعمل بعد notif_card_apply.py، آمنة للتكرار):
  • حالة «ضغط آخر اليوم» الحمراء 🚨 (بعد 8 مساءً والإنجاز أقل من 50%) بخلفية وزر أحمر
  • اسم كل عادة بلون أولويتها + نقاطها
تشغيل:  python3 notif_card_polish.py android
"""
import glob, os, sys

ROOT = sys.argv[1] if len(sys.argv) > 1 else 'android'
MAIN = os.path.join(ROOT, 'app', 'src', 'main')
cands = glob.glob(os.path.join(MAIN, 'java', '**', 'HabitCard.java'), recursive=True)
if not cands:
    print('SKIP: HabitCard.java غير موجود (شغّل notif_card_apply.py أولًا)'); sys.exit(0)
path = cands[0]
t = open(path, encoding='utf-8').read()
if 'POLISH_V1' in t:
    print('already polished'); sys.exit(0)

def rep(old, new, name):
    global t
    if t.count(old) != 1:
        print('WARN: لم أجد موضع التعديل «%s» — تم تخطيه' % name); return
    t = t.replace(old, new, 1); print('✔ ' + name)

rep('return pct >= 100 ? "done" : pct >= 60 ? "good" : pct >= 30 ? "mid" : "low";',
    '''// POLISH_V1
        if (pct < 100 && pct < 50 && java.util.Calendar.getInstance().get(java.util.Calendar.HOUR_OF_DAY) >= 20) return "urgent";
        return pct >= 100 ? "done" : pct >= 60 ? "good" : pct >= 30 ? "mid" : "low";''', 'urgent tone')
rep('case "low": return ORANGE;', 'case "low": return ORANGE;\n            case "urgent": return 0xFFEF4444;', 'urgent color')
rep('big.setTextViewText(NM[i], o.optString("name"));',
    '''int pts = o.optInt("pts"), pri = o.optInt("p", 2);
                    big.setTextViewText(NM[i], o.optString("name") + (pts > 0 ? "  ·  " + pts + " نقطة" : ""));
                    big.setTextColor(NM[i], pri == 0 ? 0xFFFCA5A5 : pri == 1 ? 0xFFFDE68A : 0xFFE8F0FF);''', 'priority colors')
open(path, 'w', encoding='utf-8').write(t)

NS = 'xmlns:android="http://schemas.android.com/apk/res/android"'
d = os.path.join(MAIN, 'res', 'drawable')
os.makedirs(d, exist_ok=True)
open(os.path.join(d, 'hm_card_bg_urgent.xml'), 'w', encoding='utf-8').write(
 '<?xml version="1.0" encoding="utf-8"?>\n<shape ' + NS + ' android:shape="rectangle">\n'
 '    <gradient android:angle="315" android:startColor="#FF1A1020" android:endColor="#FF4A1A2A" />\n'
 '    <corners android:radius="18dp" />\n    <stroke android:width="1.5dp" android:color="#77EF4444" />\n</shape>\n')
open(os.path.join(d, 'hm_card_btn_urgent.xml'), 'w', encoding='utf-8').write(
 '<?xml version="1.0" encoding="utf-8"?>\n<shape ' + NS + ' android:shape="rectangle">\n'
 '    <solid android:color="#26EF4444" />\n    <corners android:radius="12dp" />\n'
 '    <stroke android:width="1dp" android:color="#AAEF4444" />\n</shape>\n')
print('✔ drawables للحالة الحمراء')
print('تم. ✅')
