#!/usr/bin/env python3
# يضيف wkb (نسب آخر 7 أيام) لحمولة بطاقة شاشة القفل داخل index.html. آمن للتكرار.
import sys
p = sys.argv[1] if len(sys.argv) > 1 else 'index.html'
s = open(p, encoding='utf-8').read()
if 'wkb:wkb' in s:
    print('already patched'); sys.exit(0)
a = "const left=Math.max(0,s.due-s.done),p=s.pct,"
b = "streak:k,week:wk,tone:tone"
assert s.count(a) == 1 and s.count(b) == 1, 'anchors not found'
s = s.replace(a, "const wkb=(()=>{try{const a=[];for(let i=6;i>=1;i--)a.push(__dpRaw(addD(t0,-i)));a.push(s.due?s.pct:0);return a}catch(x){return[]}})();" + a, 1)
s = s.replace(b, "streak:k,week:wk,wkb:wkb,tone:tone", 1)
open(p, 'w', encoding='utf-8').write(s)
print('patched ✔')
