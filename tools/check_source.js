#!/usr/bin/env node
/* check_source.js — شبكة أمان لـ source/ (بدون تشغيل التطبيق)
   الاستخدام:  node tools/check_source.js [source_dir=source] [--info]
   يفحص كل ملفات JS بالترتيب الحقيقي للتنفيذ (من manifest.json):
     1) خطأ صياغة في أي ملف                      → فشل
     2) تعارض let/const/class مع أي تعريف عام آخر في ملف تاني
        (في المتصفح السكريبت التاني بيفشل بالكامل وبصمت)   → فشل
   --info : يطبع كمان الدوال المعرّفة أكتر من مرة (طبقات الباتش) — للمعلومية فقط.
   يحتاج acorn:  npm i --no-save acorn@8                                            */
const fs = require('fs'), path = require('path');
const acorn = require('acorn');
const dir = process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2] : 'source';
const info = process.argv.includes('--info');
const man = JSON.parse(fs.readFileSync(path.join(dir, 'manifest.json'), 'utf8')).filter(m => m.type === 'js' || m.tag === 'script');

const names = (p, out) => {                       // أسماء من pattern (destructuring)
  if (!p) return;
  switch (p.type) {
    case 'Identifier': out.push(p.name); break;
    case 'ObjectPattern': p.properties.forEach(x => names(x.value || x.argument, out)); break;
    case 'ArrayPattern': p.elements.forEach(x => names(x, out)); break;
    case 'AssignmentPattern': names(p.left, out); break;
    case 'RestElement': names(p.argument, out); break;
  }
};
const collectVars = (n, out) => {                 // var بتتعمل hoist للعام حتى جوه if/for/try — بس مش جوه الدوال
  if (!n || typeof n.type !== 'string') return;
  if (/Function/.test(n.type)) return;
  if (n.type === 'VariableDeclaration' && n.kind === 'var') n.declarations.forEach(d => names(d.id, out));
  for (const k in n) { const v = n[k]; if (Array.isArray(v)) v.forEach(x => x && typeof x.type === 'string' && collectVars(x, out)); else if (v && typeof v.type === 'string') collectVars(v, out); }
};

const decl = new Map();                           // name -> [{file, kind}]
let errors = 0;
const add = (name, file, kind, line) => { (decl.get(name) || decl.set(name, []).get(name)).push({ file, kind, line }); };

for (const m of man) {
  const code = fs.readFileSync(path.join(dir, m.file), 'utf8');
  let ast;
  try { ast = acorn.parse(code, { ecmaVersion: 'latest', sourceType: 'script', allowHashBang: true, locations: true }); }
  catch (e) { console.log(`✗ SYNTAX  ${m.file}:${e.loc ? e.loc.line : '?'}  ${e.message}`); errors++; continue; }
  for (const s of ast.body) {
    if (s.type === 'FunctionDeclaration') add(s.id.name, m.file, 'function', s.loc.start.line);
    else if (s.type === 'ClassDeclaration') add(s.id.name, m.file, 'class', s.loc.start.line);
    else if (s.type === 'VariableDeclaration' && s.kind !== 'var') { const o = []; s.declarations.forEach(d => names(d.id, o)); o.forEach(x => add(x, m.file, s.kind, s.loc.start.line)); }
  }
  const vs = []; collectVars(ast, vs); [...new Set(vs)].forEach(x => add(x, m.file, 'var', 0));
}

const LEX = k => k === 'let' || k === 'const' || k === 'class';
for (const [name, list] of decl) {
  // نفس الملف مرتين = SyntaxError واضح كان اتكشف في الـ parse، فبنقارن بين الملفات بس
  const files = [...new Set(list.map(x => x.file))];
  if (files.length < 2) continue;
  if (!list.some(x => LEX(x.kind))) continue;     // var/function متكررين قانونيين (الأخير يكسب)
  const first = list[0];
  for (const x of list.slice(1)) {
    if (x.file === first.file) continue;
    if (LEX(x.kind) || LEX(first.kind) || list.some(y => LEX(y.kind) && y.file !== x.file)) {
      console.log(`✗ CONFLICT '${name}': ${first.kind} في ${first.file} ↔ ${x.kind} في ${x.file}${x.line ? ':' + x.line : ''}  (السكريبت التاني بيفشل بصمت في المتصفح)`);
      errors++; break;
    }
  }
}

if (info) {
  const rep = [...decl].map(([n, l]) => [n, l.filter(x => x.kind === 'function')]).filter(([, l]) => new Set(l.map(x => x.file)).size > 1).sort((a, b) => b[1].length - a[1].length);
  console.log(`\nℹ دوال معرّفة في أكتر من ملف (طبقات): ${rep.length}`);
  rep.slice(0, 25).forEach(([n, l]) => console.log(`  ${n}  ×${l.length}  ← ${[...new Set(l.map(x => x.file))].slice(-2).join(' , ')}`));
}
console.log(errors ? `\nFAIL: ${errors} مشكلة في ${man.length} ملف` : `\nOK: ${man.length} ملف JS سليم، مفيش تعارض عام`);
process.exit(errors ? 1 : 0);
