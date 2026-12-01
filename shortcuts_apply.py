#!/usr/bin/env python3
"""اختصارات الأيقونة (ضغط مطوّل) + زر في لوحة الإعدادات السريعة (Quick Tile).
بيشتغل بعد voice_overlay_apply.sh (اللي بينشئ shortcuts.xml وأيقونة الصوت). آمن للتكرار.
الاختصارات: صوتي (موجود) + سجّل عادة + ركّز + خطتي — عبر روابط habitmentality://log|focus|plan، والـJS بيوجّهها (293-hm-deeplink.js)."""
import os, re, sys

ROOT = sys.argv[1] if len(sys.argv) > 1 else 'android'
APP = os.path.join(ROOT, 'app/src/main')
PK = os.path.join(APP, 'java/com/habitmentality/app')
M = os.path.join(APP, 'AndroidManifest.xml')


def die(m):
    print('ERROR:', m); sys.exit(1)


def rd(p):
    with open(p, encoding='utf-8') as f:
        return f.read()


def wr(p, s):
    os.makedirs(os.path.dirname(p), exist_ok=True)
    with open(p, 'w', encoding='utf-8') as f:
        f.write(s)


for p in (M, os.path.join(APP, 'res/xml/shortcuts.xml'), os.path.join(APP, 'res/values/strings.xml')):
    if not os.path.exists(p):
        die('ناقص: ' + p)

# ---------- أيقونات (vector) ----------
def icon(name, path):
    wr(os.path.join(APP, 'res/drawable/%s.xml' % name),
       '<?xml version="1.0" encoding="utf-8"?>\n'
       '<vector xmlns:android="http://schemas.android.com/apk/res/android" android:width="48dp" android:height="48dp" android:viewportWidth="48" android:viewportHeight="48">\n'
       '    <path android:fillColor="#1F8A8A" android:pathData="M24,24m-22,0a22,22 0 1,1 44,0a22,22 0 1,1 -44,0" />\n'
       '    <group android:translateX="12" android:translateY="12">\n'
       '        <path android:fillColor="#FFFFFF" android:pathData="%s" />\n'
       '    </group>\n</vector>\n' % path)

icon('hm_ic_check', 'M9,16.2L4.8,12l-1.4,1.4L9,19 21,7l-1.4,-1.4z')
icon('hm_ic_focus', 'M15,1H9v2h6V1zM11,14h2V8h-2v6zM19.03,7.39l1.42,-1.42c-0.43,-0.51 -0.9,-0.99 -1.41,-1.41l-1.42,1.42C16.07,4.74 14.12,4 12,4c-4.97,0 -9,4.03 -9,9s4.02,9 9,9 9,-4.03 9,-9c0,-2.12 -0.74,-4.07 -1.97,-5.61zM12,20c-3.87,0 -7,-3.13 -7,-7s3.13,-7 7,-7 7,3.13 7,7 -3.13,7 -7,7z')
icon('hm_ic_plan', 'M14.4,6L14,4H5v17h2v-7h5.6l0.4,2h7V6z')

# ---------- نصوص ----------
S = os.path.join(APP, 'res/values/strings.xml')
s = rd(S)
add = {
    'hm_log_short': 'سجّل', 'hm_log_long': 'سجّل عادة',
    'hm_focus_short': 'ركّز', 'hm_focus_long': 'ابدأ جلسة تركيز',
    'hm_plan_short': 'خطتي', 'hm_plan_long': 'افتح التخطيط',
    'hm_tile_label': 'سجّل عادة',
}
ins = ''.join('<string name="%s">%s</string>' % (k, v) for k, v in add.items() if 'name="%s"' % k not in s)
if ins:
    if '</resources>' not in s:
        die('strings.xml مفيهوش </resources>')
    s = s.replace('</resources>', ins + '</resources>', 1)
    wr(S, s)

# ---------- shortcuts.xml ----------
def sc(i, icon_name, short, long_, target, uri=None):
    data = ' android:data="%s"' % uri if uri else ''
    return ('  <shortcut android:shortcutId="%s" android:enabled="true" android:icon="@drawable/%s" android:shortcutShortLabel="@string/%s" android:shortcutLongLabel="@string/%s">\n'
            '    <intent android:action="android.intent.action.VIEW"%s android:targetPackage="com.habitmentality.app" android:targetClass="com.habitmentality.app.%s" />\n'
            '  </shortcut>\n') % (i, icon_name, short, long_, data, target)

voice = sc('hm_voice', 'hm_ic_voice', 'hm_voice_short', 'hm_voice_long', 'VoiceOverlayActivity')
xml = ('<?xml version="1.0" encoding="utf-8"?>\n<shortcuts xmlns:android="http://schemas.android.com/apk/res/android">\n' + voice +
       sc('hm_log', 'hm_ic_check', 'hm_log_short', 'hm_log_long', 'MainActivity', 'habitmentality://log') +
       sc('hm_focus', 'hm_ic_focus', 'hm_focus_short', 'hm_focus_long', 'MainActivity', 'habitmentality://focus') +
       sc('hm_plan', 'hm_ic_plan', 'hm_plan_short', 'hm_plan_long', 'MainActivity', 'habitmentality://plan') +
       '</shortcuts>\n')
if 'hm_ic_voice' not in rd(os.path.join(APP, 'res/xml/shortcuts.xml')):
    die('shortcuts.xml مش بتاع الصوت — voice_overlay_apply.sh لازم يشتغل الأول')
wr(os.path.join(APP, 'res/xml/shortcuts.xml'), xml)

# ---------- المانيفست: hosts الروابط + خدمة الـTile ----------
m = rd(M)
for h in ('log', 'focus', 'plan'):
    d = '<data android:scheme="habitmentality" android:host="%s"/>' % h
    if d not in m:
        anchor = '<data android:scheme="habitmentality" android:host="voice"/>'
        if anchor not in m:
            die('intent-filter الصوت مش موجود')
        m = m.replace(anchor, anchor + d, 1)
if 'HmTileService' not in m:
    svc = ('<service android:name=".HmTileService" android:exported="true" android:icon="@drawable/hm_ic_check" '
           'android:label="@string/hm_tile_label" android:permission="android.permission.BIND_QUICK_SETTINGS_TILE">'
           '<intent-filter><action android:name="android.service.quicksettings.action.QS_TILE"/></intent-filter></service>')
    if '</application>' not in m:
        die('المانيفست مفيهوش </application>')
    m = m.replace('</application>', svc + '</application>', 1)
wr(M, m)

# ---------- كلاس الـTile ----------
wr(os.path.join(PK, 'HmTileService.java'), '''package com.habitmentality.app;

import android.app.PendingIntent;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.service.quicksettings.Tile;
import android.service.quicksettings.TileService;

/** زر «سجّل عادة» في لوحة الإعدادات السريعة: يفتح التطبيق على اليوم. */
public class HmTileService extends TileService {
    @Override
    public void onStartListening() {
        Tile t = getQsTile();
        if (t != null) {
            t.setState(Tile.STATE_INACTIVE);
            t.updateTile();
        }
    }

    @Override
    public void onClick() {
        Intent i = new Intent(Intent.ACTION_VIEW, Uri.parse("habitmentality://log"));
        i.setClass(this, MainActivity.class);
        i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        try {
            if (Build.VERSION.SDK_INT >= 34) {
                PendingIntent pi = PendingIntent.getActivity(this, 0, i, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
                startActivityAndCollapse(pi);
            } else {
                startActivityAndCollapse(i);
            }
        } catch (Exception e) {
            // لو فشل (قيد النظام) مفيش حاجة تتعمل — المستخدم يفتح التطبيق عادي
        }
    }
}
''')

# ---------- تحقق ----------
m = rd(M)
for need in ('android:host="log"', 'android:host="focus"', 'android:host="plan"', 'HmTileService'):
    if need not in m:
        die('المانيفست ناقص: ' + need)
for f in ('res/drawable/hm_ic_check.xml', 'res/drawable/hm_ic_focus.xml', 'res/drawable/hm_ic_plan.xml', 'java/com/habitmentality/app/HmTileService.java'):
    if not os.path.exists(os.path.join(APP, f)):
        die('ملف ناقص: ' + f)
print('shortcuts + quick tile: OK')
