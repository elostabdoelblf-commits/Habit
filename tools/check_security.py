#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
check_security.py — "ratchet" أمان: بيعدّ الأنماط الخطرة في source/ ويفشل لو أي عدّاد زاد عن الخط الأساسي
(tools/security-baseline.json). الهدف: الأرقام تنزل بس، مفيش كود جديد يزوّد سطح XSS.

الاستخدام:
    python3 tools/check_security.py [source]           # يفحص
    python3 tools/check_security.py [source] --update  # يكتب الأرقام الحالية كخط أساس جديد (بعد ما تنزّلها)
eval / new Function / document.write / javascript: خط أساسهم 0 وأي واحد جديد يفشل البناء.
"""
import glob, json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
BASE = os.path.join(HERE, 'security-baseline.json')
PATTERNS = {
    'eval_or_new_function': r'(?<![\w.$])eval\(|\(\s*0\s*,\s*eval\s*\)|new Function\(',
    'document_write': r'document\.write',
    'javascript_urls': r'javascript:',
    'innerHTML_assign': r'\.innerHTML\s*\+?=',
    'insertAdjacentHTML': r'insertAdjacentHTML',
    'outerHTML_assign': r'outerHTML\s*=',
    'inline_event_handlers': r'[\s"\']on(?:click|dblclick|change|input|submit|key[a-z]+|focus|blur|load|error|toggle|paste|drag[a-z]*|drop|mouse[a-z]+|touch[a-z]+|pointer[a-z]+|context[a-z]+|wheel|scroll)\s*=\s*["\\\\\']',
}

def count(src):
    files = glob.glob(os.path.join(src, 'src', 'js', '*.js')) + [os.path.join(src, 'index.html')]
    files += glob.glob(os.path.join(os.path.dirname(os.path.abspath(src)), 'hm-*.js'))
    text = ''.join(open(f, encoding='utf-8', errors='ignore').read() for f in sorted(files) if os.path.isfile(f))
    out = {k: len(re.findall(p, text)) for k, p in PATTERNS.items()}
    # سياسة الـ CSP بتاعة الـ APK (harden/setup.sh): 'unsafe-eval' لازم يفضل ممنوع
    hp = os.path.join(os.path.dirname(os.path.abspath(src)), 'harden', 'setup.sh')
    out['apk_csp_unsafe_eval'] = len(re.findall(r"script-src[^\n]*'unsafe-eval'", open(hp, encoding='utf-8').read())) if os.path.isfile(hp) else 0
    return out

if __name__ == '__main__':
    a = [x for x in sys.argv[1:] if not x.startswith('--')]
    src = a[0] if a else 'source'
    cur = count(src)
    if '--update' in sys.argv:
        json.dump(cur, open(BASE, 'w', encoding='utf-8'), indent=1, sort_keys=True); open(BASE, 'a').write('\n')
        print('baseline updated:', cur); sys.exit(0)
    base = json.load(open(BASE, encoding='utf-8'))
    bad = 0
    for k, v in sorted(cur.items()):
        b = base.get(k, 0)
        mark = '✓' if v <= b else '✗'
        note = '' if v == b else (f'  (نزل من {b} — شغّل --update لتثبيت التحسين)' if v < b else f'  ← زاد عن {b}')
        print(f'{mark} {k}: {v}{note}')
        bad += v > b
    print('FAIL: عدّاد أمان زاد' if bad else 'OK: مفيش زيادة في الأنماط الخطرة')
    sys.exit(1 if bad else 0)
