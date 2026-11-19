# HABIT MENTALITY — البنية وطريقة العمل

## أين أعدّل؟
- **`source/`** هو المصدر الوحيد. `index.html` في الجذر **ناتج بناء** (لا تعدّله يدويًا، التعديل بيتتجاهل).
- كل ملف في `source/src/js` و`source/src/css` مسجّل بالترتيب في `source/manifest.json` وبيتحمّل من `source/index.html`.
- ملف جديد = ملف في `src/js` + سطر في `manifest.json` + وسم `<script>` في `source/index.html` (الترتيب مهم: الملفات اللاحقة بتعدّل اللي قبلها).

## الأوامر
| الأمر | الغرض |
|---|---|
| `npm run build:index` | يبني `index.html` من `source/` |
| `npm run check:index` | يفشل لو `index.html` مش مطابق للمصدر |
| `npm run check:source` | صياغة JS + تعارض الأسماء العامة (يحتاج `acorn`) |
| `npm test` | اختبارات Chromium الحقيقية (يحتاج `playwright`؛ لمتصفح موجود: `CHROME_PATH=/usr/bin/google-chrome`) |

## خط البناء (`main.yml`)
`source/` → `index.html` → نسخ إلى `www/` → حقن (`hm-core`, `hm-smart-addon`, `hm-perf`, `hm-sync` لو الأسرار موجودة) → تعديلات Android بسكربتات (`notif_apply.py`, `harden_lock.py`, `screentime_apply.py`, `security_apply.py`, `harden/setup.sh`) → `cap sync` → Gradle → توقيع والتحقق من التوقيع → نشر على Releases.

## ديون تقنية معروفة (مرتبة بالأولوية)
1. **طبقات الترقيع**: ~188 ملف JS يعدّل بعضها بعضًا (12 ملف `fix`، وملفات `inline.js` مجهولة الاسم، وترجمات في 50+ ملف `*100*.js`). الهدف: وحدات حقيقية بأسماء واضحة، والترجمات في JSON.
2. **تعديلات Android بـ `sed`/بايثون وقت البناء**: هشّة. الهدف: Capacitor plugin أو مشروع `android/` مُلتزَم.
3. **`unsafe-inline` في الـ CSP**: بسبب ~460 `onclick=` و~120 `onchange/oninput` داخل النصوص. الهدف: event delegation ثم إزالته.
4. **تغطية الاختبارات**: منطق العادات + الإقلاع + وصول/XSS/حفظ + البداية السريعة. ناقص: تشفير المزامنة، الاستيراد/التصدير، الإشعارات، Android.

## قرار مفتوح (محتاج قرار صاحب المشروع)
يوم بدون أي تسجيل **لا يكسر** الستريك حاليًا (موثّق في `tests/app.test.mjs`). المقترح: قاعدة "لا تفوّت مرتين" + تجميد ستريك صريح.

## ملاحظة
التحليلات الذكية المحلية (مخاطر الستريك، أفضل/أضعف يوم، الارتباط بين العادات، أوقات الإنجاز) موجودة أصلًا في `hm-smart-addon.js` (بتتحقن وقت بناء APK). قبل بناء أي ميزة ذكاء جديدة راجعه عشان ما نكررش.
