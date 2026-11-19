// tests/quickstart.test.mjs — البداية السريعة للمستخدم الجديد (hm-quickstart)
// الاستخدام:  node tests/quickstart.test.mjs [index.html=index.html]   (CHROME_PATH اختياري)
import path from 'node:path';
import fs from 'node:fs';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');

const file = path.resolve(process.argv[2] || 'index.html');
if (!fs.existsSync(file)) { console.error('ERROR: مش لاقي ' + file); process.exit(2); }
const launch = process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH, args: ['--no-sandbox'] } : {};
const browser = await chromium.launch(launch);

let pass = 0, fail = 0;
const t = (name, ok, extra = '') => { ok ? pass++ : fail++; console.log((ok ? '✓ ' : '✗ ') + name + (ok ? '' : '   ← ' + extra)); };

async function fresh() {
  const page = await (await browser.newContext({ viewport: { width: 390, height: 844 } })).newPage();
  page.errs = [];
  page.on('pageerror', e => page.errs.push(String(e.message).slice(0, 200)));
  await page.goto('file://' + file);
  await page.waitForFunction(() => typeof S !== 'undefined' && typeof render === 'function', null, { timeout: 15000 });
  await page.waitForTimeout(1200);
  const g = page.getByText('المتابعة كضيف').first();
  if (await g.isVisible().catch(() => false)) await g.click();
  await page.waitForTimeout(1800);
  return page;
}

// 1) مستخدم جديد → الكارت ظاهر، والباقة بتتحدد في المنتقي، والإضافة بتشتغل، والكارت بيختفي
let p = await fresh();
t('مستخدم جديد (0 عادات): كارت البداية السريعة ظاهر', await p.evaluate(() => S.habits.length === 0 && !!document.getElementById('hm-quick-start')));
await p.click('#hm-quick-start button[data-qs="1"]');
await p.waitForTimeout(700);
const sel = await p.evaluate(() => ({ open: !!document.getElementById('tpL'), go: (document.getElementById('tpGo') || {}).textContent || '' }));
t('الضغط على باقة بيفتح منتقي القوالب والباقة متحددة', sel.open && /\(\d+\)/.test(sel.go), JSON.stringify(sel));
await p.click('#tpGo');
await p.waitForTimeout(900);
const after = await p.evaluate(() => ({ n: S.habits.length, card: !!document.getElementById('hm-quick-start') }));
t('الإضافة بتحط عادات فعلًا', after.n > 0, 'n=' + after.n);
t('الكارت بيختفي أول ما تتضاف عادات', after.card === false);
t('مفيش أخطاء JS (مسار الإضافة)', p.errs.length === 0, p.errs.join(' | '));
await p.context().close();

// 2) «لاحقًا» بتخفي الكارت وبتفضل مخفية بعد إعادة التحميل
p = await fresh();
await p.click('#hm-quick-start button[data-qs="off"]');
await p.waitForTimeout(400);
t('«لاحقًا» بتخفي الكارت', await p.evaluate(() => !document.getElementById('hm-quick-start')));
await p.reload();
await p.waitForFunction(() => typeof S !== 'undefined' && typeof render === 'function');
await p.waitForTimeout(1800);
t('الكارت يفضل مخفي بعد إعادة التحميل', await p.evaluate(() => !document.getElementById('hm-quick-start')));
await p.context().close();

// 3) مستخدم عنده عادات → مفيش كارت
p = await fresh();
await p.evaluate(() => { S.habits.push({ id: 'qs_x', name: 'عادة', created: T, freq: { t: 'daily' } }); save(); render(); });
await p.waitForTimeout(600);
t('مستخدم عنده عادات: مفيش كارت', await p.evaluate(() => !document.getElementById('hm-quick-start')));
await p.context().close();

await browser.close();
console.log(`\n${fail ? 'FAIL' : 'OK'}: ${pass} نجح، ${fail} فشل`);
process.exit(fail ? 1 : 0);
