#!/bin/bash
# يختبر play_siren.py على كلاسات سايرون المستخرجة من siren_apply.py (من غير Android SDK).
set -e
cd "$(dirname "$0")/.."
D=$(mktemp -d); J=$D/app/src/main/java/com/habitmentality/app; mkdir -p $J
python3 - "$J" "$D" <<'PY'
import sys
s=open('siren_apply.py',encoding='utf-8').read()
for n in ('SirenCommands','SirenService','SirenPlugin'):
    k="JAVA['%s'] = r'''"%n; i=s.index(k)+len(k); j=s.index("'''",i)
    open(sys.argv[1]+'/%s.java'%n,'w',encoding='utf-8').write(s[i:j])
open(sys.argv[2]+'/app/src/main/AndroidManifest.xml','w').write(''.join('<uses-permission android:name="android.permission.%s" />\n'%p for p in ('SEND_SMS','RECEIVE_SMS','READ_CALL_LOG','CALL_PHONE','READ_CONTACTS','RECORD_AUDIO')))
PY
python3 play_siren.py $D
M=$D/app/src/main/AndroidManifest.xml
for p in SEND_SMS RECEIVE_SMS READ_CALL_LOG; do ! grep -q "$p" $M || { echo "FAIL $p still in manifest"; exit 1; }; done
for p in CALL_PHONE READ_CONTACTS RECORD_AUDIO; do grep -q "$p" $M || { echo "FAIL $p removed"; exit 1; }; done
! grep -rq "SmsManager.getDefault\|permission.SEND_SMS" $J/SirenCommands.java || { echo "FAIL SmsManager left"; exit 1; }
grep -q "composeSms" $J/SirenCommands.java
echo "OK play_siren"
