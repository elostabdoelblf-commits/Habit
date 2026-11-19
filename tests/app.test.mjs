// tests/app.test.mjs — اختبارات تشغيل حقيقية للتطبيق في Chrome headless (Playwright)
// الاستخدام:  node tests/app.test.mjs [index.html=index.html]
// بيختبر: (1) التطبيق بيفتح بدون أخطاء JS  (2) منطق العادات الحقيقي (st / streak / dayStat) على بيانات تجريبية.
// الاختبارات "characterization": بتثبّت السلوك الحالي، فأي تعديل بيغيّر الأرقام يتكشف فورًا.
import path from 'node:path';
import fs from 'node:fs';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');   // بيدوّر في NODE_PATH كمان

const file = path.resolve(process.argv[2] || 'index.html');
if (!fs.existsSync(file)) { console.error('ERROR: مش لاقي ' + file); process.exit(2); }

const browser = await chromium.launch();
const page = await (await browser.newContext({ viewport: { width: 390, height: 800 } })).newPage();
const pageErrors = [];
page.on('pageerror', e => pageErrors.push(String(e.message).slice(0, 200)));
await page.goto('file://' + file);
await page.waitForFunction(() => typeof S !== 'undefined' && typeof st === 'function' && typeof dayStat === 'function', null, { timeout: 15000 });
await page.waitForTimeout(1500);

let pass = 0, fail = 0;
const t = (name, ok, extra = '') => { ok ? pass++ : fail++; console.log((ok ? '✓ ' : '✗ ') + name + (ok ? '' : '   ← ' + extra)); };
const eq = (name, got, want) => t(name, JSON.stringify(got) === JSON.stringify(want), `got ${JSON.stringify(got)} / want ${JSON.stringify(want)}`);

// ---------- 1) الإقلاع ----------
t('التطبيق بيفتح بدون أخطاء JS', pageErrors.length === 0, pageErrors.slice(0, 3).join(' | '));
t('الواجهة اتعرضت (فيه نص في الصفحة)', (await page.evaluate(() => document.body.innerText.length)) > 200);

// ---------- 2) المنطق ----------
// fixture: كل التواريخ نسبية لليوم، فالاختبار ما بيتأثرش بتاريخ التشغيل
const R = await page.evaluate(() => {
  const D = n => addD(T, -n), out = {};
  const mk = (id, freq) => ({ id, name: id, created: D(30), freq });
  S.habits.length = 0; for (const k in S.logs) delete S.logs[k];
  const L = (d, id, o) => { (S.logs[d] = S.logs[d] || {})[id] = o };
  const bump = () => { window.__pv++ };           // بيمسح كاش الحسابات (زي save())
  const daily = mk('daily', { t: 'daily' }), pd = mk('pd', { t: 'perday', n: 3 });
  const dueToday = mk('dueToday', { t: 'days', days: [wIdx(T)] }), notToday = mk('notToday', { t: 'days', days: [(wIdx(T) + 1) % 7] });
  S.habits.push(daily, pd, dueToday, notToday);
  [1, 2, 3].forEach(n => L(D(n), 'daily', { l: 1 }));
  L(D(5), 'daily', { l: 1 }); L(D(5), 'pd', { l: 1, c: 2 });   // D4 = يوم من غير أي نشاط، D5 فيه نشاط
  L(D(6), 'daily', { l: -1 });                                   // تخطّي
  bump();
  out.daily = [0, 1, 2, 3, 4, 5, 6].map(n => st(daily, D(n)));
  out.pdPast = st(pd, D(5));
  out.dueToday = st(dueToday, T); out.notToday = st(notToday, T);
  out.streak = streak(daily);
  out.today = dayStat(T);
  out.d1 = { pct: dayStat(D(1)).pct, done: dayStat(D(1)).done };
  L(T, 'daily', { l: 1 }); bump();
  out.streakAfterToday = streak(daily); out.stToday = st(daily, T);
  S.habits.length = 0; for (const k in S.logs) delete S.logs[k]; bump();
  out.emptyStat = dayStat(T);
  return out;
});
eq('عادة يومية: اليوم لسه مفيش تسجيل = معلّقة (null)', R.daily[0], null);
eq('عادة يومية: أيام الإنجاز = 1', [R.daily[1], R.daily[2], R.daily[3], R.daily[5]], [1, 1, 1, 1]);
eq('التخطّي (l:-1) مش محسوب لا نجاح ولا فشل', R.daily[6], null);
eq('عادة "عدد مرات في اليوم" ناقصة في يوم فات = فشل (0)', R.pdPast, 0);
eq('عادة أيام محددة: النهاردة من أيامها = معلّقة (null مش خطأ)', R.dueToday, null);
eq('عادة أيام محددة: النهاردة مش من أيامها = null', R.notToday, null);
eq('dayStat اليوم: مفيش إنجاز لسه، وفيه عادتين معلّقتين على الأقل', [R.today.done, R.today.due >= 2], [0, true]);
eq('نسبة إنجاز امبارح (1 من 2) = 50%', R.d1, { pct: 50, done: 1 });
eq('الستريك: 3 أيام متتالية + يوم 5 (يوم 4 بدون نشاط)', R.streak, 4);
eq('الستريك بيزيد لما النهاردة يتسجّل', R.streakAfterToday, 5);
eq('النهاردة بعد التسجيل = 1', R.stToday, 1);
eq('من غير عادات: due=0 و pct=0 (مفيش قسمة على صفر)', [R.emptyStat.due, R.emptyStat.pct], [0, 0]);

// سلوك موثّق (محتاج قرارك): يوم من غير أي تسجيل خالص ما بيكسرش الستريك
eq('[سلوك حالي] يوم بدون أي نشاط = null (مش فشل) → الستريك بيكمل', R.daily[4], null);

// ---------- 3) أمان: بيانات مخرّبة جاية من المزامنة/الاسترجاع (بتتكتب في localStorage مباشرة) ----------
{
  const evil = '"><svg onload="window.__pwn=1">';
  const ctx = await browser.newContext({ viewport: { width: 390, height: 800 } });
  await ctx.addInitScript(e => {
    const T0 = new Date().toISOString().slice(0, 10);
    const S0 = { identity: '', habits: [{ id: 'x1', name: 'ok', ic: e, created: T0, freq: { t: 'daily' }, vs: [{ from: '2000-01-01', ic: e }] }], logs: {}, days: {}, exps: [], rev: {} };
    try { if (!localStorage.getItem('pdos_v1_anon')) localStorage.setItem('pdos_v1_anon', JSON.stringify(S0)); } catch (x) {}
  }, evil);
  const p2 = await ctx.newPage();
  await p2.goto('file://' + file);
  await p2.waitForFunction(() => typeof S !== 'undefined' && typeof render === 'function', null, { timeout: 15000 });
  await p2.waitForTimeout(1200);
  const inj = await p2.evaluate(async () => {
    let n = 0;
    for (const t of ['today', 'habits', 'week', 'set']) { window.tab = t; try { render(); } catch (e) {} await new Promise(r => setTimeout(r, 150)); n += document.querySelectorAll('svg[onload],[onerror*="__pwn"]').length; }
    return { n, icOk: !/[<>"]/.test(S.habits[0] ? String(S.habits[0].ic) : ''), vsOk: !/[<>"]/.test(String((S.habits[0].vs || [{}])[0].ic || '')) };
  });
  t('أمان: أيقونة مخرّبة في البيانات المخزّنة ما بتتحقنش في الـ DOM', inj.n === 0, JSON.stringify(inj));
  t('أمان: ic و vs[].ic اتطبّعوا عند الإقلاع', inj.icOk && inj.vsOk, JSON.stringify(inj));
  await ctx.close();
}

await browser.close();
console.log(`\n${fail ? 'FAIL' : 'OK'}: ${pass} نجح، ${fail} فشل`);
process.exit(fail ? 1 : 0);
