#!/bin/bash
# يستخرج SirenConfirm من siren_apply.py ويجمّعه ويشغّل الاختبار بـ javac/java العاديين.
set -e
cd "$(dirname "$0")/../.."
D=$(mktemp -d)
python3 - "$D" <<'PY'
import sys
s=open('siren_apply.py',encoding='utf-8').read()
k="JAVA['SirenConfirm'] = r'''"
i=s.index(k)+len(k); j=s.index("'''",i)
open(sys.argv[1]+'/SirenConfirm.java','w',encoding='utf-8').write(s[i:j])
PY
mkdir -p "$D/com/habitmentality/app"
mv "$D/SirenConfirm.java" "$D/com/habitmentality/app/"
cp tests/java/SirenConfirmTest.java "$D/com/habitmentality/app/"
javac -encoding UTF-8 -d "$D/out" "$D"/com/habitmentality/app/*.java
java -Dfile.encoding=UTF-8 -cp "$D/out" com.habitmentality.app.SirenConfirmTest
