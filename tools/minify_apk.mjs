// تصغير نسخة الـAPK فقط (index.html الأصلي ما بيتغيّرش). آمن: ما بيغيّرش أسماء المتغيرات (الوحدات بتتشارك أسماء عامة)،
// وبيرجّع الأصل لو أي سكربت فشل في التحويل أو الفحص. الاستعمال: node tools/minify_apk.mjs in.html out.html
import fs from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
let esbuild;
try { esbuild = require('esbuild'); } catch (e) { try { esbuild = require('/opt/npm-tools/node_modules/esbuild'); } catch (e2) { console.error('esbuild مش موجود — تخطّي التصغير'); process.exit(2); } }
const [, , inp, out] = process.argv;
const src = fs.readFileSync(inp, 'utf8');
let nJs = 0, nCss = 0, fail = 0;
let html = src.replace(/<script\b([^>]*)>([\s\S]*?)<\/script>/g, (m, attrs, body) => {
  if (/\bsrc=/.test(attrs) || /type="(?!text\/javascript)/.test(attrs) || !body.trim()) return m;
  try {
    const r = esbuild.transformSync(body, { minifyWhitespace: true, minifySyntax: false, minifyIdentifiers: false, legalComments: 'none', target: 'es2019', charset: 'utf8' });
    nJs++; return '<script' + attrs + '>' + r.code.replace(/<\/script/gi, '<\\/script') + '</script>';
  } catch (e) { fail++; return m; }
});
html = html.replace(/<style\b([^>]*)>([\s\S]*?)<\/style>/g, (m, attrs, body) => {
  if (!body.trim()) return m;
  try { const r = esbuild.transformSync(body, { loader: 'css', minify: true, charset: 'utf8' }); nCss++; return '<style' + attrs + '>' + r.code + '</style>'; } catch (e) { fail++; return m; }
});
fs.writeFileSync(out, html);
const a = Buffer.byteLength(src), b = Buffer.byteLength(html);
console.log(`minify: js=${nJs} css=${nCss} fail=${fail} ${a} -> ${b} bytes (${(100 - 100 * b / a).toFixed(1)}% أصغر)`);
