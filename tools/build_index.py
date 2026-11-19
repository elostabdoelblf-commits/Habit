#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
build_index.py — يجمّع src/ في index.html واحد (inline) بنفس الشكل الأصلي بالظبط.

ليه؟ قياسك في main.yml أثبت إن ملفات كتير = إقلاع أبطأ، فالإنتاج يفضل ملف واحد،
لكن المصدر (اللي بتعدّل فيه) يبقى ملفات صغيرة. السكريبتات الحالية
(security_apply.py / harden / sed ...) بتشتغل على index.html المجمّع، فمفيش حاجة فيها بتتغير.

الاستخدام:
    python3 tools/build_index.py src index.html           # يبني
    python3 tools/build_index.py --check src index.html   # يفشل لو index.html الحالي مش مطابق للي هيتبني من src
المصدر src/ ناتج tools/split.py (index.html + manifest.json + src/js + src/css).
"""
import re, sys, os, json, hashlib

def build(srcdir):
    man = {m['file']: m for m in json.load(open(os.path.join(srcdir, 'manifest.json'), encoding='utf-8'))}
    slim = open(os.path.join(srcdir, 'index.html'), encoding='utf-8', newline='').read()
    used = set()
    def back(m):
        t = m.group(0)
        f = re.search(r'(?:src|href)="((?:src/(?:js|css))/[^"]+)"', t).group(1)
        e = man.get(f)
        if e is None:
            raise SystemExit(f'ERROR build_index: {f} مش في manifest.json')
        p = os.path.join(srcdir, f)
        if not os.path.isfile(p):
            raise SystemExit(f'ERROR build_index: الملف ناقص {f}')
        used.add(f)
        body = open(p, encoding='utf-8', newline='').read()
        a = (' ' + e['attrs']) if e['attrs'] else ''
        tag = 'script' if t.startswith('<script') else 'style'
        return f'<{tag}{a}>{body}</{tag}>'
    out = re.sub(r'<script src="src/js/[^"]+"></script>|<link rel="stylesheet" href="src/css/[^"]+">', back, slim)
    orphan = set(man) - used
    if orphan:
        raise SystemExit('ERROR build_index: ملفات في manifest مش مستخدمة في index.html: ' + ', '.join(sorted(orphan)[:5]))
    return out

if __name__ == '__main__':
    check = '--check' in sys.argv
    a = [x for x in sys.argv[1:] if x != '--check']
    if len(a) != 2:
        raise SystemExit(__doc__)
    html = build(a[0])
    h = hashlib.sha256(html.encode('utf-8')).hexdigest()[:12]
    if check:
        cur = open(a[1], encoding='utf-8', newline='').read()
        if cur != html:
            raise SystemExit(f'FAIL: {a[1]} مش مطابق للي بيتبني من {a[0]} (sha {h}) — شغّل build_index.py من غير --check وارفع الناتج')
        print(f'OK: {a[1]} مطابق لـ {a[0]} (sha {h}, {len(html)} bytes)')
    else:
        open(a[1], 'w', encoding='utf-8', newline='').write(html)
        print(f'built {a[1]}: {len(html)} bytes, sha {h}')
