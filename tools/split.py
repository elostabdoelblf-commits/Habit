#!/usr/bin/env python3
"""Split a monolithic index.html into src/js, src/css modules (order-preserving), with a manifest
and a lossless round-trip check.  usage: python3 split.py index.html outdir"""
import re,sys,os,json,hashlib
src,out=sys.argv[1],sys.argv[2]
h=open(src,encoding='utf-8').read()
os.makedirs(f'{out}/src/js',exist_ok=True);os.makedirs(f'{out}/src/css',exist_ok=True)
def kind(i,idv,body):
    s=(idv or '')
    if re.search(r'(^|-)(en|es|it|de|fr|zh)100|frdezh|lang|i18n|notify-i18n|en-layer',s): return 'i18n'
    if re.search(r'fix|patch',s): return 'patch'
    if re.search(r'notif|note-remind|ask-notif',s): return 'notify'
    if re.search(r'lock|voice|screentime|vbar',s): return 'native'
    return 'core'
manifest=[];n=[0]
def sub(m):
    tag=m.group(0)
    if m.group(1)=='script':
        attrs=re.match(r'<script\b([^>]*)>',tag).group(1)
        if 'src=' in attrs: return tag
        body=re.match(r'<script\b[^>]*>(.*)</script>',tag,re.S).group(1)
        idv=(re.search(r'id="([^"]+)"',attrs) or [None,None])[1]
        n[0]+=1;k=kind(n[0],idv,body)
        name=f'{n[0]:03d}-{re.sub(r"[^a-zA-Z0-9_-]","",idv or "inline")}.js'
        open(f'{out}/src/js/{name}','w',encoding='utf-8',newline='').write(body)
        manifest.append(dict(type='js',file=f'src/js/{name}',id=idv,kind=k,bytes=len(body.encode()),attrs=attrs.strip()))
        return f'<script src="src/js/{name}"></script>'
    else:
        attrs=re.match(r'<style\b([^>]*)>',tag).group(1)
        body=re.match(r'<style\b[^>]*>(.*)</style>',tag,re.S).group(1)
        idv=(re.search(r'id="([^"]+)"',attrs) or [None,None])[1]
        n[0]+=1
        name=f'{n[0]:03d}-{re.sub(r"[^a-zA-Z0-9_-]","",idv or "inline")}.css'
        open(f'{out}/src/css/{name}','w',encoding='utf-8',newline='').write(body)
        manifest.append(dict(type='css',file=f'src/css/{name}',id=idv,kind='style',bytes=len(body.encode()),attrs=attrs.strip()))
        return f'<link rel="stylesheet" href="src/css/{name}">'
slim=re.sub(r'<(script|style)\b[^>]*>.*?</\1>',sub,h,flags=re.S)
open(f'{out}/index.html','w',encoding='utf-8',newline='').write(slim)
json.dump(manifest,open(f'{out}/manifest.json','w'),ensure_ascii=False,indent=1)
# round-trip: re-inline and compare
def back(m):
    t=m.group(0)
    if t.startswith('<script'):
        f=re.search(r'src="(src/js/[^"]+)"',t).group(1);a=[x for x in manifest if x['file']==f][0]['attrs']
        return f'<script{(" "+a) if a else ""}>'+open(f'{out}/{f}',encoding='utf-8',newline='').read()+'</script>'
    f=re.search(r'href="(src/css/[^"]+)"',t).group(1);a=[x for x in manifest if x['file']==f][0]['attrs']
    return f'<style{(" "+a) if a else ""}>'+open(f'{out}/{f}',encoding='utf-8',newline='').read()+'</style>'
rt=re.sub(r'<script src="src/js/[^"]+"></script>|<link rel="stylesheet" href="src/css/[^"]+">',back,slim)
print('roundtrip identical:',rt==h,'| original',len(h),'| slim index',len(slim),'| modules',len(manifest))
sys.exit(0 if rt==h else 1)
