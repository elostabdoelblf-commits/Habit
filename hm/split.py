#!/usr/bin/env python3
"""HABIT MENTALITY - safe splitter.
Moves every inline <script>/<style> out of index.html into files, IN PLACE and IN ORDER,
so behaviour is identical. Output: index.html (slim) + m/ folder. Original saved as index.full.html"""
import re, os, sys, shutil, hashlib
SRC = sys.argv[1] if len(sys.argv) > 1 else 'index.html'
s = open(SRC, encoding='utf8').read()
os.makedirs('m/js', exist_ok=True); os.makedirs('m/css', exist_ok=True)
shutil.copyfile(SRC, 'index.full.html')
n = {'js': 0, 'css': 0}
def slug(txt, i):
    m = re.search(r'/\*+\s*(?:=+\s*)?([^*\n]{3,40})', txt)
    base = re.sub(r'[^a-zA-Z0-9]+', '-', m.group(1)).strip('-').lower() if m else ''
    return base[:24] if re.search('[a-z]', base) else ''
def js(m):
    attrs, body = m.group(1), m.group(2)
    if 'src=' in attrs or re.search(r'type=["\'](?!text/javascript|module)', attrs) or not body.strip():
        return m.group(0)
    if re.search(r'type=["\']module', attrs): return m.group(0)
    n['js'] += 1
    idm = re.search(r'id="([^"]+)"', attrs)
    name = '%03d-%s.js' % (n['js'], (idm.group(1) if idm else slug(body, n['js']) or 'part'))
    open('m/js/' + name, 'w', encoding='utf8').write(body.strip('\n') + '\n')
    return '<script src="m/js/%s"></script>' % name
def css(m):
    attrs, body = m.group(1), m.group(2)
    if not body.strip(): return m.group(0)
    n['css'] += 1
    name = '%03d.css' % n['css']
    open('m/css/' + name, 'w', encoding='utf8').write(body.strip('\n') + '\n')
    return '<link rel="stylesheet" href="m/css/%s">' % name
s2 = re.sub(r'<script\b([^>]*)>(.*?)</script>', js, s, flags=re.S)
s2 = re.sub(r'<style\b([^>]*)>(.*?)</style>', css, s2, flags=re.S)
open('index.html', 'w', encoding='utf8').write(s2)
print('JS files:', n['js'], '| CSS files:', n['css'], '| index.html: %d -> %d bytes' % (len(s), len(s2)))
