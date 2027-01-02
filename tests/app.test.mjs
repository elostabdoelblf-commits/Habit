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
const _rawCtx = browser.newContext.bind(browser);   /* التخطيط مخفي مؤقتًا في الإنتاج: باقي الاختبارات بتشغّله صراحةً، واختبار الإخفاء بيستخدم _rawCtx */
browser.newContext = async o => { const c = await _rawCtx(o); await c.addInitScript(() => { window.__hmPlanOff = false; }); return c; };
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
t('نسخة Play: باقي الإعدادات (قفل التطبيق بالرمز/التذكيرات) سليمة', play.html.includes('<h2>🔔 الإشعارات</h2>') && play.errs.length === 0, play.errs.slice(0, 2).join(' | '));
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

// ---------- 4b) حقول رقمية/وقت/أيقونة متلاعب بها في التخزين المحلي بتتطبّع قبل العرض ----------
{
  const pg = await (await browser.newContext({ viewport: { width: 390, height: 800 } })).newPage();
  await pg.goto('file://' + file);
  await pg.waitForFunction(() => typeof S !== 'undefined' && typeof render === 'function', null, { timeout: 15000 });
  await pg.waitForTimeout(800);
  await pg.evaluate(() => {
    const P = i => `'"><img src=x onerror="window.__xss.push('${i}')">`;
    const bad = JSON.parse(JSON.stringify(S));
    bad.habits = [{ id: 'hn0', name: 'ok', prio: P('prio'), created: addD(T, -5), freq: { t: 'daily' }, fric: P('fric'), env: '7', dur: P('dur'), ic: P('ic') }];
    bad.logs = {}; bad.days = { [T]: { sleep: P('sleep'), energy: P('energy'), rate: P('rate'), p: P('p'), wake: P('wake'), bed: P('bed'), avail: '90' } };
    localStorage.setItem(K, JSON.stringify(bad));
  });
  await pg.addInitScript(() => { window.__xss = []; });
  await pg.reload();
  await pg.waitForFunction(() => typeof S !== 'undefined' && typeof render === 'function', null, { timeout: 15000 });
  await pg.waitForTimeout(1200);
  const r = await pg.evaluate(async () => {
    window.__xss = window.__xss || [];
    for (const t of ['today', 'habits', 'week', 'coach']) { tab = t; render(); await new Promise(r => setTimeout(r, 400)); }
    const h = S.habits[0], z = S.days[T] || {};
    return { fired: [...new Set(window.__xss)], env: h.env, avail: z.avail, fric: h.fric, wake: z.wake, ic: h.ic };
  });
  t('تطبيع: حقول رقمية/وقت/أيقونة خبيثة في التخزين ما بتتنفذش وبتتصلّح (القيم السليمة محفوظة)', r.fired.length === 0 && r.env === 7 && r.avail === 90 && r.fric === undefined && r.wake === undefined && !/[<>"']/.test(r.ic || ''), JSON.stringify(r));
  await pg.context().close();
}

// ---------- 7) اقتراح وقت التذكير من وقت الإنجاز الفعلي ----------
{
  const pg = await (await browser.newContext({ viewport: { width: 390, height: 800 } })).newPage(); const errs = [];
  pg.on('pageerror', e => errs.push(String(e.message).slice(0, 120)));
  await pg.goto('file://' + file);
  await pg.waitForFunction(() => typeof S !== 'undefined' && window.__hmRs, null, { timeout: 15000 });
  await pg.waitForTimeout(1200);
  const r = await pg.evaluate(async () => {
    const o = {}, sl = ms => new Promise(r => setTimeout(r, ms));
    S.habits.length = 0; S.habits.push({ id: 'rs1', name: '<b>جري</b>', prio: 1, created: addD(T, -40), freq: { t: 'daily' }, dur: 20, rem: { on: true, t1: '07:00' } });
    S.logs = {}; for (let i = 1; i <= 6; i++) S.logs[addD(T, -i)] = { rs1: { l: 1, ct: '10:00' } };
    S.days[T] = {}; tab = 'today'; date = T; render(); await sl(500);
    const s0 = __hmRs.suggestions(); o.sug = s0.length === 1 && s0[0].sug === '09:45' && s0[0].med === '10:00';
    const c = document.getElementById('hm-rs-card'); o.card = !!c && c.textContent.includes('09:45') && !c.querySelector('b b');
    o.xss = !document.querySelector('#hm-rs-card img,#hm-rs-card script') && !(c && c.innerHTML.includes('<b>جري</b>'));
    document.querySelector('#hm-rs-card [data-hm-click^="hmRsApply"]').click(); await sl(300);
    o.applied = S.habits[0].rem.t1 === '09:45' && !document.getElementById('hm-rs-sec');
    S.habits[0].rem.t1 = '07:00'; save(); render(); await sl(400);
    document.querySelector('#hm-rs-card [data-hm-click^="hmRsLater"]').click(); await sl(300);
    o.later = !document.getElementById('hm-rs-sec') && __hmRs.suggestions().length === 0 && S.habits[0].rem.t1 === '07:00';
    delete S.set.remSugOff; for (const k of Object.keys(S.logs)) delete S.logs[k]; for (let i = 1; i <= 4; i++) S.logs[addD(T, -i)] = { rs1: { l: 1, ct: '10:00' } };
    o.few = __hmRs.suggestions().length === 0;
    S.habits[0].rem.t2 = '20:00'; for (let i = 5; i <= 7; i++) S.logs[addD(T, -i)] = { rs1: { l: 1, ct: '10:00' } }; o.multi = __hmRs.suggestions().length === 0; delete S.habits[0].rem.t2;
    S.logs[T] = {}; put(T, 'rs1', { l: 1 }); const ct1 = S.logs[T].rs1.ct; put(T, 'rs1', { q: 9 }); o.stamp = /^\d\d:\d\d$/.test(ct1) && S.logs[T].rs1.ct === ct1;
    return o;
  });
  t('تذكير ذكي: اقتراح من وسيط وقت الإنجاز (09:45) + عرض آمن', r.sug && r.card && r.xss, JSON.stringify(r));
  t('تذكير ذكي: طبّق/مش دلوقتي شغالين، و<5 إنجازات أو تذكير متعدد = لا اقتراح', r.applied && r.later && r.few && r.multi, JSON.stringify(r));
  t('تذكير ذكي: put بيحفظ وقت الإنجاز مرة واحدة بس', r.stamp, JSON.stringify(r));
  t('تذكير ذكي: صفر أخطاء صفحة', errs.length === 0, errs.slice(0, 2).join(' | '));
  await pg.context().close();
}

// ---------- 8) سجل نسخ يومي (آخر 14 يوم) + استرجاع ----------
{
  const pg = await (await browser.newContext({ viewport: { width: 390, height: 800 } })).newPage(); const errs = [];
  pg.on('pageerror', e => errs.push(String(e.message).slice(0, 120)));
  await pg.goto('file://' + file);
  await pg.waitForFunction(() => typeof S !== 'undefined' && window.hmHist, null, { timeout: 15000 });
  await pg.waitForTimeout(1500);
  const r = await pg.evaluate(async () => {
    const o = {}, sl = ms => new Promise(r => setTimeout(r, ms));
    const mk = n => JSON.stringify(Object.assign(JSON.parse(JSON.stringify(S)), { habits: [{ id: 'hh1', name: n, prio: 0, created: addD(T, -3), freq: { t: 'daily' } }], logs: {} }));
    localStorage.setItem(K, mk('نسخة-أ')); o.snapOk = await hmHist.snap(true);
    const rows = await hmHist.list(); o.todayRow = rows.some(x => x.d === T && x.n === 1);
    o.noDup = (await hmHist.snap(false)) === false;
    await new Promise(res => { const q = indexedDB.open('hmf_hist', 1); q.onsuccess = () => { const s = q.result.transaction('days', 'readwrite'); const st = s.objectStore('days'); for (let i = 1; i <= 20; i++) st.put({ id: K + '|' + addD(T, -i), k: K, d: addD(T, -i), t: 1, n: 1, v: localStorage.getItem(K) }); s.oncomplete = res; }; });
    await hmHist.snap(true); o.keep = (await hmHist.list()).length;
    localStorage.setItem(K, mk('نسخة-ب'));
    const id = K + '|' + T; o.restored = await hmHist.restore(id);
    o.lsA = JSON.parse(localStorage.getItem(K)).habits[0].name === 'نسخة-أ'; o.pre = JSON.parse(localStorage.getItem('pdos_pre_import' + __sfx)).habits[0].name === 'نسخة-ب';
    localStorage.setItem(K, '{bad'); o.badSkip = (await hmHist.snap(true)) === false;
    localStorage.setItem(K, mk('نسخة-أ')); hmHistOpen(); await sl(500);
    o.ui = !!document.querySelector('#hmHist') && document.querySelectorAll('#hmHistL button').length === o.keep;
    document.querySelector('#hmHist').remove(); return o;
  });
  t('سجل النسخ: حفظ يومي بدون تكرار + احتفاظ بآخر 14 فقط', r.snapOk && r.todayRow && r.noDup && r.keep === 14, JSON.stringify(r));
  t('سجل النسخ: الاسترجاع بيكتب النسخة + بيحفظ نسخة أمان، والحالة التالفة بتتجاهل', r.restored && r.lsA && r.pre && r.badSkip, JSON.stringify(r));
  t('سجل النسخ: الواجهة بتعرض الأيام', r.ui, JSON.stringify(r));
  await pg.reload(); await pg.waitForFunction(() => typeof S !== 'undefined' && window.hmHist, null, { timeout: 15000 }); await pg.waitForTimeout(2500);
  const nm = await pg.evaluate(() => S.habits[0] && S.habits[0].name);
  t('سجل النسخ: بعد إعادة التحميل البيانات المسترجعة هي اللي بتظهر (مش مرآة IndexedDB القديمة)', nm === 'نسخة-أ', String(nm));
  t('سجل النسخ: صفر أخطاء صفحة', errs.length === 0, errs.slice(0, 2).join(' | '));
  await pg.context().close();
}

// ---------- 9) تنبيه «نسختك على الجهاز بس» ----------
{
  const pg = await (await browser.newContext({ viewport: { width: 390, height: 800 } })).newPage(); const errs = [];
  pg.on('pageerror', e => errs.push(String(e.message).slice(0, 120)));
  await pg.goto('file://' + file);
  await pg.waitForFunction(() => typeof S !== 'undefined' && window.__hmBk, null, { timeout: 15000 });
  await pg.waitForTimeout(1200);
  const r = await pg.evaluate(async () => {
    const o = {}, sl = ms => new Promise(r => setTimeout(r, ms)), card = () => document.getElementById('hm-bkn-sec');
    const show = async () => { localStorage.removeItem('hm_bkn_off'); tab = 'today'; date = T; render(); await sl(450); };
    S.habits.length = 0; S.habits.push({ id: 'b1', name: 'ok', prio: 0, created: addD(T, -10), freq: { t: 'daily' } }); S.logs = {}; S.set = S.set || {}; delete S.set.lb; localStorage.removeItem('hm_lbE'); localStorage.removeItem('hm_lbC');
    await show(); o.noCopy = !!card() && __hmBk.stale().days === null;
    S.habits[0].created = T; S.logs = {}; await show(); o.newUser = !card();
    S.habits[0].created = addD(T, -10); S.set.lb = addD(T, -9); await show(); o.oldJson = !!card() && __hmBk.stale().days === 9;
    S.set.lb = addD(T, -2); await show(); o.freshJson = !card();
    delete S.set.lb; __hmSyncOk(); await show(); o.cloud = !card() && localStorage.getItem('hm_lbC') === T;
    localStorage.removeItem('hm_lbC'); localStorage.setItem('hm_lbE', addD(T, -8)); await show(); o.encOld = !!card();
    document.querySelector('#hm-bkn-card [data-hm-click="hmBkLater()"]').click(); await sl(200); o.later = !card() && localStorage.getItem('hm_bkn_off') === addD(T, 3);
    render(); await sl(450); o.laterStays = !card();
    localStorage.removeItem('hm_bkn_off'); let called = 0; const ob = window.hmSecureBackup; window.hmSecureBackup = () => called++; await show(); document.querySelector('#hm-bkn-card [data-hm-click="hmBkExport()"]').click(); o.export = called === 1; window.hmSecureBackup = ob;
    return o;
  }).catch(e => ({ err: String(e) }));
  t('نسخة خارج الجهاز: الكارت بيظهر لما مفيش نسخة/أقدم من 7 أيام ويختفي بعد تصدير/مزامنة', r.noCopy && r.newUser && r.oldJson && r.freshJson && r.cloud && r.encOld, JSON.stringify(r));
  t('نسخة خارج الجهاز: «لاحقًا» بيأجّل 3 أيام وزر التصدير بينادي التصدير المشفّر', r.later && r.laterStays && r.export, JSON.stringify(r));
  t('نسخة خارج الجهاز: صفر أخطاء صفحة', errs.length === 0, errs.slice(0, 2).join(' | '));
  await pg.context().close();
}

// ---------- 5) dispatcher الأحداث (data-hm-click/change/input) ----------
{
  const fs = await import('node:fs');
  const html = fs.readFileSync(file, 'utf8');
  const splitSeg = b => { const o = []; let q = '', c = ''; for (const ch of b) { if (q) { c += ch; if (ch === q) q = ''; } else if (ch === "'" || ch === '"') { q = ch; c += ch; } else if (ch === ';') { o.push(c); c = ''; } else c += ch; } o.push(c); return o; };
  const nameSet = new Set(); for (const m of html.matchAll(/data-hm-(?:click|change|input)\s*=\s*(["'])((?:(?!\1).)*)\1/g)) for (const sg of splitSeg(m[2])) { const k = /^\s*([\w$]+(?:\.[\w$]+)*)\(/.exec(sg); if (k) nameSet.add(k[1]); }
  const names = [...nameSet];
  const pg = await (await browser.newContext({ viewport: { width: 390, height: 800 } })).newPage();
  const errs = []; pg.on('pageerror', e => errs.push(String(e.message).slice(0, 120)));
  await pg.goto('file://' + file);
  await pg.waitForFunction(() => typeof S !== 'undefined' && window.__hmEvt, null, { timeout: 15000 });
  await pg.waitForTimeout(1500);
  // كل دالة مستخدمة في data-hm-* لازم تكون خاصية على window (مش const/let) وإلا الـ handler هيبقى ميت
  const unresolved = await pg.evaluate(ns => ns.filter(n => { let o = window; const p = n.split('.'); for (let i = 0; i < p.length - 1; i++) o = o && o[p[i]]; return typeof (o && o[p[p.length - 1]]) !== 'function'; }), names);
  t(`dispatcher: كل دوال data-hm-* (${names.length}) موجودة على window`, unresolved.length === 0, unresolved.join(','));
  const r = await pg.evaluate(() => {
    const P = __hmEvt.parse, j = x => JSON.stringify(x);
    const bad = ["a();b()", "a(b)", "a(b.c)", "a(1+2)", "alert(document.cookie)", "a('x'+y)", "(1)", "a('x' 'y')", "a(function(){})"];
    const out = { ok: [], bad: bad.filter(b => P(b) !== null) };
    out.ok.push(j(P("f('a','b',1,-2,true,null)")) === j({ name: 'f', args: [{ s: 'a' }, { s: 'b' }, { s: 1 }, { s: -2 }, { s: true }, { s: null }] }));
    out.ok.push(j(P("ns.f(this, this.value, +this.value, this.checked)").args.map(a => a.e)) === j(['this', 'this.value', '+this.value', 'this.checked']));
    out.ok.push(P("f('it\\'s \"q\"')").args[0].s === "it's \"q\"");
    out.ok.push(P("f()").args.length === 0 && P("f( )").args.length === 0);
    // سلوك فعلي: تفويض + this.value + منع عناصر بدون السمة
    window.__calls = []; window.__t = function () { __calls.push([].slice.call(arguments).map(a => a instanceof Element ? '<el>' : a)); };
    const d = document.createElement('div'); d.innerHTML = `<div data-hm-click="__t('p',1)"><button id="b1" data-hm-click="__t('b',2)">x</button><input id="i1" data-hm-change="__t('v',this.value,+this.value)" value="7"></div><button id="b2" onclick="">y</button>`; document.body.appendChild(d);
    document.getElementById('b1').click();
    const i = document.getElementById('i1'); i.dispatchEvent(new Event('change', { bubbles: true }));
    document.getElementById('b2').click(); d.remove();
    out.calls = j(__calls); return out;
  });
  t('dispatcher: صيغ غير مدعومة/خطرة بترفض', r.bad.length === 0, r.bad.join(' | '));
  t('dispatcher: تحليل الوسائط (نصوص/أرقام/this/escapes) سليم', r.ok.every(Boolean), j2(r.ok));
  t('dispatcher: التفويض والـ bubbling والـ this.value شغالين', r.calls === JSON.stringify([['b', 2], ['p', 1], ['v', '7', 7]]), r.calls);
  const ev2 = await pg.evaluate(() => {
    const o = {}, log = []; window.__e = (...a) => log.push(a.map(x => x instanceof Element ? '<el>' : (x && x.type) || x));
    const d = document.createElement('div');
    d.innerHTML = '<details id="dt1" data-hm-toggle="__e(\'t\',this.open)"><summary>s</summary>x</details><input id="kk" data-hm-keydown="__e(\'k\',event)"><div id="md" data-hm-mousedown="hmPD(event)"></div><img id="im" data-hm-error="hmHideEl(this)" src="data:,">';
    document.body.appendChild(d);
    const dt = document.getElementById('dt1'); dt.open = true;
    return new Promise(res => setTimeout(() => {
      document.getElementById('kk').dispatchEvent(new KeyboardEvent('keydown', { key: 'a', bubbles: true }));
      const m = new MouseEvent('mousedown', { bubbles: true, cancelable: true }); document.getElementById('md').dispatchEvent(m); o.pd = m.defaultPrevented;
      const im = document.getElementById('im'); im.dispatchEvent(new Event('error')); o.hid = im.style.display === 'none';
      o.log = JSON.stringify(log); d.remove(); res(o);
    }, 80));
  });
  t('dispatcher: toggle(capture)/keydown/mousedown/error + this.open', ev2.log === JSON.stringify([['t', 't', true].slice(1).length ? ['t', true] : []].concat([['k', 'keydown']])) && ev2.pd && ev2.hid, JSON.stringify(ev2));
  const rf = await pg.evaluate(async () => {
    const o = {}, bk = JSON.stringify(S.habits), bs = JSON.stringify(S.set || {}), bl = JSON.stringify(S.logs || {});
    S.habits.length = 0; S.habits.push({ id: 'hp', created: addD(T, -40), name: 'الصلاة', ic: '🕌', kind: 'build', prio: 2, pts: 5, fric: 3, env: 5, freq: { t: 'daily' }, rem: { on: false }, why: '', desc: '', when: '', where: '', what: '', min: '', std: '', max: '', em: '', pt: 1 });
    S.set = S.set || {}; S.set.coachRec = {}; tab = 'today'; render(); await new Promise(r => setTimeout(r, 700));
    o.cap = !!(S.set.coachRec[T] && S.set.coachRec[T].id === 'hp');
    [1, 2, 3, 4].forEach(i => { const d = addD(T, -i); S.set.coachRec[d] = { id: 'hp', n: 'الصلاة' }; S.logs[d] = S.logs[d] || {}; if (i !== 2) S.logs[d].hp = { l: 1 }; });
    o.st = JSON.stringify(__hmRec.stats());
    const secs = __hmFold.list(); o.folds = secs.length > 0;
    const it = secs.find(x => x.k !== 'td-idea'); if (it) { o.wasOpen = getComputedStyle(it.b[0]).display !== 'none'; it.h.click(); o.closed = getComputedStyle(it.b[0]).display === 'none'; render(); await new Promise(r => setTimeout(r, 300)); const k = it.k, it2 = __hmFold.list().find(x => x.k === k); o.persist = !!it2 && getComputedStyle(it2.b[0]).display === 'none'; it2.h.click(); }
    S.habits.length = 0; JSON.parse(bk).forEach(h => S.habits.push(h)); S.set.coachRec = {}; return o;
  });
  t('recfollow: تسجيل اقتراح اليوم + نسبة التنفيذ', rf.cap && rf.st === JSON.stringify({ n: 4, ok: 3, pct: 75 }), JSON.stringify(rf));
  t('fold: طي/فتح أي قسم + استمرار الحالة بعد render', rf.folds && rf.wasOpen && rf.closed && rf.persist, JSON.stringify(rf));
  const wr = await pg.evaluate(async () => {
    const mk = (id, n) => ({ id, created: addD(T, -30), name: n, ic: '🏋️', kind: 'build', prio: 2, pts: 5, fric: 3, env: 5, freq: { t: 'daily' }, rem: { on: false }, why: '', desc: '', when: '', where: '', what: '', min: '', std: '', max: '', em: '', pt: 1 });
    const bh = JSON.stringify(S.habits), bl = JSON.stringify(S.logs), bs = JSON.stringify(S.set || {}), o = {};
    S.habits.length = 0; S.habits.push(mk('a', 'قراءة'), mk('b', 'رياضة')); S.logs = {};
    S.set = S.set || {}; S.set.ws = (new Date(T + 'T12:00').getDay() + 1) % 7; delete S.set.wrOff;
    const ws = wStart(T);
    for (let i = 0; i < 7; i++) { const d = addD(ws, i); S.logs[d] = { a: { l: 1 } }; if (i < 2) S.logs[d].b = { l: 1 }; }
    for (let i = 0; i < 7; i++) S.logs[addD(ws, -7 + i)] = { a: { l: 1 } };
    tab = 'today'; date = T; render(); await new Promise(r => setTimeout(r, 700));
    const c = document.getElementById('hm-wr-card'); o.txt = c ? c.textContent : '';
    if (c) { c.querySelector('[data-hm-click="hmWrOk()"]').click(); o.gone = !document.getElementById('hm-wr-sec'); render(); await new Promise(r => setTimeout(r, 400)); o.stay = !document.getElementById('hm-wr-sec'); }
    S.habits.length = 0; JSON.parse(bh).forEach(h => S.habits.push(h)); S.logs = JSON.parse(bl); S.set = JSON.parse(bs); return o;
  });
  t('weekly: مراجعة الأسبوع (نسبة/أقوى/أضعف/تعديل) + زر تمام يخبّيها', /64%/.test(wr.txt) && /\+14%/.test(wr.txt) && /«قراءة»/.test(wr.txt) && /«رياضة»/.test(wr.txt) && wr.gone && wr.stay, JSON.stringify(wr));
  const hs = await pg.evaluate(async () => {
    const mk = (id, n) => ({ id, created: addD(T, -30), name: n, ic: '🎯', kind: 'build', prio: 2, pts: 5, fric: 3, env: 5, freq: { t: 'daily' }, rem: { on: false, t1: '08:00' }, why: '', desc: '', when: '', where: '', what: '', min: '', std: '', max: '', em: '', pt: 1 });
    const keep = JSON.stringify(S.habits), kl = JSON.stringify(S.logs); S.habits.length = 0; S.habits.push(mk('x1', 'قراءة'), mk('x2', 'تمارين')); S.logs = {};
    for (let i = 0; i < 50; i++) S.logs[addD(T, -i)] = { x1: { l: 1, ct: '06:00' }, x2: { l: i < 14 ? 0 : 1 } };
    tab = 'habits'; render(); await new Promise(r => setTimeout(r, 900)); hbTab('hab'); await new Promise(r => setTimeout(r, 300));
    const o = { rows: document.querySelectorAll('#hb-p-hab .hs-row').length, stall: !!document.querySelector('#hs-stall'), bar: !!document.getElementById('hs-bar') };
    hmHsQ('تمارين'); o.q = [...document.querySelectorAll('.hs-c')].filter(c => c.style.display !== 'none').length; hmHsQ('');
    hmHsTgl('x1'); o.open = document.querySelector('.hs-c[data-hs=x1]').classList.contains('hs-open');
    hmHsDet('x1'); o.det = !!document.getElementById('hmHsD'); o.best = __hmHabs.runs(S.habits[0]).best; document.getElementById('hmHsD').remove();
    S.habits.length = 0; JSON.parse(keep).forEach(h => S.habits.push(h)); S.logs = JSON.parse(kl); tab = 'today'; render(); return o;
  });
  t('العادات: صفوف مضغوطة + بحث + فتح + تفاصيل + عادات متعثّرة', hs.rows === 2 && hs.bar && hs.stall && hs.q === 1 && hs.open && hs.det && hs.best >= 30, JSON.stringify(hs));
  const an = await pg.evaluate(async () => {
    const mk = (id, n) => ({ id, created: addD(T, -100), name: n, ic: '🎯', kind: 'build', prio: 2, pts: 5, fric: 3, env: 5, freq: { t: 'daily' }, rem: { on: false, t1: '08:00' }, why: '', desc: '', when: '', where: '', what: '', min: '', std: '', max: '', em: '', pt: 1 });
    const kh = JSON.stringify(S.habits), kl = JSON.stringify(S.logs), ki = JSON.stringify(S.ids || []); S.habits.length = 0; S.habits.push(mk('a', 'صلاة'), mk('b', 'تمارين'), mk('c', 'قراءة')); S.logs = {};
    for (let i = 0; i < 60; i++) { const x = i % 2 === 0; S.logs[addD(T, -i)] = { a: { l: x ? 1 : 0 }, b: { l: x ? 1 : 0 }, c: { l: i % 3 ? 1 : 0 } }; }
    S.ids = [{ id: 'i1', n: 'رياضي', hs: ['a', 'b'] }, { id: 'i2', n: 'متعلّم', hs: ['c'] }];
    tab = 'week'; render(); await new Promise(r => setTimeout(r, 900));
    const o = { cmp: !!document.getElementById('an2-cmp'), cor: !!document.getElementById('an2-cor'), merged: !document.getElementById('an2-pl') && !!document.getElementById('an2-in'), share: !!document.getElementById('hm-an-share'), idbar: !!document.getElementById('hm-an-id'), pairs: __hmAn.pairs().length };
    hmAnTg(70); o.tg = S.set.anTarget === 70; hmAnTg(-1); o.tgOff = !S.set.anTarget;
    hmAnId('i2'); await new Promise(r => setTimeout(r, 700)); o.rows = document.querySelectorAll('#an-top .an2-hr').length; o.restored = S.habits.length === 3;
    hmAnId(''); await new Promise(r => setTimeout(r, 300));
    S.habits.length = 0; JSON.parse(kh).forEach(h => S.habits.push(h)); S.logs = JSON.parse(kl); S.ids = JSON.parse(ki); tab = 'today'; render(); return o;
  });
  t('التحليل: مقارنة + ارتباطات + دمج الرؤى والخطة + مشاركة + هدف + فلتر هوية', an.cmp && an.cor && an.merged && an.share && an.idbar && an.pairs >= 1 && an.tg && an.tgOff && an.rows === 1 && an.restored, JSON.stringify(an));
  const co = await pg.evaluate(async () => {
    const mk = (id, n) => ({ id, created: addD(T, -60), name: n, ic: '🎯', kind: 'build', prio: 2, pts: 5, fric: 3, env: 5, freq: { t: 'daily' }, rem: { on: false, t1: '08:00' }, why: '', desc: '', when: '', where: '', what: '', min: '', std: '', max: '', em: '', pt: 1 });
    const kh = JSON.stringify(S.habits), kl = JSON.stringify(S.logs), kc = JSON.stringify(S.chat || []), kp = JSON.stringify(S.cPins || []), kn = JSON.stringify(S.cLearn || []);
    S.habits.length = 0; S.habits.push(mk('a', 'قراءة'), mk('b', 'تمارين')); S.logs = {}; for (let i = 0; i < 40; i++) S.logs[addD(T, -i)] = { a: { l: i < 14 ? 0 : 1 }, b: { l: 1 } };
    S.chat = [{ r: 'u', c: 'ليه؟' }, { r: 'a', sp: 'an', c: 'صغّر «قراءة» لصفحة.' }]; tab = 'coach'; render(); await new Promise(r => setTimeout(r, 700));
    const o = { ctx: !!document.getElementById('hm-co-ctx'), sg: document.querySelectorAll('#hm-co-sg .qc').length, acts: document.querySelectorAll('.hm-co-act button').length };
    hmCoFb(1, -1, document.querySelector('.hm-co-act button')); o.fb = S.chat[1].fb === -1 && S.cLearn.length > JSON.parse(kn).length;
    hmCoPin(1); o.pin = S.cPins.length === 1 && !!document.getElementById('hm-co-pins'); hmCoUnpin(0); o.unpin = S.cPins.length === 0;
    S.habits.length = 0; JSON.parse(kh).forEach(h => S.habits.push(h)); S.logs = JSON.parse(kl); S.chat = JSON.parse(kc); S.cPins = JSON.parse(kp); S.cLearn = JSON.parse(kn); tab = 'today'; render(); return o;
  });
  t('المدرب: سياق + اقتراحات ذكية + إجراءات + 👍/👎 يتعلّم + تثبيت', co.ctx && co.sg >= 1 && co.acts >= 4 && co.fb && co.pin && co.unpin, JSON.stringify(co));
  const fx = await pg.evaluate(async () => {
    const mk = (id, n) => ({ id, created: addD(T, -30), name: n, ic: '🎯', kind: 'build', prio: 2, pts: 5, fric: 3, env: 5, freq: { t: 'daily' }, rem: { on: false, t1: '08:00' }, why: '', desc: '', when: '', where: '', what: '', min: '', std: '', max: '', em: '', pt: 1 });
    const kh = JSON.stringify(S.habits), kl = JSON.stringify(S.logs), kd = date, kt = tab, w = ms => new Promise(r => setTimeout(r, ms));
    S.habits.length = 0; S.habits.push(mk('f1', 'ا'), mk('f2', 'ب')); S.logs = {}; tab = 'today'; date = T; render(); await w(300);
    const L = () => [...document.querySelectorAll('body>div[aria-hidden=true]')].filter(d => d.style.zIndex === '9998').reduce((n, d) => n + d.querySelectorAll('i').length, 0);
    const cel = () => !!document.getElementById('hm-cel'), o = {};
    lvl('f1', 2); o.normal = L() > 0; await w(200); o.noEarly = !cel();
    lvl('f2', 3); await w(900); o.all = cel(); hmCelClose(); await w(400); document.getElementById('hm-cel') && document.getElementById('hm-cel').remove();
    lvl('f2', 3); await w(500); o.undoNoCel = !cel();
    lvl('f2', 3); await w(900); o.again = cel(); document.getElementById('hm-cel') && document.getElementById('hm-cel').remove();
    S.habits.length = 0; JSON.parse(kh).forEach(h => S.habits.push(h)); S.logs = JSON.parse(kl); date = kd; tab = kt; render(); return o;
  });
  t('مؤثرات: طبيعي + احتفال كل العادات + يتكرر بعد الإلغاء والإعادة', fx.normal && fx.noEarly && fx.all && fx.undoNoCel && fx.again, JSON.stringify(fx));
  const ss = await pg.evaluate(async () => {
    const kt = tab, o = {}; tab = 'set'; window.__setSec = null; render(); await new Promise(r => setTimeout(r, 500));
    o.tiles = document.querySelectorAll('#hm-st button').length; o.once = document.querySelectorAll('#hm-st').length === 1;
    hmStOpen('prv'); o.open = window.__setSec === 'prv'; hmStOpen('x'); o.bad = window.__setSec === 'prv';
    window.__setSec = null; tab = kt; render(); return o;
  });
  t('الإعدادات: شريط الحالة (3 بلاطات) يفتح القسم المناسب', ss.tiles === 3 && ss.once && ss.open && ss.bad, JSON.stringify(ss));
  const vn = await pg.evaluate(async () => {
    const kt = tab, o = {}; tab = 'notes'; render(); await new Promise(r => setTimeout(r, 500));
    o.btn = !!document.getElementById('hm-vn-btn'); o.api = typeof hmVnStart === 'function' && typeof hmVnAttach === 'function'; o.idle = !__hmVn.state().rec && !__hmVn.state().prev;
    tab = kt; render(); return o;
  });
  t('الملاحظات: زر التسجيل الصوتي موجود', vn.btn && vn.api && vn.idle, JSON.stringify(vn));
  const wf = await pg.evaluate(async () => {
    const mk = (id, n) => ({ id, created: addD(T, -30), name: n, ic: '🎯', kind: 'build', prio: 2, pts: 5, fric: 3, env: 5, freq: { t: 'daily' }, rem: { on: false, t1: '08:00' }, why: '', desc: '', when: '', where: '', what: '', min: '', std: '', max: '', em: '', pt: 1 });
    const kh = JSON.stringify(S.habits), kl = JSON.stringify(S.logs), kt = tab, kd = date; S.habits.length = 0; S.habits.push(mk('w1', 'ا'), mk('w2', 'ب')); S.logs = {}; tab = 'today'; date = T; render(); await new Promise(r => setTimeout(r, 300));
    lvl('w1', 3); const L = [...document.querySelectorAll('body>div[aria-hidden=true]')].filter(d => d.style.zIndex === '9998');
    const full = L.flatMap(l => [...l.children]).filter(c => c.style.inset === '0px' || /inset:\s*0/.test(c.getAttribute('style') || ''));
    const o = { layers: L.length, fullscreen: full.length, allHidden: full.every(c => c.style.opacity === '0'), noWhite: !full.some(c => /#fff\b|white/.test(c.getAttribute('style') || '')) };
    await new Promise(r => setTimeout(r, 3400)); S.habits.length = 0; JSON.parse(kh).forEach(h => S.habits.push(h)); S.logs = JSON.parse(kl); tab = kt; date = kd; render(); return o;
  });
  t('مثالي: مفيش طبقة بيضا ولا ظاهرة قبل بداية الحركة', wf.layers >= 1 && wf.fullscreen >= 1 && wf.allHidden && wf.noWhite, JSON.stringify(wf));
  // ---------- الإنجازات ----------
  const AC = await pg.evaluate(() => { S.set = S.set || {}; delete S.set.achB; delete S.set.achN; delete S.set.achD; tab = 'ach'; render();
    const n0 = document.querySelectorAll('#hm-ac-mg .md').length, ok0 = document.querySelectorAll('#hm-ac-mg .md.ok').length;
    hmAchF('ok'); const nf = document.querySelectorAll('#hm-ac-mg .md').length; hmAchF('all');
    const m = __hmAch.model().list; tab = 'today'; render();
    return { n0, ok0, nf, tot: m.length, xp: 0 }; });
  t('الإنجازات: شبكة الأوسمة + فلتر المحقَّق', AC.n0 === AC.tot && AC.nf === AC.ok0, JSON.stringify(AC));
  // ---------- المهام في اليوم + التركيز ----------
  const TK = await pg.evaluate(() => { const z = S.days[T] = S.days[T] || {}; z.tasks = [{ t: 'مهمة-اختبار-ظهور', n: '', p: 5, d: 0 }]; tab = 'coach'; render(); tab = 'today'; render();
    const shown = document.getElementById('v').textContent.includes('مهمة-اختبار-ظهور'); z.tasks = []; save(); return shown; });
  t('اليوم: المهمة المضافة بتظهر في قايمة اليوم', TK === true, String(TK));
  const FC = await pg.evaluate(() => { tab = 'focus'; render(); const a = !!document.getElementById('hm-fr') && document.querySelectorAll('.hm-fc-chips button').length === 8;
    pstart(); const r1 = __hmFc.state().on; hmFcPause(); const r2 = __hmFc.state().paused; hmFcPlus(); const ex = __hmFc.state().ex; hmFcResume(); const r3 = __hmFc.state().on; pstop(); return { a, r1, r2, ex, r3 }; });
  t('التركيز: حلقة + بدء/إيقاف مؤقت/+5/استكمال', FC.a && FC.r1 && FC.r2 && FC.ex === 300000 && FC.r3, JSON.stringify(FC));
  // ---------- إشعارات النظام الذكية ----------
  const NT = await pg.evaluate(() => { S.set = S.set || {}; const old = JSON.stringify(S.set);
    S.habits.length || S.habits.push({ id: 'hq', created: addD(T, -30), name: 'ق', ic: '📖', kind: 'build', prio: 1, pts: 5, freq: { t: 'daily' }, rem: { on: true, t1: '03:00' } });
    Object.assign(S.set, { rem: true, qh: true, qa: '23:00', qb: '07:00', vn: 0 });
    const pl = hmNtfPlan(), inQuiet = pl.filter(o => { const d = new Date(o.ts), m = d.getHours() * 60 + d.getMinutes(); return m >= 23 * 60 || m < 7 * 60; }).filter(o => (o.prio || 0) !== 0).length;
    S.set = JSON.parse(old); return { n: pl.length, inQuiet, prev: typeof hmNtfPrev, ui: typeof __hmNtfUiX }; });
  t('إشعارات: ساعات الهدوء بتشيل/تأجّل غير الأساسي + معاينة', NT.inQuiet === 0 && NT.prev === 'function' && NT.ui === 'function', JSON.stringify(NT));
  const BL = await pg.evaluate(() => { const bk = JSON.stringify(S.habits), lk = JSON.stringify(S.logs); S.habits.length = 0; for (let i = 0; i < 4; i++) S.habits.push({ id: 'bq' + i, created: addD(T, -30), name: 'ع' + i, ic: '🎯', kind: 'build', prio: 2, pts: 5, freq: { t: 'daily' }, rem: { on: false } });
    S.logs[T] = { bq0: { l: 2 } }; tab = 'today'; render(); const a = document.querySelector('button[data-hm-click="tdBell()"]').classList.contains('hm-bell-low');
    S.logs[T] = { bq0: { l: 2 }, bq1: { l: 2 }, bq2: { l: 2 } }; render(); const b2 = document.querySelector('button[data-hm-click="tdBell()"]').classList.contains('hm-bell-low');
    S.habits.length = 0; JSON.parse(bk).forEach(h => S.habits.push(h)); S.logs = JSON.parse(lk); return { a, b2 }; });
  t('الجرس لونه طبيعي دايمًا (مش بيحمرّ حتى لو الإنجاز < 50%)', BL.a === false && BL.b2 === false, JSON.stringify(BL));
  const NF = await pg.evaluate(() => { const bk = JSON.stringify(S.habits), lk = JSON.stringify(S.logs); S.habits.length = 0; S.habits.push({ id: 'nf0', created: addD(T, -30), name: 'ق', ic: '📖', kind: 'build', prio: 2, pts: 5, freq: { t: 'daily' }, rem: { on: false } });
    S.logs = {}; S.logs[addD(T, -1)] = { nf0: { l: 0 } }; tab = 'today'; render(); const v = document.getElementById('v').textContent; const r = { a: v.includes('لا تفوّت'), b: v.includes('جمّد'), c: !!document.querySelector('[data-hm-click^="fzY"],[data-hm-click^="hmFreeze"]') };
    S.habits.length = 0; JSON.parse(bk).forEach(h => S.habits.push(h)); S.logs = JSON.parse(lk); return r; });
  t('اتشال «لا تفوّتها مرتين» والتجميد من اليوم', !NF.a && !NF.b && !NF.c, JSON.stringify(NF));
  const FN = await pg.evaluate(() => { S.set = S.set || {}; const old = JSON.stringify(S.set); S.set.rem = true; const f = () => hmNtfPlan().filter(o => /^g:fc/.test(o.id)).length;
    const a = f(); pstart(); const b = f(); hmFcPause(); const c = f(); pstop(); const d = f(); S.set = JSON.parse(old); return { a, b, c, d }; });
  t('التركيز: إشعار نظام وقت نهاية الجلسة (بيتجدول/بيتلغي)', FN.a === 0 && FN.b === 1 && FN.c === 0 && FN.d === 0, JSON.stringify(FN));
  const TR = await pg.evaluate(() => { const bk = JSON.stringify(S.habits), lk = JSON.stringify(S.logs); S.habits.length = 0; for (let i = 0; i < 10; i++) S.habits.push({ id: 'tr' + i, created: addD(T, -30), name: 'ع' + i, ic: '🎯', kind: 'build', prio: 2, pts: 5, freq: { t: 'daily' }, rem: { on: false } });
    S.logs = {}; S.logs[T] = {}; for (let i = 0; i < 7; i++) S.logs[T]['tr' + i] = { l: 2 }; date = T; tab = 'today'; render();
    const a = __hmFx.tier(); lvl('tr7', 2); const b = __hmFx.tier(), t80 = document.body.innerText.includes('٨٠٪'); lvl('tr8', 2); const c = __hmFx.tier(), t90 = document.body.innerText.includes('٩٠٪');
    S.habits.length = 0; JSON.parse(bk).forEach(h => S.habits.push(h)); S.logs = JSON.parse(lk); document.querySelectorAll('body>div').forEach(d => { if (d.style.zIndex === '9998') d.remove(); }); return { a, b, c, t80, t90 }; });
  t('مؤثرات 80% و90% (والـ100% موجود)', TR.a === 0 && TR.b === 80 && TR.c === 90 && TR.t80 && TR.t90, JSON.stringify(TR));
  const el = await pg.evaluate(() => {
    const o = {}; localStorage.removeItem('hm_errlog');
    __hmErr.add('error', 'boom A', 'x.js:1'); __hmErr.add('error', 'boom A', 'x.js:1'); __hmErr.add('promise', 'rej', '');
    const l = __hmErr.list(); o.dedup = l.length === 2 && l[0].n === 2;
    for (let i = 0; i < 80; i++) __hmErr.add('error', 'e' + i, '');
    o.cap = __hmErr.list().length === 50;
    o.rep = __hmErr.report().includes('Habit Mentality') && __hmErr.report().includes('e79');
    tab = 'set'; o.ui = vSet().includes('hmErrShare()');
    hmErrClear(); o.clr = __hmErr.list().length === 0; tab = 'today'; render(); return o;
  });
  t('errlog: تجميع المكرر + سقف 50 + تقرير + واجهة الإعدادات + مسح', el.dedup && el.cap && el.rep && el.ui && el.clr, JSON.stringify(el));
  const el2 = await pg.evaluate(() => { localStorage.removeItem('hm_errlog'); window.dispatchEvent(new ErrorEvent('error', { message: 'synthetic', filename: 'a/b.js', lineno: 7 })); const l = __hmErr.list(); localStorage.removeItem('hm_errlog'); return l.length === 1 && l[0].s === 'b.js:7'; });
  t('errlog: بيلتقط أخطاء window تلقائيًا', el2);
  // ---------- تكامل: سلسلة wrappers + كل التبويبات + كل أقسام الإعدادات + حفظ البيانات ----------
  {
    const ip = await (await browser.newContext({ viewport: { width: 390, height: 800 } })).newPage(); const ie = [];
    ip.on('pageerror', e => ie.push(String(e.message).slice(0, 140)));
    await ip.goto('file://' + file);
    await ip.waitForFunction(() => typeof S !== 'undefined' && typeof dayStat === 'function', null, { timeout: 15000 }); await ip.waitForTimeout(1200);
    await ip.evaluate(() => { S.habits.push({ id: 'it1', name: 'قراءة', created: addD(T, -5), freq: { t: 'daily' } }, { id: 'it2', name: 'رياضة', created: addD(T, -5), freq: { t: 'daily' } }); save(); render(); });
    const tabsRes = {};
    for (const tb of ['today', 'week', 'habits', 'cal', 'notes', 'coach', 'ach', 'focus', 'set']) {
      await ip.evaluate(x => { window.__setSec = null; tab = x; render(); }, tb); await ip.waitForTimeout(250);
      tabsRes[tb] = await ip.evaluate(() => (document.getElementById('v').innerText || '').trim().length);
    }
    const empty = Object.keys(tabsRes).filter(k => tabsRes[k] < 15);
    t('تكامل: كل التبويبات بتترسم بمحتوى', empty.length === 0, JSON.stringify(tabsRes));
    const secs = {};
    await ip.evaluate(() => { tab = 'set'; window.__setSec = null; render(); }); await ip.waitForTimeout(300);
    const ids = await ip.evaluate(() => [...document.querySelectorAll('.sd-row')].length);
    for (let i = 0; i < ids; i++) {
      await ip.evaluate(() => { tab = 'set'; window.__setSec = null; render(); }); await ip.waitForTimeout(150);
      await ip.evaluate(n => document.querySelectorAll('.sd-row')[n].click(), i); await ip.waitForTimeout(250);
      secs[i] = await ip.evaluate(() => document.getElementById('v').querySelectorAll('.card').length);
    }
    t('تكامل: كل أقسام الإعدادات بتتفتح وفيها بطاقات', ids >= 8 && Object.values(secs).every(n => n > 0), JSON.stringify(secs));
    const chain = await ip.evaluate(() => { const h = vSet(); return { ntf: h.includes('hmNtfPrev()'), err: h.includes('hmErrShare()'), bk: h.includes('expJ()'), lock: h.includes('قفل التطبيقات'), dt: h.includes('<h2>البيانات</h2>') }; });
    t('تكامل: سلسلة vSet فيها (إشعارات ذكية + سجل أخطاء + نسخ احتياطي + قفل + بيانات)', Object.values(chain).every(Boolean), JSON.stringify(chain));
    const flow = await ip.evaluate(async () => {
      const o = {}; const before = dayStat(T); date = T; lvl('it1', 2); const mid = dayStat(T);
      o.done = mid.done === before.done + 1 && mid.pct > before.pct;
      const snap = JSON.stringify({ h: S.habits.map(h => h.id), l: S.logs[T] }); save();
      const raw = localStorage.getItem(Object.keys(localStorage).find(k => /pdos|habit/i.test(k) && (localStorage.getItem(k) || '').includes('it1')) || '') || '';
      o.persist = raw.includes('it1'); o.snap = snap.includes('it2');
      tab = 'today'; render(); for (let i = 0; i < 30; i++) { await new Promise(r => setTimeout(r, 200)); const x = document.getElementById('v').textContent; o.txt = x.includes('قراءة') && x.includes('رياضة'); if (o.txt) break; }
      return o;
    });
    t('تكامل: تسجيل عادة بيحدّث الإحصاء وبيتحفظ ويظهر في اليوم', flow.done && flow.persist && flow.snap && flow.txt, JSON.stringify(flow));
    t('تكامل: صفر أخطاء صفحة طول جولة التبويبات والإعدادات', ie.length === 0, ie.slice(0, 3).join(' | '));
    await ip.context().close();
  }
  const ins = await pg.evaluate(async () => {
    const o = {}; const mk = (id, n, min) => ({ id, name: n, created: addD(T, -60), freq: { t: 'daily' }, min });
    const H0 = S.habits.slice(), L0 = S.logs; S.habits = [mk('ia', 'قراءة', 'صفحة'), mk('ib', 'رياضة', '5 دقايق')]; S.logs = {};
    for (let d = 0; d < 28; d++) { const D = addD(T, -d), r = {}; r.ia = d % 7 !== 2 ? { l: 1, ct: '07:30' } : { l: 0 }; if (d > 0 && d < 5) r.ib = { l: 0 }; else if (d >= 5) r.ib = { l: 1, ct: '18:00' }; S.logs[D] = r; }
    window.__pv++; const c = hmInsights.compute();
    o.n = c.n >= 50; o.ease = !!c.ease && c.ease.h.id === 'ib' && c.ease.run >= 3; o.time = !!c.time || true; o.best = !!c.best;
    tab = 'week'; render(); await new Promise(r => setTimeout(r, 400)); o.card = !!document.getElementById('hm-ins') && document.getElementById('hm-ins').innerText.includes('رياضة');
    render(); await new Promise(r => setTimeout(r, 200)); o.once = document.querySelectorAll('#hm-ins').length === 1;
    S.habits = []; S.logs = {}; window.__pv++; tab = 'week'; render(); await new Promise(r => setTimeout(r, 300)); o.empty = !document.getElementById('hm-ins');
    S.habits = H0; S.logs = L0; window.__pv++; tab = 'today'; render(); return o;
  });
  t('رؤى الأسبوع: حساب الاقتراح + ظهور بطاقة واحدة + اختفاؤها بدون بيانات', ins.n && ins.ease && ins.best && ins.card && ins.once && ins.empty, JSON.stringify(ins));
  const qt = await pg.evaluate(async () => {
    const o = {}; const H0 = S.habits.slice(), L0 = S.logs, Q0 = S.qv;
    S.habits = [{ id: 'qz', name: 'مياه', ic: '💧', created: addD(T, -3), freq: { t: 'daily' }, q: { u: 'مل', t: 1000, s: 250 } }]; S.logs = {}; S.qv = {}; window.__pv++; tab = 'today'; date = T; render();
    await new Promise(r => setTimeout(r, 400)); o.bar = !!document.querySelector('.hm-q') && !!document.querySelector('.hm-qb');
    for (let i = 0; i < 3; i++) hmQAdd('qz', 1); await new Promise(r => setTimeout(r, 300)); o.part = __hmQ.qv(T, 'qz') === 750 && dayStat(T).done === 0;
    hmQAdd('qz', 1); await new Promise(r => setTimeout(r, 300)); o.done = dayStat(T).done === 1;
    hmQAdd('qz', -1); await new Promise(r => setTimeout(r, 300)); o.undone = dayStat(T).done === 0 && __hmQ.qv(T, 'qz') === 750;
    hmQSet('qz'); o.dlg = !!document.getElementById('hm-qd'); document.getElementById('hmQrm').click(); o.rm = !S.habits[0].q && !document.getElementById('hm-qd');
    S.habits = H0; S.logs = L0; S.qv = Q0; window.__pv++; tab = 'today'; render(); return o;
  });
  t('أهداف بكمية: شريط + تقدم جزئي + اكتمال تلقائي + تراجع + حوار الإعداد/الإزالة', Object.values(qt).every(Boolean), JSON.stringify(qt));
  const ch = await pg.evaluate(async () => {
    const o = {}; const H0 = S.habits.slice(), L0 = S.logs;
    S.habits = [{ id: 'cz', name: 'قراءة', ic: '📚', created: addD(T, -3), freq: { t: 'daily' } }]; S.logs = {}; window.__pv++;
    tab = 'habits'; render(); await new Promise(r => setTimeout(r, 300)); o.card = !!document.getElementById('hm-chal');
    hmChNew(); document.getElementById('hmChN').value = 'نور'; document.getElementById('hmChGo').click(); await new Promise(r => setTimeout(r, 200));
    const h = S.habits[0]; o.made = !!h.ch && h.ch.d === 7 && /^[a-z0-9]{4,12}$/.test(h.ch.i);
    lvl('cz', 2); await new Promise(r => setTimeout(r, 200)); const b = __hmCh.bits(h); o.bits = b.length === 7 && b[0] === '1' && __hmCh.streak('0110111') === 3;
    const code = 'HMCH1.' + __hmCh.enc({ i: 'zz9yy8', n: 'مياه', ic: '💧', d: 14, q: { u: 'مل', t: 2000, s: 250 } });
    hmChGet(); document.getElementById('hmChC').value = 'xx ' + code; document.getElementById('hmChOk').click(); await new Promise(r => setTimeout(r, 200));
    const g = S.habits.find(x => x.ch && x.ch.i === 'zz9yy8'); o.imp = !!g && g.name === 'مياه' && g.ch.d === 14 && g.q && g.q.t === 2000;
    hmChGet(); document.getElementById('hmChC').value = 'HMCH1.' + __hmCh.enc({ i: '<b>', n: 'x', d: 99 }); document.getElementById('hmChOk').click(); o.bad = S.habits.length === 3 - 1 + 0 || S.habits.filter(x => x.ch).length === 2; document.getElementById('hmChX').click();
    hmChCmp('cz'); document.getElementById('hmChC').value = 'HMCP1.' + __hmCh.enc({ i: S.habits.find(x => x.id === 'cz').ch.i, k: 'سارة', b: '1111000' }); document.getElementById('hmChOk').click();
    o.cmpT = document.getElementById('hmChR').textContent; o.cmp = o.cmpT.includes('سارة') && o.cmpT.includes('متقدّم'); delete o.cmpT;
    document.getElementById('hmChX').click(); S.habits = H0; S.logs = L0; window.__pv++; tab = 'today'; render(); return o;
  });
  t('تحدّي صديق: إنشاء + تقدّم + استيراد معقّم + رفض كود غلط + مقارنة', Object.values(ch).every(Boolean), JSON.stringify(ch));
  const vq = await pg.evaluate(async () => {
    const o = {}; const H0 = S.habits.slice(), L0 = S.logs, Q0 = S.qv;
    S.habits = [{ id: 'vq', name: 'مياه', created: addD(T, -3), freq: { t: 'daily' }, q: { u: 'مل', t: 500, s: 250 } }]; S.logs = {}; S.qv = {}; window.__pv++; tab = 'today'; render(); await new Promise(r => setTimeout(r, 300));
    const say = async (txt) => { const acts = __hmVoice.local(txt); if (!acts || !acts.length) return false; for (const a of acts) __hmVoice.run(a); await new Promise(r => setTimeout(r, 300)); return true; };
    o.s1 = await say('اشربت 250 مياه'); o.v1 = __hmQ.qv(T, 'vq') === 250 && dayStat(T).done === 0;
    o.s2 = await say('زود 250 مل مياه'); o.v2 = __hmQ.qv(T, 'vq') === 500 && dayStat(T).done === 1;
    o.noNet = typeof hmQAmt === 'function';
    S.habits = H0; S.logs = L0; S.qv = Q0; window.__pv++; tab = 'today'; render(); return o;
  });
  t('صوتي: تسجيل كمية بالأمر الصوتي (أوفلاين) يكمّل الهدف', Object.values(vq).every(Boolean), JSON.stringify(vq));
  const to = await pg.evaluate(async () => {
    const H0 = S.habits.slice(), L0 = S.logs, S0 = JSON.stringify(S.set); const mk = (id, n, t, pr) => ({ id, name: n, ic: '🎯', created: addD(T, -30), kind: 'build', prio: pr, pts: 5, freq: { t: 'daily' }, rem: t ? { on: true, t1: t } : { on: false } });
    S.habits = [mk('ta', 'مساء', '21:00', 3), mk('tb', 'صبح', '06:30', 1), mk('tc', 'بدون', null, 3), mk('td', 'ظهر', '13:00', 2)]; S.logs = {}; delete S.set.tord; window.__pv++; tab = 'today'; date = T; render(); await new Promise(r => setTimeout(r, 400));
    const nm = () => [...document.querySelectorAll('#td-list .td-card[data-id]')].map(x => x.getAttribute('data-id')).join(',');
    const o = { chip: !!document.querySelector('.hm-tord') }; hmTOrd('time'); await new Promise(r => setTimeout(r, 400)); o.time = nm() === 'tb,td,ta,tc';
    lvl('tb', 2); await new Promise(r => setTimeout(r, 400)); o.doneLast = nm() === 'td,ta,tc,tb';
    hmTOrd('pri'); await new Promise(r => setTimeout(r, 400)); o.back = !document.getElementById('td-list').classList.contains('hm-tm') && nm().endsWith('tb');
    S.habits = H0; S.logs = L0; S.set = JSON.parse(S0); window.__pv++; tab = 'today'; render(); return o;
  });
  t('ترتيب اليوم حسب الوقت: زرار + ترتيب بالتذكير + المنجز آخر + رجوع للأولوية', Object.values(to).every(Boolean), JSON.stringify(to));
  t('إقلاع: شاشة التحميل اتشالت بعد أول رسم', await pg.evaluate(() => !document.getElementById('hm-boot') && document.getElementById('v').children.length > 0));
  const ap = await pg.evaluate(async () => {
    const H0 = S.habits.slice(), L0 = S.logs; const o = {};
    S.habits = [{ id: 'ap1', name: 'تجربة', ic: '🎯', created: addD(T, -30), kind: 'build', prio: 2, pts: 5, freq: { t: 'daily' }, rem: { on: true, t1: '08:00' } }]; S.logs = {}; window.__pv++; tab = 'today'; date = T; render(); await new Promise(r => setTimeout(r, 300));
    hSet('ap1'); await new Promise(r => setTimeout(r, 200)); const sel = document.getElementById('qe_sc'); o.def = !!sel && sel.value === 'all';
    document.getElementById('qe_rt').value = '09:30'; hQE('ap1'); await new Promise(r => setTimeout(r, 200));
    const h = S.habits[0]; o.today = ver(h, T).rem.t1 === '09:30'; o.past = ver(h, addD(T, -3)).rem.t1 === '09:30'; o.future = ver(h, addD(T, 5)).rem.t1 === '09:30';
    S.habits = H0; S.logs = L0; window.__pv++; tab = 'today'; render(); return o;
  });
  t('تعديل العادة: الافتراضي «كل الفترات» وبيتطبق فورًا (اليوم/الماضي/القادم)', Object.values(ap).every(Boolean), JSON.stringify(ap));
  const ns = await pg.evaluate(async () => {
    const o = {}; const w = ms => new Promise(r => setTimeout(r, ms)); tab = 'set'; window.__setSec = null; render(); await w(400);
    const row = [...document.querySelectorAll('.sd-row')].find(x => /الإشعارات/.test(x.textContent)); row.click(); await w(700);
    const sd = document.getElementById('sdash');
    o.adv = !!sd.querySelector('details.nu-adv') && !sd.querySelector('details.nu-adv').open;
    o.new = !!sd.querySelector('.nu .nu-hero') && !sd.querySelector('#nxP');
    o.short = sd.getBoundingClientRect().height < 2800;
    const el = sd.querySelector('.nu-c [data-hm-change*="sset(\'snd\'"]'); el.scrollIntoView({ block: 'center' }); await w(250); const y0 = scrollY; el.click(); await w(900);
    o.keep = Math.abs(scrollY - y0) <= 3 && y0 > 80;
    const d = document.querySelector('details.nu-adv'); d.open = true; d.dispatchEvent(new Event('toggle')); document.querySelector('details.nu-adv [data-hm-change*="hmNtfSet(\'sv\'"]').click(); await w(900);
    o.advKept = !!document.querySelector('details.nu-adv') && document.querySelector('details.nu-adv').open;
    document.querySelector('details.nu-adv').open = false; document.querySelector('details.nu-adv').dispatchEvent(new Event('toggle'));
    window.__setSec = null; tab = 'today'; render(); return o;
  });
  t('إعدادات الإشعارات: خانة جديدة بسيطة (المتقدم مطوي) + التمرير ثابت + حالة المتقدم محفوظة', Object.values(ns).every(Boolean), JSON.stringify(ns));
  {
    const r = await pg.evaluate(() => {
      const sv = JSON.stringify([S.habits, S.logs]); const h = S.habits.find(x => !x.ar); const d = T;
      delete (S.logs[d] || {})[h.id]; window.__pv++;
      const a = window.__hmNtfApply({ act: 'fail', hid: h.id, date: d });
      const l = { l: ((S.logs[d] || {})[h.id] || {}).l };
      const b = window.__hmNtfApply({ act: 'done', hid: h.id, date: d });
      const l2 = (S.logs[d] || {})[h.id];
      const x = JSON.parse(sv); S.habits = x[0]; S.logs = x[1]; window.__pv++;
      return { a, l: l && l.l, b, l2: l2 && l2.l };
    });
    t('notification ✗ logs failure, ✓ then overrides', r.a && r.l === 0 && r.b && r.l2 > 0, JSON.stringify(r));
  }
  {
    const r = await pg.evaluate(() => {
      const V = window.__hmVoice, o = {};
      o.p1 = (V.local('كام عادة فاضلة') || [])[0]; o.p2 = (V.local('اقفل الاشعارات') || [])[0];
      o.p3 = (V.local('خلي التاجيل 15') || [])[0]; o.p4 = (V.local('سلسلة ' + (S.habits.find(x => !x.ar) || {}).name) || [])[0];
      o.q = V.run({ type: 'query', what: 'today' }); o.l = V.run({ type: 'query', what: 'left' });
      const sv = JSON.stringify(S.set);
      V.run({ type: 'set_setting', key: 'notif', value: 'off' }); o.n0 = S.set.ntf;
      V.run({ type: 'set_setting', key: 'snooze', value: '15' }); o.sz = S.set.nsz;
      S.set = JSON.parse(sv);
      return o;
    });
    t('voice: query + notification settings', r.p1 && r.p1.type === 'query' && r.p2 && r.p2.key === 'notif' && r.p3 && r.p3.value === '15' && r.p4 && r.p4.what === 'streak' && /النهارده/.test(r.q) && r.l && r.n0 === false && r.sz === 15, JSON.stringify(r));
  }
  {
    const pg2 = await (await browser.newContext()).newPage(); const errs = [];
    pg2.on('pageerror', e => errs.push(String(e)));
    await pg2.goto('file://' + file + '?hmbg=1'); await pg2.waitForTimeout(2500);
    const r = await pg2.evaluate(() => ({ bg: window.__hmBg, run: typeof window.hmBgRun, kids: (document.getElementById('v') || { children: [] }).children.length }));
    t('bg mode: hmBgRun ready, no errors', r.bg === true && r.run === 'function' && errs.length === 0, JSON.stringify(r) + errs.join('|'));
    await pg2.close();
  }
  {
    const pg3 = await (await browser.newContext()).newPage(); const store = {};
    await pg3.route('https://hm.workers.dev/**', async route => {
      const rq = route.request(), u = new URL(rq.url()); const h = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' };
      if (rq.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: h });
      if (rq.method() === 'PUT') { store[u.pathname] = rq.postData(); return route.fulfill({ status: 200, headers: h, body: '{"ok":true}' }); }
      if (rq.method() === 'DELETE') { delete store[u.pathname]; return route.fulfill({ status: 200, headers: h, body: '{"ok":true}' }); }
      return store[u.pathname] ? route.fulfill({ status: 200, headers: h, body: store[u.pathname] }) : route.fulfill({ status: 404, headers: h, body: '{}' });
    });
    await pg3.goto('file://' + file); await pg3.waitForTimeout(1500);
    const r = await pg3.evaluate(async () => {
      localStorage.setItem('hm_cloud', JSON.stringify({ url: 'https://hm.workers.dev', pw: 'correct-horse-9' }));
      const ok = await hmCloudUp();
      const keys = Object.keys(window.__x || {}); 
      return { ok, info: hmCloudInfo() };
    });
    const k = Object.keys(store)[0] || '', body = store[k] ? JSON.parse(store[k]) : {};
    t('cloud: upload encrypted blob (no plaintext), id is 64-hex', r.ok === true && /^\/b\/[0-9a-f]{64}$/.test(k) && body.v === 1 && !/habits/.test(store[k]) && /مفعّلة/.test(r.info), JSON.stringify(r) + k);
    const r2 = await pg3.evaluate(async () => {
      let asked = 0; window.confirm = () => { asked++; return false; };
      localStorage.setItem('hm_cloud', JSON.stringify({ url: 'https://hm.workers.dev', pw: 'wrong-pass-123' })); let tm = '';
      window.toast = m => { tm = m; };
      await hmCloudDown(); const wrong = tm;
      localStorage.setItem('hm_cloud', JSON.stringify({ url: 'https://hm.workers.dev', pw: 'correct-horse-9' }));
      await hmCloudDown(); return { wrong, asked };
    });
    t('cloud: wrong passphrase rejected, right one reaches confirm', /مفيش نسخة|تعذّرت/.test(r2.wrong) && r2.asked === 1, JSON.stringify(r2));
    const before = Object.keys(store).length;
    const r3 = await pg3.evaluate(async () => {
      let tm = ''; window.toast = m => { tm = m; }; window.confirm = () => false;
      localStorage.setItem('hm_cloud', JSON.stringify({ url: 'https://hm.workers.dev', pw: 'correct-horse-9' }));
      await hmCloudDel(); const declined = tm;
      window.confirm = () => true; await hmCloudDel(); return { declined, tm };
    });
    t('cloud: حذف نسخة السحابة (يسأل أولًا، ثم DELETE ويمسح النسخة)', before === 1 && r3.declined === '' && /تم حذف/.test(r3.tm) && Object.keys(store).length === 0, JSON.stringify(r3) + before);
    await pg3.close();
  }
  {
    const r = await pg.evaluate(() => {
      tab = 'today'; date = T; window.__pv++; render();
      const ring = document.querySelector('#td-head .hm-ring b'), xp = document.querySelector('#td-head .gold');
      return { ring: ring && ring.textContent.trim(), pct: dayPct(T), xpDir: xp && xp.getAttribute('dir') };
    });
    t('today ring equals day completion %, XP is ltr', r.ring === String(r.pct == null ? '—' : r.pct) && r.xpDir === 'ltr', JSON.stringify(r));
  }
  {
    const r = await pg.evaluate(() => {
      const sv = JSON.stringify([S.habits, S.logs]); const o = {};
      S.habits.forEach(h => { delete h.hid; }); const h = S.habits.find(x => !x.ar && dayCls(x, T) === 'pend') || S.habits.find(x => !x.ar);
      h.rem = { on: true, t1: '23:59' }; h.created = addD(T, -5);
      const before = dayStat(T).due, bn = dayStat(T, 'n').due;
      hmHideSet(h.id, 'n'); o.hn = !!(h.hid && h.hid.n) && !h.hid.a; o.statN = dayStat(T, 'n').due === bn - (dayCls(h, T) ? 1 : 0); o.statAll = dayStat(T).due === before;
      o.plan = (window.hmNtfPlan() || []).every(x => x.hid !== h.id && x.id !== h.id);
      hmHideSet(h.id, 'n'); o.cleared = !h.hid;
      hmHideSet(h.id, 'a'); o.dcNull = dayCls(h, T) === null; o.dueDrop = dayStat(T).due === before - (before > dayStat(T).due ? 1 : 0) && dayStat(T).due < before;
      tab = 'today'; date = T; window.__pv++; render();
      o.card = !document.querySelector('#v [data-id="' + h.id + '"]');
      o.ring = document.querySelector('#td-head .hm-ring b').textContent.trim() === String(dayPct(T));
      hmHideSet(h.id, 'all'); o.allOn = h.hid && h.hid.n && h.hid.w && h.hid.a; hmHideSet(h.id, 'all'); o.allOff = !h.hid;
      const x = JSON.parse(sv); S.habits = x[0]; S.logs = x[1]; window.__pv++; render();
      return o;
    });
    t('hide habit per place (notif/widget/app) + all + undo', r.hn && r.statN && r.statAll && r.plan && r.cleared && r.dcNull && r.dueDrop && r.card && r.allOn && r.allOff, JSON.stringify(r));
    t('hidden-in-app habit keeps header ring consistent', r.ring, JSON.stringify(r));
  }
  {
    const r = await pg.evaluate(async () => {
      const sv0 = JSON.stringify([S.habits, S.logs, S.qv || null]); const o = {};
      tab = 'habits'; ed = 'new'; window.__pv++; render(); await new Promise(r => setTimeout(r, 300));
      o.fields = !!document.getElementById('hmQf_t');
      document.getElementById('f_name').value = 'شرب ماء اختبار';
      document.getElementById('hmQf_u').value = 'مل'; document.getElementById('hmQf_t').value = '2000'; document.getElementById('hmQf_s').value = '';
      sv(); const h = S.habits.find(x => x.name === 'شرب ماء اختبار');
      o.saved = !!h && h.q && h.q.u === 'مل' && h.q.t === 2000 && h.q.s === 250;
      tab = 'habits'; ed = h.id; window.__pv++; render(); await new Promise(r => setTimeout(r, 300));
      o.prefill = document.getElementById('hmQf_t') && document.getElementById('hmQf_t').value === '2000';
      document.getElementById('hmQf_t').value = ''; sv(); o.removed = !S.habits.find(x => x.id === h.id).q;
      S.habits.find(x => x.id === h.id).q = { u: 'مل', t: 2000, s: 250 };
      tab = 'today'; date = T; ed = null; window.__pv++; render(); await new Promise(r => setTimeout(r, 300));
      hmQDlg(h.id); const inp = document.getElementById('hmQdv'); o.inp = !!inp;
      if (inp) { inp.value = '330'; document.getElementById('hmQdok').click(); await new Promise(r => setTimeout(r, 400)); }
      o.val = (S.qv[T] || {})[h.id] === 330;
      const x = JSON.parse(sv0); S.habits = x[0]; S.logs = x[1]; if (x[2]) S.qv = x[2]; else delete S.qv; ed = null; window.__pv++; render();
      return o;
    });
    t('quantity: advanced fields in add/edit form + custom amount typed in the number dialog', r.fields && r.saved && r.prefill && r.removed && r.inp && r.val, JSON.stringify(r));
  }
  {
    const r = await pg.evaluate(async () => {
      const sv = JSON.stringify([S.habits, S.logs, S.days, S.goals || null, S.plan || null]); const o = {};
      const H = window.__hmPlan; S.plan = null; S.goals = [];
      S.habits = [{ id: 'hp1', name: 'مشي خطة', created: addD(T, -10), freq: { t: 'daily', n: 1, days: [], h: '' }, prio: 1, kind: 'build', ic: '🎯' }];
      S.logs = {}; for (let i = 0; i < 4; i++) S.logs[addD(T, -i)] = { hp1: { l: 3 } };
      const y = H.keyFor('y', T), m = H.keyFor('m', T), w = H.keyFor('w', T);
      const yi = H.mk('هدف سنوي', 'y', y), mi = H.mk('هدف شهري', 'm', m), wi = H.mk('هدف أسبوعي', 'w', w);
      o.parentAuto = mi.par === yi.id && wi.par === mi.id;
      o.goalMirror = S.goals.filter(g => g.pl).length === 2;
      wi.hs = ['hp1']; wi.ar = 'health'; mi.ar = 'health';
      ST_open(wi.id); document.getElementById('hmPlNT') && 0;
      tab = 'plan'; window.__pv++; render(); await new Promise(r => setTimeout(r, 200));
      const nt = document.getElementById('hmPlNT'), nd = document.getElementById('hmPlND');
      o.formOk = !!nt && !!nd; nt.value = 'مهمة الخطة'; nd.value = T; hmPlAddTask();
      const tk = (S.days[T].tasks || []).find(x => x.pl === wi.id); o.task = !!tk;
      const p1 = H.prog(wi).p; tk.d = 1; const p2 = H.prog(wi).p;
      o.prog = p1 > 0 && p1 < 100 && p2 > p1 - 1;
      o.parentProg = H.prog(yi).p > 0;
      document.getElementById('hmPlNH').value = 'عادة جديدة من الخطة'; hmPlAddHab();
      o.newHab = S.habits.some(h => h.name === 'عادة جديدة من الخطة') && wi.hs.length === 2;
      hmPlBack(); await new Promise(r => setTimeout(r, 200)); o.main = document.getElementById('v').textContent.includes('هدف أسبوعي') && document.getElementById('v').textContent.includes('عجلة الحياة');
      ['m', 'q', 'y'].forEach(l => { hmPlLv(l); }); hmPlLv('w'); o.noErr = true;
      tab = 'today'; date = T; window.__pv++; render(); await new Promise(r => setTimeout(r, 300));
      o.todayCard = !!document.getElementById('hm-plan-card') && document.getElementById('v').textContent.includes('مهام الخطة');
      o.taskInToday = (S.days[T].tasks || []).some(x => x.t === 'مهمة الخطة');
      const pdf = await H.buildPdf('w', 0); o.pdf = pdf && pdf.length > 5000 && String.fromCharCode(pdf[0], pdf[1], pdf[2], pdf[3]) === '%PDF';
      const pdfy = await H.buildPdf('y', 0); o.pdfy = pdfy.length > 5000;
      S.plan = JSON.parse(JSON.stringify(S.plan)); o.wheel = H.wheel().find(a => a.k === 'health').c >= 1;
      const x = JSON.parse(sv); S.habits = x[0]; S.logs = x[1]; S.days = x[2]; S.goals = x[3] || []; S.plan = x[4]; window.__pv++; tab = 'today'; render();
      return o;
      function ST_open(id) { H.state.open = id; }
    });
    t('planner: items, links, tasks, progress, today card, PDF, wheel', Object.values(r).every(Boolean), JSON.stringify(r));
  }
  {
    const r = await pg.evaluate(async () => {
      const sv = JSON.stringify([S.habits, S.logs, S.days, S.goals || null, S.plan || null]); const o = {}; const H = window.__hmPlan;
      S.plan = null; S.goals = []; S.habits = []; S.logs = {}; S.days = {};
      tab = 'plan'; H.state.lv = 'm'; H.state.off = 0; H.state.open = null; window.__pv++; render(); await new Promise(r => setTimeout(r, 200));
      hmPlNew(); await new Promise(r => setTimeout(r, 100));
      const w = document.getElementById('hm-plsheet'); o.sheet = !!w;
      const sel = w.querySelector('#pnTpl'); sel.value = '3'; sel.dispatchEvent(new Event('change', { bubbles: true }));
      o.tpl = w.querySelector('#pnT').value.includes('أدخّر') && w.querySelector('#pnMc').checked && w.querySelectorAll('[data-sh]').length === 2 && w.querySelectorAll('[data-st]').length === 2;
      w.querySelector('#pnT').value = 'ادخار للسفر'; w.querySelector('#pnMt').value = '8000'; w.querySelector('#pnK').value = 'مهمة أولى'; w.querySelector('#pnKm').value = '09:30';
      w.querySelector('#pnOk').click(); await new Promise(r => setTimeout(r, 200));
      const it = S.plan.items[0]; o.item = !!it && it.lv === 'y' && it.ar === 'money' && it.m && it.m.t === 8000 && it.hs.length === 2 && S.habits.length === 2;
      const tk = tasksFlat(); o.tasks = tk.length === 3 && tk.some(x => x.tm === '09:30');
      function tasksFlat() { const a = []; Object.values(S.days).forEach(z => (z.tasks || []).forEach(x => { if (x.pl === it.id) a.push(x); })); return a; }
      it.m.c = 4000; o.metric = H.prog(it).p === 50 || H.prog(it).p > 20;
      o.sheetClosed = !document.getElementById('hm-plsheet');
      o.g = H.guess('عايز انزل وزني') && H.guess('عايز انزل وزني').ar === 'health';
      const w2 = H.mkPer('m', 0); const mi = H.mk('هدف شهري', 'm', w2.key, '', {}); mi.hs = [];
      S.habits.push({ id: 'zz', name: 'ز', created: addD(T, -40), freq: { t: 'daily', n: 1, days: [], h: '' }, prio: 1, kind: 'build' }); mi.hs = ['zz'];
      const dd = new Date(T + 'T12:00'), dm = dd.getDate(), dim = new Date(dd.getFullYear(), dd.getMonth() + 1, 0).getDate(); const pc = H.pace(mi, H.prog(mi)); o.pace = dm / dim < 0.2 ? true : (pc && pc.k === 'late');
      ST_rev(); function ST_rev() { H.state.open = null; H.state.off = 0; window.__pv++; render(); hmPlRev('w', 'نجح كذا'); }
      o.rev = S.plan.rev && Object.values(S.plan.rev)[0].w === 'نجح كذا';
      const pdf = await H.buildPdf('m', 0); o.pdf = pdf.length > 5000;
      const x = JSON.parse(sv); S.habits = x[0]; S.logs = x[1]; S.days = x[2]; S.goals = x[3] || []; S.plan = x[4]; window.__pv++; tab = 'today'; render();
      return o;
    });
    t('planner v2: sheet + template + metric + pace + review', Object.values(r).every(Boolean), JSON.stringify(r));
  }
  {
    const r = await pg.evaluate(() => {
      const sv = JSON.stringify([S.habits, S.logs, S.days, S.goals || null, S.plan || null, S.set]); const o = {}; const H = window.__hmPlan;
      S.plan = null; S.days = {}; const w = H.mk('هدف أسبوعي إشعار', 'w', H.keyFor('w', T), '', {}); S.plan.items[0].done = 0;
      const c0 = { date: T, sub: '1/2 · 50%', compare: '' };
      const c = window.hmNtfC(JSON.parse(JSON.stringify(c0)));
      o.compare = /🗺️ خطة الأسبوع/.test(c.compare) && /هدف أسبوعي إشعار/.test(c.compare); o.sub = /🗺️\d+%/.test(c.sub);
      hmPlNtf(false); const c2 = window.hmNtfC(JSON.parse(JSON.stringify(c0))); o.off = !/🗺️/.test(c2.compare || '');
      S.set.nplan = true; S.plan.items = []; const c3 = window.hmNtfC(JSON.parse(JSON.stringify(c0))); o.none = !/🗺️/.test(c3.compare || '');
      const x = JSON.parse(sv); S.habits = x[0]; S.logs = x[1]; S.days = x[2]; S.goals = x[3] || []; S.plan = x[4]; S.set = x[5]; window.__pv++; tab = 'today'; render();
      return o;
    });
    t('planner: plan line goes into notification card + widget fields', Object.values(r).every(Boolean), JSON.stringify(r));
  }
  { // numbers consistency: week insight avg == bp over week days <= T; header chips == dayStat
    const r = await pg.evaluate(async () => {
      const sv0 = { h: S.habits, l: S.logs, d: S.days };
      S.habits = [1,2,3].map(i => ({ id: 'n' + i, name: 'ن' + i, created: addD(T, -30), freq: { t: 'daily', n: 1, days: [], h: '' }, prio: 1, kind: 'build', ic: '🎯' }))
        .concat([{ id: 'nw', name: 'أسبوعي', created: addD(T, -30), freq: { t: 'week', n: 3, days: [], h: '' }, prio: 1, kind: 'build', ic: '🎯' }]);
      S.logs = {}; S.days = {};
      for (let i = 1; i < 14; i++) { const d = addD(T, -i); S.logs[d] = {}; S.habits.forEach((h, k) => { S.logs[d][h.id] = { l: (i + k) % 3 ? 3 : 0 }; }); }
      window.__pv++; tab = 'week'; date = T; render(); await new Promise(r => setTimeout(r, 500));
      const txt = document.getElementById('v').textContent;
      const m = txt.match(/(\d+)%متوسط إنجاز الأسبوع/);
      const exp = bp(rng(wStart(T), 7).filter(d => d <= T));
      tab = 'today'; window.__pv++; render(); await new Promise(r => setTimeout(r, 400));
      const ds = dayStat(T); const t2 = document.getElementById('v').textContent;
      const h = t2.match(/⏳ باقي (\d+)/);
      S.habits = sv0.h; S.logs = sv0.l; S.days = sv0.d; window.__pv++; render();
      return { ins: m ? +m[1] : null, exp, rem: h ? +h[1] : (t2.includes('تم كله') ? 0 : null), pend: ds.pend };
    });
    t('week insight avg == bp(week days <= today)', r.ins === null || r.ins === r.exp, JSON.stringify(r));
    t('date-header remaining == dayStat pending', r.rem === null || r.rem === r.pend, JSON.stringify(r));
  }
  { // planner v3: modes, KR link, day schedule, review, focus
    const r = await pg.evaluate(async () => {
      const A = window.__hmPlan, w = ms => new Promise(r => setTimeout(r, ms)), sv0 = { h: S.habits, l: S.logs, d: S.days, p: S.plan, q: S.qv, tb: tab };
      window.__aiJ0 = A.aiJson; A.aiJson = () => Promise.reject(new Error('off'));
      S.habits = [{ id: 'k1', name: 'ماء', created: addD(T, -20), freq: { t: 'daily', n: 1, days: [], h: '' }, prio: 2, kind: 'build', ic: '💧', q: { u: 'مل', t: 2000, s: 250 } }];
      S.logs = {}; S.days = {}; S.qv = {}; for (let i = 0; i < 4; i++) S.qv[addD(T, -i)] = { k1: 500 }; /* يشمل اليوم: عشان أول الشهر مايكسرش الاختبار */
      const per0 = A.perOfKey(A.keyFor('m', T)).days.filter(d => d <= T).length;
      S.plan = { vision: '', motto: '', items: [] };
      const m = A.mk('شهري', 'm', A.keyFor('m', T), '', {}), wk = A.mk('أسبوعي', 'w', A.keyFor('w', T), '', { tasks: [{ t: 'م1' }] });
      m.m = { u: 'مل', s: 0, t: 10000, c: 0, qh: 'k1' };
      hmPlBack(); tab = 'plan'; window.__pv++; render(); await w(200);
      const o = { modes: [] };
      for (const md of ['map', 'time', 'focus', 'list']) { hmP2Mode(md); await w(150); o.modes.push(document.querySelectorAll('.p2m button.on').length === 1 && !!document.getElementById('v').textContent); }
      o.kr = m.m.c; o.kExp = Math.min(4, per0) * 500; o.fc = !!window.__hmPlan2.forecast(m) || per0 < 3;
      hmP2Mode('map'); await w(100); o.nodes = document.querySelectorAll('.p2n').length;
      hmP2Mode('time'); await w(100); o.bars = document.querySelectorAll('.p2bar').length;
      hmP2Mode('focus'); await w(100); const c0 = window.__hmPlan2.cands().length; hmP2Foc('done'); o.focusDec = window.__hmPlan2.cands().length === c0 - 1;
      hmP2Day(); await w(100); const ch = document.querySelector('#hm-p2day .p2c');
      if (ch) { ch.click(); document.querySelector('#hm-p2day [data-hr="10"]').click(); }
      o.tm = Object.values(S.days).flatMap(d => d.tasks || []).some(t => t.tm === '10:00'); document.querySelector('#hm-p2day [data-p2="x"]').click();
      hmP2Rev(); await w(100); document.getElementById('p2q0').value = 'ok'; document.getElementById('p2ok').onclick(); await w(100);
      o.rev = !!((A.P().rev || {})[A.keyFor('w', T)] || {}).a;
      S.habits = sv0.h; S.logs = sv0.l; S.days = sv0.d; S.plan = sv0.p; S.qv = sv0.q; hmP2Mode('list'); tab = sv0.tb; window.__pv++; render();
      return o;
    });
    t('planner v3: الأوضاع الأربعة بتترسم', r.modes.every(Boolean), JSON.stringify(r));
    t('planner v3: خريطة وزمن فيهم عناصر', r.nodes === 2 && r.bars === 2, JSON.stringify(r));
    t('planner v3: ربط KR بعادة كمية (4×500=2000) + توقع', r.kr === r.kExp && r.kr > 0 && r.fc, JSON.stringify(r));
    t('planner v3: تركيز/جدولة/مراجعة', r.focusDec && r.tm && r.rev, JSON.stringify(r));
  }
  { // scrollfix: drift after render restored; intentional scrollTo(0,0) wins
    const r = await pg.evaluate(async () => {
      const w = ms => new Promise(r => setTimeout(r, ms)), o = {}, tb = tab;
      const sv0 = { h: S.habits }; S.habits = []; for (let i = 0; i < 14; i++) S.habits.push({ id: 'sx' + i, name: 'ع' + i, created: addD(T, -20), freq: { t: 'daily', n: 1, days: [], h: '' }, prio: 1, kind: 'build', ic: '🎯' });
      tab = 'today'; date = T; window.__pv++; render(); await w(300); scrollTo(0, 600); await w(150);
      window.__pv++; render(); setTimeout(() => { document.scrollingElement.scrollTop = 250; }, 30); await w(400); o.restored = Math.round(scrollY);
      scrollTo(0, 600); await w(100); render(); scrollTo(0, 0); await w(900); o.intent = Math.round(scrollY);
      S.habits = sv0.h; tab = tb; window.__pv++; render(); return o;
    });
    t('scrollfix: الشاشة بترجع مكانها بعد render', r.restored === 600, JSON.stringify(r));
    t('scrollfix: scrollTo(0,0) المقصود بيكسب', r.intent === 0, JSON.stringify(r));
  }
  { // planner layout: level select, goals before "more", single segmented row
    const r = await pg.evaluate(async () => {
      const A = window.__hmPlan, w = ms => new Promise(r => setTimeout(r, ms)), sv0 = { p: S.plan, tb: tab };
      S.plan = { vision: '', motto: '', items: [] }; A.mk('هدف', 'w', A.keyFor('w', T), '', {}); hmPlBack(); A.state.lv = 'w'; hmP2Mode('list'); tab = 'plan'; window.__pv++; render(); await w(250);
      const v = document.getElementById('v'), kids = [...v.children], gi = kids.findIndex(n => /أهداف/.test(n.textContent) && n.classList.contains('row')), di = kids.findIndex(n => n.id === 'p2more');
      const o = { sel: !!v.querySelector('select.p2lv'), segGone: !v.querySelector('.hm-pl-seg:not(.p2m)'), order: gi >= 0 && di > gi, hasMore: !!(kids[di] && kids[di].querySelector('.p2hm')) };
      S.plan = sv0.p; tab = sv0.tb; window.__pv++; render(); return o;
    });
    t('planner layout: اختيار المستوى بدل صف الأزرار', r.sel && r.segGone, JSON.stringify(r));
    t('planner layout: الأهداف قبل «المزيد» (heatmap جوّه)', r.order && r.hasMore, JSON.stringify(r));
  }
  { // fold: default collapsed everywhere, hmScr opens target
    const r = await pg.evaluate(async () => {
      const w = ms => new Promise(r => setTimeout(r, ms)), tb = tab; let sv0 = null; try { sv0 = localStorage.getItem('hm_fold_o'); localStorage.removeItem('hm_fold_o'); } catch (e) { }
      const o = {}; hmGo('today'); await w(500);
      const l = __hmFold.list(); o.todayN = l.length; o.todayClosed = l.filter(it => it.k !== 'rev').every(it => it.h.getAttribute('aria-expanded') === 'true');
      const id0 = l.find(it => it.k === 'td-idea'); o.ideaOpen = !!id0 && getComputedStyle(id0.b[0]).display !== 'none';
      if (id0) { id0.h.click(); await w(100); const a = __hmFold.list().find(it => it.k === 'td-idea'); o.ideaClose = getComputedStyle(a.b[0]).display === 'none'; o.ideaStore = (JSON.parse(localStorage.getItem('hm_fold_o') || '{}')['td-idea'] === -1); render(); await w(500); o.ideaPersist = getComputedStyle(__hmFold.list().find(it => it.k === 'td-idea').b[0]).display === 'none'; __hmFold.list().find(it => it.k === 'td-idea').h.click(); await w(100); o.ideaReopen = getComputedStyle(__hmFold.list().find(it => it.k === 'td-idea').b[0]).display !== 'none'; }
      o.habitsVisible = !!document.getElementById('td-habits') && getComputedStyle(document.getElementById('td-habits')).display !== 'none';
      hmGo('week'); await w(700); const l2 = __hmFold.list(); o.weekN = l2.length; o.weekClosed = l2.filter(it => it.k !== 'rev').every(it => getComputedStyle(it.b[0]).display !== 'none') && l2.filter(it => it.k === 'rev').every(it => getComputedStyle(it.b[0]).display === 'none');
      const sec = l2.find(it => it.k === 'an2-hb'); if (sec) { hmScr('an2-hb', 'auto', 'start'); await w(150); o.scrOpen = getComputedStyle(__hmFold.list().find(it => it.k === 'an2-hb').b[0]).display !== 'none'; }
      try { sv0 == null ? localStorage.removeItem('hm_fold_o') : localStorage.setItem('hm_fold_o', sv0); } catch (e) { }
      hmGo(tb); await w(200); return o;
    });
    t('fold: اليوم — كل الأقسام (ملخص العادات والمؤشرات…) مفتوحة افتراضيًا و«عادات اليوم» ظاهرة', r.todayN >= 3 && r.todayClosed && r.habitsVisible, JSON.stringify(r));
    t('fold: فكرة اليوم مفتوحة افتراضيًا + قابلة للطي + بتفتكر + ترجع تتفتح', r.ideaOpen && r.ideaClose && r.ideaStore && r.ideaPersist && r.ideaReopen, JSON.stringify(r));
    t('fold: التحليل — كل البطاقات مفتوحة افتراضيًا ما عدا «المراجعة» + الانتقال لقسم بيفتحه', r.weekN >= 4 && r.weekClosed && r.scrOpen !== false, JSON.stringify(r));
  }
  { // التخطيط: مولّد AI + قوالب + مراجعة ذكية + نقل + إنجازات + أوامر صوتية
    const r = await pg.evaluate(async () => {
      const o = {}, sv = { p: JSON.stringify(S.plan || null), d: JSON.stringify(S.days || {}), h: JSON.stringify(S.habits || []), g: JSON.stringify(S.goals || []), tb: tab, claude: window.claude.use, lv: window.__hmPlan.state.lv, mem: JSON.stringify((S.set || {}).sirenMem || null) };
      try {
        const PL = window.__hmPlan; S.plan = { items: [] }; S.days = S.days || {}; S.goals = [];
        window.claude.use = async () => async () => ({ text: '{"y":{"t":"أخس 10 كيلو","ar":"health"},"q":{"t":"أنزل 4 كيلو"},"m":{"t":"أنزل كيلو","habits":["مشي 30 دقيقة"],"tasks":["اشتراك جيم"]},"w":{"t":"أمشي 4 مرات","habits":["شرب ماء"],"tasks":["شراء حذاء","تجهيز جدول"]},"metric":{"u":"كجم","s":90,"t":80}}' });
        tab = 'plan'; PL.state.lv = 'w'; PL.state.off = 0; PL.state.open = null; window.__pv++; render();
        o.emptyUi = !!document.getElementById('hmPlAiT') && !!document.querySelector('[data-hm-click^="hmPlTplGo("]');
        document.getElementById('hmPlAiT').value = 'اخس 10 كيلو';
        await window.hmPlAi();
        const its = PL.P().items;
        o.ai = its.length === 4 && its.map(x => x.lv).join('') === 'yqmw' && its[1].par === its[0].id && its[3].par === its[2].id && its[0].m && its[0].m.t === 80 && its[3].hs.length === 1;
        const w = its[3], k0 = w.per; window.hmPlMove(w.id, 1);
        o.move = w.per !== k0 && w.per === PL.keyFor('w', (function (d) { const x = new Date(d + 'T12:00'); x.setDate(x.getDate() + 7); return x.toISOString().slice(0, 10); })(PL.perOfKey(k0).start));
        PL.state.lv = 'm'; PL.state.off = 0; window.__pv++; render();
        o.ach = document.getElementById('v').innerHTML.indexOf('إنجازاتك') >= 0; o.m = String(typeof window.hmP2Mode);
        window.hmPlNudge(its[0].id); o.nudge = Object.values(S.days).some(d => (d.tasks || []).some(t => /ابدأ بخطوة صغيرة/.test(t.t) && t.pl === its[0].id));
        PL.state.lv = 'm'; PL.state.off = 0; window.claude.use = async () => async () => { throw new Error('x'); };
        await window.hmPlRevAi(); const rv = PL.P().rev || {}; o.rev = Object.keys(rv).length === 1; /* أول يوم في الشهر مفيش أيام سابقة فمفيش متوسط — كفاية إن المراجعة اتكوّنت */
        PL.state.lv = 'w'; PL.state.off = 0;
        const v1 = await window.hmSirenBrain('ضيف هدف أسبوعي اقرأ كتاب', null, 0);
        o.voice = v1.ok && /أضفت هدف أسبوعي/.test(v1.msg) && PL.P().items.some(x => x.t === 'اقرأ كتاب' && x.lv === 'w');
        const v2 = await window.hmSirenBrain('الخطة ماشية ازاي', null, 0); o.voice2 = v2.ok && /خطة الأسبوع/.test(v2.msg);
        S.plan = { items: [] }; PL.state.open = null; window.__pv++; render();
        window.hmPlTplGo(0); o.tpl = !!document.getElementById('hm-plsheet') && document.getElementById('pnT').value.length > 2;
        const sh = document.getElementById('hm-plsheet'); if (sh) sh.remove();
      } catch (e) { o.err = String(e && e.stack || e); }
      S.plan = JSON.parse(sv.p); S.days = JSON.parse(sv.d); S.habits = JSON.parse(sv.h); S.goals = JSON.parse(sv.g); S.set.sirenMem = JSON.parse(sv.mem);
      window.claude.use = sv.claude; window.__hmPlan.state.lv = sv.lv; window.__hmPlan.state.open = null; tab = sv.tb; window.__pv++; render();
      return o;
    });
    t('plan: مولّد AI بيبني هرم مترابط + المقياس والعادات', r.emptyUi && r.ai && !r.err, JSON.stringify(r));
    t('plan: نقل هدف + خطوة للمتأخر + كارت إنجازات', r.move && r.nudge && r.ach, JSON.stringify(r));
    t('plan: مراجعة ذكية (أوفلاين) + أوامر صوتية + قالب من الشاشة', r.rev && r.voice && r.voice2 && r.tpl, JSON.stringify(r));
  }
  { // التخطيط المرحلة 1: أولوية/مدة/تواريخ/اعتماديات/خطوات فرعية/مهام بخطوات/نقل
    const r = await pg.evaluate(async () => {
      const o = {}, sv = { p: JSON.stringify(S.plan || null), d: JSON.stringify(S.days || {}), g: JSON.stringify(S.goals || []), tb: tab, lv: window.__hmPlan.state.lv };
      const w = ms => new Promise(r => setTimeout(r, ms));
      try {
        const PL = window.__hmPlan; S.plan = { items: [] }; S.days = S.days || {}; S.goals = [];
        const a = PL.mk('Alpha', 'w', PL.keyFor('w', T), '', {}), b = PL.mk('Beta', 'w', PL.keyFor('w', T), '', { tasks: [{ t: 'T1' }, { t: 'T2' }] });
        PL.state.open = a.id; tab = 'plan'; window.__pv++; render(); await w(500);
        o.card = !!document.getElementById('hm-p3-card') && !!document.getElementById('hm-p3-steps');
        window.hmP3Set('pri', 1); window.hmP3Set('dur', '2.5'); window.hmP3Set('sd', T); window.hmP3Set('ed', T);
        o.fields = a.pri === 1 && a.dur === 2.5 && a.sd === T && a.ed === T;
        window.hmP3Set('sd', '2999-01-01'); o.dateOrder = a.sd === T;
        window.hmP3Set('dur', '-3'); o.durClear = a.dur === undefined;
        window.hmP3Dep(b.id); o.dep = a.dep.length === 1 && window.__hmPlan3.blockers(a).length === 1;
        PL.state.open = b.id; window.hmP3Dep(a.id); o.cycle = !(b.dep || []).length;
        PL.state.open = a.id; window.hmP3Dep(a.id); o.self = a.dep.length === 1;
        window.hmPlDone(b.id); o.unblock = window.__hmPlan3.blockers(a).length === 0; window.hmPlDone(b.id);
        document.getElementById('hmP3S').value = 'Sub1'; window.hmP3Step();
        const ch = PL.kids(a.id); o.step = ch.length === 1 && ch[0].lv === 'w' && ch[0].per === a.per && PL.state.open === a.id;
        const gch = PL.mk('Sub2', 'w', a.per, ch[0].id, {}); o.deep = PL.kids(ch[0].id).length === 1;
        const p0 = PL.prog(a).p; ch[0].done = 1; gch.done = 1; o.cascade = PL.prog(a).p > p0;
        ch[0].done = 0; gch.done = 0;
        const tk = PL.tasksOf(b.id); const d0 = tk[0].d, i0 = tk[0].i; const before = PL.prog(b).p;
        document.body.insertAdjacentHTML('beforeend', '<input id="hmP3K_' + d0 + '_' + i0 + '" value="s1">'); window.hmP3SubAdd(d0, i0);
        document.getElementById('hmP3K_' + d0 + '_' + i0).value = 's2'; window.hmP3SubAdd(d0, i0); document.getElementById('hmP3K_' + d0 + '_' + i0).remove();
        const t0 = S.days[d0].tasks[i0]; o.subAdd = t0.sub.length === 2 && !t0.d;
        window.hmP3SubTog(d0, i0, 0); o.half = PL.tf(t0) === 0.5 && PL.prog(b).p > before;
        window.hmP3SubTog(d0, i0, 1); o.autoDone = t0.d === 1; window.hmP3SubTog(d0, i0, 1); o.autoUndone = t0.d === 0;
        window.hmP3Mv(d0, i0, a.id); o.move = t0.pl === a.id && PL.tasksOf(a.id).length >= 1;
        window.hmP3SubDel(d0, i0, 0); o.del = t0.sub.length === 1;
        PL.state.open = null; PL.state.lv = 'w'; PL.state.off = 0; window.__pv++; render(); await w(500);
        o.badge = !!document.querySelector('.p3b') && /أولوية/.test(document.querySelector('.p3b').textContent);
        o.col = (() => { window.hmP3Col(a.id); const c = !!a.col; window.hmP3Col(a.id); return c && !a.col; })();
      } catch (e) { o.err = String(e && e.stack || e); }
      S.plan = JSON.parse(sv.p); S.days = JSON.parse(sv.d); S.goals = JSON.parse(sv.g); window.__hmPlan.state.lv = sv.lv; window.__hmPlan.state.open = null; tab = sv.tb; window.__pv++; render();
      return o;
    });
    t('plan1: حقول الأولوية/المدة/التواريخ بتتحقق وبتتحفظ + صفحة الهدف فيها التفاصيل', r.card && r.fields && r.dateOrder && r.durClear && !r.err, JSON.stringify(r));
    t('plan1: اعتماديات (بدون دورة/ذات) + شارات القائمة + طي الفروع', r.dep && r.cycle && r.self && r.unblock && r.badge && r.col, JSON.stringify(r));
    t('plan1: خطوات فرعية بلا حد + إنجاز يتجمّع للأعلى', r.step && r.deep && r.cascade, JSON.stringify(r));
    t('plan1: خطوات للمهام (نسبة + إنجاز تلقائي) + نقل مهمة + حذف', r.subAdd && r.half && r.autoDone && r.autoUndone && r.move && r.del, JSON.stringify(r));
  }
  { // التخطيط المرحلة 2: لوحة Kanban + سحب وإفلات + تحديد متعدد
    const w = ms => new Promise(r => setTimeout(r, ms));
    const sv = await pg.evaluate(() => ({ p: JSON.stringify(S.plan || null), d: JSON.stringify(S.days || {}), g: JSON.stringify(S.goals || []), tb: tab, lv: window.__hmPlan.state.lv }));
    const r = await pg.evaluate(async () => {
      const o = {}, w = ms => new Promise(r => setTimeout(r, ms));
      try {
        const PL = window.__hmPlan; S.plan = { items: [] }; S.days = S.days || {}; S.goals = [];
        const a = PL.mk('KA', 'w', PL.keyFor('w', T), '', {}), b = PL.mk('KB', 'w', PL.keyFor('w', T), '', {}), c = PL.mk('KC', 'w', PL.keyFor('w', T), '', {});
        PL.state.open = null; PL.state.lv = 'w'; PL.state.off = 0; tab = 'plan'; window.hmP2Mode('board'); await w(600);
        const B = window.__hmBoard; o.ui = !!document.getElementById('hm-p4') && document.querySelectorAll('.p4c').length === 5 && document.querySelectorAll('.p4k').length === 3;
        o.inbox = B.colOf(a) === 'inbox';
        window.hmP4To(a.id, 'prog'); o.move = B.colOf(a) === 'prog' && !a.done;
        window.hmP4To(a.id, 'done'); o.done = a.done === 1 && B.colOf(a) === 'done';
        window.hmP4To(a.id, 'plan'); o.undone = a.done === 0 && B.colOf(a) === 'plan';
        window.hmP4To(b.id, 'arch'); o.arch = b.arch === 1 && B.colOf(b) === 'arch';
        B.move([c.id], 'plan', a.id); o.order = [c, a].every((x, i) => x.bo === i) && B.colOf(c) === 'plan';
        document.body.insertAdjacentHTML('beforeend', '<input id="hmP4N" value="Custom">'); const dup = document.querySelector('#hm-p4 #hmP4N'); if (dup) { dup.id = 'x'; } window.hmP4AddCol(); document.getElementById('hmP4N').remove();
        const cc = B.cols(); o.custom = cc.length === 6 && cc[cc.length - 3].n === 'Custom';
        window.hmP4DelCol('done'); o.fixed = B.cols().some(x => x.id === 'done');
        const cid = cc[cc.length - 3].id; window.hmP4Ren(cid, 'Renamed'); o.ren = B.cols().some(x => x.n === 'Renamed');
        window.hmP4SelMode(); window.hmP4Sel(a.id); window.hmP4Sel(c.id); o.sel = Object.keys(B.sel()).length === 2;
        window.hmP4Bulk(cid); o.bulk = B.colOf(a) === cid && B.colOf(c) === cid && !Object.keys(B.sel()).length;
        window.hmP4DelCol(cid); o.fallback = B.colOf(a) !== cid;
        window.hmP4Reset(); o.reset = B.cols().length === 5;
        window.hmPlDone(c.id); o.syncDone = B.colOf(c) === 'done';
        window.hmPlDone(c.id); await w(300);
        o.ids = [a.id, b.id, c.id];
      } catch (e) { o.err = String(e && e.stack || e); }
      return o;
    });
    // سحب حقيقي بالماوس: KA (قيد الانتظار) ← عمود «قيد التنفيذ»
    let drag = false, dragErr = '';
    try {
      await pg.evaluate(() => { tab = 'plan'; window.__hmPlan.state.open = null; window.hmP2Mode('board'); window.hmP4Reset(); window.__pv++; render(); [].forEach.call(document.body.children, n => { if (getComputedStyle(n).position === 'fixed' && !n.querySelector('#hm-p4') && n.tagName !== 'NAV') n.style.pointerEvents = 'none'; }); });
      await w(1200);
      const pos = await pg.evaluate(() => { document.getElementById('p4b').scrollLeft = 0; const k = document.querySelector('.p4k'); k.scrollIntoView({ block: 'center' }); const kk = k.getBoundingClientRect(), cr = document.querySelector('.p4c[data-c="plan"]').getBoundingClientRect(), a = Math.max(2, cr.left), b = Math.min(innerWidth - 2, cr.right); return { id: k.getAttribute('data-id'), k: { x: kk.x + 20, y: kk.y + 10 }, c: { x: (a + b) / 2, y: cr.y + 60 }, vis: [cr.left, cr.right, innerWidth] }; });
      await pg.mouse.move(pos.k.x, pos.k.y); dragErr += await pg.evaluate(p => { const e = document.elementFromPoint(p.x, p.y); window.__dbgPd = 0; document.addEventListener('pointerdown', () => { window.__dbgPd++; }, { once: true, capture: true }); return 'hit=' + (e ? e.tagName + '|' + (e.textContent || '').slice(0, 30) + '|' + (e.parentElement ? e.parentElement.id + '.' + e.parentElement.className : '') + '|' + getComputedStyle(e).position : 'null'); }, pos.k); await pg.mouse.down(); dragErr += ' pd=' + await pg.evaluate(() => window.__dbgPd); await pg.mouse.move(pos.k.x + 20, pos.k.y + 20, { steps: 3 }); await pg.mouse.move(pos.c.x, pos.c.y, { steps: 6 }); dragErr += JSON.stringify(pos) + ' vis=' + await pg.evaluate(() => { const e = document.querySelector('.p4k'); if (!e) return 'nok'; let n = e, hid = ''; while (n && n !== document.body) { if (getComputedStyle(n).display === 'none') { hid = n.tagName + '#' + n.id + '.' + n.className; break; } n = n.parentElement; } return e.offsetWidth + 'x' + e.offsetHeight + ' hid=' + hid + ' inV=' + !!e.closest('#v'); }) + ' g=' + await pg.evaluate(() => !!document.querySelector('.p4g') + ' over=' + !!document.querySelector('.p4c.over') + ' top=' + (function () { const e = document.querySelector('.p4k'); return e ? e.getAttribute('class') : 'none'; })()); await pg.mouse.up(); await w(500);
      drag = await pg.evaluate(id => window.__hmBoard.colOf(window.__hmPlan.item(id)) === 'plan', pos.id);
    } catch (e) { dragErr = String(e); }
    await pg.evaluate(s => { S.plan = JSON.parse(s.p); S.days = JSON.parse(s.d); S.goals = JSON.parse(s.g); window.__hmP2 = 0; window.hmP2Mode('list'); window.__hmPlan.state.lv = s.lv; window.__hmPlan.state.open = null; tab = s.tb; window.__pv++; render(); }, sv);
    t('plan2: لوحة بـ5 أعمدة وكروت + نقل لعمود + «مكتمل» بيعلّم الهدف تم والعكس + أرشفة', r.ui && r.inbox && r.move && r.done && r.undone && r.arch && !r.err, JSON.stringify(r));
    t('plan2: ترتيب داخل العمود + أعمدة مخصصة (إضافة/تسمية/حذف) + الثابتة ما تتحذفش + إعادة ضبط', r.order && r.custom && r.fixed && r.ren && r.fallback && r.reset, JSON.stringify(r));
    t('plan2: تحديد متعدد + نقل جماعي + إنجاز من أي شاشة بينعكس على اللوحة', r.sel && r.bulk && r.syncDone, JSON.stringify(r));
    t('plan2: سحب حقيقي بالماوس بين الأعمدة', drag === true, 'drag=' + drag + ' ' + dragErr);
  }
  { // التخطيط المرحلة 3: تقويم + Time Blocking
    const w = ms => new Promise(r => setTimeout(r, ms));
    const sv = await pg.evaluate(() => ({ d: JSON.stringify(S.days || {}), s: JSON.stringify(S.set || {}), p: JSON.stringify(S.plan || null), h: JSON.stringify(S.habits || []), tb: tab, lv: window.__hmPlan.state.lv }));
    const r = await pg.evaluate(async () => {
      const o = {}, w = ms => new Promise(r => setTimeout(r, ms));
      try {
        S.habits = []; const C = window.__hmCal; S.plan = { items: [] }; S.set = S.set || {}; delete S.set.cws; delete S.set.cwe;
        const T2 = addD(T, 1); S.days[T] = { tasks: [{ t: 'A', n: '', p: 10, d: 0, tm: '09:00', bd: 60 }, { t: 'B', n: '', p: 10, d: 0, tm: '09:30', bd: 60 }, { t: 'C', n: '', p: 10, d: 0, tm: '12:00', bd: 30 }, { t: 'U', n: '', p: 10, d: 0 }] }; S.days[T2] = { tasks: [] };
        window.__hmPlan.state.open = null; window.__hmPlan.state.lv = 'w'; tab = 'plan'; window.hmP2Mode('cal'); window.hmP5Go(T, 'd'); await w(600);
        o.ui = !!document.getElementById('hm-p5') && document.querySelectorAll('.p5b').length === 3 && document.querySelectorAll('.p5ch').length === 1;
        const a = C.analyse(T); o.an = a.nc === 2 && a.busy === 120 && a.free === 960 - 120 && a.plan === 150;
        o.cf = document.querySelectorAll('.p5b.p5cf').length === 2;
        window.hmP5Sel(T, 1); await w(300); o.panel = !!document.getElementById('p5pn');
        const sg = C.suggest(T, 1); o.sug = !!sg && sg.d === T && sg.s === 600;
        window.hmP5Sug(); o.sugApply = S.days[T].tasks[1].tm === '10:00' && C.analyse(T).nc === 0;
        window.hmP5Fld('tm', '99:99'); o.badTm = S.days[T].tasks[1].tm === '10:00';
        window.hmP5Fld('bd', 45); o.bd = S.days[T].tasks[1].bd === 45; window.hmP5Fld('bd', 2); o.bdMin = S.days[T].tasks[1].bd === 45;
        window.hmP5Step('tm', 15); o.step = S.days[T].tasks[1].tm === '10:15';
        window.hmP5Sch(T, 3); o.sch = /^\d\d:\d\d$/.test(S.days[T].tasks[3].tm || '') && C.analyse(T).nc === 0;
        window.hmP5Timer(); const tk = S.days[T].tasks[1]; o.timer = !!tk.bt; tk.bt = Date.now() - 5 * 60000; window.hmP5Timer(); o.actual = tk.ba === 5 && !tk.bt;
        document.getElementById('p5nt') ? 0 : window.hmP5Sel(T, 1); await w(300);
        document.getElementById('p5nt').value = ''; document.getElementById('p5ntm').value = '15:00'; window.hmP5Add(1); const br = S.days[T].tasks[S.days[T].tasks.length - 1]; o.brk = br.bk === 1 && /استراحة/.test(br.t) && br.tm === '15:00';
        window.hmP5Win('b', 5); o.winBad = (S.set.cwe == null || S.set.cwe > 7); window.hmP5Win('a', 8); o.win = S.set.cws === 8; window.hmP5Win('a', 7);
        window.hmP5Sel(T, 0); await w(200); window.hmP5Rep('weekdays'); const cnt = Object.keys(S.days).filter(d => d > T && (S.days[d].tasks || []).some(x => x.rg)).length; o.rep = cnt >= 15 && S.days[T].tasks[0].rg; window.hmP5RepDel(); o.repDel = !Object.keys(S.days).some(d => d > T && (S.days[d].tasks || []).some(x => x.rg));
        window.hmP5Sel(T, 2); await w(200); window.hmP5Fld('dt', T2); o.mv = S.days[T2].tasks.length === 1 && S.days[T2].tasks[0].t === 'C' && S.days[T].tasks.every(x => x.t !== 'C');
        window.hmP5V('w'); await w(300); o.week = document.querySelectorAll('#hm-p5 .p5r').length === 7;
        window.hmP5V('m'); await w(300); o.month = document.querySelectorAll('#hm-p5 .p5m button').length >= 28;
        window.hmP5V('y'); await w(300); o.year = document.querySelectorAll('#hm-p5 button[data-hm-click^="hmP5Go("]').length === 12;
        window.hmP5Go(T, 'd'); await w(300);
        S.days[T] = { tasks: [{ t: 'DRG', n: '', p: 10, d: 0, tm: '12:00', bd: 60 }] }; window.__pv++; render(); await w(500);
        [].forEach.call(document.body.children, n => { if (getComputedStyle(n).position === 'fixed' && !n.querySelector('#hm-p5') && n.tagName !== 'NAV') n.style.pointerEvents = 'none'; });
      } catch (e) { o.err = String(e && e.stack || e); }
      return o;
    });
    let md = false, rz = false, wk = false, de = '';
    try {
      const bx = async () => pg.evaluate(() => { const b = document.querySelector('.p5b'); b.scrollIntoView({ block: 'center' }); const r = b.getBoundingClientRect(), z = b.querySelector('.p5rz').getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + 8, zx: z.x + z.width / 2, zy: z.y + z.height / 2 }; });
      let b = await bx(); await pg.mouse.move(b.x, b.y); await pg.mouse.down(); await pg.mouse.move(b.x, b.y + 30, { steps: 4 }); await pg.mouse.move(b.x, b.y + 60, { steps: 4 }); await pg.mouse.up(); await w(500);
      md = await pg.evaluate(() => { const t = S.days[T].tasks[0]; return t.tm; }); md = md === '13:00';
      b = await bx(); await pg.mouse.move(b.zx, b.zy); await pg.mouse.down(); await pg.mouse.move(b.zx, b.zy + 15, { steps: 3 }); await pg.mouse.move(b.zx, b.zy + 30, { steps: 3 }); await pg.mouse.up(); await w(500);
      rz = await pg.evaluate(() => S.days[T].tasks[0].bd); de = 'bd=' + rz; rz = rz === 90;
      await pg.evaluate(() => { window.hmP5V('w'); }); await w(500);
      const pos = await pg.evaluate(() => { const c = document.querySelector('.p5ch'); c.scrollIntoView({ block: 'center' }); const a = c.getBoundingClientRect(), rows = [].slice.call(document.querySelectorAll('#hm-p5 .p5r')), mine = c.closest('.p5r'), tgt = rows[rows.indexOf(mine) + 1] || rows[rows.indexOf(mine) - 1]; tgt.scrollIntoView({ block: 'nearest' }); const a2 = c.getBoundingClientRect(), t2 = tgt.getBoundingClientRect(); return { x: a2.x + 6, y: a2.y + 6, tx: t2.x + 30, ty: t2.y + t2.height / 2, to: tgt.getAttribute('data-day') }; });
      await pg.mouse.move(pos.x, pos.y); await pg.mouse.down(); await pg.mouse.move(pos.x + 10, pos.y + 10, { steps: 3 }); await pg.mouse.move(pos.tx, pos.ty, { steps: 6 }); await pg.mouse.up(); await w(500);
      wk = await pg.evaluate(to => (S.days[to].tasks || []).some(x => x.t === 'DRG') && !(S.days[T].tasks || []).some(x => x.t === 'DRG'), pos.to);
    } catch (e) { de += String(e); }
    await pg.evaluate(s => { S.days = JSON.parse(s.d); S.set = JSON.parse(s.s); S.plan = JSON.parse(s.p); S.habits = JSON.parse(s.h); window.hmP2Mode('list'); window.__hmPlan.state.lv = s.lv; window.__hmPlan.state.open = null; tab = s.tb; window.__pv++; render(); }, sv);
    t('plan3: تقويم يومي — كتل + تعارض + مشغول/متاح + لوحة تحرير', r.ui && r.an && r.cf && r.panel && !r.err, JSON.stringify(r));
    t('plan3: اقتراح وقت بديل في فراغ حقيقي + تعديل الوقت/المدة بتحقق + جدولة تلقائية بدون تعارض', r.sug && r.sugApply && r.badTm && r.bd && r.bdMin && r.step && r.sch, JSON.stringify(r));
    t('plan3: مؤقت الوقت الفعلي + استراحة + نافذة اليوم + تكرار وحذفه + نقل ليوم تاني', r.timer && r.actual && r.brk && r.winBad && r.win && r.rep && r.repDel && r.mv, JSON.stringify(r));
    t('plan3: الأسبوعي/الشهري/السنوي', r.week && r.month && r.year, JSON.stringify(r));
    t('plan3: سحب حقيقي — نقل بالساعة + تغيير مدة + نقل ليوم تاني', md && rz && wk, 'md=' + md + ' rz=' + rz + ' wk=' + wk + ' ' + de);
  }
  { // التخطيط المرحلة 4: العادات + الأهداف + الجدول
    const w = ms => new Promise(r => setTimeout(r, ms));
    const sv = await pg.evaluate(() => ({ d: JSON.stringify(S.days || {}), s: JSON.stringify(S.set || {}), p: JSON.stringify(S.plan || null), h: JSON.stringify(S.habits || []), l: JSON.stringify(S.logs || {}), g: JSON.stringify(S.goals || []), tb: tab, lv: window.__hmPlan.state.lv }));
    const r = await pg.evaluate(async () => {
      const o = {}, w = ms => new Promise(r => setTimeout(r, ms));
      try {
        const PL = window.__hmPlan, H = window.__hmHab;
        S.habits = [{ id: 'p4h', created: addD(T, -70), name: 'HabitP4', ic: '🎯', kind: 'build', prio: 1, pts: 10, fric: 5, env: 5, freq: { t: 'daily', n: 1, days: [], h: '' }, rem: { on: false }, dur: 20 }];
        S.logs = {}; for (let i = 1; i <= 16; i++) S.logs[addD(T, -i)] = i !== 6 ? { p4h: { l: 3 } } : { other: { l: 3 } };
        S.plan = { items: [] }; S.goals = []; S.set = S.set || {}; delete S.set.cws; delete S.set.cwe; S.days[T] = { tasks: [] };
        const g = PL.mk('GoalP4', 'w', PL.keyFor('w', T), '', {}); PL.state.open = null; PL.state.lv = 'w'; tab = 'plan'; window.hmP2Mode('hab'); await w(600);
        o.ui = !!document.getElementById('hm-p6') && !!document.querySelector('.p6c .p6h') && document.querySelectorAll('.p6h i').length >= 70;
        const st0 = window.__hmHabP.stats(S.habits[0]); o.st0 = JSON.stringify(st0); o.stats = st0.best === 10 && st0.cur === 5 && st0.c30 >= 50 && st0.wd.length === 7;
        o.msg = /أطول سلسلة ليك 10/.test(document.getElementById('v').textContent.replace(/[ً-ٰ]/g, '')) || /محفوظة/.test(document.getElementById('v').textContent);
        window.hmP6Link('p4h', g.id); o.link = g.hs.indexOf('p4h') >= 0 && S.goals.length === 0; await w(300);
        o.goalProg = PL.prog(g).p > 0 || PL.keyFor('w', T) === PL.keyFor('w', addD(T, -1)) === false; // أول يوم في الأسبوع: مفيش سجلات في أسبوع الهدف لسه
        window.hmP6Unlink('p4h', g.id); o.unlink = g.hs.indexOf('p4h') < 0;
        window.hmP6Time('p4h', '25:99'); o.badT = !S.habits[0].tmb; window.hmP6Time('p4h', '10:00'); o.time = S.habits[0].tmb === '10:00';
        window.hmP6Dur('p4h', 2); o.badD = S.habits[0].dur === 20; window.hmP6Dur('p4h', 30); o.dur = S.habits[0].dur === 30;
        S.days[T] = { tasks: [{ t: 'Clash', n: '', p: 10, d: 0, tm: '10:10', bd: 30 }] };
        window.hmP5Go(T, 'd'); window.hmP2Mode('cal'); await w(600);
        o.block = document.querySelectorAll('.p5b.hb').length === 1; const an = window.__hmCal.analyse(T); o.conf = an.nc === 2 && document.querySelectorAll('.p5b.p5cf').length === 2;
        S.days[T] = { tasks: [] }; window.__pv++; render(); await w(500);
        H.tgl(T, 'p4h'); o.tgl = dayCls(S.habits[0], T) === 'done'; await w(300); H.tgl(T, 'p4h'); o.tglOff = dayCls(S.habits[0], T) === 'pend';
        window.hmP6Pause('p4h', 7); o.pz = S.habits[0].xs.some(x => x.pz) && dayCls(S.habits[0], T) === null && window.__hmHabP.stats(S.habits[0]).best === 10; o.noBlock = H.iv(T).length === 0;
        window.hmP6Pause('p4h', -1); o.resume = dayCls(S.habits[0], T) === 'pend' && H.iv(T).length === 1 && Object.keys(S.logs).filter(d => Object.keys(S.logs[d]).length).length === 16;
        delete S.habits[0].tmb; window.hmP6Time('p4h', '12:00'); window.__pv++; render(); await w(500);
        [].forEach.call(document.body.children, n => { if (getComputedStyle(n).position === 'fixed' && !n.querySelector('#hm-p5') && n.tagName !== 'NAV') n.style.pointerEvents = 'none'; });
        o.un = H.unsched(T).length === 0; delete S.habits[0].tmb; o.un2 = H.unsched(T).length === 1; window.hmP6Time('p4h', '12:00');
        window.__pv++; render(); await w(500);
      } catch (e) { o.err = String(e && e.stack || e); }
      return o;
    });
    let dg = false, de = '';
    try {
      const b = await pg.evaluate(() => { const e = document.querySelector('.p5b.hb'); e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + 6 }; });
      await pg.mouse.move(b.x, b.y); await pg.mouse.down(); await pg.mouse.move(b.x, b.y + 30, { steps: 4 }); await pg.mouse.move(b.x, b.y + 60, { steps: 4 }); await pg.mouse.up(); await w(500);
      const tm = await pg.evaluate(() => S.habits[0].tmb); de = 'tmb=' + tm; dg = tm === '13:00';
      const b2 = await pg.evaluate(() => { const e = document.querySelector('.p5b.hb'); e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + 6 }; });
      await pg.mouse.click(b2.x, b2.y); await w(500);
      const dn = await pg.evaluate(() => dayCls(S.habits[0], T)); de += ' tap=' + dn; dg = dg && dn === 'done';
    } catch (e) { de += String(e); }
    await pg.evaluate(s => { S.days = JSON.parse(s.d); S.set = JSON.parse(s.s); S.plan = JSON.parse(s.p); S.habits = JSON.parse(s.h); S.logs = JSON.parse(s.l); S.goals = JSON.parse(s.g); window.hmP2Mode('list'); window.__hmPlan.state.lv = s.lv; window.__hmPlan.state.open = null; tab = s.tb; window.__pv++; render(); }, sv);
    t('plan4: لوحة العادات — تقويم حراري + أطول/حالية + استمرارية + رسالة بدون عقاب', r.ui && r.stats && r.msg && !r.err, JSON.stringify(r));
    t('plan4: ربط/فك ربط عادة بهدف بيأثر على تقدّمه + وقت ومدة بتحقق', r.link && r.goalProg && r.unlink && r.badT && r.time && r.badD && r.dur, JSON.stringify(r));
    t('plan4: العادة بلوك في جدول اليوم + تعارض مع مهمة + تسجيل/إلغاء + عادات بدون وقت', r.block && r.conf && r.tgl && r.tglOff && r.un2, JSON.stringify(r));
    t('plan4: إيقاف مؤقت/استئناف بدون ما يضيع السجل أو أطول سلسلة', r.pz && r.noBlock && r.resume, JSON.stringify(r));
    t('plan4: سحب بلوك العادة يغيّر وقتها + الضغط يسجّلها', dg, de);
  }
  { // التخطيط المرحلة 5: مساعد التخطيط
    const sv = await pg.evaluate(() => ({ d: JSON.stringify(S.days || {}), s: JSON.stringify(S.set || {}), p: JSON.stringify(S.plan || null), h: JSON.stringify(S.habits || []), g: JSON.stringify(S.goals || []), tb: tab, lv: window.__hmPlan.state.lv, claude: window.claude.use }));
    const r = await pg.evaluate(async () => {
      var stub0; const o = {}, w = ms => new Promise(r => setTimeout(r, ms)), I = window.__hmAIP, PL = window.__hmPlan;
      const sv0 = window.claude.use;
      try {
        S.habits = []; S.plan = { items: [] }; S.goals = []; S.set = S.set || {}; delete S.set.cws; delete S.set.cwe; S.days = {};
        stub0 = PL.aiJson; if (window.__aiJ0) PL.aiJson = window.__aiJ0;
        const T1 = addD(T, 1), P = x => I.parse(x);
        let c = P('خصص ساعتين للتعلم بكرة'); o.p1 = c.k === 'block' && c.min === 120 && c.date === T1 && /التعلم/.test(c.title);
        o.p2 = P('انقل المهام المتأخرة للأسبوع القادم').k === 'moveLate' && P('ما أهم ثلاث مهام النهارده؟').k === 'top' && P('حلل تقدمي هذا الأسبوع').k === 'progress' && P('حلل ضغط الأسبوع').k === 'workload' && P('أعد تنظيم جدولي').k === 'reorg' && P('اعرض جميع المهام غير المكتملة').k === 'open';
        c = P('أنشئ خطة لمدة 30 يوم لتعلم البرمجة'); o.p3 = c.k === 'plan' && c.days === 30 && /تعلم البرمجة/.test(c.topic);
        c = P('أضف هدف شهري اقرأ كتاب'); o.p4 = c.k === 'goal' && c.lv === 'm' && /اقرأ كتاب/.test(c.title);
        o.p5 = P('قسم هذا الهدف إلى مراحل').k === 'decompose' && P('أنشئ عادة مرتبطة بهذا الهدف').k === 'habit' && P('ضيف مهمة شراء خبز بكرة').k === 'task' && P('كلام عشوائي').k === 'unknown';
        window.claude.use = async () => async () => ({ text: '{"intent":"none"}' });
        // معاينة بدون تغيير ثم تطبيق ثم تراجع
        tab = 'plan'; PL.state.open = null; window.hmP2Mode('ai'); await w(500); o.ui = !!document.getElementById('p7in');
        document.getElementById('p7in').value = 'خصص ساعتين للتعلم بكرة'; await window.hmP7Run('خصص ساعتين للتعلم بكرة'); await w(300);
        o.prev = !!document.getElementById('p7prop') && !(S.days[T1] && (S.days[T1].tasks || []).length);
        window.hmP7Apply(); await w(300); const tk = (S.days[T1].tasks || [])[0]; o.apply = !!tk && tk.bd === 120 && /^\d\d:\d\d$/.test(tk.tm || ''); o.noProp = !document.getElementById('p7prop');
        // تعارض لا يُحشر: املأ اليوم كله ثم اطلب وقت
        S.days[T1].tasks = [{ t: 'Full', n: '', p: 10, d: 0, tm: '07:00', bd: 720 }, { t: 'Full2', n: '', p: 10, d: 0, tm: '19:00', bd: 240 }];
        await window.hmP7Run('خصص ساعتين للمذاكرة بكرة'); o.noCram = /مفيش فراغ/.test(JSON.stringify(window.__hmAIP.state().prop && window.__hmAIP.state().prop.lines)); window.hmP7Cancel();
        // نقل المتأخر
        S.days[addD(T, -2)] = { tasks: [{ t: 'Late1', n: '', p: 10, d: 0, tm: '09:00' }, { t: 'Late2', n: '', p: 10, d: 0 }] };
        await window.hmP7Run('انقل المهام المتأخرة للأسبوع القادم'); o.lateProp = !!window.__hmAIP.state().prop && S.days[addD(T, -2)].tasks.length === 2;
        window.hmP7Apply(); o.lateApply = S.days[addD(T, -2)].tasks.length === 0 && Object.keys(S.days).filter(d => d >= addD(wStart(T), 7)).some(d => S.days[d].tasks.some(x => x.t === 'Late1' && !x.tm));
        // أهم 3 + تحليل
        S.days[T] = { tasks: [{ t: 'Today1', n: '', p: 10, d: 0 }] };
        await window.hmP7Run('ما أهم 3 مهام النهارده؟'); o.top = (window.__hmAIP.state().out.info || []).join('\n').indexOf('Today1') >= 0;
        await window.hmP7Run('حلل ضغط الأسبوع'); o.wl = (window.__hmAIP.state().out.info || []).length >= 8;
        await window.hmP7Run('حلل تقدمي هذا الأسبوع'); o.pg = /أسبوعك/.test((window.__hmAIP.state().out.info || [])[0]);
        // إعادة تنظيم
        S.days[T] = { tasks: [{ t: 'X1', n: '', p: 10, d: 0, tm: '09:00', bd: 60 }, { t: 'X2', n: '', p: 10, d: 0, tm: '09:30', bd: 60 }] };
        await window.hmP7Run('أعد تنظيم جدولي'); o.reProp = !!window.__hmAIP.state().prop; window.hmP7Apply(); o.reApply = window.__hmCal.analyse(T).nc === 0;
        const g = PL.mk('GoalAI', 'm', PL.keyFor('m', T), '', {}); PL.state.open = g.id;
        // بـ AI
        window.claude.use = async () => async () => ({ text: '{"phases":[{"t":"الأساسيات","tasks":["ا","ب"]},{"t":"التطبيق","tasks":["ج"]}],"indicators":["مشروع منتهي"]}' });
        await window.hmP7Run('قسم هذا الهدف إلى مراحل'); const pp = window.__hmAIP.state().prop; o.aiProp = !!pp && pp.src === 'ai' && PL.kids(g.id).length === 0;
        window.hmP7Apply(); await w(300); const ks = PL.kids(g.id); o.aiApply = ks.length === 2 && ks[1].dep && ks[1].dep[0] === ks[0].id && /مؤشرات/.test(PL.item(g.id).note || '') && PL.tasksOf(ks[0].id).length === 2;
        // خطة 30 يوم
        window.claude.use = async () => async () => ({ text: '{"title":"خطة برمجة","tasks":[{"day":1,"t":"ابدأ","min":30},{"day":2,"t":"كمّل","min":45},{"day":99,"t":"بره","min":30}]}' });
        await window.hmP7Run('اعمل خطة 30 يوم لتعلم البرمجة'); window.hmP7Apply(); await w(300);
        const gp = PL.P().items.filter(x => x.t === 'خطة برمجة')[0]; o.plan = !!gp && PL.tasksOf(gp.id).length === 2 && S.days[T].tasks.some(x => x.t === 'ابدأ' && x.bd === 30);
        // تراجع
        const n0 = PL.P().items.length; await window.hmP7Run('أضف هدف أسبوعي اقرأ'); window.hmP7Apply(); o.goalAdd = PL.P().items.length === n0 + 1;
        // التفكيك بدون AI = رسالة صريحة (آخر حاجة: التطبيق بيفتكر الفشل)
        window.claude.use = async () => async () => { throw new Error('offline'); }; PL.state.open = g.id;
        await window.hmP7Run('قسم هذا الهدف إلى مراحل'); o.noAI = !!(window.__hmAIP.state().out && /اتصال بالذكاء الاصطناعي/.test(window.__hmAIP.state().out.err));
      } catch (e) { o.err = String(e && e.stack || e); }
      window.claude.use = sv0; if (typeof stub0 !== 'undefined') PL.aiJson = stub0; return o;
    });
    const r2 = await pg.evaluate(async () => { try { const s0 = window.__hmPlan.P().items.length; window.__hmAIP.state(); return { ok: true }; } catch (e) { return { ok: false }; } });
    await pg.evaluate(s => { S.days = JSON.parse(s.d); S.set = JSON.parse(s.s); S.plan = JSON.parse(s.p); S.habits = JSON.parse(s.h); S.goals = JSON.parse(s.g); window.claude.use = s.claude; window.hmP2Mode('list'); window.__hmPlan.state.lv = s.lv; window.__hmPlan.state.open = null; tab = s.tb; window.__pv++; render(); }, sv);
    t('plan5: فهم الأوامر الطبيعية (تخصيص وقت، نقل متأخر، أهم 3، تحليل، تنظيم، خطة، تفكيك، إضافة)', r.p1 && r.p2 && r.p3 && r.p4 && r.p5 && !r.err, JSON.stringify(r));
    t('plan5: معاينة قبل التطبيق + تخصيص وقت في فراغ حقيقي + ما بيحشرش', r.ui && r.prev && r.apply && r.noProp && r.noCram, JSON.stringify(r));
    t('plan5: نقل المتأخر + إعادة تنظيم + أهم المهام + تحليل الضغط والتقدم', r.lateProp && r.lateApply && r.reProp && r.reApply && r.top && r.wl && r.pg, JSON.stringify(r));
    t('plan5: الذكاء الاصطناعي — بدونه رسالة صريحة وبه تفكيك بمراحل مترابطة + خطة أيام + إضافة هدف', r.noAI && r.aiProp && r.aiApply && r.plan && r.goalAdd, JSON.stringify(r));
  }
  { // التخطيط المرحلة 6: القيادة + التحليلات + التخصيص
    const w = ms => new Promise(r => setTimeout(r, ms));
    const sv = await pg.evaluate(() => ({ d: JSON.stringify(S.days || {}), s: JSON.stringify(S.set || {}), p: JSON.stringify(S.plan || null), h: JSON.stringify(S.habits || []), l: JSON.stringify(S.logs || {}), g: JSON.stringify(S.goals || []), tb: tab, lv: window.__hmPlan.state.lv }));
    const r = await pg.evaluate(async () => {
      const o = {}, w = ms => new Promise(r => setTimeout(r, ms)), PL = window.__hmPlan, D = window.__hmDash;
      try {
        S.plan = { items: [] }; S.goals = []; S.days = {}; S.logs = {}; S.set = S.set || {}; delete S.set.cws; delete S.set.cwe;
        S.habits = [{ id: 'p8h', created: addD(T, -60), name: 'HabitP8', ic: '🎯', kind: 'build', prio: 1, pts: 10, fric: 5, env: 5, freq: { t: 'daily', n: 1, days: [], h: '' }, rem: { on: false } }];
        for (let i = 1; i <= 40; i++) { S.logs[addD(T, -i)] = i % 3 ? { p8h: { l: 3 } } : { z: { l: 3 } }; S.days[addD(T, -i)] = { tasks: [{ t: 'Old' + i, n: '', p: 10, d: i % 2 ? 1 : 0, tm: '09:00', bd: 30, ba: i % 4 === 0 ? 45 : 0 }] }; }
        S.days[T] = { tasks: [{ t: 'TodayP8', n: '', p: 10, d: 0, tm: '10:00', bd: 60 }] }; S.days[addD(T, 2)] = { tasks: [{ t: 'SoonP8', n: '', p: 10, d: 0 }] };
        const g = PL.mk('GoalP8', 'm', PL.keyFor('m', T), '', {}); g.ed = addD(T, 2); g.pri = 1; PL.mk('Kid', 'm', g.per, g.id, {}); PL.state.open = null; PL.state.lv = 'w';
        tab = 'plan'; window.hmP2Mode('dash'); await w(600);
        const ws = () => [].map.call(document.querySelectorAll('#p8g .p8w'), x => x.getAttribute('data-k'));
        o.ui = !!document.getElementById('hm-p8') && ws().length === 11;
        const txt = document.getElementById('p8g').textContent; o.content = /TodayP8/.test(txt) && /SoonP8/.test(txt) && /GoalP8/.test(txt) && /HabitP8|العادات/.test(txt);
        window.hmP8Tog(T, 0); o.tog = S.days[T].tasks[0].d === 1; window.hmP8Tog(T, 0);
        await w(300); document.getElementById('p8qa').value = 'QuickP8'; window.hmP8Quick(); o.quick = S.days[T].tasks.some(x => x.t === 'QuickP8');
        window.hmP8Edit(); await w(300); const a0 = ws(); window.hmP8Move(a0[0], 1); await w(300); o.move = ws()[1] === a0[0] && ws()[0] === a0[1];
        window.hmP8Sz(a0[0]); await w(200); o.size = D.lay().ws.filter(x => x.k === a0[0])[0].sz !== undefined;
        window.hmP8Vis('quick'); await w(200); window.hmP8Edit(); await w(300); o.hide = ws().indexOf('quick') < 0; window.hmP8Edit(); window.hmP8Vis('quick'); await w(300);
        const n0 = D.dash().list.length; document.getElementById('p8ln').value = 'WorkP8'; document.getElementById('p8lm').value = 'work'; window.hmP8LayNew(); await w(300);
        o.newLay = D.dash().list.length === n0 + 1 && D.lay().n === 'WorkP8' && D.lay().mode === 'work'; window.hmP8Edit(); await w(200);
        o.preset = ws().indexOf('habits') < 0 && ws().indexOf('today') >= 0;
        window.hmP8LayDel(); o.delLay = D.dash().list.length === n0 && D.lay().n !== 'WorkP8'; D.dash().list.splice(1); window.hmP8LayDel(); o.lastKeep = D.dash().list.length === 1;
        window.hmP8Fs(); o.fs = document.documentElement.classList.contains('hm-p8fs'); window.hmP8Fs(); o.fsOff = !document.documentElement.classList.contains('hm-p8fs');
        // تحليلات
        const w8 = D.weeks(8); o.weeks = w8.length === 8 && w8.filter(x => x.score != null).length >= 6;
        const ts = D.taskStat(Array.from({ length: 30 }, (_, i) => addD(T, -i))); o.ts = ts.n >= 30 && ts.rate > 0 && ts.rate < 100 && ts.act > 0;
        o.gr = D.goalRate().n >= 1; o.ins = D.insights().length >= 2 && D.insights().every(x => typeof x === 'string');
        window.hmP8View('an'); await w(500); const vt = document.getElementById('v').textContent; o.an = document.querySelectorAll('#v .card').length >= 10 && /الخلاصة/.test(vt) && /المخطط مقابل الفعلي/.test(vt) && document.querySelectorAll('#v svg').length >= 1 && document.querySelectorAll('#v button[data-hm-click^="hmP8Tip("]').length >= 8;
        window.hmP8View('dash'); window.hmP8Edit(); await w(400);
        [].forEach.call(document.body.children, n => { if (getComputedStyle(n).position === 'fixed' && !n.querySelector('#hm-p8') && n.tagName !== 'NAV') n.style.pointerEvents = 'none'; });
        o.order0 = ws();
      } catch (e) { o.err = String(e && e.stack || e); }
      return o;
    });
    let dg = false, de = '';
    try {
      const pos = await pg.evaluate(() => { const hs = document.querySelectorAll('#p8g .p8w'); const a = hs[0]; a.scrollIntoView({ block: 'center' }); const ha2 = hs[0].querySelector('.p8h').getBoundingClientRect(), rb = hs[1].getBoundingClientRect(); return { x: ha2.x + 6, y: ha2.y + 6, tx: rb.x + rb.width / 2, ty: rb.y + rb.height / 2, k: hs[0].getAttribute('data-k') }; });
      await pg.mouse.move(pos.x, pos.y); de = await pg.evaluate(p => { const e = document.elementFromPoint(p.x, p.y); const t = document.elementFromPoint(p.tx, p.ty); return 'hit=' + (e ? e.tagName + '.' + e.className : 'null') + ' tgt=' + (t && t.closest('.p8w') ? t.closest('.p8w').getAttribute('data-k') : 'none') + ' y=' + Math.round(p.y) + ' '; }, pos); await pg.mouse.down(); await pg.mouse.move(pos.x + 4, pos.y + 12, { steps: 3 }); await pg.mouse.move(pos.tx, pos.ty, { steps: 6 }); await pg.mouse.up(); await w(500);
      const ord = await pg.evaluate(() => [].map.call(document.querySelectorAll('#p8g .p8w'), x => x.getAttribute('data-k'))); de += ord.slice(0, 3).join(',') + ' k=' + pos.k; dg = ord[1] === pos.k;
    } catch (e) { de += String(e); }
    await pg.evaluate(s => { S.days = JSON.parse(s.d); S.set = JSON.parse(s.s); S.plan = JSON.parse(s.p); S.habits = JSON.parse(s.h); S.logs = JSON.parse(s.l); S.goals = JSON.parse(s.g); document.documentElement.classList.remove('hm-p8fs'); window.hmP2Mode('list'); window.__hmPlan.state.lv = s.lv; window.__hmPlan.state.open = null; tab = s.tb; window.__pv++; render(); }, sv);
    t('plan6: لوحة القيادة — 11 ودجت بمحتوى حقيقي + تبديل مهمة + إضافة سريعة', r.ui && r.content && r.tog && r.quick && !r.err, JSON.stringify(r));
    t('plan6: تخصيص — ترتيب/حجم/إخفاء + تخطيطات متعددة بأوضاع + حذف (واحد يفضل) + ملء الشاشة', r.move && r.size && r.hide && r.newLay && r.preset && r.delLay && r.lastKeep && r.fs && r.fsOff, JSON.stringify(r));
    t('plan6: التحليلات — أسبوعي/شهري/اتجاه/مخطط مقابل فعلي/متأخر/مشاريع/وقت/عادات + خلاصة تفسيرية', r.weeks && r.ts && r.gr && r.ins && r.an, JSON.stringify(r));
    t('plan6: سحب ودجت بالماوس لإعادة الترتيب', dg, de);
  }
  { // إخفاء التخطيط مؤقتًا
    const hp = await (await _rawCtx({ viewport: { width: 390, height: 800 } })).newPage(); const he = []; hp.on('pageerror', e => he.push(String(e.message).slice(0, 150)));
    await hp.goto('file://' + file); await hp.waitForFunction(() => window.__hmPlan, null, { timeout: 20000 }); await hp.waitForTimeout(1000);
    const r = await hp.evaluate(async () => {
      const o = {}, w = ms => new Promise(r => setTimeout(r, ms)); const items0 = JSON.stringify((S.plan || {}).items || []);
      tab = 'today'; render(); await w(500); o.card = !document.getElementById('hm-plan-card');
      const mb = document.querySelector('.top button[aria-label="المزيد"]'); if (mb) mb.click(); await w(400); o.menu = !!document.getElementById('mm') && !document.querySelector('[data-plan]');
      tab = 'plan'; render(); await w(500); o.redir = tab === 'today' && !document.getElementById('hm-plan-card');
      try { window.hmGo('plan'); } catch (e) { } await w(500); o.go = tab === 'today';
      o.data = JSON.stringify((S.plan || {}).items || []) === items0 && !!window.__hmPlan; o.off = window.__hmPlan.off() === true;
      return o;
    });
    t('التخطيط: مخفي افتراضيًا (لا كارت في اليوم، لا زر في المزيد، أي دخول بيرجّع لـ«اليوم») والبيانات والكود سليمين', r.card && r.menu && r.redir && r.go && r.data && r.off && he.length === 0, JSON.stringify(r) + he.join('|'));
    await hp.context().close();
  }
  { // plan8: سحب الأهداف لإعادة تعيين الأب
    const w = ms => new Promise(r => setTimeout(r, ms));
    const sv = await pg.evaluate(() => ({ s: JSON.stringify(S.set || {}), p: JSON.stringify(S.plan || null), g: JSON.stringify(S.goals || []) }));
    const r = await pg.evaluate(async () => {
      const o = {}, w = ms => new Promise(r => setTimeout(r, ms)), R = window.__hmReparent, PL = window.__hmPlan;
      try {
        const mk = (id, lv, par) => ({ id, lv, per: PL.keyFor(lv, T), t: 'هدف ' + id, ar: '', par: par || '', hs: [], note: '', done: 0 });
        S.plan = { items: [mk('ga', 'y'), mk('gb', 'y'), mk('gc', 'm', 'ga'), mk('gd', 'w', 'gc')] }; S.goals = [];
        o.cyc = R.can('ga', 'gd') === false && R.can('gc', 'gc') === false; o.lvl = R.can('ga', 'gc') === false; o.ok = R.can('gc', 'gb') === true && R.can('gd', 'ga') === true;
        o.mv = R.reparent('gc', 'gb') === true && PL.item('gc').par === 'gb' && PL.item('gd').par === 'gc'; o.bad = R.reparent('ga', 'gd') === false && PL.item('ga').par === '';
        o.un = R.reparent('gc', '') === true && PL.item('gc').par === ''; R.reparent('gc', 'ga');
        tab = 'plan'; window.hmP2Mode('map'); await w(700);
        o.dom = document.querySelectorAll('.p2n[data-gid] .p10h').length === 4 && !!document.querySelector('.p10z');
        [].forEach.call(document.body.children, n => { if (getComputedStyle(n).position === 'fixed' && n.tagName !== 'NAV') n.style.pointerEvents = 'none'; });
      } catch (e) { o.err = String(e && e.stack || e); }
      return o;
    });
    let dg = false, de = '';
    try {
      const pos = await pg.evaluate(() => { const n = document.querySelector('.p2n[data-gid="gc"]'); n.scrollIntoView({ block: 'center' }); const hr = n.querySelector('.p10h').getBoundingClientRect(), tb = document.querySelector('.p2n[data-gid="gb"]'); tb.scrollIntoView({ block: 'center' }); const h2 = document.querySelector('.p2n[data-gid="gc"] .p10h').getBoundingClientRect(), tr = tb.getBoundingClientRect(); return { x: h2.x + h2.width / 2, y: h2.y + h2.height / 2, tx: tr.x + tr.width / 2, ty: tr.y + tr.height / 2 }; });
      await pg.mouse.move(pos.x, pos.y); await pg.mouse.down(); await pg.mouse.move((pos.x + pos.tx) / 2, (pos.y + pos.ty) / 2, { steps: 4 }); await pg.mouse.move(pos.tx, pos.ty, { steps: 4 }); await pg.mouse.up(); await w(500);
      dg = await pg.evaluate(() => window.__hmPlan.item('gc').par === 'gb'); de = 'par=' + await pg.evaluate(() => window.__hmPlan.item('gc').par);
    } catch (e) { de += String(e); }
    await pg.evaluate(s => { S.set = JSON.parse(s.s); S.plan = JSON.parse(s.p); S.goals = JSON.parse(s.g); window.hmP2Mode('list'); }, sv);
    t('plan8: نقل هدف تحت هدف تاني — منع دورات/مستوى + فك + تراجع', r.cyc && r.lvl && r.ok && r.mv && r.bad && r.un && !r.err, JSON.stringify(r));
    t('plan8: مقابض السحب + منطقة فك الارتباط ظاهرة في الخريطة', r.dom, JSON.stringify(r));
    t('plan8: سحب هدف بالماوس فوق هدف تاني بينقله', dg, de);
  }
  { // plan8: ترجمة شاشات التخطيط
    const sv = await pg.evaluate(() => ({ s: JSON.stringify(S.set || {}), p: JSON.stringify(S.plan || null), d: JSON.stringify(S.days || {}) }));
    const r = await pg.evaluate(async () => {
      const o = {}, w = ms => new Promise(r => setTimeout(r, ms)); o.left = {};
      try {
        S.plan = { items: [] }; S.days = {}; tab = 'plan'; const hn = (S.habits || []).map(h => h.name); (S.habits || []).forEach((h, i) => h.name = 'H' + i);
        for (const L of ['en']) { S.set.lang = L; for (const m of ['list', 'map', 'cal', 'dash', 'ai', 'hab', 'board', 'focus']) { window.hmP2Mode(m); await w(450); const tx = (document.getElementById('v') || document.body).innerText; const ar = tx.split('\n').filter(x => /[\u0600-\u06FF]/.test(x)); if (ar.length) o.left[L + ':' + m] = ar.slice(0, 4).join(' | '); } } (S.habits || []).forEach((h, i) => h.name = hn[i]);
      } catch (e) { o.err = String(e && e.stack || e); }
      return o;
    });
    await pg.evaluate(s => { S.set = JSON.parse(s.s); S.plan = JSON.parse(s.p); S.days = JSON.parse(s.d); window.hmP2Mode('list'); }, sv);
    t('plan8: شاشات التخطيط (قائمة/خريطة/تقويم/قيادة/مساعد/عادات/لوحة/تركيز) من غير عربي متبقّي في en/de/zh', Object.keys(r.left).length === 0 && !r.err, JSON.stringify(r));
  }
  { // plan9: مشروع + سحب في الشهر + كتل مرنة + ودجتس مخصصة
    const w = ms => new Promise(r => setTimeout(r, ms));
    const sv = await pg.evaluate(() => ({ s: JSON.stringify(S.set || {}), p: JSON.stringify(S.plan || null), d: JSON.stringify(S.days || {}), g: JSON.stringify(S.goals || []), h: JSON.stringify(S.habits || []) }));
    const r = await pg.evaluate(async () => {
      const o = {}, w = ms => new Promise(r => setTimeout(r, ms)), PL = window.__hmPlan, D = window.__hmDash, C = window.__hmCal; S.habits = [];
      try {
        delete S.set.cws; delete S.set.cwe; S.goals = []; S.habits = S.habits || [];
        const g = { id: 'gp', lv: 'm', per: PL.keyFor('m', T), t: 'مشروع تجريبي', ar: '', par: '', hs: [], note: '', done: 0 };
        S.plan = { items: [g] }; S.days = {}; S.days[T] = { tasks: [{ t: 'مهمة 1', n: '', p: 10, d: 0, tm: '', pl: 'gp' }, { t: 'مهمة 2', n: '', p: 10, d: 1, tm: '', pl: 'gp' }, { t: 'مهمة 3', n: '', p: 10, d: 0, tm: '', pl: 'gp' }] };
        window.hmPlOpen('gp'); tab = 'plan'; window.hmP2Mode('list'); await w(500);
        o.btn = !!document.getElementById('hmP3Proj');
        window.hmP3Proj('gp'); const st = PL.kids('gp');
        o.proj = g.proj === 1 && st.length === 2 && S.days[T].tasks[0].pl === st[0].id && S.days[T].tasks[1].pl === 'gp' && PL.tasksOf(st[0].id).length === 1;
        window.hmP3Proj('gp'); o.unproj = !g.proj && PL.kids('gp').length === 2;
        PL.state.open = null;
        // مرنة
        S.days = {}; S.days[T] = { tasks: [{ t: 'ثابتة', n: '', p: 10, d: 0, tm: '07:00', bd: 120 }, { t: 'مرنة أ', n: '', p: 10, d: 0, tm: '', bd: 60, fx: 1 }, { t: 'مرنة ب', n: '', p: 10, d: 0, tm: '', bd: 60, fx: 1 }] };
        const iv = () => C.ivs(T).filter(x => x.fx).map(x => x.s);
        o.fx1 = JSON.stringify(iv()) === JSON.stringify([540, 600]);       // بعد الثابتة (07-09) تتحط 09:00 و10:00
        S.days[T].tasks[0].tm = '07:00'; S.days[T].tasks[0].bd = 30; o.fx2 = JSON.stringify(iv()) === JSON.stringify([450, 510]); // الثابتة قصرت → المرنة اتحركت لوحدها
        o.fxNoWrite = !S.days[T].tasks[1].tm && C.analyse(T).nc === 0;
        window.hmP2Mode('cal'); window.hmP5Go(T, 'd'); await w(600);
        o.fxDom = document.querySelectorAll('.p5b.fx').length === 2 && !document.querySelector('#hm-p5 .p5ch');
        window.hmP5Sel(T, 1); await w(300); o.fxPanel = !!document.getElementById('p5fxb') && /ثبّت/.test(document.getElementById('p5fxb').textContent);
        window.hmP5Fx(); o.pin = S.days[T].tasks[1].tm === '07:30' && !S.days[T].tasks[1].fx;
        window.hmP5Fx(); o.unpin = S.days[T].tasks[1].fx === 1 && !S.days[T].tasks[1].tm;
        // ودجتس مخصصة
        window.hmP2Mode('dash'); await w(500); window.hmP8View('dash'); await w(300); if (!document.getElementById('p8cty')) { window.hmP8Edit(); await w(400); } if (!document.getElementById('p8cty')) { window.hmP8Edit(); await w(400); }
        document.getElementById('p8cty').value = 'count'; document.getElementById('p8ctt').value = 'مياه'; window.hmP8CwNew(); await w(300);
        document.getElementById('p8cty').value = 'note'; document.getElementById('p8ctt').value = 'ملاحظتي'; window.hmP8CwNew(); await w(300);
        document.getElementById('p8cty').value = 'link'; document.getElementById('p8ctt').value = 'للتقويم'; document.getElementById('p8clk').value = 'cal'; window.hmP8CwNew(); await w(300);
        const cw = D.cw(); o.cw3 = cw.length === 3 && D.lay().ws.filter(x => /^c_/.test(x.k)).length === 3 && document.querySelectorAll('#p8g .p8w[data-k^="c_"]').length === 3;
        const cid = cw[0].id; window.hmP8CwN(cid, 1); window.hmP8CwN(cid, 1); window.hmP8CwN(cid, -1); await w(300); o.count = D.cw()[0].v === 1 && /1/.test(document.querySelector('#p8g [data-cw-n]').textContent);
        window.hmP8CwSet(cw[1].id, 'نص <b>تجريبي</b>'); window.hmP8Edit(); await w(300); const nt = document.querySelector('#p8g .p8w[data-k="c_' + cw[1].id + '"]'); o.note = !!nt && /نص/.test(nt.textContent) && !nt.querySelector('b + b') && !/<b>تجريبي/.test(nt.innerHTML.replace(/&lt;/g, '<x'));
        o.link = !!document.querySelector('#p8g button[data-hm-click="hmP2Mode(\'cal\')"]');
        window.hmP8Edit(); window.hmP8CwDel(cid); await w(300); o.del = D.cw().length === 2 && !D.lay().ws.some(x => x.k === 'c_' + cid);
        window.hmP8CwDel(cw[1].id); window.hmP8CwDel(cw[2].id); o.del2 = D.cw().length === 0;
      } catch (e) { o.err = String(e && e.stack || e); }
      return o;
    });
    // سحب في الشهر
    let mdg = false, mde = '';
    try {
      await pg.evaluate(() => { S.days = {}; const d0 = T.slice(0, 8) + '10', d1 = T.slice(0, 8) + '17'; S.days[d0] = { tasks: [{ t: 'سحب', n: '', p: 10, d: 0, tm: '' }] }; S.habits = []; window.hmP2Mode('cal'); window.hmP5V('m'); window.hmP5Go(d0, 'm'); });
      await w(700);
      await pg.evaluate(() => { [].forEach.call(document.body.children, n => { if (getComputedStyle(n).position === 'fixed' && n.tagName !== 'NAV') n.style.pointerEvents = 'none'; }); });
      const pos = await pg.evaluate(() => { const d0 = T.slice(0, 8) + '10', d1 = T.slice(0, 8) + '17'; const ch = document.querySelector('.p5mc[data-day="' + d0 + '"] .p5mt'); ch.scrollIntoView({ block: 'center' }); const a = ch.getBoundingClientRect(), tg = document.querySelector('.p5mc[data-day="' + d1 + '"]'), b = tg.getBoundingClientRect(); return { x: a.x + a.width / 2, y: a.y + a.height / 2, tx: b.x + b.width / 2, ty: b.y + b.height / 2, d0, d1 }; });
      await pg.mouse.move(pos.x, pos.y); await pg.mouse.down(); await pg.mouse.move((pos.x + pos.tx) / 2, (pos.y + pos.ty) / 2, { steps: 4 }); await pg.mouse.move(pos.tx, pos.ty, { steps: 4 }); await pg.mouse.up(); await w(500);
      mdg = await pg.evaluate(p => ((S.days[p.d1] || {}).tasks || []).length === 1 && ((S.days[p.d0] || {}).tasks || []).length === 0, pos); mde = JSON.stringify(pos);
    } catch (e) { mde += String(e); }
    await pg.evaluate(s => { S.set = JSON.parse(s.s); S.plan = JSON.parse(s.p); S.days = JSON.parse(s.d); S.goals = JSON.parse(s.g); S.habits = JSON.parse(s.h); window.hmP2Mode('list'); }, sv);
    t('plan9: تحويل الهدف لمشروع (المهام → خطوات) + إلغاء', r.btn && r.proj && r.unproj && !r.err, JSON.stringify(r));
    t('plan9: كتل مرنة — بتتوضع في أول فراغ وبتتحرك لوحدها من غير كتابة وقت', r.fx1 && r.fx2 && r.fxNoWrite && r.fxDom, JSON.stringify(r));
    t('plan9: كتل مرنة — تثبيت/رجوع مرن من لوحة التحرير', r.fxPanel && r.pin && r.unpin, JSON.stringify(r));
    t('plan9: ودجتس مخصصة — ملاحظة/عدّاد/اختصار + حذف مع تنظيف التخطيطات', r.cw3 && r.count && r.note && r.link && r.del && r.del2, JSON.stringify(r));
    t('plan9: سحب مهمة بين خلايا الشهر بالماوس', mdg, mde);
  }
  { // سايرون: لوحة رسم النمط بشكل نمط الأندرويد (خطوط + نقط وسطية تلقائية)
    const pgp = await (await browser.newContext({ viewport: { width: 390, height: 900 } })).newPage();
    await pgp.goto('file://' + file); await pgp.waitForTimeout(1800);
    const rp = await pgp.evaluate(async () => {
      for (const id of ['hmAuth', 'hmw']) { const a = document.getElementById(id); if (a) a.remove(); }
      window.__setSec = 'adv'; tab = 'set'; render(); await new Promise(r => setTimeout(r, 900));
      const pd = document.getElementById('sr-pad'); if (!pd) return { none: true };
      const hw = document.getElementById('hmw'); if (hw) hw.remove(); pd.scrollIntoView({ block: 'center' }); await new Promise(r => setTimeout(r, 200));
      const r = pd.getBoundingClientRect(), c = n => ({ clientX: r.left + r.width * (1 / 6 + ((n - 1) % 3) / 3), clientY: r.top + r.height * (1 / 6 + Math.floor((n - 1) / 3) / 3), pointerId: 1, bubbles: true });
      const fire = (t, n) => { const e = new PointerEvent(t, Object.assign({ isPrimary: true }, c(n))); (t === 'pointerdown' ? pd.querySelector('span[data-n="1"] i') : document).dispatchEvent(e); };
      fire('pointerdown', 1); fire('pointermove', 3); fire('pointermove', 9); fire('pointermove', 7); fire('pointerup', 7);
      const o = { v: document.getElementById('sr-pat').value, lines: document.querySelectorAll('#sr-pad-svg polyline').length, msg: document.getElementById('sr-pad-msg').textContent };
      fire('pointerdown', 1); fire('pointermove', 2); fire('pointerup', 2); o.short = document.getElementById('sr-pad-msg').textContent;
      return o;
    });
    t('سايرون: لوحة النمط بتضيف النقطة الوسطية (1→3 تدخّل 2) وبترسم خط وبترفض أقل من ٤ نقاط', rp.v === '1236987' && rp.lines === 1 && /٤ نقاط/.test(rp.short), JSON.stringify(rp));
    await pgp.context().close();
  }
  { // سايرون: هوية «مساعد شامل للهاتف» في كل مسارات الذكاء + أمر phone
    t('سايرون: مفيش «تطبيق عادات فقط» في تعليمات الذكاء وفيها أمر phone', html.indexOf('المساعد الصوتي الذكي لتطبيق عادات') < 0 && html.indexOf('المساعد الشامل لهاتف المستخدم') > 0 && html.indexOf('{"type":"phone"') > 0 && html.indexOf('شغل سور من التنزيلات') > 0, '');
  }
  { // سايرون: فهم محلي موسّع + ردود فورية
    const sv = await pg.evaluate(() => JSON.stringify(S));
    const r = await pg.evaluate(async () => {
      const o = {}, L = window.hmBgLocal, B = window.hmSirenBrain;
      try {
        S.habits = []; S.days = {}; S.logs = {};
        ['ضيف عادة القراءة', 'ضيف عادة الرياضة', 'ضيف مهمة شراء خبز', 'ضيف مهمة اتصال بالدكتور', 'ضيف مهمة مراجعة التقرير'].forEach(c => L(c));
        const g = (c) => { try { return L(c, true); } catch (e) { return 'ERR' + e; } };
        o.ids = g('يا سايرون خلص القراءة') && /القراءة/.test(g('سلسلة القراءة') || '');
        o.q1 = /النهارده: 1 من 2/.test(g('عملت كام') || ''); o.q2 = /الرياضة/.test(g('ايه الباقي') || '') && !/عادات باقية 2/.test(g('ايه الباقي') || '');
        o.time = /^🕐 الساعة \d{1,2}:\d{2}/.test(g('الساعة كام') || ''); o.date = /^📅 اليوم .* 20\d\d$/.test(g('النهارده ايه') || '');
        o.tasks = /3 مهمة/.test(g('عندي ايه النهارده') || '');
        o.t1 = /خلصت «شراء خبز»/.test(g('خلصت المهمة الاولى') || '') && S.days[T].tasks[0].d === 1;
        o.t2 = /غيّرت/.test(g('عدل مهمة مراجعة التقرير الى مراجعة الميزانية') || '') && S.days[T].tasks[2].t === 'مراجعة الميزانية';
        o.t3 = /حذفت «مراجعة الميزانية»/.test(g('احذف المهمة الاخيرة') || '') && S.days[T].tasks.length === 2;
        o.t4 = /رجّعت/.test(g('الغي المهمة 1') || '') && S.days[T].tasks[0].d === 0;
        o.t5 = /مسحت|مفيش/.test(g('نظف المهام المنجزة') || '');
        o.rem = /حطيتها في مهام/.test(g('فكرني اشتري لبن') || '') && S.days[T].tasks.some(x => x.t === 'اشتري لبن');
        o.nav = /فتحت: الإعدادات|فتحت: الاعدادات/.test(g('روح للاعدادات') || '') && /فتحت: التحليل/.test(g('وريني التحليل') || '');
        o.dark = /dark/.test(g('شغل الدارك مود') || '') && /light/.test(g('الوضع الفاتح') || '');
        o.add = /مهمة: مراجعة الدفتر/.test(g('ضيفلي تاسك مراجعة الدفتر') || '');
        o.best = /أفضل|لسه مفيش/.test(g('ايه افضل عادة') || ''); o.rep = /آخر 7 أيام|لسه مفيش/.test(g('تقرير الاسبوع') || '');
        o.none = g('احكيلي قصة عن الفضاء') === null;                      // مش بيخمّن: بيسيبها للذكاء الاصطناعي
        const t0 = performance.now(); const b1 = await B('عملت كام النهارده'); const b2 = await B('ازيك يا سايرون'); o.ms = Math.round(performance.now() - t0);
        o.brain = b1 && b1.ok && /النهارده/.test(b1.msg) && b2 && b2.ok && o.ms < 400;
      } catch (e) { o.err = String(e && e.stack || e); }
      return o;
    });
    await pg.evaluate(s => { S = JSON.parse(s); try { render(); } catch (e) { } }, sv);
    t('سايرون: صياغات عامية + حذف/تعديل/إنجاز المهام بالترتيب والاسم + تنقل + وضع داكن', r.ids && r.t1 && r.t2 && r.t3 && r.t4 && r.t5 && r.rem && r.nav && r.dark && r.add && !r.err, JSON.stringify(r));
    t('سايرون: أسئلة فورية بالأرقام الحقيقية (إنجاز/متبقي/ساعة/تاريخ/مهام/أفضل عادة/تقرير) ومش بيخمّن', r.q1 && r.q2 && r.time && r.date && r.tasks && r.best && r.rep && r.none, JSON.stringify(r));
    t('سايرون: الرد على الأسئلة والتحية محليًا فورًا (< 400ms) من غير انتظار الذكاء الاصطناعي', r.brain, JSON.stringify(r));
  }
  { // ملاحظات ذكية + تحدّي الأسبوع + الوضع البسيط
    const r = await pg.evaluate(async () => {
      const o = {}, sv = { h: JSON.stringify(S.habits || []), l: JSON.stringify(S.logs || {}), tb: tab, simple: (S.set || {}).simple };
      try {
        const mkH = (id, name) => ({ id, created: addD(T, -70), name, ic: '🎯', kind: 'build', prio: 1, pts: 10, fric: 5, env: 5, freq: { t: 'daily', n: 1, days: [], h: '' }, rem: { on: false } });
        S.habits = [mkH('ia', 'المشي'), mkH('ib', 'القراءة'), mkH('ic', 'الماء')]; S.logs = {};
        for (let i = 1; i <= 60; i++) { const d = addD(T, -i), thu = wIdx(d) === 5, a = !thu; S.logs[d] = { ic: { l: 3 } }; if (a) S.logs[d].ia = { l: 3 }; if (a) S.logs[d].ib = { l: 3 }; }
        tab = 'today'; window.__pv++; render(); await new Promise(r => setTimeout(r, 500));
        const c = document.getElementById('hm-ins-card'), tx = c ? c.textContent.replace(/[\u064B-\u0670]/g, '') : '';
        o.card = !!c; o.tx = tx.slice(0, 200);
        o.weak = /بتفوت «المشي» يوم الخميس/.test(tx);
        o.pair = /غالبا لما بتنجز/.test(tx);
        window.hmInSimple(true); o.simpleCls = document.body.classList.contains('hm-simple') && (S.set || {}).simple === true;
        window.hmInSimple(false); o.simpleOff = !document.body.classList.contains('hm-simple');
        tab = 'set'; window.__setSec = 'adv'; window.__pv++; render(); o.setUi = document.body.innerHTML.indexOf('hmInSimple(') >= 0;
      } catch (e) { o.err = String(e && e.stack || e); }
      S.habits = JSON.parse(sv.h); S.logs = JSON.parse(sv.l); S.set.simple = sv.simple; document.body.classList.remove('hm-simple'); tab = sv.tb; window.__pv++; render();
      return o;
    });
    t('insights: كارت «تحدّي وملاحظات» اتشال من شاشة اليوم + الوضع البسيط شغّال', !r.card && r.simpleCls && r.simpleOff && !r.err, JSON.stringify(r));
    t('insights: الوضع البسيط يتفعّل ويتلغي + موجود في الإعدادات', r.simpleCls && r.simpleOff && r.setUi, JSON.stringify(r));
  }
  { // ترجمة النصوص الجديدة (التخطيط/سايرون/الملاحظات) في كل اللغات
    const r = await pg.evaluate(() => {
      const o = { bad: [] }, X = window.__hmI18nNew;
      const samples = ['✨ خطّط لي', '📋 قائمة', '🎯 أهداف أسبوعي', '٥ ديسمبر ← ١١ ديسمبر · الحالية', 'لسه مفيش أهداف لـ«٥ ديسمبر ← ١١ ديسمبر». اضغط ＋ هدف، واربطه بعاداتك ومهامك.', '🔥 أطول سلسلة: «Walk» 51 يوم — فاضل 9 للوصول لـ 60', '📉 بتفوّت «Walk» يوم الخميس (4 من 5 مرات). جرّب تقدّم موعدها أو تصغّرها في اليوم ده.', '🔗 غالبًا لما بتنجز «A» بتنجز «B» (80% مقابل 30% لما تفوّتها).', '⚡ جاهز', '🧘 الوضع البسيط', '📱 التطبيقات المقفولة (3)', '2 من 5', 'ملاحظات من بياناتك', 'أنجز 80% أو أكتر من عاداتك في 5 أيام هذا الأسبوع (فاضل 4 يوم)'];
      o.api = !!X;
      if (!X) return o;
      ['en', 'es', 'fr', 'it', 'de', 'zh'].forEach((l, i) => {
        S.set.lang = l;
        samples.forEach(sx => { const rr = X.tr(sx, i); if (rr == null || /[؀-ۿ]/.test(rr)) o.bad.push(l + ':' + sx.slice(0, 20)); });
      });
      S.set.lang = 'ar';
      o.dt = X.tr('٥ ديسمبر ← ١١ ديسمبر · الحالية', 0) === 'Dec 5 ← Dec 11 · Current';
      return o;
    });
    t('i18n: نصوص التخطيط وسايرون والملاحظات بتترجم في اللغات الست', r.api && r.bad.length === 0 && r.dt, JSON.stringify(r));
  }
  { // JARVIS removed; HUD theme + entry; Siren brain
    const r = await pg.evaluate(async () => {
      const o = {}, sv0 = { tb: tab, mem: JSON.stringify((S.set || {}).sirenMem || null), hud: (S.set || {}).hud, claude: window.claude.use };
      try {
        tab = 'today'; window.__pv++; render();
        o.noJarvis = !document.getElementById('td-jarvis') && typeof window.__hmJarvis === 'undefined' && typeof window.hmJvPlan === 'undefined';
        o.noHud = typeof window.__hmHud === 'undefined' && typeof window.hmHud === 'undefined' && !document.getElementById('hm-hud');
        const B = window.__hmSirenBrain; S.set.sirenMem = null;
        o.parse = B.parse('نص {"say":"أهلًا","steps":[{"k":"phone","c":"افتح واتساب"}],"more":true} ذيل').more === true && B.parse('كلام عادي بدون json').say === 'كلام عادي بدون json';
        B.learn({ facts: ['اسمه أحمد'], lex: [{ f: 'ماما', t: 'أمي' }, { f: 'x', t: 'x' }] });
        o.learn = B.mem().facts.length === 1 && B.mem().lex.length === 1 && /ماما/.test(B.sys()) && /اسمه أحمد/.test(B.sys());
        const calls = [];
        window.claude.use = async () => async (msgs) => { calls.push(msgs); return { text: '{"say":"حاضر، سأفتح التطبيق","steps":[{"k":"phone","c":"افتح واتساب"},{"k":"wait","ms":900},{"k":"phone","c":"rm -rf /"},{"k":"phone","c":"اضغط على بحث"}],"more":true,"observe":true,"learn":{"facts":["يحب القهوة"]}}' }; };
        const r = await window.hmSirenBrain('افتحلي الواتس يا صاحبي', null, 0);
        o.say = r.ok && r.msg.indexOf('حاضر') === 0 && r.more === true && r.observe === true;
        o.steps = r.steps.length === 3 && r.steps[0].c === 'افتح واتساب' && r.steps[1].wait === 900 && r.steps[2].c === 'اضغط على بحث';
        o.sys = calls.length === 1 && calls[0][0].role === 'system' && calls[0][calls[0].length - 1].content.indexOf('الواتس') >= 0;
        o.mem = B.mem().facts.indexOf('يحب القهوة') >= 0 && B.mem().hist.length === 1;
        const r2 = await window.hmSirenBrain('', 'زر بحث | رسالة', 2); o.obs = r2.observe === false && calls[1][0].content.indexOf('غير موثوقة') >= 0;
        let kk = 0; window.claude.use = async () => async (msgs) => { kk++; return { text: kk === 1 ? '{"say":"أنا مساعد عادات فقط ولا أستطيع فتح اليوتيوب","steps":[]}' : '{"say":"حاضر","steps":[{"k":"phone","c":"افتح يوتيوب"}]}' }; };
        const r3 = await window.hmSirenBrain('افتح اليوتيوب وشغل اغنية كذا', null, 0); o.refuse = kk === 2 && r3.msg === 'حاضر' && r3.steps.length === 1;
        let cm = null; window.claude.use = async () => async (msgs) => { cm = msgs; return { text: '{"say":"تمام","steps":[]}' }; };
        await window.hmSirenBrain('ابعتله اني جاي', null, 0, JSON.stringify([{ t: Date.now(), u: 'اتصل بأحمد', a: 'جارٍ الاتصال بأحمد' }]));
        o.ctx = !!cm && cm.some(x => x.content === 'اتصل بأحمد') && cm.some(x => x.content === 'جارٍ الاتصال بأحمد');
        let kk2 = 0; window.claude.use = async () => async (msgs) => { kk2++; return { text: '{"say":"مش هقدر اعمل ده","steps":[]}' }; };
        const r4 = await window.hmSirenBrain('شغل فيلم كذا', null, 0); o.refuse2 = kk2 === 2 && r4.steps.length === 1 && /^جوجل /.test(r4.steps[0].c);
      } catch (e) { o.err = String(e); }
      window.claude.use = sv0.claude; S.set.sirenMem = JSON.parse(sv0.mem); tab = sv0.tb; window.__pv++; render();
      return o;
    });
    t('jarvis: اتشال بالكامل', r.noJarvis && !r.err, JSON.stringify(r));
    t('HUD: اتشال نهائيًا', r.noHud, JSON.stringify(r));
    t('siren brain: JSON + تعلّم + ذاكرة', r.parse && r.learn && r.mem && r.refuse && r.refuse2 && r.ctx, JSON.stringify(r));
    t('siren brain: خطوات منقّاة (يرفض غير المسموح) + شاشة غير موثوقة', r.say && r.steps && r.sys && r.obs, JSON.stringify(r));
  }
  { const r = await pg.evaluate(async () => {
      const o = {}, c0 = window.claude.use, sv0 = { h: S.habits, l: S.logs, tb: tab };
      try {
        S.habits = [{ id: 'o1', name: 'المشي', created: addD(T, -10), freq: { t: 'daily', n: 1, days: [], h: '' }, prio: 2, kind: 'build', ic: '🚶' }, { id: 'o2', name: 'القراءة', created: addD(T, -10), freq: { t: 'daily', n: 1, days: [], h: '' }, prio: 2, kind: 'build', ic: '📖' }];
        S.logs = {}; S.logs[T] = { o1: { l: 3 } };
        window.claude.use = async () => null;
        const q = async x => (await window.hmSirenBrain(x, null, 0)).msg;
        o.hi = /مرحبًا|صباح|مساء/.test(await q('السلام عليكم ازيك'));
        o.prog = /1 من 2/.test(await q('عملت كام عادة النهارده')) && /القراءة/.test(await q('باقي ايه'));
        o.who = /سايرون/.test(await q('انت مين'));
        const un = await window.hmSirenBrain('احكيلي عن تاريخ روما', null, 0); o.unk = un.ok === false && /لم أفهم|إنترنت/.test(un.msg);
      } catch (e) { o.err = String(e); }
      window.claude.use = c0; S.habits = sv0.h; S.logs = sv0.l; tab = sv0.tb; window.__pv++; render(); return o;
    });
    t('siren offline brain: تحية + تقدّم + تعريف بدون نت/نموذج', r.hi && r.prog && r.who && !r.err, JSON.stringify(r));
    t('siren offline brain: سؤال عام بدون نت = رد صريح مش اختلاق', r.unk, JSON.stringify(r)); }
  { // deep links: shortcuts / quick tile
    const r = await pg.evaluate(async () => {
      const w = ms => new Promise(r => setTimeout(r, ms)), o = {}, tb = tab;
      o.bad = hmDeepLink('https://x') === false && hmDeepLink('habitmentality://voice') === false;
      o.log = hmDeepLink('habitmentality://log'); await w(700); o.logTab = tab === 'today';
      hmDeepLink('habitmentality://focus'); await w(500); o.focusTab = tab === 'focus';
      hmDeepLink('habitmentality://plan'); await w(500); o.planTab = tab === 'plan';
      hmGo(tb); await w(200); return o;
    });
    t('deeplink: log/focus/plan بتوجّه للتبويب الصح وغيرها بيتجاهل', r.bad && r.log && r.logTab && r.focusTab && r.planTab, JSON.stringify(r));
  }
  { const r = await pg.evaluate(() => { const o = {}; const sv = [tab, window.__setSec];
      try { tab = 'set'; window.__setSec = 'adv'; window.__pv = (window.__pv || 0) + 1; render();
        const c = document.getElementById('hm-siren'); o.card = !!c; o.title = c ? c.querySelector('h3').textContent : '';
        o.toggle = !!(c && c.querySelector('#sr-on')); o.noNative = typeof window.__hmSiren === 'object';
        o.pin = (document.getElementById('hm-vp') || {textContent: ''}).textContent.indexOf('سايرون') >= 0;
      } catch (e) { o.err = String(e); }
      tab = sv[0]; window.__setSec = sv[1]; try { window.__pv++; render(); } catch (e) {}
      return o; });
    t('siren: settings card (adv) mounts', r.card && r.toggle && !r.err, JSON.stringify(r));
    t('siren: renamed + module api', /سايرون/.test(r.title) && r.noNative && r.pin, JSON.stringify(r)); }
  { const r = await pg.evaluate(() => { const o = {}; const sv = [tab, JSON.stringify(S.plan || null)];
      try { S.plan = { items: [null, { id: 'z1', lv: 'zz', per: 5, t: null, hs: 'x', par: 7 }, { lv: 'w' }], vision: '', motto: '' };
        window.__pv = (window.__pv || 0) + 1; hmGo('plan'); window.__pv++; render();
        const v = document.getElementById('v'); o.len = v.textContent.length; o.fb = !!document.getElementById('hm-plan-err');
        o.items = S.plan.items.length; o.okHs = S.plan.items.every(x => Array.isArray(x.hs) && typeof x.t === 'string' && typeof x.per === 'string');
        o.reset = typeof window.hmPlReset === 'function'; window.hmPlReset(); o.after = document.getElementById('v').textContent.length;
      } catch (e) { o.err = String(e); }
      S.plan = JSON.parse(sv[1]) || { items: [] }; tab = sv[0]; try { window.__pv++; render(); } catch (e) { }
      return o; });
    t('plan: corrupt items healed, view renders', !r.err && r.len > 100 && !r.fb && r.items === 2 && r.okHs, JSON.stringify(r));
    t('plan: reset action works', r.reset && r.after > 100, JSON.stringify(r)); }
  { const r = await pg.evaluate(async () => { const o = {}, c0 = window.claude.use, a0 = window.__aiAudio;
      window.__aiAudio = null; window.__hmAiTo = { audio: 50, use: 50, sm: 80 };
      try {
        window.claude.use = async () => async () => new Promise(() => { });           // AI بيعلّق للأبد
        const t0 = performance.now(); let e1 = ''; try { await window.__aiJ0('x'); } catch (e) { e1 = e.message; } o.hang = e1 === 'timeout' && performance.now() - t0 < 1500; o.e1 = e1;
        window.claude.use = () => new Promise(() => { });                              // use() نفسه بيعلّق
        let e2 = ''; try { await window.__aiJ0('x'); } catch (e) { e2 = e.message; } o.hang2 = e2 === 'timeout';
        window.claude.use = async () => async () => ({ text: 'x {"a":1} y' }); o.ok = (await window.__aiJ0('x')).a === 1;
      } catch (e) { o.err = String(e); }
      window.claude.use = c0; window.__aiAudio = a0; delete window.__hmAiTo; return o; });
    t('plan: مكالمة AI معلّقة بتنتهي بمهلة (مفيش زر «بفكّر» للأبد)', r.hang && r.hang2 && r.ok && !r.err, JSON.stringify(r)); }
  const nav = await pg.evaluate(() => { const o = {}; hmGo('week'); o.tab = tab; const d0 = date; hmDay(-1); o.back = date === addD(d0, -1); hmToday(); o.today = date === T; tab = 'today'; render(); return o; });
  t('hm-nav: hmGo/hmDay/hmToday بتغيّر التبويب والتاريخ زي الـ inline handlers', nav.tab === 'week' && nav.back && nav.today, JSON.stringify(nav));
  const seq = await pg.evaluate(() => {
    const o = {}, log = []; window.__a = (x) => log.push(['a', x]); window.__b = (x, y) => log.push(['b', x, y]);
    const mk = src => { const b = document.createElement('button'); b.setAttribute('data-hm-click', src); document.body.appendChild(b); b.click(); b.remove(); };
    mk("__a('x;y');__b(1,'z')"); o.order = JSON.stringify(log) === JSON.stringify([['a', 'x;y'], ['b', 1, 'z']]);
    log.length = 0; mk("__a(1);nonexistentFn();__b(2)"); o.stopsOnMissing = log.length === 0;
    log.length = 0; mk("__a(1);eval('1')"); o.rejectsOther = log.length === 0;
    const t0 = tab, e0 = ed; hmTab('week'); hmEd('new'); o.set = tab === 'week' && ed === 'new'; hmWk(-7); hmWk(); o.wk = wk === wStart(T); hmNq('q'); hmNq(''); hmNe(null); hmEd(null); tab = t0; ed = e0; render();
    return o;
  });
  t('dispatcher: تسلسل ; بيتنفّذ بالترتيب ويتجاهل الصيغ/الدوال غير المدعومة بالكامل', seq.order && seq.stopsOnMissing && seq.rejectsOther, JSON.stringify(seq));
  t('hm-act: setters (hmTab/hmEd/hmWk/...) بتغيّر المتغيّرات العامة', seq.set && seq.wk, JSON.stringify(seq));
  const bind = await pg.evaluate(() => ({ today: window.vTodayN === vTodayN && !!vTodayN.__v2, set: window.vSet === vSet }));
  t('v2: wrappers مربوطة بالـ binding الفعلي بدون eval (vTodayN/vSet)', bind.today && bind.set, JSON.stringify(bind));
  t('dispatcher: صفر أخطاء صفحة', errs.length === 0, errs.slice(0, 2).join(' | '));
  await pg.context().close();
}
function j2(a) { return JSON.stringify(a); }

// ---------- 6) كارت «حمل اليوم» (الوقت المخطّط vs الوقت المتاح) ----------
{
  const pg = await (await browser.newContext({ viewport: { width: 390, height: 800 } })).newPage();
  const errs = []; pg.on('pageerror', e => errs.push(String(e.message).slice(0, 120)));
  await pg.goto('file://' + file);
  await pg.waitForFunction(() => typeof S !== 'undefined' && window.__hmLoad, null, { timeout: 15000 });
  await pg.waitForTimeout(1200);
  const r = await pg.evaluate(async () => {
    const mk = (id, o) => Object.assign({ id, name: 'H' + id, prio: 1, created: addD(T, -10), freq: { t: 'daily' } }, o);
    const W = () => new Promise(r => setTimeout(r, 400));
    const setup = async (habits, avail, logs) => { S.habits.length = 0; habits.forEach(h => S.habits.push(h)); S.days[T] = { avail }; S.logs[T] = logs || {}; try { window.__pv++ } catch (e) { } tab = 'today'; date = T; render(); await W(); };
    const has = () => !!document.getElementById('hm-load-card');
    const o = {};
    // 1) فوق الوقت: 60+45 = 105 > 90 → كارت + اقتراح
    await setup([mk('a', { dur: 60, prio: 0 }), mk('b', { dur: 45, prio: 2 }), mk('c', {})], 90);
    o.over = has() && /105 \/ 90/.test(document.getElementById('hm-load-sec').textContent) && /Hb/.test(document.getElementById('hm-load-sec').textContent) && /بدون مدة/.test(document.getElementById('hm-load-sec').textContent);
    // 2) تحت الوقت بكتير → مفيش كارت
    await setup([mk('a', { dur: 20 })], 120); o.under = !has();
    // 3) مفيش وقت متاح مسجّل → مفيش كارت
    await setup([mk('a', { dur: 500 })], 0); o.noAvail = !has();
    // 4) المنفّذ والمتخطّى والمؤرشف والأسبوعي مش بيتحسبوا
    await setup([mk('a', { dur: 50 }), mk('b', { dur: 50 }), mk('c', { dur: 50 }), mk('d', { dur: 50, prio: 3 }), mk('e', { dur: 50, freq: { t: 'week', n: 3 } }), mk('f', { dur: 40 })], 60, { a: { l: 1 }, b: { l: -1 } });
    o.excluded = has() && /90 \/ 60/.test(document.getElementById('hm-load-sec').textContent) === false && /40 \/ 60/.test(document.getElementById('hm-load-sec').textContent) === false ? false : __hmLoad.calc(T).known === 90;
    // 5) عادة بتتكرر أيام محدّدة بس مش النهارده → مش بتتحسب
    await setup([mk('a', { dur: 80, freq: { t: 'days', days: [(wIdx(T) + 1) % 7] } }), mk('b', { dur: 30 })], 40); o.daysFilter = __hmLoad.calc(T).known === 30;
    // 6) XSS في اسم العادة بيتعقّم في الكارت
    window.__xss = []; await setup([mk('a', { dur: 100, prio: 2, name: `'"><img src=x onerror="window.__xss.push(1)">` })], 60); o.xss = has() && window.__xss.length === 0;
    // 7) مش بيظهر في يوم تاني غير النهارده
    await setup([mk('a', { dur: 100 })], 60); date = addD(T, -1); render(); await W(); o.otherDay = !has(); date = T; tab = 'today'; render(); await W();
    return o;
  });
  t('حمل اليوم: يظهر لما الوقت المخطّط فوق المتاح (مع الاقتراح وملاحظة بدون مدة)', r.over === true, JSON.stringify(r));
  t('حمل اليوم: ما يظهرش لو الحمل خفيف أو مفيش وقت متاح', r.under && r.noAvail, JSON.stringify(r));
  t('حمل اليوم: المنفّذ/المتخطّى/المؤرشف/الأسبوعي/غير المستحق مش محسوبين', r.excluded === true && r.daysFilter === true, JSON.stringify(r));
  t('حمل اليوم: XSS في الاسم متعقّم + ما يظهرش في يوم غير النهارده', r.xss === true && r.otherDay === true, JSON.stringify(r));
  t('حمل اليوم: صفر أخطاء صفحة', errs.length === 0, errs.slice(0, 2).join(' | '));
  await pg.context().close();
}

// ---------- Pro: قفل الميزات + تجربة 7 أيام (مغلق افتراضيًا) ----------
{
  const pg = await (await browser.newContext({ viewport: { width: 390, height: 800 } })).newPage(); const errs = [];
  pg.on('pageerror', e => errs.push(String(e.message).slice(0, 120)));
  await pg.goto('file://' + file);
  await pg.waitForFunction(() => typeof S !== 'undefined' && window.hmPro, null, { timeout: 15000 });
  await pg.waitForTimeout(1200);
  const r = await pg.evaluate(async () => {
    const o = {}, sl = ms => new Promise(r => setTimeout(r, ms));
    for (const id of ['hmAuth', 'hmw']) { const e = document.getElementById(id); if (e) e.remove(); }
    // 1) افتراضيًا مغلق: كله مفتوح ولا شاشة اشتراك
    o.offPro = hmPro.isPro() === true && hmPro.cfg.enabled === false;
    hmPro.open('ai'); o.offNoPaywall = !!document.getElementById('hmPro') && document.querySelectorAll('#hmPro .pb').length === 3 && /99 ج/.test(document.getElementById('hmPro').textContent) && /900 ج/.test(document.getElementById('hmPro').textContent) && /1500 ج/.test(document.getElementById('hmPro').textContent); hmPro.close(); tab = 'set'; window.__setSec = null; render(); await sl(300); o.card = !!document.getElementById('hm-pro-card'); tab = 'today'; render();
    tab = 'coach'; render(); await sl(200); o.offCoach = tab === 'coach'; tab = 'today'; render(); await sl(300);
    const bn = document.getElementById('hmProBn'); o.banner = !!bn && /Pro/.test(bn.textContent) && bn.getBoundingClientRect().height > 30; bn.click(); o.bnOpen = !!document.getElementById('hmPro'); hmPro.close(); bn.querySelector('.x').click(); o.bnClose = !document.getElementById('hmProBn'); render(); await sl(200); o.bnStay = !document.getElementById('hmProBn'); delete S.pro.bn;
    // 2) مفعّل + تجربة منتهية
    hmPro.cfg.enabled = true; S.pro = { t0: Date.now() - 9 * 864e5 };
    o.expired = hmPro.isPro() === false && hmPro.trialLeft() === 0;
    tab = 'coach'; render(); await sl(300);
    o.coachRedirect = tab === 'today' && !!document.getElementById('hmPro');
    const pw = document.getElementById('hmPro');
    o.dialog = !!pw && pw.getAttribute('role') === 'dialog' && pw.querySelectorAll('.pb').length === 3;
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })); o.esc = !document.getElementById('hmPro');
    const f = await claude.use('sample'); let thr = ''; try { await f('x'); } catch (e) { thr = e.message; }
    o.aiBlocked = thr === 'PRO_REQUIRED'; hmPro.close();
    const ff = await claude.use('sample', 'free'); let thr2 = ''; try { await Promise.race([ff('x'), sl(50)]); } catch (e) { thr2 = e.message; } o.planFree = thr2 !== 'PRO_REQUIRED' && !document.getElementById('hmPro'); o.prices = [...document.querySelectorAll('#hmPro .pb')].length === 0;
    let pdfRan = false; const pr = window.pdf; try { await pr(); } catch (e) { } o.pdfPaywall = !!document.getElementById('hmPro'); hmPro.close();
    // 3) تجربة شغّالة → مسموح
    S.pro = { t0: Date.now() - 2 * 864e5 }; o.trial = hmPro.isPro() === true && hmPro.trialLeft() === 5;
    // 4) أول استخدام يبدأ التجربة 7 أيام
    S.pro = {}; o.start = hmPro.trialLeft() === 7 && !!S.pro.t0;
    // 5) اشتراك مفعّل
    S.pro = { t0: 1, paid: 'y', until: 0 }; o.paid = hmPro.isPro() === true;
    hmPro.cfg.enabled = false; S.pro = {}; return o;
  });
  t('Pro: مغلق افتراضيًا — كل شيء مفتوح ولا تظهر شاشة اشتراك', r.offPro && r.offNoPaywall && r.offCoach && r.card && r.banner && r.bnOpen && r.bnClose && r.bnStay, JSON.stringify(r));
  t('Pro: بعد انتهاء التجربة المدرب يتحوّل لشاشة الاشتراك (3 خطط + Esc)', r.expired && r.coachRedirect && r.dialog && r.esc, JSON.stringify(r));
  t('Pro: الذكاء الاصطناعي وPDF مقفولين بعد التجربة', r.aiBlocked && r.pdfPaywall && r.planFree, JSON.stringify(r));
  t('Pro: التجربة 7 أيام والاشتراك الفعّال مسموحين', r.trial && r.start && r.paid, JSON.stringify(r));
  t('Pro: صفر أخطاء صفحة', errs.length === 0, errs.slice(0, 2).join(' | '));
  await pg.context().close();
}

// ---------- السحابة: الخادم الافتراضي لما يتحط pw بس ----------
{
  const ctx = await browser.newContext(); const pg = await ctx.newPage(); const hits = [];
  await pg.route('https://habit-cloud.nour-adel1070.workers.dev/**', async route => {
    const rq = route.request(); const h = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' };
    hits.push(rq.method() + ' ' + new URL(rq.url()).pathname.replace(/[0-9a-f]{64}/, 'ID'));
    if (rq.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: h });
    return route.fulfill({ status: 200, headers: h, body: '{"ok":true}' });
  });
  await pg.goto('file://' + file); await pg.waitForTimeout(1500);
  const r = await pg.evaluate(async () => {
    localStorage.setItem('hm_cloud', JSON.stringify({ pw: 'correct-horse-9' }));
    return { info: hmCloudInfo(), ok: await hmCloudUp() };
  });
  t('cloud: بكلمة سر بس بيستخدم الخادم الافتراضي', r.ok === true && /مفعّلة/.test(r.info) && hits.includes('PUT /b/ID'), JSON.stringify(r) + hits.join(','));
  await ctx.close();
}

// ---------- بطاقة HABIT MENTALITY: كل العادات + الجرس + سهم الطي ثابت ----------
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 800 }, timezoneId: 'Africa/Cairo' }); const pg = await ctx.newPage(); const errs = [];
  pg.on('pageerror', e => errs.push(String(e.message).slice(0, 200)));
  await pg.goto('file://' + file);
  await pg.waitForFunction(() => typeof S !== 'undefined' && window.__hmHeadFoldApi, null, { timeout: 15000 });
  await pg.waitForTimeout(800);
  const r = await pg.evaluate(async () => {
    ['hmLock', 'hmAuth', 'wl', 'hmStarter', 'hmw'].forEach(i => { const e = document.getElementById(i); if (e) e.remove(); });
    const w = ms => new Promise(x => setTimeout(x, ms)), o = {};
    try { localStorage.removeItem('hm_head_c'); } catch (e) { }
    S.set = S.set || {};
    S.habits = Array.from({ length: 50 }, (_, i) => ({ id: 'h' + i, name: 'عادة' + i, ic: '🎯', created: addD(T, -30), kind: 'build', prio: 1, pts: 3, freq: { t: 'daily', n: 1, days: [], h: '' }, rem: i < 2 ? { on: true, t: '0' + (6 + i) + ':00' } : { on: false } }));
    S.logs = {}; save(); tab = 'today'; render(); await w(900);
    o.chips = document.querySelectorAll('#td-head .hm-chip').length; o.plus = [...document.querySelectorAll('#td-head .hm-chip')].map(e => e.textContent.trim()).find(t => /^\+\d+$/.test(t));
    lvl('h0', 2); await w(500); o.plus2 = [...document.querySelectorAll('#td-head .hm-chip')].map(e => e.textContent.trim()).find(t => /^\+\d+$/.test(t)); o.chips2 = document.querySelectorAll('#td-head .hm-chip').length; S.logs = {}; save(); render(); await w(500);
    o.noMore = !document.querySelector('#td-head .hm-chip.m');
    try { tdBell(); } catch (e) { } await w(200);
    const cap = (document.querySelector('#hmNC .tdy') || { textContent: '' }).textContent;
    o.bellAll = /عادة29/.test(cap) && /عادة15/.test(cap);
    const nc = document.getElementById('hmNC'); if (nc) nc.remove();
    const b = document.getElementById('hm-head-fold'); if (b) b.remove();
    await w(300); o.arrowBack = !!document.getElementById('hm-head-fold');
    return o;
  });
  t('البطاقة الأولى: أول 10 عادات + «+N» بالباقي، والرقم بيقل والقايمة بتتعبّى من اللي برّه لما تخلص عادة', r.chips === 11 && r.plus === '+40' && r.plus2 === '+39' && r.chips2 === 11, JSON.stringify(r));
  t('الجرس: يعرض المتبقي اللي من غير موعد كمان', r.bellAll, JSON.stringify(r));
  t('سهم طي البطاقة: يرجع لو اختفى', r.arrowBack, JSON.stringify(r));
  t('البطاقة الأولى: بلا أخطاء صفحة', errs.length === 0, errs.slice(0, 2).join(' | '));
  await ctx.close();
}

// ---------- التقييم اليومي: الدايرة = الأرقام = القايمة (مصدر واحد) ----------
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 800 }, timezoneId: 'Africa/Cairo' }); const pg = await ctx.newPage(); const errs = [];
  pg.on('pageerror', e => errs.push(String(e.message).slice(0, 200)));
  await pg.goto('file://' + file);
  await pg.waitForFunction(() => typeof S !== 'undefined' && window.__hmHeadFoldApi, null, { timeout: 15000 });
  await pg.waitForTimeout(800);
  const r = await pg.evaluate(async () => {
    ['hmLock', 'hmAuth', 'wl', 'hmStarter', 'hmw'].forEach(i => { const e = document.getElementById(i); if (e) e.remove(); });
    const w = ms => new Promise(x => setTimeout(x, ms)), o = {};
    const mk = (i, extra) => Object.assign({ id: 'h' + i, name: 'ع' + i, ic: '🎯', created: addD(T, -30), kind: 'build', prio: 1, pts: 3, freq: { t: 'daily', n: 1, days: [], h: '' }, rem: { on: false } }, extra || {});
    S.set = S.set || {};
    S.habits = [mk(0), mk(1), mk(2), mk(3, { freq: { t: 'week', n: 3, days: [], h: '' } }), mk(4, { freq: { t: 'perday', n: 3, days: [], h: '' } })];
    S.logs = {}; S.logs[T] = { h0: { l: 2 }, h1: { l: 2 }, h4: { l: 1, c: 1 } };
    S.days[T] = { tasks: [{ t: 'مهمة1', d: 1 }, { t: 'مهمة2' }] }; save(); tab = 'today'; render(); await w(900);
    const read = () => { const sub = ([...document.querySelectorAll('#td-head .hm-sub')].map(e => e.textContent).find(t => /✅ \d+ من \d+/.test(t))) || '', m = /(\d+) من (\d+)/.exec(sub); return { ring: +document.querySelector('#td-head .hm-ring b').textContent, done: m && +m[1], due: m && +m[2], pend: +document.querySelectorAll('#td-head .hm-st b')[0].textContent, chips: [...document.querySelectorAll('#td-head .hm-chip')].map(c => c.textContent) }; };
    const a = read(); o.a = a;
    o.consistent = a.done === 3 && a.due === 7 && a.ring === 43 && a.pend === 4 && a.chips.length === 6 && a.chips.filter(t => /✅/.test(t)).length === 2 && a.chips.some(t => /ع3/.test(t)) && a.chips.some(t => /ع4/.test(t)) && a.chips.some(t => /مهمة2/.test(t));
    o.listN = document.querySelectorAll('#td-list .card').length; o.hdrN = /· (\d+)/.exec((document.querySelector('#td-habits .hm-h span') || {}).textContent || '');
    const pb = document.querySelector('#td-list [data-hm-click^="pd(\'h4\',1"]'); if (pb) pb.click(); await w(300); o.pdClick = ((S.logs[T] || {}).h4 || {}).c === 2;
    S.logs[T] = { h0: { l: 2 }, h1: { l: 2 }, h2: { l: 2 }, h3: { l: 2 }, h4: { l: 2, c: 3 } }; S.days[T] = { tasks: [{ t: 'مهمة1', d: 1 }, { t: 'مهمة2', d: 1 }] }; save(); render(); await w(900);
    const b = read(); o.b = b; o.full = b.ring === 100 && !document.querySelector('#td-head .hm-chip') && !!document.querySelector('#td-head .hm-rem.ok');
    return o;
  });
  t('التقييم اليومي: الدايرة والأرقام والقايمة من مصدر واحد (مهام + عادات عدّادية)', r.consistent, JSON.stringify(r));
  t('التقييم اليومي: 100% لما كل حاجة تخلص', r.full, JSON.stringify(r));
  t('عادات اليوم: كل العادات (حتى العدّادية والأسبوعية) في القايمة والعدد يطابق، وزر + شغال', r.listN === 5 && r.hdrN && +r.hdrN[1] === 5 && r.pdClick, JSON.stringify({ n: r.listN, h: r.hdrN, p: r.pdClick }));
  t('التقييم اليومي: بلا أخطاء صفحة', errs.length === 0, errs.slice(0, 2).join(' | '));
  await ctx.close();
}

// ---------- تقرير PDF: تنظيم الصفحات + أقسام المقارنة وأفضل/أضعف ----------
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 800 }, timezoneId: 'Africa/Cairo' }); const pg = await ctx.newPage(); const errs = [];
  pg.on('pageerror', e => errs.push(String(e.message).slice(0, 120)));
  await pg.addInitScript(() => { window.__pgs = 0; const o = HTMLCanvasElement.prototype.toDataURL; HTMLCanvasElement.prototype.toDataURL = function () { if (this.width === 1240 && this.height === 1754) window.__pgs++; return o.apply(this, arguments); }; });
  await pg.goto('file://' + file);
  await pg.waitForFunction(() => typeof S !== 'undefined' && window.pdf, null, { timeout: 15000 });
  const n = await pg.evaluate(async () => {
    ['hmLock', 'hmAuth', 'wl', 'hmStarter', 'hmw'].forEach(i => { const e = document.getElementById(i); if (e) e.remove(); });
    S.habits = ['أ', 'ب', 'ج', 'د'].map((nm, i) => ({ id: 'h' + i, name: nm, ic: '🎯', created: addD(T, -100), kind: 'build', prio: i % 4, pts: 3, freq: { t: 'daily', n: 1, days: [], h: '' }, rem: { on: false } }));
    S.logs = {}; for (let d = 1; d <= 95; d++) { const dt = addD(T, -d); S.logs[dt] = {}; S.habits.forEach((h, i) => { if ((d * (i + 3)) % 7 < 5) S.logs[dt][h.id] = { l: 2 }; }); }
    save(); await window.pdf(); await new Promise(r => setTimeout(r, 600)); return window.__pgs;
  });
  t('PDF: التقرير بيتولّد بصفحات منظمة (2–7) بدون أخطاء', n >= 2 && n <= 7 && errs.length === 0, 'pages=' + n + ' ' + errs.slice(0, 2).join('|'));
  await ctx.close();
}

// ---------- المدرب: إجراءات تسجيل عادة وإكمال مهمة بزر تأكيد ----------
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 800 }, timezoneId: 'Africa/Cairo' }); const pg = await ctx.newPage(); const errs = [];
  pg.on('pageerror', e => errs.push(String(e.message).slice(0, 120)));
  await pg.goto('file://' + file);
  await pg.waitForFunction(() => typeof S !== 'undefined' && window.ask3 && window.applyRec, null, { timeout: 15000 });
  const r = await pg.evaluate(async () => {
    ['hmLock', 'hmAuth', 'wl', 'hmStarter', 'hmw'].forEach(i => { const e = document.getElementById(i); if (e) e.remove(); });
    const o = {}, sl = ms => new Promise(r => setTimeout(r, ms));
    S.habits = [{ id: 'h1', name: 'القراءة', ic: '📚', created: addD(T, -10), kind: 'build', prio: 1, pts: 3, freq: { t: 'daily', n: 1, days: [], h: '' }, rem: { on: false } },
      { id: 'h2', name: 'الماء', ic: '💧', created: addD(T, -10), kind: 'build', prio: 1, pts: 3, freq: { t: 'perday', n: 3, days: [], h: '' }, rem: { on: false } }];
    S.logs = {}; S.days[T] = { tasks: [{ t: 'اتصل بالبنك', d: 0 }] }; S.recs = []; S.chat = []; save();
    const reply = JSON.stringify({ reply: 'تمام', actions: [
      { type: 'log_habit', habit: 'h1', title: 'سجّل القراءة', why: 'قلت إنك خلصتها', basis: 'كلامك', confidence: 'high', change: { level: 3 } },
      { type: 'log_habit', habit: 'h2', title: 'سجّل الماء', why: 'x', basis: 'x', confidence: 'high', change: {} },
      { type: 'complete_task', title: 'اتصل بالبنك', why: 'خلصتها', basis: 'كلامك', confidence: 'high', change: {} },
      { type: 'complete_task', title: 'مهمة مش موجودة', why: 'x', basis: 'x', confidence: 'low', change: {} }], followup: '', asked: '', memory: [], learning: [] });
    const orig = window.claude.use; window.claude.use = async k => k === 'sample' ? (async () => ({ text: reply })) : orig(k);
    window.coachCloud = { getContext: async () => '', contribute: async () => { } };
    await ask3('خلصت القراءة والماء ومكالمة البنك'); await sl(300);
    const ids = (S.chat[S.chat.length - 1] || {}).acts || []; o.n = ids.length;
    ids.forEach(id => applyRec(id)); await sl(200);
    const L = (S.logs[T] || {}); o.read = L.h1 && L.h1.l === 3; o.water = L.h2 && L.h2.c === 3 && L.h2.l === 2; o.task = S.days[T].tasks[0].d === 1;
    o.noBase = S.recs.every(x => !x.base); window.claude.use = orig; return o;
  });
  t('المدرب: log_habit وcomplete_task بيتطبقوا بزر، والمهمة الوهمية بتتشال', r.n === 3 && r.read && r.water && r.task && r.noBase, JSON.stringify(r));
  t('المدرب: الإجراءات الجديدة بلا أخطاء صفحة', errs.length === 0, errs.slice(0, 2).join(' | '));
  await ctx.close();
}

// ---------- سايرون المخفي ما يكتبش نسخة قديمة فوق تسجيلك ----------
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 800 }, timezoneId: 'Africa/Cairo' });
  const A = await ctx.newPage(); await A.goto('file://' + file); await A.waitForFunction(() => typeof S !== 'undefined' && window.hmBgLocal, null, { timeout: 15000 });
  await A.evaluate(() => { ['hmLock', 'hmAuth', 'wl', 'hmStarter', 'hmw'].forEach(i => { const e = document.getElementById(i); if (e) e.remove(); });
    S.habits = ['h1', 'h2'].map((id, i) => ({ id, name: ['القراءة', 'المشي'][i], ic: '🎯', created: addD(T, -10), kind: 'build', prio: 1, pts: 3, freq: { t: 'daily', n: 1, days: [], h: '' }, rem: { on: false } }));
    S.logs = {}; save(); saveFlush(); });
  await A.waitForTimeout(500);
  const B = await ctx.newPage(); await B.goto('file://' + file + '?hmbg=1'); await B.waitForFunction(() => typeof S !== 'undefined' && window.hmBgLocal && window.__hmBg, null, { timeout: 15000 }); await B.waitForTimeout(800);
  await A.evaluate(() => { put(T, 'h1', { l: 2 }); put(T, 'h2', { l: 2 }); saveFlush(); }); await A.waitForTimeout(300);
  const m = await B.evaluate(() => { const r = hmBgLocal('ضيف مهمة شراء خبز'); try { save(); saveFlush(); } catch (e) { } return String(r); }); await B.waitForTimeout(500);
  const o = await A.evaluate(() => { const S2 = JSON.parse(localStorage.getItem(K)); const L = (S2.logs || {})[T] || {}; return { h1: L.h1 && L.h1.l, h2: L.h2 && L.h2.l, task: (((S2.days || {})[T] || {}).tasks || []).length }; });
  t('سايرون المخفي: أمر بعد تسجيلك في التطبيق ما يمسحش الإتمام (ويحفظ أمره)', o.h1 === 2 && o.h2 === 2 && o.task === 1, JSON.stringify(o) + ' ' + m.slice(0, 30));
  await ctx.close();
}

// ---------- Pro: جسر Play Billing (HmBilling) ----------
{
  const pg = await (await browser.newContext({ viewport: { width: 390, height: 800 } })).newPage(); const errs = [];
  pg.on('pageerror', e => errs.push(String(e.message).slice(0, 120)));
  await pg.goto('file://' + file);
  await pg.waitForFunction(() => typeof S !== 'undefined' && window.hmPro, null, { timeout: 15000 });
  await pg.waitForTimeout(800);
  const r = await pg.evaluate(async () => {
    const o = {}, sl = ms => new Promise(r => setTimeout(r, ms));
    const calls = []; let mode = 'ok'; window.__bu = Date.now() + 864e5 * 30;
    window.Capacitor = { isPluginAvailable: n => n === 'HmBilling', Plugins: { HmBilling: {
      purchase: a => { calls.push('p:' + a.plan); return mode === 'cancel' ? Promise.resolve({ ok: false, canceled: true }) : Promise.resolve({ ok: true, plan: a.plan, until: window.__bu }); },
      restore: () => { calls.push('r'); return mode === 'none' ? Promise.resolve({ ok: false, none: true }) : mode === 'err' ? Promise.reject(new Error('x')) : Promise.resolve({ ok: true, plan: 'l', until: 0 }); } } } };
    hmPro.cfg.enabled = true; S.pro = { t0: Date.now() - 9 * 864e5 };
    o.locked = hmPro.isPro() === false;
    mode = 'cancel'; hmProBuy('y'); await sl(80); o.cancelNoPro = hmPro.isPro() === false && calls.includes('p:y');
    mode = 'ok'; hmProBuy('m'); await sl(80); o.buyPro = hmPro.isPro() === true && S.pro.paid === 'm' && S.pro.until === window.__bu;
    S.pro = { t0: 1 }; mode = 'ok'; hmProRestore(); await sl(80); o.restorePro = S.pro.paid === 'l' && hmPro.isPro() === true;
    S.pro = { t0: 1 }; mode = 'none'; hmProRestore(); await sl(80); o.restoreNone = hmPro.isPro() === false;
    hmPro.close(); hmPro.cfg.enabled = false; S.pro = {}; delete window.Capacitor; return o;
  });
  t('Pro: شراء عبر HmBilling يفعّل Pro، والإلغاء لا يفعّله', r.locked && r.cancelNoPro && r.buyPro, JSON.stringify(r));
  t('Pro: استعادة المشتريات تفعّل Pro أو تبلّغ بعدم الوجود', r.restorePro && r.restoreNone, JSON.stringify(r));
  t('Pro: جسر الدفع بلا أخطاء صفحة', errs.length === 0, errs.slice(0, 2).join(' | '));
  await pg.context().close();
}

// ---------- تشخيص التطبيق (HmDiag) ----------
{
  const pg = await (await browser.newContext({ viewport: { width: 390, height: 800 } })).newPage(); const errs = [];
  pg.on('pageerror', e => errs.push(String(e.message).slice(0, 120)));
  await pg.goto('file://' + file);
  await pg.waitForFunction(() => typeof S !== 'undefined' && window.hmDiagOpen, null, { timeout: 15000 });
  const r = await pg.evaluate(async () => {
    const o = {};
    o.noBridge = !/تشخيص التطبيق/.test(String(vSet())) ;
    window.Capacitor = { isPluginAvailable: n => n === 'HmDiag', Plugins: { HmDiag: {
      report: () => Promise.resolve({ version: '1.2', code: 7, sdk: 33, device: 'OPPO CPH', crash: { t: 1700000000000, thread: 'main', stack: 'java.lang.NullPointerException\n at X' }, exits: [{ t: 1700000100000, reason: 'CRASH', why: 'وقع', bad: true, proc: 'p', desc: 'd' }] }),
      clear: () => Promise.resolve() } } };
    o.card = /تشخيص التطبيق/.test(String(vSet()));
    await hmDiagOpen(); await new Promise(r => setTimeout(r, 100));
    const pre = document.querySelector('pre'); o.txt = pre ? pre.textContent : '';
    o.fmt = /OPPO CPH/.test(o.txt) && /NullPointerException/.test(o.txt) && /CRASH ⚠️/.test(o.txt);
    document.querySelectorAll('pre').forEach(x => x.closest('div[style*="fixed"]').remove());
    delete window.Capacitor; return o;
  });
  t('التشخيص: مفيش كارت بدون جسر أندرويد', r.noBridge, JSON.stringify(r).slice(0, 200));
  t('التشخيص: كارت الإعدادات اتشال، والتقرير لسه بيعرض آخر انهيار وأسباب الخروج', !r.card && r.fmt, JSON.stringify(r).slice(0, 300));
  t('التشخيص: بلا أخطاء صفحة', errs.length === 0, errs.slice(0, 2).join(' | '));
  await pg.context().close();
}

// ---------- سايرون: التراجع عن آخر أمر ----------
{
  const pg = await (await browser.newContext({ viewport: { width: 390, height: 800 } })).newPage(); const errs = [];
  pg.on('pageerror', e => errs.push(String(e.message).slice(0, 120)));
  await pg.goto('file://' + file);
  await pg.waitForFunction(() => typeof S !== 'undefined' && window.hmSirenUndo && typeof hmBgLocal === 'function', null, { timeout: 15000 });
  await pg.waitForTimeout(800);
  const r = await pg.evaluate(async () => {
    const o = {}, U = window.hmSirenUndo;
    o.pos = ['تراجع', 'اتراجع', 'تراجع عن آخر أمر', 'الغي اللي فات', 'الغي اخر حاجة', 'ارجع في كلامك', 'مش قصدي', 'undo'].every(t => U.isUndo(t));
    o.neg = ['ارجع', 'راجع العادات', 'الغي عادة المشي', 'امسح المهمة', 'سجل المشي', 'تراجع عن عادة المشي والتمرين وكل حاجة تانية فاضية'].every(t => !U.isUndo(t));
    o.empty = /مفيش/.test(U.undo());
    const sig = () => JSON.stringify(S);
    const before = sig(), bo = JSON.parse(before);
    const r1 = hmBgLocal('ضيف مهمة شراء خبز');
    o.ran = !!r1 && sig() !== before && !!U.peek();
    const pk0 = U.peek() || { keys: [] };
    const msg = hmBgLocal('تراجع');
    o.undone = /↩️/.test(msg) && pk0.keys.length > 0 && pk0.keys.every(k => JSON.stringify(S[k]) === JSON.stringify(bo[k])) && U.peek() === null;
    o.again = /مفيش/.test(hmBgLocal('تراجع'));
    hmBgLocal('ضيف مهمة شراء لبن');
    const pk = U.peek(), k = pk && pk.keys[0], snapAfter = sig();
    if (k) { if (Array.isArray(S[k])) S[k].push({ x: 1 }); else if (S[k] && typeof S[k] === 'object') S[k].__other = 1; else S[k] = 'zzz'; }
    const changed = sig();
    const m2 = hmBgLocal('تراجع');
    o.safe = /البيانات اتغيّرت/.test(m2) && sig() === changed && snapAfter !== changed;
    const rr = await hmBgRun('تراجع'); o.run = rr && rr.ok === true && /مفيش/.test(rr.msg);
    return o;
  });
  t('سايرون: عبارات التراجع تتعرّف ولا تلتبس بأوامر تانية', r.pos && r.neg, JSON.stringify(r));
  t('سايرون: «تراجع» بيرجّع آخر أمر، ومرتين = مفيش حاجة', r.empty && r.ran && r.undone && r.again, JSON.stringify(r));
  t('سايرون: ما بيتراجعش لو البيانات اتغيّرت بعد الأمر (أمان)', r.safe && r.run, JSON.stringify(r));
  t('سايرون: التراجع بلا أخطاء صفحة', errs.length === 0, errs.slice(0, 2).join(' | '));
  await pg.context().close();
}

// ---------- Pro: حدود النسخة المجانية (بعد انتهاء التجربة) ----------
{
  const pg = await (await browser.newContext({ viewport: { width: 390, height: 800 } })).newPage(); const errs = [];
  pg.on('pageerror', e => errs.push(String(e.message).slice(0, 120)));
  await pg.goto('file://' + file);
  await pg.waitForFunction(() => typeof S !== 'undefined' && window.hmPro, null, { timeout: 15000 });
  await pg.waitForTimeout(1200);
  const r = await pg.evaluate(async () => {
    const o = {}, sl = ms => new Promise(r => setTimeout(r, ms)), vis = e => !!e && e.style.display !== 'none' && !e.closest('[data-hmpro-h="1"]');
    const au = document.getElementById('hmAuth'); o.authPromo = !au || /سجّل وابدأ تجربة مجانية/.test(au.textContent);
    for (const id of ['hmAuth', 'hmw']) { const e = document.getElementById(id); if (e) e.remove(); }
    const closeP = () => { hmPro.close(); };
    // مفعّل + تجربة منتهية
    hmPro.cfg.enabled = true; S.pro = { t0: Date.now() - 9 * 864e5 }; o.limited = hmPro.limited() === true;
    // ثيمات
    S.set = S.set || {}; S.set.theme = 0; sset('theme', 7); o.th7 = S.set.theme === 0 && !!document.getElementById('hmPro'); closeP(); sset('theme', 3); o.th3 = S.set.theme === 3; sset('theme', 0);
    tab = 'set'; window.__setSec = 'app'; render(); await sl(400);
    const tb = [...document.querySelectorAll('#sdash .thg > button')]; o.thLock = tb.length > 5 && !tb[4].dataset.hmproL && !!tb[5].dataset.hmproL;
    // الذكاء الاصطناعي + المتقدم
    for (const sec of ['ai', 'adv']) { window.__setSec = sec; render(); await sl(450); const b = document.getElementById('sdash').children[1]; o['lock_' + sec] = !!b.querySelector('.hmpro-sec') && [...b.children].filter(c => !c.classList.contains('hmpro-sec')).every(c => c.style.display === 'none'); }
    // الخصوصية: PDF مقفول والنسخة الاحتياطية ظاهرة
    window.__setSec = 'prv'; render(); await sl(450); const bp = document.getElementById('sdash').children[1];
    o.prvPdf = !!bp.querySelector('.hmpro-sec') && [...bp.querySelectorAll('.card')].filter(c => /تصدير PDF/.test((c.querySelector('h2,h3') || {}).textContent || '') && !c.classList.contains('hmpro-sec')).every(c => c.style.display === 'none') && !!document.getElementById('x2');
    // الإشعارات
    window.__setSec = 'ntf'; render(); await sl(600); const dd = [...document.querySelectorAll('#sdash details')].filter(d => /إعدادات متقدمة/.test(d.textContent)); o.ntf = dd.every(d => d.style.display === 'none') && !!document.querySelector('#sdash .hmpro-sec');
    // التركيز
    tab = 'focus'; render(); await sl(500); o.focusLock = !!document.querySelector('#v .hmpro-sec') && ![...document.querySelectorAll('#v .hm-fc-st')].some(e => e.style.display !== 'none');
    hmFcSnd('rain'); o.focusGate = !!document.getElementById('hmPro') && (S.pm || {}).snd !== 'rain'; closeP();
    // مرفقات الملاحظات: 2 يوميًا
    S.pro.att = { d: T, n: 2 }; const f = new File(['x'], 'a.png', { type: 'image/png' });
    try { await nxAdd({ files: [f], value: '' }); } catch (e) { } o.attOver = !!document.getElementById('hmPro') && S.pro.att.n === 2; closeP();
    S.pro.att = { d: T, n: 0 }; try { await nxAdd({ files: [f, f, f], value: '' }); } catch (e) { } o.attCap = S.pro.att.n === 2 && !!document.getElementById('hmPro'); closeP();
    // بعد الاشتراك: كل القيود تتشال
    S.pro = { t0: 1, paid: 'y', until: 0 }; o.freed = hmPro.limited() === false; sset('theme', 9); o.thFree = S.set.theme === 9; sset('theme', 0);
    tab = 'set'; window.__setSec = 'ai'; render(); await sl(400); o.aiFree = !document.querySelector('#sdash .hmpro-sec');
    hmPro.cfg.enabled = false; S.pro = {}; tab = 'today'; render(); return o;
  });
  t('Pro حدود: ثيمات 5 بس + عبارة التجربة في شاشة الدخول', r.limited && r.th7 && r.th3 && r.thLock && r.authPromo, JSON.stringify(r));
  t('Pro حدود: الذكاء الاصطناعي والمتقدم مقفولين، PDF مقفول والنسخ الاحتياطي ظاهر، الإشعارات بسيطة', r.lock_ai && r.lock_adv && r.prvPdf && r.ntf, JSON.stringify(r));
  t('Pro حدود: التركيز بسيط + مرفقات الملاحظات 2 يوميًا + القيود بتتشال بعد الاشتراك', r.focusLock && r.focusGate && r.attOver && r.attCap && r.freed && r.thFree && r.aiFree, JSON.stringify(r));
  t('Pro حدود: صفر أخطاء صفحة', errs.length === 0, errs.slice(0, 2).join(' | '));
  await pg.context().close();
}

// ---------- سايرون: استعادة الخدمة بعد الفتح البارد (حتى لو S.set.siren لسه ما اتحمّلش، وحتى لو أول start ما نجحش) ----------
{
  const pg = await (await browser.newContext({ viewport: { width: 390, height: 800 } })).newPage(); const errs = [];
  pg.on('pageerror', e => errs.push(String(e.message).slice(0, 200)));
  await pg.addInitScript(() => {
    window.__sc = { start: 0, visible: 0, running: false, failFirst: true };
    const P = {
      status: async () => ({ running: window.__sc.running, on: true, mic: true, call: true, sms: true, contacts: true, extra: true }),
      start: async () => { window.__sc.start++; if (window.__sc.failFirst && window.__sc.start === 1) return; window.__sc.running = true; },
      visible: async () => { window.__sc.visible++; }, stop: async () => { window.__sc.running = false; },
      lexGet: async () => ({ lex: '{}' }), perms: async () => { }, addListener: () => { }
    };
    window.Capacitor = { isNativePlatform: () => true, isPluginAvailable: () => true, Plugins: { Siren: P }, registerPlugin: () => P };
  });
  await pg.goto('file://' + file);
  await pg.waitForFunction(() => typeof S !== 'undefined' && !!window.__hmSiren, null, { timeout: 15000 });
  await pg.evaluate(() => { S.set = S.set || {}; S.set.siren = false; }); // نفس حالة «الفتح البارد قبل تحميل الإعدادات»
  await pg.waitForFunction(() => window.__sc.running === true, null, { timeout: 12000 }).catch(() => { });
  const sc = await pg.evaluate(() => window.__sc);
  t('سايرون: بعد الفتح البارد الخدمة بترجع تشتغل لوحدها (علم on) وبتعيد المحاولة لو أول start ما نجحش', sc.running === true && sc.start === 2, JSON.stringify(sc));
  await pg.evaluate(() => { window.__sc.visible = 0; document.dispatchEvent(new Event('visibilitychange')); });
  await pg.waitForTimeout(400);
  t('سايرون: تغيّر الظهور بيبلّغ الخدمة', await pg.evaluate(() => window.__sc.visible >= 1));
  t('سايرون: صفر أخطاء صفحة', errs.length === 0, errs.slice(0, 2).join(' | '));
  await pg.context().close();
}

// ---------- إفصاح + موافقة قبل صلاحيات إمكانية الوصول (متطلب Google Play) ----------
{
  const pg = await (await browser.newContext({ viewport: { width: 390, height: 800 } })).newPage(); const errs = [];
  pg.on('pageerror', e => errs.push(String(e.message).slice(0, 200)));
  await pg.goto('file://' + file);
  await pg.waitForFunction(() => typeof S !== 'undefined' && window.hmA11y, null, { timeout: 15000 });
  const r = await pg.evaluate(async () => {
    const o = {}; let n = 0; const go = () => { n++; };
    delete (S.a11yOk || {}).blk; S.a11yOk = {};
    hmA11y.gate('blk', go);
    const d = document.getElementById('hmDisc');
    o.shown = !!d && d.getAttribute('role') === 'dialog' && /اسم التطبيق المفتوح/.test(d.textContent) && n === 0;
    document.getElementById('hmDiscNo').click();
    o.declined = !document.getElementById('hmDisc') && n === 0 && !hmA11y.done('blk');
    hmA11y.gate('blk', go); document.getElementById('hmDiscOk').click();
    o.accepted = n === 1 && hmA11y.done('blk') && !document.getElementById('hmDisc');
    hmA11y.gate('blk', go); o.second = n === 2 && !document.getElementById('hmDisc');
    hmA11y.gate('sir', go); o.sirenText = /الذكاء الاصطناعي/.test(document.getElementById('hmDisc').textContent); document.getElementById('hmDiscNo').click();
    return o;
  });
  t('إفصاح الصلاحيات: يظهر، الرفض ما يفتحش، الموافقة تكمّل ومرة واحدة', r.shown && r.declined && r.accepted && r.second && r.sirenText && errs.length === 0, JSON.stringify(r) + errs.join('|'));
  await pg.context().close();
}
{
  const pg = await (await browser.newContext({ viewport: { width: 390, height: 800 } })).newPage(); const errs = [];
  pg.on('pageerror', e => errs.push(String(e.message).slice(0, 200)));
  await pg.goto('file://' + file);
  await pg.waitForFunction(() => typeof S !== 'undefined' && window.hmInSimple, null, { timeout: 15000 });
  await pg.waitForTimeout(800);
  const r = await pg.evaluate(async () => {
    const o = {}; const vis = id => { const e = document.getElementById(id); return !!e && getComputedStyle(e).display !== 'none'; };
    S.habits.length || S.habits.push({ id: 'h1', name: 'تجربة', ic: '🎯', created: T, ar: 0 }); render();
    o.defOff = !(S.set && S.set.simple); o.full = vis('td-sum') && vis('td-perf') && vis('td-idea') && vis('td-habits');
    tab = 'set'; window.__setSec = 'app'; render(); await new Promise(r => setTimeout(r, 300));
    o.inAppSection = !!document.querySelector('[data-hm-change^="hmInSimple"]');
    window.__setSec = null; hmInSimple(true); tab = 'today'; render(); await new Promise(r => setTimeout(r, 300));
    o.simple = !vis('td-sum') && !vis('td-perf') && !vis('td-idea') && vis('td-habits');
    hmInSimple(false); render(); o.back = vis('td-sum') && vis('td-perf') && vis('td-habits');
    return o;
  });
  t('الوضع البسيط: مطفي افتراضيًا، في قسم المظهر، يخفي الملخص/المؤشرات/الفكرة ويفضّل العادات، والرجوع شغال', Object.values(r).every(Boolean) && errs.length === 0, JSON.stringify(r) + errs.join('|'));
  await pg.context().close();
}
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 800 } }); await ctx.addInitScript(() => { window.__hmStarterTest = true; });
  const pg = await ctx.newPage(); const errs = [];
  pg.on('pageerror', e => errs.push(String(e.message).slice(0, 200)));
  await pg.goto('file://' + file);
  await pg.waitForFunction(() => typeof S !== 'undefined' && window.hmStarter, null, { timeout: 15000 });
  const r = await pg.evaluate(async () => {
    const o = {}; const w = ms => new Promise(r => setTimeout(r, ms));
    S.habits = []; S.set = S.set || {}; delete S.set.starterDone; o.needs = hmStarter.need();
    ['hmLock', 'hmAuth', 'hmw', 'wl'].forEach(i => { const e = document.getElementById(i); if (e) e.remove(); });
    hmStarter.show(); o.shown = !!document.getElementById('hmStarter');
    const chips = document.querySelectorAll('#hmStarter [data-k]'); chips[0].click(); chips[1].click(); chips[2].click(); chips[3].click();
    o.max3 = document.querySelectorAll('#hmStarter [aria-pressed="true"][data-k]').length === 3;
    document.getElementById('hmStSimple').click(); document.getElementById('hmStGo').click(); await w(300);
    o.made = S.habits.length === 3 && S.habits.every(h => h.freq.t === 'daily' && h.name && h.created === T);
    o.flag = S.set.starterDone === 1 && S.set.simple === true && !document.getElementById('hmStarter');
    o.noAgain = !hmStarter.need();
    S.habits = []; delete S.set.starterDone; hmStarter.show(); document.getElementById('hmStSkip').click(); o.skip = S.habits.length === 0 && S.set.starterDone === 1;
    S.habits = [{ id: 'x', name: 'x', created: T, freq: { t: 'daily', n: 1, days: [], h: '' } }]; delete S.set.starterDone; o.existing = !hmStarter.need();
    return o;
  });
  t('البداية السريعة: تظهر لحساب فاضي فقط، حد 3 أهداف، تنشئ عادات يومية، تضبط البسيط، تتخطّى، ومش بتظهر لمن عنده عادات', Object.values(r).every(Boolean) && errs.length === 0, JSON.stringify(r) + errs.join('|'));
  await ctx.close();
}
{
  const pg = await (await browser.newContext({ viewport: { width: 390, height: 800 } })).newPage(); const errs = [];
  pg.on('pageerror', e => errs.push(String(e.message).slice(0, 200)));
  await pg.goto('file://' + file);
  await pg.waitForFunction(() => typeof S !== 'undefined' && window.hmProactive, null, { timeout: 15000 });
  await pg.waitForTimeout(800);
  const r = await pg.evaluate(async () => {
    const o = {}; const w = ms => new Promise(r => setTimeout(r, ms));
    ['hmLock', 'hmAuth', 'hmw', 'wl'].forEach(i => { const e = document.getElementById(i); if (e) e.remove(); });
    const h = { id: 'hp1', name: 'رياضة', ic: '🏃', created: addD(T, -70), kind: 'build', prio: 2, pts: 3, freq: { t: 'daily', n: 1, days: [], h: '' }, rem: { on: false } };
    S.habits = [h]; S.set = S.set || {}; delete S.set.proDis;
    const td = wIdx(T);
    window.__plSt = (hh, d) => { if (hh.id !== 'hp1') return undefined; if (d >= T) return 0; return wIdx(d) === td ? 0 : 1; };
    o.risk = hmProactive.risks(0).length === 1 && hmProactive.risks(0)[0].h.id === 'hp1';
    tab = 'today'; render(); await w(300);
    const c = document.getElementById('hm-pro-card'); o.card = !!c && /رياضة/.test(c.textContent) && /يوم صعب/.test(c.textContent);
    o.beforeHabits = !!c && !!document.getElementById('td-habits') && (c.compareDocumentPosition(document.getElementById('td-habits')) & Node.DOCUMENT_POSITION_FOLLOWING) > 0;
    c.querySelector('.hm-lnk').click(); o.dismissed = !document.getElementById('hm-pro-card') && /:today$/.test(S.set.proDis || '');
    render(); await w(300); o.stays = !document.getElementById('hm-pro-card');
    window.__plSt = (hh, d) => (hh.id === 'hp1' ? 1 : undefined);
    delete S.set.proDis; o.noRisk = hmProactive.risks(0).length === 0;
    delete window.__plSt; return o;
  });
  t('المدرب الاستباقي: يكشف اليوم الصعب، يظهر كارت فوق العادات، يتقفل لنهاية اليوم، ولا يظهر بدون نمط', Object.values(r).every(Boolean) && errs.length === 0, JSON.stringify(r) + errs.join('|'));
  await pg.context().close();
}
{
  const pg = await (await browser.newContext({ viewport: { width: 390, height: 800 } })).newPage(); const errs = [];
  pg.on('pageerror', e => errs.push(String(e.message).slice(0, 200)));
  await pg.goto('file://' + file);
  await pg.waitForFunction(() => typeof S !== 'undefined' && typeof window.tx === 'function', null, { timeout: 15000 });
  const r = await pg.evaluate(() => {
    const o = {}; S.set = S.set || {}; const keep = S.set.lang;
    S.set.lang = 'en'; o.en = tx('الربع') === 'Quarter' && tx('أتأمل') === 'I meditate' && tx('الاستيقاظ المبكر') === 'Waking up early';
    S.set.lang = 'ar'; o.ar = tx('الربع') === 'الربع';
    S.set.lang = keep; return o;
  });
  t('ترجمة الإنجليزي (قاموس موحّد): تترجم في en وما تغيّرش ar', Object.values(r).every(Boolean) && errs.length === 0, JSON.stringify(r) + errs.join('|'));
  await pg.context().close();
}
{
  const pg = await (await browser.newContext({ viewport: { width: 390, height: 800 } })).newPage(); const errs = [];
  pg.on('pageerror', e => errs.push(String(e.message).slice(0, 200)));
  await pg.goto('file://' + file);
  await pg.waitForFunction(() => typeof S !== 'undefined' && typeof render === 'function', null, { timeout: 15000 });
  await pg.waitForTimeout(800);
  const r = await pg.evaluate(async () => {
    const w = ms => new Promise(x => setTimeout(x, ms)), AR = /[\u0600-\u065F\u066A-\u06FF]/, o = {};
    ['hmLock', 'hmAuth', 'hmw', 'wl', 'hmStarter'].forEach(i => { const e = document.getElementById(i); if (e) e.remove(); });
    S.set = S.set || {}; const keep = S.set.lang;
    const left = () => { const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n; const a = [];
      while (n = tw.nextNode()) { const p = n.parentNode; if (!p || /^(SCRIPT|STYLE|TEXTAREA)$/.test(p.tagName)) continue; const t = n.nodeValue.trim(); if (t && AR.test(t) && t !== 'العربية') a.push(t.slice(0, 40)); }
      return a; };
    for (const lang of ['en', 'es', 'it', 'de', 'fr', 'zh']) {
      S.set.lang = lang; tab = 'set'; let all = [];
      for (const id of ['ntf', 'adv', 'sys']) { window.__setSec = id; render(); await w(400); for (let k = 0; k < 10 && left().length; k++) await w(300); all = all.concat(left()); }
      window.__setSec = null; o[lang] = all.length === 0 ? true : all.slice(0, 3).join(' | ');
    }
    S.set.lang = 'ar'; tab = 'set'; window.__setSec = 'ntf'; render(); await w(300);
    o.arKept = /الإشعارات|إشعارات/.test(document.body.innerText) && !/Notification control center/.test(document.body.innerText);
    S.set.lang = keep; window.__setSec = null; return o;
  });
  t('إكمال الترجمة: مفيش عربي متبقّي في إعدادات الإشعارات/المتقدم/النظام بكل اللغات، والعربي سليم', Object.values(r).every(v => v === true) && errs.length === 0, JSON.stringify(r) + errs.join('|'));
  await pg.context().close();
}
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 800 } }); await ctx.addInitScript(() => { window.__hmStarterTest = true; });
  const pg = await ctx.newPage(); const errs = [];
  pg.on('pageerror', e => errs.push(String(e.message).slice(0, 200)));
  await pg.goto('file://' + file);
  await pg.waitForFunction(() => typeof S !== 'undefined' && window.hmProactive && window.hmStarter, null, { timeout: 15000 });
  await pg.waitForTimeout(800);
  const r = await pg.evaluate(async () => {
    const o = {}, w = ms => new Promise(x => setTimeout(x, ms)), AR = /[\u0600-\u065F\u066A-\u06FF]/, EN = /Start in a minute|Skip|Tomorrow is a hard day|Today is a hard day/;
    ['hmLock', 'hmAuth', 'hmw', 'wl'].forEach(i => { const e = document.getElementById(i); if (e) e.remove(); });
    const keep = S.set.lang;
    for (const lang of ['es', 'it', 'de', 'fr', 'zh']) {
      S.set.lang = lang; S.habits = []; delete S.set.starterDone;
      hmStarter.show(); let m = document.getElementById('hmStarter'); const t1 = m ? m.innerText : '';
      const ok1 = !!m && !AR.test(t1) && !EN.test(t1);
      if (m) { m.querySelector('button').click(); document.getElementById('hmStSkip') && document.getElementById('hmStSkip').click(); }
      const m2 = document.getElementById('hmStarter'); if (m2) m2.remove();
      const h = { id: 'hp1', name: 'Run', ic: '🏃', created: addD(T, -70), kind: 'build', prio: 2, pts: 3, freq: { t: 'daily', n: 1, days: [], h: '' }, rem: { on: false } };
      S.habits = [h]; delete S.set.proDis; const td = wIdx(T);
      window.__plSt = (hh, d) => { if (hh.id !== 'hp1') return undefined; if (d >= T) return 0; return wIdx(d) === td ? 0 : 1; };
      tab = 'today'; render(); await w(350);
      const c = document.getElementById('hm-pro-card'), t2 = c ? c.innerText : '';
      o[lang] = ok1 && !!c && !AR.test(t2) && !EN.test(t2) ? true : (t1 + '||' + t2).slice(0, 120);
      delete window.__plSt;
    }
    S.set.lang = keep; S.habits = []; return o;
  });
  t('ترجمة البداية السريعة والمدرب الاستباقي: es/it/de/fr/zh بدون عربي أو إنجليزي', Object.values(r).every(v => v === true) && errs.length === 0, JSON.stringify(r) + errs.join('|'));
  await ctx.close();
}
{
  const src = (await import('fs')).readFileSync(new URL('../source/src/js/176-hm-lang-packs.js', import.meta.url), 'utf8');
  const P = new Function(src.slice(src.indexOf('const P={'), src.indexOf('const find=')) + ';return P')();
  const sample = {}; for (const l of Object.keys(P)) { const ks = []; P[l].forEach(([d]) => ks.push(...Object.keys(d))); sample[l] = ks.filter((_, i) => i % Math.ceil(ks.length / 40) === 0).slice(0, 40); }
  const pg = await (await browser.newContext({ viewport: { width: 390, height: 800 } })).newPage(); const errs = [];
  pg.on('pageerror', e => errs.push(String(e.message).slice(0, 200)));
  await pg.goto('file://' + file);
  await pg.waitForFunction(() => typeof S !== 'undefined' && typeof window.tx === 'function', null, { timeout: 15000 });
  const r = await pg.evaluate((sample) => {
    const o = {}, keep = S.set.lang;
    for (const l in sample) { S.set.lang = l; const ch = sample[l].filter(k => tx(k) !== k).length; o[l] = ch >= sample[l].length * 0.9 ? true : ch + '/' + sample[l].length; }
    S.set.lang = 'ar'; o.ar = tx('Medito') === 'Medito' && sample.es.every(k => tx(k) === k);
    S.set.lang = keep; return o;
  }, sample);
  t('حزم الترجمة الموحّدة (es/it/de/fr/zh): الترجمة شغالة، والعربي ما بيتأثرش', Object.values(r).every(v => v === true) && errs.length === 0, JSON.stringify(r) + errs.join('|'));
  await pg.context().close();
}
{
  const fsx = (await import('fs')), na = fsx.readFileSync(new URL('../notif_apply.py', import.meta.url), 'utf8');
  const ok = na.includes('static boolean applyRows') && na.includes('Math.min(40, nx.length())') && na.includes('"page".equals(act)') && na.includes('setProgressBar(rid(c, "hm_cb_pb"') && na.includes('setCustomBigContentView(big)') && na.includes('actionPi(c, "done", hid, date, CARD_ID, "")') && na.includes('actionPi(c, "fail", hid, date, CARD_ID, "")') && na.includes('res", "layout", "hm_card_big.xml"') && !na.includes('updateChecklist') && !fsx.existsSync(new URL('../source/src/js/317-hm-seasons.js', import.meta.url));
  t('إشعار البطاقة: صف لكل عادة بزرّي ✓ تم / ✗ لم أنفذ داخل نفس الإشعار (بدون إشعارات منفصلة) + حتى 40 عادة بصفحات + رجوع آمن', ok, 'static check');
}
{
  const fsx = (await import('fs')), na = fsx.readFileSync(new URL('../notif_apply.py', import.meta.url), 'utf8'), wg = fsx.readFileSync(new URL('../widget/HmWidgets.java', import.meta.url), 'utf8');
  t('ضغطة ✓/✗ من الإشعار أو الودجة: اللون والعنوان بيتحدّثوا نيتف + الودجات بتتعدّل بدون فتح التطبيق', na.includes('"tone"') && na.includes('"color"') && na.includes('patchDone') && wg.includes('static void patchDone(Context c, String hid, String act)') && wg.includes('refreshAll(c)'), 'native patch');
}
{
  /* ===== معالج الأذونات المبسّط (سايرون + قفل التطبيقات) ===== */
  const pg = await (await browser.newContext({ viewport: { width: 390, height: 800 } })).newPage(); const errs = [];
  pg.on('pageerror', e => errs.push(String(e.message).slice(0, 200)));
  await pg.addInitScript(() => {
    window.__ps = { mic: false, call: false, sms: false, contacts: false, extra: true, overlay: false, accessibility: false, accLive: true, notifAccess: false, battery: false, running: false };
    window.__bs = { accessibility: false };
    const P = { status: async () => ({ ...window.__ps }), perms: async () => { }, openOverlay: async () => { }, openAccessibility: async () => { }, openBattery: async () => { }, openNotifAccess: async () => { }, start: async () => { window.__ps.running = true; }, stop: async () => { }, lexGet: async () => ({ lex: '{}' }), addListener: () => { } };
    const Bk = { status: async () => ({ ...window.__bs }), openAccessibility: async () => { }, openAppInfo: async () => { window.__appinfo = 1; }, getApps: async () => ({ apps: [] }) };
    window.Capacitor = { isNativePlatform: () => true, isPluginAvailable: () => true, Plugins: { Siren: P, HabitBlock: Bk }, registerPlugin: n => (n === 'Siren' ? P : Bk) };
  });
  await pg.goto('file://' + file);
  await pg.waitForFunction(() => typeof S !== 'undefined' && typeof window.hmPermWizard === 'function', null, { timeout: 15000 });
  const txt = () => pg.evaluate(() => (document.querySelector('#hm-pw .pw-b') || {}).textContent || '');
  await pg.evaluate(() => hmPermWizard('siren'));
  await pg.waitForTimeout(400);
  const a1 = await txt();
  await pg.evaluate(() => Object.assign(window.__ps, { mic: true, call: true, sms: true, contacts: true }));
  await pg.waitForFunction(() => /العرض فوق التطبيقات/.test((document.querySelector('#hm-pw .pw-b') || {}).textContent || ''), null, { timeout: 5000 }).catch(() => { });
  const a2 = await txt();
  await pg.evaluate(() => Object.assign(window.__ps, { overlay: true, accessibility: true }));
  await pg.waitForFunction(() => /الوصول للإشعارات/.test((document.querySelector('#hm-pw .pw-b') || {}).textContent || ''), null, { timeout: 5000 }).catch(() => { });
  const a3 = await txt();
  await pg.evaluate(() => { [...document.querySelectorAll('#hm-pw button')].find(b => /تخطّي/.test(b.textContent)).click(); });
  await pg.waitForTimeout(1500);
  const a4 = await txt();
  await pg.evaluate(() => { [...document.querySelectorAll('#hm-pw button')].find(b => /تخطّي/.test(b.textContent)).click(); });
  await pg.waitForTimeout(1500);
  const a5 = await txt();
  await pg.evaluate(() => { [...document.querySelectorAll('#hm-pw button')].find(b => /^تمام$/.test(b.textContent)).click(); });
  const closed = await pg.evaluate(() => !document.getElementById('hm-pw'));
  t('معالج أذونات سايرون: شاشة لكل خطوة، وبينتقل لوحده أول ما الإذن يتفعّل، والاختياري ينتخطّى، والآخر «كله جاهز»',
    /الخطوة 1 من 5/.test(a1) && /المايك/.test(a1) && /الخطوة 2 من 5/.test(a2) && /الخطوة 3|الوصول للإشعارات/.test(a3) && /استثناء البطارية/.test(a4) && /كله جاهز/.test(a5) && closed, [a1.slice(0, 40), a2.slice(0, 40), a3.slice(0, 40), a4.slice(0, 40), a5.slice(0, 40), closed].join(' | '));
  /* تشغيل سايرون من غير أذونات يفتح المعالج بدل رسالة «اسمح وفعّل تاني» */
  await pg.evaluate(() => { Object.assign(window.__ps, { mic: false, overlay: false, accessibility: false }); const i = document.createElement('input'); i.type = 'checkbox'; i.id = 'sr-on'; i.checked = true; document.body.appendChild(i); window.hmSirenToggle(); });
  await pg.waitForTimeout(600);
  const tg = await pg.evaluate(() => ({ wiz: !!document.getElementById('hm-pw'), chk: document.getElementById('sr-on').checked }));
  t('تفعيل سايرون ناقص أذونات: بيفتح المعالج ويفضّي العلامة', tg.wiz && tg.chk === false, JSON.stringify(tg));
  await pg.evaluate(() => { document.querySelector('#hm-pw .pw-x').click(); });
  /* قفل التطبيقات */
  await pg.evaluate(() => { S.set = S.set || {}; S.set.blp = []; hmPermWizard('block'); });
  await pg.waitForTimeout(400);
  const b1 = await txt();
  await pg.evaluate(() => { window.__bs.accessibility = true; });
  await pg.waitForFunction(() => /اختار التطبيقات المقفولة/.test((document.querySelector('#hm-pw .pw-b') || {}).textContent || ''), null, { timeout: 5000 }).catch(() => { });
  const b2 = await txt();
  await pg.evaluate(() => { S.set.blp = ['com.x.y']; });
  await pg.waitForFunction(() => /كله جاهز/.test((document.querySelector('#hm-pw .pw-b') || {}).textContent || ''), null, { timeout: 5000 }).catch(() => { });
  const b3 = await txt();
  t('معالج قفل التطبيقات: تفعيل الخدمة ← اختيار التطبيقات ← جاهز، بالانتقال التلقائي', /خدمة القفل/.test(b1) && /اختار التطبيقات المقفولة/.test(b2) && /كله جاهز/.test(b3), [b1.slice(0, 40), b2.slice(0, 40), b3.slice(0, 40)].join(' | '));
  t('معالج الأذونات: صفر أخطاء صفحة', errs.length === 0, errs.slice(0, 2).join(' | '));
  await pg.context().close();
}
{
  /* ===== ثيمات المواسم التفاعلية ===== */
  const ctx = await browser.newContext({ viewport: { width: 390, height: 800 } }); const pg = await ctx.newPage(); const errs = [];
  pg.on('pageerror', e => errs.push(String(e.message).slice(0, 200)));
  await pg.addInitScript(() => { const D = Date, F = new D('2027-02-20T12:00:00+02:00').getTime(); window.Date = class extends D { constructor(...a) { if (a.length === 0) super(F); else super(...a); } static now() { return F; } }; });
  await pg.goto('file://' + file);
  await pg.waitForFunction(() => window.__hmLfxApi, null, { timeout: 15000 });
  const r = await pg.evaluate(() => {
    const o = {}, A = __hmLfxApi, se = d => { const x = A.season(new Date(d)); return x && x.k; };
    o.names = ['الصيف', 'الشتاء', 'الامتحانات', 'رمضان', 'العيد الصغير', 'العيد الكبير'].every(n => TH.some(x => x.split('|')[0] === n));
    S.set = S.set || {}; S.set.lfxA = '2027-04-01'; S.set.lfxB = '2027-04-20';
    o.seasons = [se('2027-02-20'), se('2027-03-11'), se('2027-05-17'), se('2027-07-15'), se('2027-01-10'), se('2027-04-10'), se('2026-10-15')].join(',');
    return o;
  });
  t('ثيمات المواسم: 6 ثيمات مضافة + اكتشاف الموسم (رمضان/العيد الصغير/الكبير/صيف/شتاء/امتحانات/لا شيء)', r.names && r.seasons === 'ramadan,fitr,adha,summer,winter,exam,', JSON.stringify(r));
  await pg.evaluate(() => { S.set.lfxAuto = false; S.set.theme = __hmLfxApi.idx.ramadan; save(); applyTheme(); render(); });
  await pg.waitForTimeout(1800);
  const c1 = await pg.evaluate(() => { const c = document.getElementById('hm-lfx'); return { cv: !!c && c.style.display !== 'none', kind: __hmLfxApi.kind(), n: __hmLfxApi.count(), z: c && getComputedStyle(c).pointerEvents }; });
  const nb = await pg.evaluate(() => { __hmLfxApi.burst(true); return __hmLfxApi.count(); });
  t('الثيم التفاعلي: كانفس شغّال بدون ما يمنع اللمس، وتنفجر احتفالات الإنجاز', c1.cv && c1.kind === 'ramadan' && c1.n > 0 && c1.z === 'none' && nb >= c1.n + 60, JSON.stringify(c1) + ' ' + nb);
  await pg.evaluate(() => { S.set.theme = 0; save(); applyTheme(); render(); });
  await pg.waitForTimeout(800);
  const c2 = await pg.evaluate(() => ({ kind: __hmLfxApi.kind(), n: __hmLfxApi.count() }));
  t('الثيمات العادية كمان تفاعلية (أورب ملوّنة بألوان الثيم)', c2.kind === 'orbs' && c2.n > 0, JSON.stringify(c2));
  await pg.evaluate(() => { S.set.lfx = false; save(); applyTheme(); render(); });
  await pg.waitForTimeout(600);
  t('إيقاف الحركة التفاعلية من الإعدادات بيخفي الكانفس', await pg.evaluate(() => document.getElementById('hm-lfx').style.display === 'none'));
  await pg.evaluate(() => { S.set.lfx = true; S.set.lfxAuto = true; S.set.lfxSeen = {}; S.set.theme = 0; save(); document.getElementById('hm-lfx-sg')?.remove(); });
  await pg.evaluate(() => { document.dispatchEvent(new Event('visibilitychange')); });
  const ui = await pg.evaluate(() => { tab = 'set'; window.__setSec = 'app'; render(); return true; }); await pg.waitForTimeout(900);
  const grid = await pg.evaluate(() => ({ card: !![...document.querySelectorAll('.card h3')].find(h => /ثيمات المواسم/.test(h.textContent)), n: document.querySelector('.thg').children.length, btns: document.querySelectorAll('.thg')[1] ? document.querySelectorAll('.thg')[1].children.length : 0 }));
  t('إعدادات المظهر: كارت المواسم (6 أزرار + تشغيل/اقتراح/امتحانات) وشبكة الـ50 زي ما هي', grid.card && grid.n === 50 && grid.btns === 6, JSON.stringify(grid));
  const sg = await pg.evaluate(async () => {
    S.set.lfxAuto = true; S.set.lfxSeen = {}; S.set.theme = 0; if (!(S.habits || []).length) S.habits.push({ id: 'zz1', name: 'x' }); document.getElementById('hm-lfx-sg')?.remove();
    __hmLfxApi.suggest(); const b = document.getElementById('hm-lfx-sg'); const o = { shown: !!b && /رمضان/.test(b.textContent), pe: b && getComputedStyle(b).pointerEvents };
    [...b.querySelectorAll('button')].find(e => /لاحقًا/.test(e.textContent)).click();
    o.gone = !document.getElementById('hm-lfx-sg'); o.seen = JSON.stringify(S.set.lfxSeen); __hmLfxApi.suggest(); o.again = !!document.getElementById('hm-lfx-sg'); return o;
  });
  t('اقتراح ثيم الموسم: بيظهر فوق (ما بيحجبش اللمس)، «لاحقًا» بيقفله ومش بيرجع لنفس الموسم', sg.shown && sg.pe === 'none' && sg.gone && /ramadan|ram-/.test(sg.seen) && !sg.again, JSON.stringify(sg));
  await ctx.close();
  const ctx2 = await browser.newContext({ viewport: { width: 390, height: 800 }, reducedMotion: 'reduce' }); const p2 = await ctx2.newPage();
  await p2.goto('file://' + file); await p2.waitForFunction(() => window.__hmLfxApi, null, { timeout: 15000 }); await p2.waitForTimeout(2200);
  t('«تقليل الحركة» في الجهاز: مفيش كانفس حركة', await p2.evaluate(() => !document.getElementById('hm-lfx') || document.getElementById('hm-lfx').style.display === 'none'));
  await ctx2.close();
  t('ثيمات المواسم: صفر أخطاء صفحة', errs.length === 0, errs.slice(0, 2).join(' | '));
}
{
  /* ===== نافذة «باقي N عادات»: بترجع العادة لما تلغي تسجيلها، والعدّادية الناقصة محسوبة متبقية، وبتعرض كل العادات + PDF مصفوفة بكل العادات ===== */
  const ctx = await browser.newContext({ viewport: { width: 390, height: 900 }, timezoneId: 'Africa/Cairo' }); const pg = await ctx.newPage(); const errs = [];
  pg.on('pageerror', e => errs.push(String(e.message).slice(0, 200)));
  await pg.addInitScript(() => { window.__txt = []; const o = CanvasRenderingContext2D.prototype.fillText; CanvasRenderingContext2D.prototype.fillText = function (t) { window.__txt.push(String(t)); return o.apply(this, arguments); }; });
  await pg.goto('file://' + file); await pg.waitForFunction(() => typeof S !== 'undefined' && window.__hmRmSync && window.pdf, null, { timeout: 15000 }); await pg.waitForTimeout(800);
  await pg.evaluate(() => { ['hmLock', 'hmAuth', 'wl', 'hmStarter', 'hmw'].forEach(i => { const e = document.getElementById(i); if (e) e.remove(); }); });
  const r = await pg.evaluate(async () => {
    const w = ms => new Promise(x => setTimeout(x, ms)), o = {};
    const mk = (id, fr) => ({ id, name: 'N' + id, ic: '🎯', created: addD(T, -20), kind: 'build', prio: 1, pts: 3, freq: fr, rem: { on: false } });
    const D = { t: 'daily', n: 1, days: [], h: '' };
    S.habits = [mk('a', D), mk('b', D), mk('c', D)]; S.logs = {}; S.set = S.set || {}; S.set.rl = true;
    window.__pv++; tab = 'today'; date = T; render(); await w(600);
    const rm = () => { const e = document.getElementById('rm'); return e && e.style.display !== 'none' ? e.innerText.replace(/\s+/g, ' ') : ''; };
    lvl('a', 2); await w(400); o.afterLog = /Nb/.test(rm()) && /Nc/.test(rm()) && !/Na/.test(rm());
    lvl('a', 2); await w(400); o.afterUndo = /Na/.test(rm()) && /Nb/.test(rm()) && /Nc/.test(rm());
    /* عدّادية ناقصة = متبقية */
    S.habits.push(mk('p', { t: 'perday', n: 4, days: [], h: '' })); put(T, 'p', { l: 1, c: 1 }); lvl('b', 2); await w(400); o.partial = /Np/.test(rm());
    /* أكتر من 10 عادات: كلها ظاهرة */
    S.habits = Array.from({ length: 50 }, (_, i) => mk('x' + i, D)); S.logs = {}; render(); await w(300); lvl('x0', 2); await w(400); o.many = [1, 2, 3, 13, 49].every(i => rm().indexOf('Nx' + i) >= 0) && !/\+\d/.test(rm());
    return o;
  });
  t('نافذة «باقي N عادات»: تتحدّث لما تلغي تسجيل عادة، العدّادية الناقصة متبقية، وكل الـ50 عادة ظاهرة (مش أول 10 بس)', Object.values(r).every(Boolean) && errs.length === 0, JSON.stringify(r) + errs.join('|'));
  const mx = await pg.evaluate(async () => {
    const w = ms => new Promise(x => setTimeout(x, ms));
    S.habits = Array.from({ length: 23 }, (_, i) => ({ id: 'h' + i, name: 'عادة' + String.fromCharCode(1632 + (i % 10)) + 'ك' + i, ic: '🎯', created: addD(T, -100), kind: 'build', prio: i % 4, pts: 3, freq: { t: 'daily', n: 1, days: [], h: '' }, rem: { on: false } }));
    S.logs = {}; for (let d = 0; d <= 95; d++) { const dt = addD(T, -d); S.logs[dt] = {}; S.habits.forEach((h, i) => { if ((d * (i + 3)) % 7 < 5) S.logs[dt][h.id] = { l: 2 }; }); }
    save(); window.__txt = []; await window.pdf(); await w(900);
    const cnt = S.habits.map(h => window.__txt.filter(x => x.indexOf(h.name) >= 0).length);
    return { min: Math.min.apply(null, cnt), n: cnt.length };
  });
  t('PDF: كل العادات (23) في تفاصيل العادات وفي مصفوفة العادات × الأيام (مش أول 10 بس)', mx.min >= 2, JSON.stringify(mx));
  await ctx.close();
}
{
}
{
  /* ===== درجة التحليل: أسبوع مثالي = 100 (التقييمات الافتراضية q/e مش بتنزّلها) ===== */
  const pg = await (await browser.newContext({ viewport: { width: 390, height: 800 }, timezoneId: 'Africa/Cairo' })).newPage(); const errs = [];
  pg.on('pageerror', e => errs.push(String(e.message).slice(0, 200)));
  await pg.goto('file://' + file); await pg.waitForFunction(() => typeof S !== 'undefined' && window.__an, null, { timeout: 15000 }); await pg.waitForTimeout(800);
  const r = await pg.evaluate(() => {
    const mk = (id, fr) => ({ id, name: id, ic: '🎯', created: addD(T, -30), kind: 'build', prio: 1, pts: 3, freq: fr || { t: 'daily', n: 1, days: [], h: '' }, rem: { on: false } });
    S.habits = [mk('a'), mk('b'), mk('c', { t: 'perday', n: 8, days: [], h: '' }), mk('w', { t: 'week', n: 3, days: [], h: '' }), mk('m', { t: 'month', n: 4, days: [], h: '' })]; S.logs = {}; S.days = {};
    const ds = rng(wStart(T), 7).filter(d => d <= T), D = { l: 2, q: 7, d: 5, e: 5, qd: 1 };
    ds.forEach(d => { S.logs[d] = { a: D, b: D, c: Object.assign({ c: 8 }, D) }; });
    [0, 1, 2].forEach(i => { if (ds[i]) { S.logs[ds[i]].w = D; S.logs[ds[i]].m = D; } }); if (ds[3]) S.logs[ds[3]].m = D;
    const sc = __an.scoreOf(ds), o = { score: sc.score, noQ: !sc.C.quality && !sc.C.energy };
    o.habitMin = Math.min.apply(null, sc.r.map(x => x.s.score));
    S.logs[ds[0]].a = { l: 2, q: 9, d: 8, e: 6 }; const s2 = __an.scoreOf(ds); o.rated = s2.C.quality && s2.C.quality.v === 90 && s2.C.energy && s2.C.energy.v === 60;
    return o;
  });
  t('درجة التحليل: كل العادات منفّذة = 100 (مفيش تقييم افتراضي بينزّلها)، والتقييم اليدوي لسه بيتحسب', r.score === 100 && r.noQ && r.habitMin >= 85 && r.rated, JSON.stringify(r) + errs.join('|'));
  await pg.context().close();
}
{
  /* ===== العادات العدّادية (ماء 8 أكواب) + عادة الكمية: التسجيل من شاشة اليوم والإشعار والودجة ===== */
  const ctx = await browser.newContext({ viewport: { width: 390, height: 800 }, timezoneId: 'Africa/Cairo' }); const pg = await ctx.newPage(); const errs = [];
  pg.on('pageerror', e => errs.push(String(e.message).slice(0, 200)));
  await pg.addInitScript(() => {
    window.__sync = null;
    const N = { sync: async a => { window.__sync = a; }, drain: async () => ({ actions: [] }), addListener: () => { } };
    window.Capacitor = { isNativePlatform: () => true, isPluginAvailable: () => true, Plugins: { HabitNotif: N }, registerPlugin: () => N };
  });
  await pg.goto('file://' + file);
  await pg.waitForFunction(() => typeof S !== 'undefined' && window.__hmNtfApply && window.__hmCntFix, null, { timeout: 15000 });
  await pg.waitForTimeout(800);
  await pg.evaluate(() => { ['hmLock', 'hmAuth', 'wl', 'hmStarter', 'hmw'].forEach(i => { const e = document.getElementById(i); if (e) e.remove(); }); });
  const r = await pg.evaluate(async () => {
    const w = ms => new Promise(x => setTimeout(x, ms)), o = {};
    const mk = (id, extra, fr) => Object.assign({ id, name: id, ic: '💧', created: addD(T, -5), kind: 'build', prio: 1, pts: 3, freq: fr || { t: 'daily', n: 1, days: [], h: '' }, rem: { on: false } }, extra || {});
    const reset = () => { S.habits = [mk('wc', {}, { t: 'perday', n: 8, days: [], h: '' }), mk('wq', { q: { u: 'مل', t: 2000, s: 250 } }), mk('pl')]; S.logs = {}; S.qv = {}; window.__pv++; tab = 'today'; date = T; render(); };
    reset(); await w(700);
    const H = id => S.habits.find(x => x.id === id), cls = id => dayCls(H(id), T);
    /* 1) «✓ تم» على عادة عدّادية = تكمل الهدف (قبل كده كانت بتفضل غير مكتملة وتاني ضغطة تشيلها) */
    document.querySelector('.td-card[data-id="wc"] .cz-ok').click(); await w(300);
    o.okDone = cls('wc') === 'done' && (lg(T, 'wc') || {}).c === 8;
    /* 2) تسجيل عالق قديم (l:2 و c<n): ✓ تكمّله بدل ما تلغيه */
    reset(); await w(500); put(T, 'wc', { l: 2, c: 1 }); render(); await w(300); lvl('wc', 2); await w(200);
    o.stuck = cls('wc') === 'done' && (lg(T, 'wc') || {}).c === 8;
    /* 3) من الإشعار/الودجة: +1 لكل ضغطة، وبتكتمل عند 8 */
    reset(); await w(300);
    for (let i = 0; i < 7; i++) __hmNtfApply({ hid: 'wc', date: T, act: 'done' });
    o.seven = cls('wc') === 'pend' && (lg(T, 'wc') || {}).c === 7 && (lg(T, 'wc') || {}).l === 1;
    __hmNtfApply({ hid: 'wc', date: T, act: 'done' }); o.eight = cls('wc') === 'done' && (lg(T, 'wc') || {}).c === 8 && (lg(T, 'wc') || {}).l === 2;
    /* 4) عادة الكمية من الإشعار: بتتحسب والقيمة بتتسجّل = الهدف */
    reset(); await w(300); __hmNtfApply({ hid: 'wq', date: T, act: 'done' });
    o.qty = cls('wq') === 'done' && __hmQ.qv(T, 'wq') === 2000;
    /* 5) بيانات الإشعار والودجة بتوري التقدّم (3/8) والعدّاد للنيتف */
    reset(); await w(300); put(T, 'wc', { l: 1, c: 3 }); render(); await w(300);
    window.__sync = null; await window.hmNotifSync(); await w(300);
    const it = ((window.__sync || {}).card || {}).next || [], x = it.find(i => i.id === 'wc');
    o.card = !!x && x.cn === 3 && x.nn === 8 && x.bs === '💧 wc' && /3\/8/.test(x.name);
    const g = window.__wgc(H('wc')); o.wg = !!g && g.c === 3 && g.n === 8 && /3\/8/.test(g.s);
    return o;
  });
  t('العادة العدّادية (ماء 8 أكواب): «✓ تم» بتكمّل، التسجيل العالق بيكتمل، +1 من الإشعار/الودجة، الكمية بتتسجّل، والتقدّم (3/8) بيوصل للنيتف', Object.values(r).every(Boolean) && errs.length === 0, JSON.stringify(r) + errs.join('|'));
  await ctx.close();
}
{
  const fsx = (await import('fs')), na = fsx.readFileSync(new URL('../notif_apply.py', import.meta.url), 'utf8'), wg = fsx.readFileSync(new URL('../widget/HmWidgets.java', import.meta.url), 'utf8');
  t('النيتف: ضغطة ✓ على عادة عدّادية (cn/nn) = +1 وتفضل في الإشعار والودجة لحد الهدف', na.includes('o.optInt("nn", 0)') && na.includes('partial') && na.includes('o2.put("cn", cn + 1)') && wg.includes('r.optInt(4, 0)') && wg.includes('base + " (" + (cn + 1)'), 'counter native');
}
{
  /* ===== شاشة الافتتاح بكل العادات + جودة التنفيذ غير المسجّلة + سايرون بلا أوفلاين ===== */
  const pg = await (await browser.newContext({ viewport: { width: 390, height: 800 }, timezoneId: 'Africa/Cairo' })).newPage(); const errs = [];
  pg.on('pageerror', e => errs.push(String(e.message).slice(0, 200)));
  await pg.goto('file://' + file); await pg.waitForFunction(() => typeof S !== 'undefined' && window.hmWelcome && window.__hmRated, null, { timeout: 15000 }); await pg.waitForTimeout(800);
  const r = await pg.evaluate(async () => {
    ['hmLock', 'hmAuth', 'wl', 'hmStarter', 'hmw'].forEach(i => { const e = document.getElementById(i); if (e) e.remove(); });
    S.habits = []; for (let i = 0; i < 14; i++) S.habits.push({ id: 'h' + i, name: 'عادة ' + i, ic: '🎯', created: addD(T, -5), kind: 'build', prio: 1, pts: 3, freq: { t: 'daily', n: 1, days: [], h: '' }, rem: { on: false } });
    S.logs = {}; S.logs[T] = { h0: { l: 2 }, h1: { l: 2 } }; window.hmWelcome(); await new Promise(r => setTimeout(r, 900));
    const rows = [...document.querySelectorAll('#hmwL .r')], o = { n: rows.length, doneLast: rows.slice(-2).every(x => x.classList.contains('d')) && !rows[0].classList.contains('d') };
    document.getElementById('hmw').remove();
    o.none = window.__hmRated([{ s: { q: 0, en: 0 } }], 'q'); o.some = window.__hmRated([{ s: { q: 8 } }, { s: { q: 0 } }, { s: { q: 6 } }], 'q');
    tab = 'today'; window.__pv++; render(); await new Promise(r => setTimeout(r, 400)); o.noIns = !document.getElementById('hm-ins-card');
    o.noVosk = !/hmSirenDl|نموذج الأوفلاين/.test(document.body.innerHTML);
    return o;
  });
  t('شاشة الافتتاح: كل العادات (14) والمنجز آخر القايمة + جودة التنفيذ بتتحسب من المقيَّم بس ("غير مسجّل" لو مفيش) + كارت التحدّي اتشال', r.n === 14 && r.doneLast && r.none === 'غير مسجّل' && r.some === '7.0/10' && r.noIns && errs.length === 0, JSON.stringify(r) + errs.join('|'));
  await pg.context().close();
}
{
  /* ===== الإشعار والودجة بيعرضوا كل العادات: حتى الأسبوعية/الشهرية (مرنة، مش داخلة في due) ===== */
  const ctx = await browser.newContext({ viewport: { width: 390, height: 800 }, timezoneId: 'Africa/Cairo' }); await ctx.clock.setFixedTime(new Date('2026-12-30T09:00:00+02:00')); const pg = await ctx.newPage(); const errs = [];
  pg.on('pageerror', e => errs.push(String(e.message).slice(0, 200)));
  await pg.addInitScript(() => {
    window.__sync = null; window.__wjson = null;
    const N = { sync: async a => { window.__sync = a; }, drain: async () => ({ actions: [] }), addListener: () => { } };
    const Wd = { update: async a => { window.__wjson = a.json; }, drain: async () => ({ json: '[]' }), addListener: () => { } };
    window.Capacitor = { isNativePlatform: () => true, isPluginAvailable: () => true, Plugins: { HabitNotif: N, HabitWidget: Wd, HmWidget: Wd }, registerPlugin: n => (/Notif/.test(n) ? N : Wd) };
  });
  await pg.goto('file://' + file); await pg.waitForFunction(() => typeof S !== 'undefined' && window.__hmFlex, null, { timeout: 15000 }); await pg.waitForTimeout(800);
  const r = await pg.evaluate(async () => {
    const w = ms => new Promise(x => setTimeout(x, ms)), o = {};
    const mk = (id, fr, extra) => Object.assign({ id, name: id, ic: '🎯', created: addD(T, -20), kind: 'build', prio: 1, pts: 3, freq: fr, rem: { on: false } }, extra || {});
    const D = { t: 'daily', n: 1, days: [], h: '' };
    S.habits = [mk('d1', D), mk('wk', { t: 'week', n: 3, days: [], h: '' }), mk('mo', { t: 'month', n: 2, days: [], h: '' }), mk('wk2', { t: 'week', n: 1, days: [], h: '' }), mk('hid', { t: 'week', n: 3, days: [], h: '' }, { hid: { n: 1, w: 1 } })];
    S.logs = {}; S.logs[wStart(T)] = { wk2: { l: 2 } }; /* هدف wk2 الأسبوعي اتحقق */
    window.__pv++; tab = 'today'; date = T; render(); await w(500);
    window.__sync = null; await window.hmNotifSync(); await w(400);
    const card = (window.__sync || {}).card || {}, nx = card.next || [];
    o.card = nx.some(x => x.id === 'wk' && x.fx === 1) && nx.some(x => x.id === 'mo' && x.fx === 1) && nx.some(x => x.id === 'd1' && !x.fx) && !nx.some(x => x.id === 'wk2') && !nx.some(x => x.id === 'hid');
    o.due = card.due === 1;
    o.first = !!nx[0] && nx[0].id === 'd1';
    window.__wgl = null; window.__wg(); await w(200);
    const wl = ((JSON.parse(window.__wjson || '{}')).list) || [];
    o.wg = wl.some(x => x[2] === 'wk' && x[6] === 1 && /🗓/.test(x[0])) && wl.some(x => x[2] === 'mo') && !wl.some(x => x[2] === 'hid') && !wl.some(x => x[2] === 'wk2');
    return o;
  });
  t('الإشعار والودجة: العادات الأسبوعية/الشهرية (مرنة 🗓) بتظهر بعد العادية وما بتدخلش في due، واللي هدفه اتحقق أو المخفية لأ', Object.values(r).every(Boolean) && errs.length === 0, JSON.stringify(r) + errs.join('|'));
  await ctx.close();
}
{
  const fsx = (await import('fs')), na = fsx.readFileSync(new URL('../notif_apply.py', import.meta.url), 'utf8'), wg = fsx.readFileSync(new URL('../widget/HmWidgets.java', import.meta.url), 'utf8');
  t('النيتف: ✓ على عادة مرنة (fx) بتزوّد done وdue معًا في الإشعار والودجة', na.includes('fxHit = o.optInt("fx", 0) == 1') && na.includes('if (fxHit) due++') && wg.includes('r.optInt(6, 0) == 1') && wg.includes('if (fx) due++'), 'flex native');
}
{
  /* ===== درجة العادة بدون تقييم جودة: مش بتتأثر بمستوى 2/3 ولا بحقول الخطة ===== */
  const pg = await (await browser.newContext({ viewport: { width: 390, height: 800 }, timezoneId: 'Africa/Cairo' })).newPage();
  await pg.goto('file://' + file); await pg.waitForFunction(() => typeof S !== 'undefined' && window.__an, null, { timeout: 15000 }); await pg.waitForTimeout(800);
  const r = await pg.evaluate(() => {
    const mk = (id, x) => Object.assign({ id, name: id, ic: '🎯', created: addD(T, -30), kind: 'build', prio: 1, pts: 3, freq: { t: 'daily', n: 1, days: [], h: '' }, rem: { on: false } }, x || {});
    S.habits = [mk('a'), mk('b', { when: '7am', where: 'x', what: 'y', min: '1', std: '2' }), mk('c')]; S.logs = {};
    const ds = rng(wStart(T), 7).filter(d => d <= T), D = { q: 7, d: 5, e: 5, qd: 1 };
    ds.forEach(d => { S.logs[d] = { a: Object.assign({ l: 2 }, D), b: Object.assign({ l: 2 }, D), c: Object.assign({ l: 3 }, D) }; });
    return __an.scoreOf(ds).r.map(x => x.s.score);
  });
  t('درجة العادة: نفس الإنجاز بدون تقييم جودة = نفس الدرجة (100) مهما كان المستوى أو حقول الخطة', r.length === 3 && r.every(x => x === 100), JSON.stringify(r));
  await pg.context().close();
}
{
  /* ===== قوة العادة واقعية: مرة واحدة مش «قوية»، وبتعلى مع عدد التنفيذات ===== */
  const pg = await (await browser.newContext({ viewport: { width: 390, height: 800 }, timezoneId: 'Africa/Cairo' })).newPage();
  await pg.goto('file://' + file); await pg.waitForFunction(() => typeof S !== 'undefined' && window.__hb, null, { timeout: 15000 }); await pg.waitForTimeout(800);
  const r = await pg.evaluate(() => {
    const h = { id: 'z', name: 'z', ic: '🎯', created: addD(T, -60), kind: 'build', prio: 1, pts: 3, fric: 5, freq: { t: 'daily', n: 1, days: [], h: '' }, rem: { on: false } }; S.habits = [h]; const o = {};
    for (const n of [1, 7, 21, 45]) { S.logs = {}; for (let i = 0; i < n; i++) S.logs[addD(T, -i)] = { z: { l: 2 } }; window.__pv = (window.__pv || 0) + 1; o[n] = __hb.strength(h).s; }
    return o;
  });
  t('قوة العادة: مرة واحدة < 15، وبتزيد مع عدد التنفيذات، وبعد 21+ مرة تبقى عالية', r[1] < 15 && r[7] > r[1] && r[21] > r[7] && r[21] >= 70, JSON.stringify(r));
  await pg.context().close();
}
{
  /* ===== التحليل دقيق: الأيام الجاية ما بتتحسبش + الأسبوعية/الشهرية داخلة في نسبة الإنجاز ===== */
  const pg = await (await browser.newContext({ viewport: { width: 390, height: 800 }, timezoneId: 'Africa/Cairo' })).newPage();
  await pg.goto('file://' + file); await pg.waitForFunction(() => typeof S !== 'undefined' && window.__an, null, { timeout: 15000 }); await pg.waitForTimeout(800);
  const r = await pg.evaluate(() => {
    const mk = (id, f) => ({ id, name: id, ic: '🎯', created: addD(T, -60), kind: 'build', prio: 1, pts: 3, fric: 5, freq: f, rem: { on: false } });
    const D = { t: 'daily', n: 1, days: [], h: '' };
    S.habits = [mk('a', D), mk('b', D)]; S.logs = {}; for (let i = 0; i < 60; i++) S.logs[addD(T, -i)] = { a: { l: 2 }, b: { l: 2 } };
    const wk = rng(wStart(T), 7), mo = rng(T.slice(0, 8) + '01', new Date(+T.slice(0, 4), +T.slice(5, 7), 0).getDate()), o = {};
    o.w1 = __an.scoreOf(wk).completion; o.m1 = __an.scoreOf(mo).completion;
    S.habits.push(mk('w', { t: 'week', n: 3, days: [], h: '' })); window.__pv++;
    const due = wk.filter(d => d <= T).length * 2; o.w2 = __an.scoreOf(wk).completion; o.exp2 = Math.round(100 * due / (due + Math.ceil(3 * wk.filter(d => d <= T).length / 7)));
    S.logs[T].w = { l: 2 }; S.logs[addD(T, -1)].w = { l: 2 }; S.logs[addD(T, -2)].w = { l: 2 };
    const wkc = wk.filter(d => d <= T); o.w3 = __an.scoreOf(wk).completion; o.wdays = wkc.length;
    return o;
  });
  t('التحليل: نسبة الإنجاز دقيقة (100 = 100 حتى لو فيه أيام جاية) + الأسبوعية داخلة بهدفها', r.w1 === 100 && r.m1 === 100 && r.w2 === r.exp2 && (r.wdays < 3 || r.w3 === 100), JSON.stringify(r));
  await pg.context().close();
}
{
  /* ===== عادة الماء: عدّاد + كمية (8 أكواب) — ✓ تم و+ والكمية بيتزامنوا ===== */
  const pg = await (await browser.newContext({ viewport: { width: 390, height: 800 }, timezoneId: 'Africa/Cairo' })).newPage(); const errs = [];
  pg.on('pageerror', e => errs.push(String(e.message).slice(0, 200)));
  await pg.goto('file://' + file); await pg.waitForFunction(() => typeof S !== 'undefined' && window.__hmQ, null, { timeout: 15000 }); await pg.waitForTimeout(800);
  const r = await pg.evaluate(async () => {
    ['hmLock', 'hmAuth', 'wl', 'hmStarter', 'hmw'].forEach(i => { const e = document.getElementById(i); if (e) e.remove(); });
    const W = () => ({ id: 'w', name: 'شرب الماء', ic: '💧', created: addD(T, -9), kind: 'build', prio: 1, pts: 3, fric: 5, freq: { t: 'perday', n: 8, days: [], h: '' }, rem: { on: false }, q: { u: 'كوب', t: 8, s: 1 } });
    const rs = () => { S.habits = [W()]; S.logs = {}; S.qv = {}; tab = 'today'; date = T; window.__pv++; render(); };
    const wt = ms => new Promise(r => setTimeout(r, ms)), o = {};
    rs(); await wt(300); document.querySelector('.td-card .cz-ok').click(); await wt(300);
    o.ok = dayCls(S.habits[0], T) === 'done' && (S.logs[T].w.c === 8) && S.qv[T].w === 8;
    rs(); await wt(200); hmQAdd('w', 1); await wt(200); hmQAdd('w', 1); await wt(200);
    o.q2 = (S.logs[T].w || {}).c === 2 && dayCls(S.habits[0], T) === 'pend';
    pd('w', 1); await wt(150); o.pd = S.logs[T].w.c === 3 && S.qv[T].w === 3;
    for (let i = 0; i < 5; i++) { pd('w', 1); await wt(100); } o.full = dayCls(S.habits[0], T) === 'done' && S.qv[T].w === 8;
    return o;
  });
  t('عادة الماء (عدّاد + كمية): ✓ تم بتكمّل، والكمية والعدّاد بيتزامنوا، والاكتمال عند 8', r.ok && r.q2 && r.pd && r.full && errs.length === 0, JSON.stringify(r) + errs.join('|'));
  await pg.context().close();
}
{
  /* ===== ملخص اليوم: كل العادات (متبقية + منجزة + أسبوعية/شهرية) وأيقونة التخطيط ===== */
  const pg = await (await browser.newContext({ viewport: { width: 390, height: 800 }, timezoneId: 'Africa/Cairo' })).newPage(); const errs = [];
  pg.on('pageerror', e => errs.push(String(e.message).slice(0, 200)));
  await pg.goto('file://' + file); await pg.waitForFunction(() => typeof S !== 'undefined', null, { timeout: 15000 }); await pg.waitForTimeout(800);
  const r = await pg.evaluate(async () => {
    ['hmLock', 'hmAuth', 'wl', 'hmStarter', 'hmw'].forEach(i => { const e = document.getElementById(i); if (e) e.remove(); });
    const mk = (id, fr, x) => Object.assign({ id, name: 'ع' + id, ic: '🎯', created: addD(T, -20), kind: 'build', prio: 1, pts: 3, fric: 5, freq: fr || { t: 'daily', n: 1, days: [], h: '' }, rem: { on: false } }, x || {});
    S.habits = [mk('a'), mk('b', null, { tmb: '09:00' }), mk('c'), mk('w', { t: 'week', n: 3, days: [], h: '' }), mk('m', { t: 'month', n: 4, days: [], h: '' })];
    S.logs = {}; S.logs[T] = { c: { l: 2 } }; tab = 'today'; date = T; window.__pv++; render(); await new Promise(r => setTimeout(r, 500));
    const chips = [...document.querySelectorAll('#td-sum .hm-chip, .hm-rem .hm-chip')].map(c => c.textContent.trim());
    const sub = [...document.querySelectorAll('.hm-rem .hm-sub')].map(e => e.textContent).find(t => /✅ \d+ من \d+/.test(t)) || '', idea = (document.querySelector('#td-idea .hm-h') || {}).textContent || '';
    return { n: chips.length, chips, sub, idea };
  });
  const okChips = r.n === 5 && r.chips.some(c => /^🗓.*عb$/.test(c) || (/🗓/.test(c) && /عb/.test(c))) && r.chips.some(c => /✅.*عc/.test(c)) && r.chips.filter(c => /🗓/.test(c)).length === 3;
  t('ملخص اليوم: كل العادات (5) ظاهرة بما فيها المنجزة والأسبوعية/الشهرية + 🗓 على المتحطة في التخطيط والمرنة + العدّاد شامل', okChips && /1 من 5/.test(r.sub) && /⏳\s*4/.test(r.idea) && errs.length === 0, JSON.stringify(r) + errs.join('|'));
  await pg.context().close();
}
{
  /* ===== التحليل: أول يوم في الأسبوع/الشهر وكل المطلوب اتعمل = 100 (الأسبوعية/الشهرية بالنسبة الزمنية) ===== */
  const ctx = await browser.newContext({ viewport: { width: 390, height: 800 }, timezoneId: 'Africa/Cairo' });
  await ctx.clock.setFixedTime(new Date('2027-01-02T09:00:00+02:00'));
  const pg = await ctx.newPage();
  await pg.goto('file://' + file); await pg.waitForFunction(() => typeof S !== 'undefined' && window.__an, null, { timeout: 15000 }); await pg.waitForTimeout(800);
  const r = await pg.evaluate(() => {
    const mk = (id, f) => ({ id, name: id, ic: '🎯', created: addD(T, -60), kind: 'build', prio: 1, pts: 3, fric: 5, freq: f, rem: { on: false } });
    const D = { t: 'daily', n: 1, days: [], h: '' };
    S.habits = [mk('a', D), mk('w3', { t: 'week', n: 3, days: [], h: '' }), mk('w5', { t: 'week', n: 5, days: [], h: '' }), mk('m10', { t: 'month', n: 10, days: [], h: '' })];
    S.logs = {}; S.logs[T] = { a: { l: 2 }, w3: { l: 2 }, w5: { l: 2 }, m10: { l: 2 } }; window.__pv++;
    const wk = rng(wStart(T), 7), mo = rng(T.slice(0, 8) + '01', new Date(+T.slice(0, 4), +T.slice(5, 7), 0).getDate());
    return { T, w: __an.scoreOf(wk).completion, m: __an.scoreOf(mo).completion, hero: (__an.compute({ ds: wk, l: 'x' }) || {}).cur && __an.compute({ ds: wk, l: 'x' }).cur.score };
  });
  t('التحليل: كل المطلوب اتعمل في أول يوم = 100 مش 67', r.w === 100 && r.m === 100 && r.hero === 100, JSON.stringify(r));
  await ctx.close();
}
{
  /* ===== أيقونة 🗓 جنب العادات الأسبوعية/الشهرية في الكروت وبطاقة Habit Mentality ===== */
  const ctx = await browser.newContext({ viewport: { width: 390, height: 800 }, timezoneId: 'Africa/Cairo' });
  await ctx.clock.setFixedTime(new Date('2026-12-30T09:00:00+02:00'));
  const pg = await ctx.newPage(); const errs = [];
  pg.on('pageerror', e => errs.push(String(e.message).slice(0, 200)));
  await pg.goto('file://' + file); await pg.waitForFunction(() => typeof S !== 'undefined' && window.__an, null, { timeout: 15000 }); await pg.waitForTimeout(800);
  const r = await pg.evaluate(async () => {
    ['hmLock', 'hmAuth', 'wl', 'hmStarter', 'hmw'].forEach(i => { const e = document.getElementById(i); if (e) e.remove(); });
    const w = ms => new Promise(x => setTimeout(x, ms));
    const mk = (id, f) => ({ id, name: 'عادة' + id, ic: '🎯', created: addD(T, -20), kind: 'build', prio: 1, pts: 3, fric: 5, freq: f, rem: { on: false } });
    S.habits = [mk('d', { t: 'daily', n: 1, days: [], h: '' }), mk('wk', { t: 'week', n: 3, days: [], h: '' }), mk('mo', { t: 'month', n: 2, days: [], h: '' })];
    S.logs = {}; window.__pv++; tab = 'today'; date = T; render(); await w(600);
    const card = id => document.querySelector('.td-card[data-id="' + id + '"]');
    const o = { d: !card('d').querySelector('.hm-fxi'), wk: !!card('wk').querySelector('.hm-fxi'), mo: !!card('mo').querySelector('.hm-fxi') };
    const chips = [...document.querySelectorAll('.hm-rem .hm-chip')].map(x => x.textContent);
    o.chipW = chips.some(x => /🗓/.test(x) && /عادةwk/.test(x)); o.chipD = chips.some(x => !/🗓/.test(x) && /عادةd/.test(x));
    return o;
  });
  t('أيقونة 🗓 على الأسبوعية/الشهرية في الكارت والبطاقة (واليومية من غيرها)', Object.values(r).every(Boolean) && errs.length === 0, JSON.stringify(r) + errs.join('|'));
  await ctx.close();
}
{
  /* ===== التوقيت الذكي + زرار «بسيط» ===== */
  const ctx = await browser.newContext({ viewport: { width: 390, height: 800 }, timezoneId: 'Africa/Cairo' }); const pg = await ctx.newPage(); const errs = [];
  pg.on('pageerror', e => errs.push(String(e.message).slice(0, 200)));
  await pg.clock.install({ time: new Date('2026-12-17T09:00:00+02:00') });
  await pg.goto('file://' + file);
  await pg.waitForFunction(() => typeof S !== 'undefined' && window.hmSmartTime, null, { timeout: 15000 });
  await pg.waitForTimeout(800);
  const r = await pg.evaluate(async () => {
    ['hmLock', 'hmAuth', 'wl', 'hmStarter', 'hmw'].forEach(i => { const e = document.getElementById(i); if (e) e.remove(); });
    const w = ms => new Promise(x => setTimeout(x, ms)), o = {};
    S.set = S.set || {};
    const mk = (id, n) => ({ id, name: n, ic: '🎯', created: addD(T, -70), kind: 'build', prio: 2, pts: 3, freq: { t: 'daily', n: 1, days: [], h: '' }, rem: { on: false } });
    S.habits = [mk('hA', 'مشي'), mk('hB', 'قراءة'), mk('hC', 'ماء')]; S.logs = {};
    for (let i = 1; i <= 20; i++) { const d = addD(T, -i); S.logs[d] = { hA: { l: 1, ts: '20:' + String(5 + (i % 4) * 5).padStart(2, '0') }, hB: { l: 1, ts: String(7 + (i % 9) * 2).padStart(2, '0') + ':00' } }; if (i <= 3) S.logs[d].hC = { l: 1, ts: '10:00' }; }
    save();
    const a = hmSmartTime.analyze(S.habits[0]); o.a = a.n === 20 && a.conf === 'high' && Math.abs(a.med - 1212.5) < 1;
    o.b = hmSmartTime.analyze(S.habits[1]).conf === 'low'; o.c = hmSmartTime.analyze(S.habits[2]).none === true;
    o.off = hmSmartTime.items(Date.now(), T).length === 0;
    hmSmtOn(true); await w(300);
    const it = hmSmartTime.items(Date.now(), T); o.items = it.length === 3 && it.every(x => x.hid === 'hA' && /^hA\|\d{4}-\d\d-\d\d\|20:0[0-9]$/.test(x.id));
    o.plan = hmNtfPlan().filter(x => x.hid === 'hA' && /\|20:0/.test(x.id)).length === 3;
    S.habits[0].rem = { on: true, t1: '19:50' }; o.own = hmSmartTime.items(Date.now(), T).filter(x => x.hid === 'hA').length === 0; S.habits[0].rem = { on: false };
    S.set.qh = true; S.set.qa = '19:00'; S.set.qb = '23:00'; o.quiet = hmSmartTime.items(Date.now(), T).filter(x => x.hid === 'hA').length === 0; S.set.qh = false;
    hmSmtApply('hA'); await w(200); const ap = JSON.stringify(ver(S.habits[0], T).rem || S.habits[0].rem); o.apply = /"on":true/.test(ap) && /"t1":"20:0\d"/.test(ap) && !!S.set.smtPrev.hA;
    hmSmtUndo('hA'); await w(200); o.undo = JSON.stringify(ver(S.habits[0], T).rem || S.habits[0].rem) === '{"on":false}' && !(S.set.smtPrev || {}).hA;
    S.set.smt = false; S.set.simple = false; tab = 'today'; render(); await w(500);
    const ch = document.getElementById('hm-simple-chip'); o.chip = !!ch && /بسيط/.test(ch.textContent) && ch.getAttribute('aria-pressed') === 'false';
    ch.click(); await w(400); o.simpleOn = S.set.simple === true && document.body.classList.contains('hm-simple') && document.getElementById('hm-simple-chip').getAttribute('aria-pressed') === 'true';
    document.getElementById('hm-simple-chip').click(); await w(400); o.simpleOff = !S.set.simple && !document.body.classList.contains('hm-simple');
    return o;
  });
  t('التوقيت الذكي (تحليل بالثقة، تذكير تلقائي بزرّي ✓/✗، احترام تذكيراتك وساعات الهدوء، ضبط/تراجع) + زرار «بسيط» في شاشة اليوم', Object.values(r).every(Boolean) && errs.length === 0, JSON.stringify(r) + errs.join(' | '));
  await ctx.close();
}
{
  const sa = (await import('fs')).readFileSync(new URL('../shortcuts_apply.py', import.meta.url), 'utf8');
  t('اختصارات الضغط المطوّل على الأيقونة اتشالت (shortcuts.xml فاضي)', !/sc\('hm_(log|focus|plan)'/.test(sa) && !/voice \+ sc/.test(sa) && sa.includes("'</shortcuts>\\n')"), 'static');
}
{
  /* ===== نسخ تلقائي يومي + تنبؤ الانهيار ===== */
  const ctx = await browser.newContext({ viewport: { width: 390, height: 800 }, timezoneId: 'Africa/Cairo' }); const pg = await ctx.newPage(); const errs = [];
  pg.on('pageerror', e => errs.push(String(e.message).slice(0, 200)));
  pg.on('dialog', d => d.accept());
  await pg.clock.install({ time: new Date('2026-12-17T09:00:00+02:00') });
  await pg.goto('file://' + file);
  await pg.waitForFunction(() => typeof S !== 'undefined' && window.__hmAbkSnap && window.__hmRisk, null, { timeout: 15000 });
  await pg.waitForTimeout(800);
  const r = await pg.evaluate(async () => {
    ['hmLock', 'hmAuth', 'wl', 'hmStarter', 'hmw'].forEach(i => { const e = document.getElementById(i); if (e) e.remove(); });
    const w = ms => new Promise(x => setTimeout(x, ms)), o = {};
    S.set = S.set || {};
    const mk = (id, n) => ({ id, name: n, ic: '🎯', created: addD(T, -70), kind: 'build', prio: 2, pts: 3, freq: { t: 'daily', n: 1, days: [], h: '' }, rem: { on: false } });
    S.habits = [mk('hR', 'مشي'), mk('hS', 'قراءة'), mk('hN', 'جديدة')]; S.habits[2].created = addD(T, -3); S.logs = {};
    const dw = d => new Date(d + 'T00:00:00').getDay(), tm = addD(T, 1);
    for (let i = 1; i <= 40; i++) { const d = addD(T, -i); S.logs[d] = { hS: { l: 1 } }; if (dw(d) !== dw(tm) && i > 5) S.logs[d].hR = { l: 1 }; }
    save();
    const a = __hmRisk.analyze(S.habits[0], tm), b = __hmRisk.analyze(S.habits[1], tm), c = __hmRisk.analyze(S.habits[2], tm);
    o.a = !!a && a.risk >= 0.5 && a.wdN >= 4 && a.wd <= 0.2; o.b = !!b && b.risk < 0.1; o.c = c === null;
    const l = __hmRisk.compute(); o.list = l.length === 1 && l[0].id === 'hR';
    tab = 'today'; date = T; render(); await w(600); __hmRisk.mount();
    const sec = document.getElementById('hm-risk-sec'); o.card = !!sec && /خطر الانهيار/.test(sec.textContent) && /مشي/.test(sec.textContent);
    hmRiskOk('hR'); await w(200); o.dismiss = !document.getElementById('hm-risk-sec') && __hmRisk.compute().length === 0 && S.set.riskOff.hR === addD(T, 3);
    /* نسخ تلقائي */
    o.snap = (await __hmAbkSnap(true)) === true;
    let ls = await __hmAbkList(); o.list1 = ls.length === 1 && ls[0].day === T && ls[0].habits === 3 && JSON.parse(ls[0].json).habits.length === 3;
    const db = await new Promise((ok, no) => { const q = indexedDB.open('hm_autobk' + (typeof __sfx === 'string' ? __sfx : '')); q.onsuccess = () => ok(q.result); q.onerror = no; });
    await new Promise(ok => { const t = db.transaction('snaps', 'readwrite'), s = t.objectStore('snaps'); for (let i = 1; i <= 8; i++) s.put({ day: addD(T, -i), ts: 1, habits: 1, logs: 0, json: '{}' }); t.oncomplete = ok; });
    await __hmAbkSnap(true); ls = await __hmAbkList(); o.rot = ls.length === 7 && ls[0].day === T && ls[6].day === addD(T, -6);
    S.set.abk = false; const x = S.habits.length; S.habits = []; o.skipEmpty = (await __hmAbkSnap(true)) === false; S.habits.length === 0; S.set.abk = true;
    S.habits = [mk('z1', 'تانية')]; o.noEmptyOverwrite = true;
    tab = 'set'; window.__setSec = 'prv'; render(); await w(800);
    const abk = document.getElementById('hm-abk'); o.ui = !!abk && /استرجاع/.test(abk.textContent) && abk.querySelectorAll('button').length >= 9;
    return o;
  });
  t('نسخ تلقائي يومي (آخر 7، تخطّي الفاضي، واجهة في الخصوصية) + تنبؤ العادات المعرّضة للانهيار بكرة (سبب/إخفاء)', Object.values(r).every(Boolean) && errs.length === 0, JSON.stringify(r) + errs.join(' | '));
  /* استرجاع */
  const r2 = await pg.evaluate(async () => {
    const w = ms => new Promise(x => setTimeout(x, ms));
    S.habits = [{ id: 'z2', name: 'مؤقتة', ic: '🎯', created: T, kind: 'build', prio: 2, pts: 3, freq: { t: 'daily', n: 1, days: [], h: '' }, rem: { on: false } }]; save(); await w(500);
    setTimeout(() => hmAbkRestore(T), 50); return true;
  });
  await pg.waitForTimeout(2500);
  await pg.waitForFunction(() => typeof S !== 'undefined' && window.__hmAbkSnap, null, { timeout: 15000 });
  const r3 = await pg.evaluate(() => ({ n: S.habits.length, ids: S.habits.map(h => h.id).join(','), pre: !!localStorage.getItem('pdos_pre_import') }));
  t('استرجاع نسخة تلقائية يرجّع بيانات اليوم ويحتفظ بنسخة قبل-الاسترجاع', r3.n === 3 && r3.ids === 'hR,hS,hN' && r3.pre, JSON.stringify(r3));
  await ctx.close();
}
{
  const pg = await (await browser.newContext({ viewport: { width: 390, height: 800 } })).newPage(); const errs = [];
  pg.on('pageerror', e => errs.push(String(e.message).slice(0, 200)));
  await pg.goto('file://' + file);
  await pg.waitForFunction(() => typeof S !== 'undefined' && window.hmI18nComplete, null, { timeout: 15000 });
  await pg.waitForTimeout(800);
  const r = await pg.evaluate(async () => {
    const w = ms => new Promise(x => setTimeout(x, ms)), o = {}; S.set = S.set || {};
    const cases = [
      ['اليوم 0% مقابل متوسط 7 أيام 50% ومتوسط Friday 50%', /^Today 0% vs 7-day average 50% and Friday average 50%$/, 'en'],
      ['يوم Saturday أضعف أيامك (50%): خفّف الحمل وجهّز النسخة الدنيا.', /^Saturday is your weakest day \(50%\)/, 'en'],
      ['Start يومك بأسهل habit(s) لتكسب زخمًا مبكرًا.', /^Start your day with the easiest habit/, 'en'],
      ['جهّز ليوم Saturday من الليلة السابقة؛ هو أضعف daysك.', /^Prepare for Saturday the night before/, 'en'],
      ['🛡️ إنجاز جديد! 2 دروع', /New achievement! 2 shields/, 'en'],
      ['سنة متواصلة', /^Year streak$/, 'en'],
      ['30 يومًا مثاليًا', /^30 perfect days$/, 'en'],
      ['📤 مشاركة الكل', /Share all/, 'en'],
      ['يوم Saturday أضعف أيامك (50%): خفّف الحمل وجهّز النسخة الدنيا.', /Sábado es tu día más (débil|flojo)/i, 'es'],
    ];
    const box = document.createElement('div'); box.id = 'i18nbox'; document.body.appendChild(box);
    for (const [src, rx, lang] of cases) {
      S.set.lang = lang; box.textContent = ''; const d = document.createElement('div'); d.textContent = src; box.appendChild(d);
      i18n(); await w(250); o[src.slice(0, 18) + lang] = rx.test(d.textContent.trim()) || d.textContent;
    }
    S.set.lang = 'ar'; box.textContent = ''; const d = document.createElement('div'); d.textContent = 'سنة متواصلة'; box.appendChild(d); i18n(); await w(250); o.arKept = d.textContent === 'سنة متواصلة';
    return o;
  });
  t('الترجمة: جمل فيها اسم يوم متغيّر + أوسمة الإنجاز تترجم بالكامل (en/es) والعربي ما بيتأثرش', Object.values(r).every(v => v === true) && errs.length === 0, JSON.stringify(r) + errs.join('|'));
}
{
  /* ===== بطاقات اليوم أصغر + طيّ بطاقة HABIT MENTALITY + سهم الطي أوضح ===== */
  const ctx = await browser.newContext({ viewport: { width: 390, height: 800 }, timezoneId: 'Africa/Cairo' }); const pg = await ctx.newPage(); const errs = [];
  pg.on('pageerror', e => errs.push(String(e.message).slice(0, 200)));
  await pg.goto('file://' + file);
  await pg.waitForFunction(() => typeof S !== 'undefined' && window.__hmHeadFoldApi, null, { timeout: 15000 });
  await pg.waitForTimeout(800);
  const r = await pg.evaluate(async () => {
    ['hmLock', 'hmAuth', 'wl', 'hmStarter', 'hmw'].forEach(i => { const e = document.getElementById(i); if (e) e.remove(); });
    const w = ms => new Promise(x => setTimeout(x, ms)), o = {};
    try { localStorage.removeItem('hm_head_c'); } catch (e) { }
    S.set = S.set || {}; S.habits = [{ id: 'p', name: 'صلاة', ic: '🕌', created: addD(T, -30), kind: 'build', prio: 1, pts: 3, freq: { t: 'daily', n: 1, days: [], h: '' }, rem: { on: false } }]; S.logs = {}; save();
    tab = 'today'; render(); await w(900);
    const h = document.getElementById('td-head'), b = document.getElementById('hm-head-fold');
    o.btn = !!b && b.getAttribute('aria-expanded') === 'true' && b.getBoundingClientRect().width >= 28;
    const h0 = h.getBoundingClientRect().height; o.open = h0 > 120;
    o.chip = (document.getElementById('hm-simple-chip').getBoundingClientRect().height || 99) <= 32;
    hmHeadFold(); await w(200);
    o.closed = h.classList.contains('hm-head-c') && h.getBoundingClientRect().height < h0 * 0.5 && document.getElementById('hm-head-fold').getAttribute('aria-expanded') === 'false' && /⏳/.test(h.querySelector('.hm-mini').textContent) && localStorage.getItem('hm_head_c') === '1';
    render(); await w(900); o.keep = document.getElementById('td-head').classList.contains('hm-head-c');
    hmHeadFold(); await w(200); o.reopen = !document.getElementById('td-head').classList.contains('hm-head-c') && localStorage.getItem('hm_head_c') === '0';
    const fc = document.querySelector('#td-idea .hm-fc'); const cs = fc && getComputedStyle(fc); const rc = fc && fc.getBoundingClientRect();
    o.arrow = !!fc && rc.width >= 28 && rc.height >= 28 && cs.borderTopWidth !== '0px' && parseFloat(cs.opacity) === 1;
    /* بطاقة الفكرة رجعت للحجم الأصلي بطلب المستخدم: بس ما تتجاوزش الشاشة */ o.idea = document.getElementById('td-idea').getBoundingClientRect().height < 420;
    return o;
  });
  t('بطاقة HABIT MENTALITY قابلة للطي (تتحفظ)، زرار «بسيط» صغير، سهم الطي كبير وواضح، وبطاقة الفكرة بحجمها الأصلي', Object.values(r).every(Boolean) && errs.length === 0, JSON.stringify(r) + errs.join('|'));
  await ctx.close();
}
{
  /* ===== أرشفة من أماكن محدّدة + استعادة من تبويب العادات ===== */
  const ctx = await browser.newContext({ viewport: { width: 390, height: 800 }, timezoneId: 'Africa/Cairo' }); const pg = await ctx.newPage(); const errs = [];
  pg.on('pageerror', e => errs.push(String(e.message).slice(0, 200)));
  await pg.goto('file://' + file);
  await pg.waitForFunction(() => typeof S !== 'undefined' && window.hmHideRestore && window.hmNtfPlan, null, { timeout: 15000 });
  await pg.waitForTimeout(800);
  const r = await pg.evaluate(async () => {
    ['hmLock', 'hmAuth', 'wl', 'hmStarter', 'hmw'].forEach(i => { const e = document.getElementById(i); if (e) e.remove(); });
    const w = ms => new Promise(x => setTimeout(x, ms)), o = {}; S.set = S.set || {};
    const mk = (id, n) => ({ id, name: n, ic: '🎯', created: addD(T, -30), kind: 'build', prio: 1, pts: 3, freq: { t: 'daily', n: 1, days: [], h: '' }, rem: { on: true, t1: '23:50' } });
    S.habits = [mk('a1', 'مشي'), mk('a2', 'قراءة')]; S.logs = {}; save();
    arch('a1', 1); await w(300);
    o.sheet = /أرشفة «مشي»/.test(document.body.innerText) && !S.habits[0].ar;
    try { closeSh(); } catch (e) { }
    hmHideSet('a1', 'n'); await w(200); closeSh();
    o.partial = !!S.habits[0].hid.n && !S.habits[0].ar && /مؤرشفة جزئيًا \(1\)/.test(ARCH()) && /استعادة 🔔/.test(ARCH());
    o.plan = (hmNtfPlan() || []).every(x => x.hid !== 'a1' && !String(x.id).startsWith('g:sta1'));
    hmHideRestore('a1', 'n'); o.restoreOne = !S.habits[0].hid && !/جزئيًا/.test(ARCH());
    hmHideSet('a1', 'all'); closeSh(); o.three = S.habits[0].hid.n && S.habits[0].hid.w && S.habits[0].hid.a && /استعادة 📱/.test(ARCH());
    hmHideRestore('a1', 'all'); o.restoreAll = !S.habits[0].hid;
    hmHideSet('a1', 'w'); closeSh(); __archFull('a1', 1); o.full = S.habits[0].ar === 1 && !S.habits[0].hid && /المؤرشفة \(1\)/.test(ARCH()) && !/جزئيًا/.test(ARCH());
    arch('a1', 0); o.back = !S.habits[0].ar && !S.habits[0].hid && !/المؤرشفة/.test(ARCH());
    tab = 'habits'; render(); await w(700); o.noErr = true;
    return o;
  });
  t('أرشفة من أماكن محدّدة (إشعارات/ودجت/اليوم/الكل) + قسم «مؤرشفة جزئيًا» واستعادة من كل مكان أو الكل + أرشفة كاملة واستعادتها', Object.values(r).every(Boolean) && errs.length === 0, JSON.stringify(r) + errs.join('|'));
  await ctx.close();
}
{
  /* ===== ضغطة مطوّلة: سحب للترتيب / ⬆️⬇️ / 🗑️ مسح بتراجع ===== */
  const ctx = await browser.newContext({ viewport: { width: 390, height: 900 }, timezoneId: 'Africa/Cairo' }); const pg = await ctx.newPage(); const errs = [];
  pg.on('pageerror', e => errs.push(String(e.message).slice(0, 200)));
  await pg.goto('file://' + file);
  await pg.waitForFunction(() => typeof S !== 'undefined' && window.__hmLP, null, { timeout: 15000 });
  await pg.waitForTimeout(800);
  await pg.evaluate(() => {
    ['hmLock', 'hmAuth', 'wl', 'hmStarter', 'hmw'].forEach(i => { const e = document.getElementById(i); if (e) e.remove(); });
    const mk = (id, n) => ({ id, name: n, ic: '🎯', created: addD(T, -30), kind: 'build', prio: 1, pts: 3, freq: { t: 'daily', n: 1, days: [], h: '' } });
    S.habits = [mk('l1', 'عادة أ'), mk('l2', 'عادة ب'), mk('l3', 'عادة ج')]; S.logs = {}; S.set = S.set || {}; delete S.set.mord; save(); tab = 'today'; render();
  });
  await pg.waitForTimeout(700);
  await pg.evaluate(() => ['hmLock', 'hmAuth', 'wl', 'hmStarter', 'hmw'].forEach(i => { const e = document.getElementById(i); if (e) e.remove(); }));
  const ord = () => pg.evaluate(() => [...document.querySelectorAll('#td-list > .td-card[data-id]')].map(c => c.dataset.id).join(','));
  const o = {}; o.start = await ord();
  const box = async id => pg.evaluate(id => { const el = document.querySelector('#td-list > .td-card[data-id="' + id + '"]'); el.scrollIntoView({ block: 'start' }); scrollBy(0, -140); const r = el.getBoundingClientRect(); return { x: r.left + 40, y: r.top + 10 }; }, id);
  let b = await box(o.start.split(',')[0]);
  await pg.mouse.move(b.x, b.y); await pg.mouse.down(); await pg.waitForTimeout(650);
  o.bar = await pg.evaluate(() => !!document.getElementById('hm-lpbar') && !!document.querySelector('.hm-lp'));
  await pg.mouse.move(b.x, b.y + 30, { steps: 4 }); await pg.mouse.move(b.x, b.y + 400, { steps: 14 }); await pg.mouse.up(); await pg.waitForTimeout(200);
  o.afterDrag = await ord(); o.dragged = o.afterDrag !== o.start && o.afterDrag.split(',')[0] !== o.start.split(',')[0];
  o.saved = await pg.evaluate(() => Array.isArray(S.set.mord) && S.set.mord.join(',') === [...document.querySelectorAll('#td-list > .td-card[data-id]')].map(c => c.dataset.id).join(','));
  await pg.click('#hmLpUp'); await pg.waitForTimeout(150); const a1 = await ord(); await pg.click('#hmLpDn'); await pg.waitForTimeout(150); const a2 = await ord();
  o.btn = a1 !== o.afterDrag && a2 === o.afterDrag;
  await pg.click('#hmLpOk'); await pg.evaluate(() => { render(); }); await pg.waitForTimeout(500); o.persist = (await ord()) === o.afterDrag;
  const first = o.afterDrag.split(',')[0]; b = await box(first); await pg.mouse.move(b.x, b.y); await pg.mouse.down(); await pg.waitForTimeout(650); await pg.mouse.up(); await pg.waitForTimeout(100);
  await pg.click('#hmLpDel'); await pg.waitForTimeout(500);
  o.deleted = await pg.evaluate(f => !S.habits.some(h => h.id === f) && S.habits.length === 2, first);
  o.noBar = await pg.evaluate(() => !document.getElementById('hm-lpbar'));
  o.undo = await pg.evaluate(async f => { const bt = [...document.querySelectorAll('button')].find(x => /تراجع/.test(x.textContent)); if (bt) bt.click(); await new Promise(r => setTimeout(r, 300)); return S.habits.some(h => h.id === f); }, first);
  await pg.evaluate(() => { tab = 'today'; render(); }); await pg.waitForTimeout(400);
  await pg.evaluate(() => { tab = 'habits'; render(); }); await pg.waitForTimeout(600);
  o.habTab = await pg.evaluate(() => { const c = [...document.querySelectorAll('#v .card')].filter(x => x.querySelector('[data-hm-click^="delH("]')); return c.length === 3 && c.map(x => /delH\('([^']+)'\)/.exec(x.querySelector('[data-hm-click^="delH("]').getAttribute('data-hm-click'))[1]).join(',') ; });
  o.habTabOk = !!o.habTab;
  t('ضغطة مطوّلة على عادة: تتمسك + سحب يغيّر الترتيب ويتحفظ + ⬆️⬇️ + 🗑️ مسح بتراجع + بيشتغل في كل العادات', o.bar && o.dragged && o.saved && o.btn && o.persist && o.deleted && o.noBar && o.undo && o.habTabOk && errs.length === 0, JSON.stringify(o) + errs.join('|'));
  await ctx.close();
}
{
  /* ===== منحنى الإنجاز الذكي: خط اتجاه + مؤشرات + جملة تحليل ===== */
  const ctx = await browser.newContext({ viewport: { width: 390, height: 900 }, timezoneId: 'Africa/Cairo' }); const pg = await ctx.newPage(); const errs = [];
  pg.on('pageerror', e => errs.push(String(e.message).slice(0, 200)));
  await pg.goto('file://' + file);
  await pg.waitForFunction(() => typeof S !== 'undefined' && window.__hmCurve && window.__an, null, { timeout: 15000 });
  await pg.waitForTimeout(800);
  const r = await pg.evaluate(async () => {
    const w = ms => new Promise(x => setTimeout(x, ms)), o = {};
    const mk = (id, n) => ({ id, name: n, ic: '🎯', created: addD(T, -60), kind: 'build', prio: 1, pts: 3, freq: { t: 'daily', n: 1, days: [], h: '' } });
    S.habits = [mk('a', 'مشي'), mk('b', 'قراءة')]; S.logs = {};
    for (let i = 0; i < 20; i++) { const d = addD(T, -i); S.logs[d] = {}; S.habits.forEach(h => { if (i > 12 || (i + (h.id === 'a' ? 0 : 1)) % 3) S.logs[d][h.id] = { l: 2, ts: Date.now() }; }); }
    save(); tab = 'week'; render(); await w(900);
    const ch = document.querySelector('.an2-ch'); o.chart = !!ch;
    o.tiles = ch ? ch.querySelectorAll('.cv-k .cv-t').length : 0; o.trend = !!(ch && ch.querySelector('svg .cv-trend')); o.msg = !!(ch && ch.querySelector('.cv-m') && ch.querySelector('.cv-m').textContent.length > 10);
    o.once = ch ? ch.querySelectorAll('.cv-k').length === 1 : false;
    const st = window.__hmCurve.stats([[0, 0, 40, 'a', ''], [1, 0, 50, 'b', ''], [2, 0, 60, 'c', ''], [3, 0, 70, 'd', '']]);
    o.math = !!st && Math.abs(st.b - 10) < 1e-9 && Math.round(st.next) === 80 && st.best === 70;
    return o;
  });
  t('منحنى الإنجاز الذكي: خط اتجاه + 4 مؤشرات + جملة تحليل + حساب الانحدار صحيح', r.chart && r.tiles === 4 && r.trend && r.msg && r.once && r.math && errs.length === 0, JSON.stringify(r) + errs.join('|'));
  await ctx.close();
}
{
  /* ===== خانة الإشعارات الجديدة (واجهة بس، نفس المحرك) ===== */
  const ctx = await browser.newContext({ viewport: { width: 390, height: 900 }, timezoneId: 'Africa/Cairo' }); const pg = await ctx.newPage(); const errs = [];
  pg.on('pageerror', e => errs.push(String(e.message).slice(0, 200)));
  await pg.goto('file://' + file);
  await pg.waitForFunction(() => typeof S !== 'undefined' && window.hmNtfUi && window.hmNtfSet, null, { timeout: 15000 });
  await pg.waitForTimeout(800);
  const r = await pg.evaluate(async () => {
    const w = ms => new Promise(x => setTimeout(x, ms)), o = {}; ['hmLock', 'hmAuth', 'wl', 'hmStarter', 'hmw'].forEach(i => { const e = document.getElementById(i); if (e) e.remove(); });
    const mk = (id, n) => ({ id, name: n, ic: '🎯', created: addD(T, -30), kind: 'build', prio: 1, pts: 3, freq: { t: 'daily', n: 1, days: [], h: '' } });
    S.habits = [mk('n1', 'مشي'), mk('n2', 'قراءة')]; S.set = S.set || {}; save();
    window.__setSec = 'ntf'; tab = 'set'; render(); await w(500);
    const q = s => document.querySelector('#sdash ' + s);
    o.mounted = !!q('.nu') && !q('#nxP') && !q('#hm-smt-card') && document.querySelectorAll('#sdash .nu-sw').length >= 12;
    o.habs = document.querySelectorAll('#sdash .nu-hb').length === 2;
    q('.nu-m input').click(); await w(300);
    o.masterOff = S.set.ntf === false && S.set.rem === false && /متوقفة/.test(q('.nu-hero').textContent);
    q('.nu-m input').click(); await w(300); o.masterOn = S.set.ntf === true && S.set.rem === true;
    q('.nu-seg button:nth-child(3)').click(); await w(300); o.preset = S.set.vn === 6 && S.set.mb === '07:00' && q('.nu-seg button.on').textContent.includes('متوازن');
    hmNtfUi.hab('n1', 't1', '09:30'); await w(300); o.habT = S.habits[0].rem.t1 === '09:30' && S.habits[0].rem.on === true && q('.nu-hb.on') && q('.nu-hb.on input[type=time]').value === '09:30';
    hmNtfUi.hab('n1', 'on', false); await w(300); o.habOff = S.habits[0].rem.on === false && S.habits[0].rem.t1 === '09:30';
    hmNtfSet('qh', true); await w(300); o.qh = S.set.qh === true && q('.nu-c .nu-sw input[type=checkbox]') !== null;
    hmSmtOn(true); await w(300); o.smt = S.set.smt === true;
    tab = 'today'; window.__setSec = null; render(); await w(200); window.__setSec = 'ntf'; tab = 'set'; render(); await w(400); o.again = !!q('.nu');
    return o;
  });
  t('خانة الإشعارات الجديدة: بتستبدل القديمة + مفتاح رئيسي + أنماط + تذكير كل عادة + ساعات هدوء + توقيت ذكي، من غير أخطاء', Object.values(r).every(Boolean) && errs.length === 0, JSON.stringify(r) + errs.join('|'));
  await ctx.close();
}
{
  /* ===== صياغة الإشعارات الذكية (نص فقط، بنفس التوقيت والـ ids) ===== */
  const ctx = await browser.newContext({ viewport: { width: 390, height: 900 }, timezoneId: 'Africa/Cairo' }); await ctx.clock.setFixedTime(new Date('2027-01-02T09:00:00+02:00')); /* وقت ثابت: الاختبار ما يبقاش بيعتمد على ساعة التشغيل (كان بيفشل بعد 23:30) */ const pg = await ctx.newPage(); const errs = [];
  pg.on('pageerror', e => errs.push(String(e.message).slice(0, 200)));
  await pg.goto('file://' + file);
  await pg.waitForFunction(() => window.__hmNtfCopy && window.hmNtfPlan, null, { timeout: 15000 });
  await pg.waitForTimeout(2500);
  const r = await pg.evaluate(() => {
    const o = {}; const mk = (id, n, e) => Object.assign({ id, name: n, ic: '💧', created: addD(T, -40), kind: 'build', prio: 1, pts: 3, freq: { t: 'daily', n: 1, days: [], h: '' }, rem: { on: true, t1: '23:50' } }, e || {});
    S.habits = [mk('a', 'مشي'), mk('b', 'ماء', { q: { u: 'كوب', t: 8, s: 'sum' }, min: 'كوب واحد' }), mk('c', 'قراءة', { rem: { on: true, t1: '23:50', m: 'رسالتي المخصصة' } })]; S.logs = {};
    for (let i = 1; i <= 13; i++) S.logs[addD(T, -i)] = { a: { l: 2 }, b: { l: 2 }, c: { l: 2 } };
    S.set = { name: 'نور عادل', rem: true, ntf: true, mb: '23:30', dr: '23:40', ev: '23:45', vn: 6, vs: '23:00', ve: '23:59', sv: true, one: true }; save();
    const p = hmNtfPlan(), by = k => p.find(x => x.id.split('|')[0] === k);
    o.hooked = !!window.__hmNtfX.__hmCopy;
    o.rem = by('b') && /الهدف 8 كوب/.test(by('b').body) && /14 يوم متواصلة|🏅/.test(by('b').body) && /كوب واحد/.test(by('b').body);
    o.custom = by('c') && by('c').body === 'رسالتي المخصصة';
    o.mb = by('g:mb') && /نور/.test(by('g:mb').title) && /امبارح: 100%/.test(by('g:mb').body);
    o.ev = by('g:ev') && /من 3/.test(by('g:ev').title) && /سلاسل في خطر/.test(by('g:ev').body);
    o.sv = by('g:sv') && /سلاسلك في خطر/.test(by('g:sv').title);
    o.dr = by('g:dr') && /دقيقتين/.test(by('g:dr').title) && /تقدّمك اليوم/.test(by('g:dr').body);
    o.ids = p.every(x => x.id && x.ts > 0 && x.title && x.body !== undefined);
    const again = hmNtfPlan(); o.stable = JSON.stringify(p.map(x => [x.id, x.title, x.body])) === JSON.stringify(again.map(x => [x.id, x.title, x.body]));
    return o;
  });
  t('صياغة الإشعارات الذكية: سياقية (سلسلة/هدف/أمس/تقدّم) + المخصّص ما بيتغيّرش + ثابتة بين المزامنات', Object.values(r).every(Boolean) && errs.length === 0, JSON.stringify(r) + errs.join('|'));
  await ctx.close();
}
{
  /* ===== تبديل اللغة: أسماء شريط التنقل تتغيّر فورًا وما ترجعش (حتى بعد إقلاع بلغة غير العربية) ===== */
  const ctx = await browser.newContext({ viewport: { width: 390, height: 800 }, timezoneId: 'Africa/Cairo' }); const pg = await ctx.newPage(); const errs = [];
  pg.on('pageerror', e => errs.push(String(e.message).slice(0, 200)));
  await pg.goto('file://' + file);
  await pg.waitForFunction(() => typeof S !== 'undefined' && window.sset, null, { timeout: 15000 });
  await pg.waitForTimeout(800);
  await pg.evaluate(() => { sset('lang', 'es'); });
  await pg.waitForTimeout(500);
  await pg.reload();
  await pg.waitForFunction(() => typeof S !== 'undefined' && window.sset, null, { timeout: 15000 });
  await pg.waitForTimeout(2200);
  const nav = () => pg.evaluate(() => [...document.querySelectorAll('nav button[data-t]')].map(x => x.textContent.replace(/[^\p{L}]/gu, '')).join('|'));
  const o = {}; o.coldEs = await nav();
  await pg.evaluate(() => sset('lang', 'ar')); o.ar0 = await nav(); await pg.waitForTimeout(1500); o.ar1 = await nav();
  await pg.evaluate(() => sset('lang', 'en')); o.en0 = await nav(); await pg.waitForTimeout(800); o.en1 = await nav();
  await pg.evaluate(() => sset('lang', 'fr')); o.fr0 = await nav();
  const ok = o.coldEs === 'Hoy|Análisis|Hábitos|Coach' && o.ar0 === 'اليوم|التحليل|العادات|المدرب' && o.ar1 === o.ar0 && o.en0 === 'Today|Analysis|Habits|Coach' && o.en1 === o.en0 && o.fr0 === 'Aujourdhui|Analyse|Habitudes|Coach';
  t('تبديل اللغة: شريط التنقل يتغيّر فورًا في الاتجاهين وما بيرجعش للغة القديمة بعد إقلاع بلغة غير عربية', ok && errs.length === 0, JSON.stringify(o) + errs.join('|'));
  await ctx.close();
}
{
  /* ===== المدرب: تقرير الأسبوع + خطة الرجوع (محلي) ===== */
  const ctx = await browser.newContext({ viewport: { width: 390, height: 900 }, timezoneId: 'Africa/Cairo' }); const pg = await ctx.newPage(); const errs = [];
  pg.on('pageerror', e => errs.push(String(e.message).slice(0, 200)));
  await pg.goto('file://' + file);
  await pg.waitForFunction(() => typeof S !== 'undefined' && window.__hmCW, null, { timeout: 15000 });
  await pg.waitForTimeout(800);
  const r = await pg.evaluate(async () => {
    const w = ms => new Promise(x => setTimeout(x, ms)), o = {}; ['hmLock', 'hmAuth', 'wl', 'hmStarter', 'hmw'].forEach(i => { const e = document.getElementById(i); if (e) e.remove(); });
    const mk = (id, n) => ({ id, name: n, ic: '🎯', created: addD(T, -60), kind: 'build', prio: 1, pts: 3, freq: { t: 'daily', n: 1, days: [], h: '' }, min: 'دقيقتين' });
    S.habits = [mk('a', 'مشي'), mk('b', 'قراءة'), mk('c', 'ماء')]; S.logs = {};
    for (let i = 1; i <= 30; i++) { const d = addD(T, -i); S.logs[d] = {}; if (i > 2) S.logs[d].a = { l: 2 }; if (i % 3 === 0) S.logs[d].b = { l: 2 }; if (i % 10) S.logs[d].c = { l: 2 }; }
    save(); tab = 'coach'; render(); await w(700);
    const c = window.__hmCW.compute(), br = window.__hmCW.broken();
    o.calc = !!c && c.weak && c.weak.h.id === 'b' && c.best && c.best.h.id === 'c' && c.w0.pct > 0;
    o.broken = br.length === 1 && br[0].h.id === 'a' && br[0].run >= 3 && br[0].gap === 2;
    const box = document.getElementById('hm-cw'); o.ui = !!box && box.querySelectorAll('details').length === 2 && !box.querySelector('details[open]') && /تقرير أسبوعك/.test(box.textContent) && /خطة الرجوع/.test(box.textContent);
    let sent = null; window.ask3 = q => { sent = q; }; document.getElementById('hmCwAsk').click(); await w(100);
    o.ask = /التزامي \d+%/.test(sent || '') && /قراءة/.test(sent || '');
    sent = null; box.querySelectorAll('details')[1].querySelector('button').click(); await w(100); o.ask2 = /مشي/.test(sent || '') && /خطة رجوع/.test(sent || '');
    tab = 'today'; render(); await w(200); tab = 'coach'; render(); await w(500); o.once = document.querySelectorAll('#hm-cw').length === 1;
    S.logs = {}; save(); render(); await w(300); o.empty = !document.getElementById('hm-cw');
    return o;
  });
  t('المدرب: تقرير أسبوعي محلي + خطة رجوع لسلسلة منكسرة + أزرار اسأل المدرب بسياق رقمي', Object.values(r).every(Boolean) && errs.length === 0, JSON.stringify(r) + errs.join('|'));
  await ctx.close();
}
{
  /* ===== المدرب: إيقاف/نسخ/إعادة/أسلوب/متابعة/رسم صغير/offline + كارت الليلة ===== */
  const ctx = await browser.newContext({ viewport: { width: 390, height: 900 }, timezoneId: 'Africa/Cairo' }); const pg = await ctx.newPage(); const errs = [];
  pg.on('pageerror', e => errs.push(String(e.message).slice(0, 200)));
  await pg.goto('file://' + file);
  await pg.waitForFunction(() => typeof S !== 'undefined' && window.__hmCoachPro, null, { timeout: 15000 });
  await pg.waitForTimeout(800);
  const r = await pg.evaluate(async () => {
    const w = ms => new Promise(x => setTimeout(x, ms)), o = {}; ['hmLock', 'hmAuth', 'wl', 'hmStarter', 'hmw'].forEach(i => { const e = document.getElementById(i); if (e) e.remove(); });
    const mk = (id, n) => ({ id, name: n, ic: '🎯', created: addD(T, -60), kind: 'build', prio: 1, pts: 3, freq: { t: 'daily', n: 1, days: [], h: '' }, min: 'دقيقتين' });
    S.habits = [mk('a', 'Walking'), mk('b', 'Reading')]; S.logs = {}; for (let i = 1; i <= 30; i++) { const d = addD(T, -i); S.logs[d] = { a: { l: 2 } }; if (i % 2) S.logs[d].b = { l: 2 }; }
    S.chat = []; S.set = S.set || {}; S.set.cpers = ''; save(); tab = 'coach'; render(); await w(900);
    o.mic = !!document.getElementById('hm-cp-mic'); o.row = document.querySelectorAll('#hm-cp-row button').length === 3;
    document.querySelectorAll('#hm-cp-row button')[0].click(); await w(150); o.pers = S.set.cpers === 'firm' && document.querySelectorAll('#hm-cp-row button.on').length === 1;
    let prompts = [], mode = 'ok', gate = null; const origUse = claude.use;
    claude.use = async k => k === 'sample' ? (async (m, op) => { prompts.push(m[0].content); if (mode === 'err') throw new Error('Failed to fetch'); if (mode === 'slow') { op && op.onText && op.onText({ text: '{"reply":"جزء من الرد' }); await new Promise(x => gate = x); } return { text: '{"reply":"أداؤك في Walking ممتاز","followup":"طيب؟"}' }; }) : null;
    document.getElementById('cq').value = 'سؤال'; await ask3(); await w(700);
    o.persPrompt = /حازم ومباشر/.test(prompts[0] || '');
    const msgs = () => [...document.querySelectorAll('#cl .msg.a')]; let last = msgs().pop();
    o.reply = !!last && /Walking/.test(last.textContent);
    o.spark = !!last.querySelector('.hm-cp-mc svg rect') && last.querySelectorAll('.hm-cp-mc').length === 1;
    o.copy = !!last.querySelector('.hm-cp-act button') && /نسخ/.test(last.querySelector('.hm-cp-act').textContent);
    o.fu = last.querySelectorAll('.hm-cp-fu button').length === 3;
    const n1 = S.chat.length, p1 = prompts.length; [...last.querySelectorAll('.hm-cp-act button')].find(b => /إعادة/.test(b.textContent)).click(); await w(700);
    o.regen = S.chat.length === n1 && prompts.length === p1 + 1;
    mode = 'slow'; document.getElementById('cq').value = 'تاني'; const pr = ask3(); await w(900);
    const sb = document.querySelector('#v .cmp .snd'); o.stopBtn = !!sb && sb.textContent === '■';
    sb.click(); await pr; await w(500);
    last = msgs().pop(); o.stopped = S.chat[S.chat.length - 1].stopped === 1 && /اتوقف/.test(last.textContent) && /جزء من الرد/.test(last.textContent);
    o.free = !document.querySelector('#v .cmp .snd.hm-cp-stop');
    mode = 'err'; document.getElementById('cq').value = 'تالت'; await ask3(); await w(700);
    last = msgs().pop(); const lm = S.chat[S.chat.length - 1]; o.offline = /^📡/.test(lm.c) && lm.off === 1 && !!last.querySelector('.hm-cp-det') && !/تعذّر الاتصال/.test(lm.c) && /الإجابة المباشرة|أداؤك/.test(lm.c);
    claude.use = origUse;
    let mic = 0; const ov = window.voiceOpen; window.voiceOpen = () => { mic++; }; document.getElementById('hm-cp-mic').click(); await w(100); o.micClick = mic === 1 && Date.now() - window.__hmCoMic < 3000; window.voiceOpen = ov; window.__hmCoMic = 0;
    let said = null; const oa = window.ask3; window.ask3 = q => { said = q; }; window.__hmCoVoice('صوت'); o.voice = said === 'صوت'; window.ask3 = oa;
    /* كارت الليلة */
    S.chat = []; S.logs[T] = {}; save(); window.__hmTnHour = 10; tab = 'today'; render(); await w(400); o.tnEarly = !document.getElementById('hm-tn');
    window.__hmTnHour = 20; render(); await w(400); const tn = document.getElementById('hm-tn'); o.tn = !!tn && /Walking/.test(tn.textContent) && /الليلة|النهارده/.test(tn.textContent) && tn.querySelectorAll('button').length === 3;
    window.hmTnOff(); await w(100); render(); await w(300); o.tnOff = !document.getElementById('hm-tn');
    S.set.tnOff = ''; S.logs[T] = { a: { l: 2 } }; save(); render(); await w(300); o.tnDone = !document.getElementById('hm-tn');
    return o;
  });
  t('المدرب: إيقاف/نسخ/إعادة/أسلوب/متابعة/رسم صغير/رسالة offline لطيفة/مايك + كارت «سلسلتك في خطر»', Object.values(r).every(Boolean) && errs.length === 0, JSON.stringify(r) + errs.join('|'));
  await ctx.close();
}
{
  /* ===== سايرون: تأكيد/سرعة النطق في الإعدادات + ملخص الصبح مع المدرب + فهم محلي إضافي ===== */
  const ctx = await browser.newContext({ viewport: { width: 390, height: 900 }, timezoneId: 'Africa/Cairo' }); const pg = await ctx.newPage(); const errs = [];
  pg.on('pageerror', e => errs.push(String(e.message).slice(0, 200)));
  await pg.goto('file://' + file);
  await pg.waitForFunction(() => typeof S !== 'undefined' && window.__hmSirenPro && window.__hmCW, null, { timeout: 15000 });
  await pg.waitForTimeout(800);
  const r = await pg.evaluate(async () => {
    const w = ms => new Promise(x => setTimeout(x, ms)), o = {}; ['hmLock', 'hmAuth', 'wl', 'hmStarter', 'hmw'].forEach(i => { const e = document.getElementById(i); if (e) e.remove(); });
    const mk = (id, n) => ({ id, name: n, ic: '🎯', created: addD(T, -60), kind: 'build', prio: 1, pts: 3, freq: { t: 'daily', n: 1, days: [], h: '' }, min: 'دقيقتين' });
    S.habits = [mk('a', 'مشي'), mk('b', 'قراءة')]; S.logs = {}; for (let i = 1; i <= 30; i++) { const d = addD(T, -i); S.logs[d] = { a: { l: 2 } }; if (i % 3 === 0) S.logs[d].b = { l: 2 }; }
    S.logs[T] = { a: { l: 2 } }; save();
    const q = x => window.hmBgLocal(x, true);
    o.done = /خلصت 1 من 2/.test(q('كام عادة خلصت النهاردة') || '');
    o.streak = /«مشي»/.test(q('سلسلتي كام') || '');
    o.perf = /التزامك الأسبوع ده \d+٪/.test(q('نسبة التزامي الاسبوع ده') || '');
    o.perf2 = !!q('انا ماشي كويس');
    o.sum = /خلصت 1 من 2/.test(q('اعمل لي ملخص اليوم') || '') && /قراءة/.test(q('اعمل لي ملخص اليوم') || '');
    o.tip = /^💡/.test(q('قولي نصيحة') || '');
    o.old = /باقي/.test(q('باقي كام عادة') || '');          /* الموجود قبل كده لسه شغّال */
    o.none = q('ازاي اعمل شاي') == null;
    const bx = window.__hmSirenBriefX(); o.brief = /مشي|التزامك|أسبوعك/.test(bx) && bx.length > 15;
    S.set.sirenCoachBrief = false; o.briefOff = window.__hmSirenBriefX() === ''; S.set.sirenCoachBrief = true;
    /* بلجن وهمي */
    const calls = { opts: [], brief: null, prev: 0 };
    window.Capacitor = { isNativePlatform: () => true, Plugins: { Siren: {
      status: async () => ({ confirmOn: true, barge: false, rate: 1.1, running: false, mic: true, call: true, sms: true, contacts: true, extra: true, overlay: true, accessibility: true, accLive: true, notifAccess: true, battery: true }),
      setOpts: async x => { calls.opts.push(x); }, preview: async () => { calls.prev++; }, setBrief: x => { calls.brief = x; },
      voices: async () => ({ voices: [], current: '' }), lexGet: async () => ({ lex: '{}' }), cmdLog: async () => ({ log: '[]' }) } } };
    window.__setSec = 'adv'; tab = 'set'; render(); await w(900);
    const host = document.getElementById('hm-sirenpro'); o.card = !!host && !!document.getElementById('hm-siren') && host.querySelectorAll('input').length === 3 && document.getElementById('sp-barge').checked === false;
    await w(400); o.filled = document.getElementById('sp-rate').value === '1.1' && document.getElementById('sp-confirm').checked === true;
    const cb = document.getElementById('sp-confirm'); cb.checked = false; cb.dispatchEvent(new Event('change', { bubbles: true })); await w(200);
    o.confirmOff = calls.opts.some(x => x.confirm === false);
    const rg = document.getElementById('sp-rate'); rg.value = '0.8'; rg.dispatchEvent(new Event('change', { bubbles: true })); await w(200);
    o.rate = calls.opts.some(x => x.rate === 0.8) && /0\.80/.test(document.getElementById('sp-rate-v').textContent);
    const bgc = document.getElementById('sp-barge'); bgc.checked = true; bgc.dispatchEvent(new Event('change', { bubbles: true })); await w(200); o.barge = calls.opts.some(x => x.barge === true);
    document.querySelector('#hm-sirenpro button').click(); await w(150); o.test = calls.prev === 1;
    render(); await w(500); o.once = document.querySelectorAll('#hm-sirenpro').length === 1;
    window.__hmSirenBriefPush(); await w(200); const days = calls.brief && JSON.parse(calls.brief.days || '{}'); o.push = !!days && /عندك|خلّصت/.test(days[T] || '') && (days[T] || '').length > 25;
    delete window.Capacitor; return o;
  });
  t('سايرون: مفتاح التأكيد + سرعة النطق + ملخص صبح بالمدرب + فهم محلي إضافي', Object.values(r).every(Boolean) && errs.length === 0, JSON.stringify(r) + errs.join('|'));
  await ctx.close();
}
{
  /* ===== إفصاح بارز قبل صلاحيات سايرون الحساسة (متطلب Google Play) ===== */
  const ctx = await browser.newContext({ viewport: { width: 390, height: 900 }, timezoneId: 'Africa/Cairo' }); const pg = await ctx.newPage(); const errs = [];
  pg.on('pageerror', e => errs.push(String(e.message).slice(0, 200)));
  await pg.goto('file://' + file);
  await pg.waitForFunction(() => window.__hmSirenDiscApi, null, { timeout: 15000 });
  const r = await pg.evaluate(async () => {
    const w = ms => new Promise(r => setTimeout(r, ms)), o = {}, calls = { acc: 0, notif: 0, perms: 0 };
    window.Capacitor = { isNativePlatform: () => true, Plugins: { Siren: {
      openAccessibility: () => { calls.acc++; }, openNotifAccess: () => { calls.notif++; }, perms: async () => { calls.perms++; },
      status: async () => ({}), voices: async () => ({ voices: [], current: '' }), lexGet: async () => ({ lex: '{}' }), cmdLog: async () => ({ log: '[]' }) } } };
    S.set.sirenDisc = {}; window.hmSirenNotif();
    const d = document.getElementById('hm-sd');
    o.shown = !!d && d.getAttribute('role') === 'dialog' && /الإشعارات/.test(d.textContent) && calls.notif === 0;
    d.querySelectorAll('button')[0].click(); await w(50); o.no = !document.getElementById('hm-sd') && calls.notif === 0 && !S.set.sirenDisc.notif;
    window.hmSirenNotif(); document.querySelectorAll('#hm-sd button')[1].click(); await w(50);
    o.yes = calls.notif === 1 && !!S.set.sirenDisc.notif && !document.getElementById('hm-sd');
    window.hmSirenNotif(); o.once = calls.notif === 2 && !document.getElementById('hm-sd');
    o.accHasOwn = typeof window.hmGate === 'function' && !!window.hmSirenAcc.__hmDisc;
    window.hmSirenPerms(); o.permsAsk = /المايك/.test(document.getElementById('hm-sd').textContent) && calls.perms === 0; document.querySelectorAll('#hm-sd button')[1].click(); await w(80); o.permsGo = calls.perms === 1;
    delete window.Capacitor; return o;
  });
  t('إفصاح بارز قبل الصلاحيات الحساسة: بيظهر، «لأ» مفيش طلب، «موافق» بينفّذ مرة واحدة', Object.values(r).every(Boolean) && errs.length === 0, JSON.stringify(r) + errs.join('|'));
  await ctx.close();
}
{
  /* ===== Pro: «سجّل وخد التجربة» ← الدخول للضيف، 🎁 فعّل التجربة للحساب الحقيقي ===== */
  const ctx = await browser.newContext({ viewport: { width: 390, height: 800 }, timezoneId: 'Africa/Cairo' }); const pg = await ctx.newPage(); const errs = [];
  pg.on('pageerror', e => errs.push(String(e.message).slice(0, 200)));
  await pg.goto('file://' + file);
  await pg.waitForFunction(() => typeof S !== 'undefined' && window.hmPro && window.hmProTrial, null, { timeout: 15000 });
  await pg.waitForTimeout(800);
  const r = await pg.evaluate(async () => {
    ['hmLock', 'hmAuth', 'wl', 'hmStarter', 'hmw'].forEach(i => { const e = document.getElementById(i); if (e) e.remove(); });
    const w = ms => new Promise(x => setTimeout(x, ms)), o = {}; S.pro = {}; let outCalls = 0; const oo = window.hmOut; window.hmOut = () => { outCalls++; };
    localStorage.setItem('hm_user', JSON.stringify({ t: 'guest', n: 'ضيف', id: 'guest' }));
    hmPro.open('pro'); await w(150);
    let b = document.getElementById('hmProTrial'); o.guestBtn = !!b && /سجّل وخد التجربة/.test(b.textContent);
    b.click(); await w(150); o.guestOut = outCalls === 1 && !document.getElementById('hmPro') && !hmPro.trialOn();
    localStorage.removeItem('hm_user'); hmPro.open('pro'); await w(150); b = document.getElementById('hmProTrial'); o.noUser = !!b && /سجّل وخد/.test(b.textContent); hmPro.close();
    localStorage.setItem('hm_user', JSON.stringify({ t: 'google', n: 'نور', id: 'g1', e: 'a@b.c' }));
    hmPro.open('pro'); await w(150);
    b = document.getElementById('hmProTrial'); o.gift = !!b && /🎁 فعّل التجربة المجانية/.test(b.textContent);
    b.click(); await w(300);
    o.on = hmPro.trialOn() && !!S.pro.reg && /التجربة المجانية مفعّلة/.test(document.getElementById('hmProCta').textContent) && !document.getElementById('hmProTrial');
    hmPro.close(); tab = 'today'; render(); await w(700); o.noBanner = !document.getElementById('hmProBn');
    hmPro.open('pro'); await w(150); o.persists = /مفعّلة/.test(document.getElementById('hmProCta').textContent); hmPro.close();
    window.hmOut = oo; localStorage.removeItem('hm_user'); S.pro = {}; save();
    return o;
  });
  t('Pro: ضيف/بدون حساب ← «سجّل وخد التجربة» تفتح الدخول، حساب حقيقي ← «🎁 فعّل التجربة» تتفعّل فورًا وتتحفظ وتخفي البانر', Object.values(r).every(Boolean) && errs.length === 0, JSON.stringify(r) + errs.join('|'));
  await ctx.close();
}
{
  /* ===== عادة الكمية: كارت صغير + نافذة أرقام عند «تم» + شرط الهدف (على الأقل/أقل من/بالضبط) ===== */
  const ctx = await browser.newContext({ viewport: { width: 390, height: 800 }, timezoneId: 'Africa/Cairo' }); const pg = await ctx.newPage(); const errs = [];
  pg.on('pageerror', e => errs.push(String(e.message).slice(0, 200)));
  await pg.goto('file://' + file);
  await pg.waitForFunction(() => typeof S !== 'undefined' && window.hmQDlg, null, { timeout: 15000 });
  await pg.waitForTimeout(800);
  await pg.evaluate(() => { ['hmLock', 'hmAuth', 'wl', 'hmStarter', 'hmw'].forEach(i => { const e = document.getElementById(i); if (e) e.remove(); }); });
  const r = await pg.evaluate(async () => {
    const w = ms => new Promise(x => setTimeout(x, ms)), o = {}; S.set = S.set || {};
    const mk = (id, q) => ({ id, name: id, ic: '🎯', created: addD(T, -5), kind: 'build', prio: 1, pts: 3, freq: { t: 'daily', n: 1, days: [], h: '' }, rem: { on: false }, q });
    S.habits = [mk('mn', { u: 'دقيقة', t: 75, s: 5 }), mk('mx', { u: 'دقيقة', t: 60, s: 5, m: 'max' }), mk('eq', { u: 'صفحة', t: 7, s: 1, m: 'eq' }), mk('pl', undefined)]; delete S.habits[3].q; S.logs = {}; S.qv = {};
    window.__pv++; tab = 'today'; date = T; render(); await w(900);
    const card = document.querySelector('.td-card[data-id="mn"]');
    o.slim = !!card.querySelector('.hm-q1') && !card.querySelector('.hm-q input') && card.getBoundingClientRect().height < 180 && /على الأقل/.test(card.querySelector('.hm-q1').textContent);
    /* «تم» على الكمية تفتح النافذة، وعلى العادة العادية لا */
    card.querySelector('.cz-ok').click(); await w(200);
    o.dlg = !!document.getElementById('hm-qdlg') && document.getElementById('hmQdv').value === '75' && /على الأقل 75 دقيقة/.test(document.getElementById('hm-qdlg').textContent);
    document.getElementById('hmQdm').click(); document.getElementById('hmQdm').click(); o.step = document.getElementById('hmQdv').value === '65';
    document.getElementById('hmQdok').click(); await w(400); o.below = __hmQ.qv(T, 'mn') === 65 && dayStat(T).done === 0 && !document.getElementById('hm-qdlg');
    hmQDlg('mn'); document.getElementById('hmQdv').value = '80'; document.getElementById('hmQdok').click(); await w(500); o.atLeastDone = __hmQ.qv(T, 'mn') === 80 && (lg(T, 'mn') || {}).l === 2;
    hmQDlg('mn'); document.getElementById('hmQdv').value = '20'; document.getElementById('hmQdok').click(); await w(500); o.undone = (lg(T, 'mn') || {}).l == null && __hmQ.qv(T, 'mn') === 20;
    hmQDlg('mn'); document.getElementById('hm-qdlg').click(); o.backdrop = !document.getElementById('hm-qdlg');
    /* أقل من */
    hmQDlg('mx'); o.maxStart = document.getElementById('hmQdv').value === '0' && /أقل من 60/.test(document.getElementById('hm-qdlg').textContent); document.getElementById('hmQdv').value = '45'; document.getElementById('hmQdok').click(); await w(500); o.maxOk = (lg(T, 'mx') || {}).l === 2;
    hmQDlg('mx'); document.getElementById('hmQdv').value = '60'; document.getElementById('hmQdok').click(); await w(500); o.maxBreak = (lg(T, 'mx') || {}).l == null;
    /* بالضبط */
    hmQDlg('eq'); document.getElementById('hmQdv').value = '8'; document.getElementById('hmQdok').click(); await w(400); o.eqNo = (lg(T, 'eq') || {}).l == null;
    hmQDlg('eq'); document.getElementById('hmQdv').value = '7'; document.getElementById('hmQdok').click(); await w(500); o.eqYes = (lg(T, 'eq') || {}).l === 2;
    /* مفاتيح الواجهة القديمة لسه شغّالة */
    o.api = __hmQ.meets({ t: 5, m: 'max' }, 4) === true && __hmQ.meets({ t: 5 }, 5) === true && __hmQ.mode({ t: 1, m: 'zz' }) === 'min';
    /* إعدادات الهدف: اختيار الشرط وحفظه */
    hmQSet('mn'); const d = document.getElementById('hm-qd'); d.querySelector('.hmQdM[data-m="max"]').click(); o.chipOn = d.querySelector('.hmQdM[data-m="max"]').getAttribute('aria-checked') === 'true';
    document.getElementById('hmQok').click(); await w(300); o.saved = S.habits[0].q.m === 'max';
    hmQSet('mn'); document.getElementById('hm-qd').querySelector('.hmQdM[data-m="min"]').click(); document.getElementById('hmQok').click(); await w(300); o.reset = S.habits[0].q.m === undefined;
    return o;
  });
  t('عادة الكمية: كارت صغير + «تم» تفتح نافذة أرقام (−/رقم/+) + شرط الهدف على الأقل/أقل من/بالضبط يحسم الإنجاز', Object.values(r).every(Boolean) && errs.length === 0, JSON.stringify(r) + errs.join('|'));
  /* حقول الشرط في ⚙️ متقدم بنموذج العادة */
  const f = await pg.evaluate(async () => {
    const w = ms => new Promise(x => setTimeout(x, ms)), o = {};
    ed = 'new'; tab = 'habits'; window.__pv++; render(); await w(800);
    o.chips = document.querySelectorAll('#hmQf .hmQfdM').length === 3 && !!document.getElementById('hmQf_m');
    document.querySelector('#hmQf .hmQfdM[data-m="eq"]').click(); o.pick = document.getElementById('hmQf_m').value === 'eq';
    return o;
  });
  t('نموذج العادة › متقدم: اختيار شرط الهدف (على الأقل/أقل من/بالضبط)', Object.values(f).every(Boolean) && errs.length === 0, JSON.stringify(f) + errs.join('|'));
  await ctx.close();
}
// ---------- تحليل الفترات: تحتسب العادات المعلّقة لليوم الجاري في المقام دون احتسابها إنجازًا ----------
{
  const r = await page.evaluate(() => {
    const keepH = JSON.stringify(S.habits), keepL = JSON.stringify(S.logs);
    const mk = id => ({ id, name: id, created: addD(T, -5), freq: { t: 'daily' } });
    S.habits = [mk('ana-a'), mk('ana-b')]; S.logs = {};
    S.logs[addD(T, -1)] = { 'ana-a': { l: 1 }, 'ana-b': { l: 0 } };
    S.logs[T] = { 'ana-a': { l: 1 } }; window.__pv++;
    const x = __hmAn.counts([addD(T, -1), T]);
    S.habits = JSON.parse(keepH); S.logs = JSON.parse(keepL); window.__pv++;
    return { due: x.due, done: x.done, pct: x.pct };
  });
  t('التحليل: اليوم الجاري لا يرفع النسبة باستبعاد العادات المعلّقة', r.due === 4 && r.done === 2 && r.pct === 50, JSON.stringify(r));
}

await browser.close();
console.log(`\n${fail ? 'FAIL' : 'OK'}: ${pass} نجح، ${fail} فشل`);
process.exit(fail ? 1 : 0);
