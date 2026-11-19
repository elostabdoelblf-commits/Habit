// tests/extra.test.mjs — اختبارات إضافية: إمكانية الوصول، حقن HTML (XSS)، الحفظ بعد إعادة التشغيل، وعدم وجود أخطاء JS.
// الاستخدام:  node tests/extra.test.mjs [index.html=index.html]
// متغير اختياري CHROME_PATH لو Playwright مش منزّل متصفحه (مثلاً /usr/bin/google-chrome).
import path from 'node:path';
import fs from 'node:fs';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');

const file = path.resolve(process.argv[2] || 'index.html');
if (!fs.existsSync(file)) { console.error('ERROR: مش لاقي ' + file); process.exit(2); }

const launch = process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH, args: ['--no-sandbox'] } : {};
const browser = await chromium.launch(launch);
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
const page = await ctx.newPage();
const pageErrors = [];
page.on('pageerror', e => pageErrors.push(String(e.message).slice(0, 200)));
page.on('dialog', d => d.dismiss().catch(() => {}));

const ready = () => page.waitForFunction(() => typeof S !== 'undefined' && typeof save === 'function' && typeof render === 'function', null, { timeout: 15000 });
const enterAsGuest = async () => {
  const g = page.getByText('المتابعة كضيف').first();
  if (await g.isVisible().catch(() => false)) { await g.click(); }
  await page.waitForTimeout(1500);
};

await page.goto('file://' + file);
await ready();
await page.waitForTimeout(1200);
await enterAsGuest();

let pass = 0, fail = 0;
const t = (name, ok, extra = '') => { ok ? pass++ : fail++; console.log((ok ? '✓ ' : '✗ ') + name + (ok ? '' : '   ← ' + extra)); };

// ---------- 1) إمكانية الوصول ----------
const a = await page.evaluate(() => {
  const tt = document.getElementById('tt');
  const navOn = [...document.querySelectorAll('nav > button')].filter(b => b.getAttribute('aria-current') === 'page');
  const bad = [...document.querySelectorAll('[onclick]')].filter(e =>
    !/^(BUTTON|A|INPUT|SELECT|TEXTAREA|SUMMARY)$/.test(e.tagName) && !(e.getAttribute('role') && e.hasAttribute('tabindex')));
  const unlabeled = [...document.querySelectorAll('button')].filter(b => !(b.getAttribute('aria-label') || b.textContent.trim() || b.title));
  return {
    live: !!tt && tt.getAttribute('aria-live') === 'polite' && tt.getAttribute('role') === 'status',
    navOn: navOn.length, bad: bad.length, unlabeled: unlabeled.length,
    lang: document.documentElement.lang, dir: document.documentElement.dir,
  };
});
t('toast عنده aria-live=polite و role=status', a.live);
t('تبويب نشط واحد بالظبط عليه aria-current', a.navOn === 1, 'count=' + a.navOn);
t('كل عنصر onclick مش زرار بقى role+tabindex', a.bad === 0, 'count=' + a.bad);
t('مفيش أزرار من غير اسم يقرأه قارئ الشاشة', a.unlabeled === 0, 'count=' + a.unlabeled);
t('اللغة والاتجاه متحددين (lang/dir)', !!a.lang && !!a.dir, `${a.lang}/${a.dir}`);

// التبويب النشط بيتحدّث لما نغيّر الصفحة
const switched = await page.evaluate(async () => {
  const btns = [...document.querySelectorAll('nav > button')].filter(b => !b.classList.contains('fab'));
  const other = btns.find(b => !b.classList.contains('on'));
  other.click();
  await new Promise(r => setTimeout(r, 400));
  const cur = [...document.querySelectorAll('nav > button')].filter(b => b.getAttribute('aria-current') === 'page');
  return { n: cur.length, moved: cur[0] === other };
});
t('aria-current بيتنقّل مع التبويب الجديد', switched.n === 1 && switched.moved, JSON.stringify(switched));

// ---------- 2) حقن HTML (XSS) ----------
const xss = await page.evaluate(async () => {
  window.__xss = 0;
  const payload = '<img src=x onerror="window.__xss=1"><svg onload="window.__xss=2">';
  const hid = 'xss_test';
  S.habits.push({ id: hid, name: payload, created: T, freq: { t: 'daily' } });
  window.__pv++;
  try { toast(payload); } catch (e) {}
  try { render(); } catch (e) {}
  await new Promise(r => setTimeout(r, 800));
  const ran = window.__xss;
  const injected = document.querySelectorAll('img[src="x"], svg[onload]').length;
  S.habits.splice(S.habits.findIndex(h => h.id === hid), 1);
  window.__pv++; render();
  return { ran, injected };
});
t('اسم عادة فيه HTML خبيث ما بيتنفّذش', xss.ran === 0, 'ran=' + xss.ran);
t('اسم العادة ما بيتحوّلش لعناصر DOM حقيقية', xss.injected === 0, 'injected=' + xss.injected);

// ---------- 3) الحفظ بعد إعادة التشغيل ----------
await page.evaluate(() => { S.habits.push({ id: 'persist_test', name: 'اختبار حفظ', created: T, freq: { t: 'daily' } }); save(); });
await page.waitForTimeout(500);
await page.reload();
await ready();
await page.waitForTimeout(1200);
const persisted = await page.evaluate(() => S.habits.some(h => h.id === 'persist_test' && h.name === 'اختبار حفظ'));
t('العادة بتفضل موجودة بعد إعادة تحميل التطبيق', persisted);
await page.evaluate(() => { const i = S.habits.findIndex(h => h.id === 'persist_test'); if (i >= 0) S.habits.splice(i, 1); save(); });

// ---------- 4) أخطاء JS ----------
t('مفيش أخطاء JS طول الاختبارات', pageErrors.length === 0, pageErrors.slice(0, 3).join(' | '));

await browser.close();
console.log(`\n${fail ? 'FAIL' : 'OK'}: ${pass} نجح، ${fail} فشل`);
process.exit(fail ? 1 : 0);
