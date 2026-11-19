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

// ---------- 3) واجهة قفل التطبيقات / وقت الشاشة: تظهر بس لو الإضافة الأصلية موجودة (نسخة Play بتشيلها) ----------
const BLK = 'قفل التطبيقات لحد ما تنفّذ';
async function scenario(initFn) {
  const pg = await (await browser.newContext({ viewport: { width: 390, height: 800 } })).newPage();
  const errs = []; pg.on('pageerror', e => errs.push(String(e.message).slice(0, 200)));
  if (initFn) await pg.addInitScript(initFn);
  await pg.goto('file://' + file);
  await pg.waitForFunction(() => typeof vSet === 'function' && typeof S !== 'undefined', null, { timeout: 15000 });
  await pg.waitForTimeout(800);
  const r = await pg.evaluate(() => ({ html: vSet(), missing: typeof hmNativeMissing === 'function' ? [hmNativeMissing('HabitBlock'), hmNativeMissing('HmScreenTime')] : null }));
  await pg.context().close();
  return { ...r, errs };
}
const mockCap = avail => `window.Capacitor={isNativePlatform:()=>true,isPluginAvailable:n=>(${avail}).includes(n),Plugins:{},registerPlugin:()=>({})};`;
const web = await scenario(null);
t('الويب (بدون Capacitor): قسم قفل التطبيقات لسه ظاهر (سلوك قديم محفوظ)', web.html.includes(BLK) && web.missing && !web.missing[0], JSON.stringify(web.missing));
const play = await scenario(mockCap('[]'));
t('نسخة Play (أندرويد من غير HabitBlock): قسم قفل التطبيقات مخفي', !play.html.includes(BLK) && play.missing[0] === true && play.missing[1] === true, JSON.stringify(play.missing));
t('نسخة Play: باقي الإعدادات (قفل التطبيق بالرمز/التذكيرات) سليمة', play.html.includes('<h2>التذكيرات</h2>') && play.errs.length === 0, play.errs.slice(0, 2).join(' | '));
const full = await scenario(mockCap("['HabitBlock','HmScreenTime']"));
t('النسخة الكاملة (الإضافات موجودة): قسم قفل التطبيقات ظاهر', full.html.includes(BLK) && full.missing[0] === false && full.missing[1] === false, JSON.stringify(full.missing));

// ---------- 4) XSS: حقول مخزّنة بصيغة خبيثة ما تتنفذش (لون الملاحظة + قيم شرائح الجودة/الصعوبة/الطاقة) ----------
{
  const pg = await (await browser.newContext({ viewport: { width: 390, height: 800 } })).newPage();
  await pg.goto('file://' + file);
  await pg.waitForFunction(() => typeof S !== 'undefined' && typeof render === 'function', null, { timeout: 15000 });
  await pg.waitForTimeout(800);
  const fired = await pg.evaluate(async () => {
    window.__xss = [];
    const P = i => `'"><img src=x onerror="window.__xss.push('${i}')">`;
    S.habits.length = 0; S.habits.push({ id: 'hx0', name: 'ok', prio: 0, created: addD(T, -5), freq: { t: 'daily' } });
    S.logs[T] = { hx0: { l: 1, q: P('log.q'), d: P('log.d'), e: P('log.e') } };
    S.notes = [{ id: 'nt1', d: T, c: P('note.c'), t: 'x' }];
    try { window.__pv++ } catch (e) { }
    for (const t of ['today', 'notes', 'habits']) { tab = t; render(); await new Promise(r => setTimeout(r, 400)); }
    return [...new Set(window.__xss)];
  });
  t('XSS: log.q/d/e و note.c الخبيثة ما بتتنفذش', fired.length === 0, fired.join(','));
  await pg.context().close();
}

await browser.close();
console.log(`\n${fail ? 'FAIL' : 'OK'}: ${pass} نجح، ${fail} فشل`);
process.exit(fail ? 1 : 0);
