#!/bin/bash
# يستخرج الكلاسات النقية (SirenConfirm, SirenBarge) من siren_apply.py ويجمّعها ويشغّل اختباراتها بـ javac/java العاديين.
set -e
cd "$(dirname "$0")/../.."
D=$(mktemp -d)
mkdir -p "$D/com/habitmentality/app"
python3 - "$D/com/habitmentality/app" <<'PY'
import sys
s=open('siren_apply.py',encoding='utf-8').read()
for n in ('SirenConfirm','SirenBarge','SirenYtLogic'):
    k="JAVA['%s'] = r'''"%n
    i=s.index(k)+len(k); j=s.index("'''",i)
    open(sys.argv[1]+'/%s.java'%n,'w',encoding='utf-8').write(s[i:j])
b=open('billing_apply.py',encoding='utf-8').read()
k="JAVA['HmBillingLogic'] = r'''"
i=b.index(k)+len(k); j=b.index("'''",i)
open(sys.argv[1]+'/HmBillingLogic.java','w',encoding='utf-8').write(b[i:j])
d=open('diag_apply.py',encoding='utf-8').read()
k="JAVA['HmDiagLogic'] = r'''"
i=d.index(k)+len(k); j=d.index("'''",i)
open(sys.argv[1]+'/HmDiagLogic.java','w',encoding='utf-8').write(d[i:j])
PY
cp tests/java/*Test.java "$D/com/habitmentality/app/"
javac -encoding UTF-8 -d "$D/out" "$D"/com/habitmentality/app/*.java 2>&1 | grep -v "Picked up" || true
RC=0
for T in SirenConfirmTest SirenBargeTest HmBillingLogicTest HmDiagLogicTest SirenYtLogicTest; do
  java -Dfile.encoding=UTF-8 -cp "$D/out" com.habitmentality.app.$T 2>&1 | grep -v "Picked up" | grep -E "^(✗|OK|FAIL)|^\?" | grep -E "OK|FAIL|✗" || RC=1
done
exit $RC
