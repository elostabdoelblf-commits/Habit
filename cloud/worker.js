// Cloudflare Worker — تخزين نسخ مشفّرة فقط (الخادم مبيشوفش بياناتك؛ التشفير جوه التطبيق).
// النشر: wrangler kv namespace create HM  ->  ضع الـ id في wrangler.toml (binding = "HM")  ->  wrangler deploy
// المسارات: PUT /b/<id>  (جسم JSON ≤ 3MB)   GET /b/<id>   DELETE /b/<id>   — الـ id مشتق من كلمة السر داخل التطبيق.
const MAX = 3 * 1024 * 1024;
const H = { 'access-control-allow-origin': '*', 'access-control-allow-methods': 'GET,PUT,DELETE,OPTIONS', 'access-control-allow-headers': 'content-type', 'cache-control': 'no-store' };
const res = (b, s = 200, t = 'application/json') => new Response(b, { status: s, headers: { ...H, 'content-type': t } });
export default {
  async fetch(req, env) {
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: H });
    const m = new URL(req.url).pathname.match(/^\/b\/([0-9a-f]{64})$/);
    if (!m) return res('{"error":"not found"}', 404);
    const key = 'b:' + m[1];
    if (req.method === 'GET') {
      const v = await env.HM.get(key);
      return v === null ? res('{"error":"empty"}', 404) : res(v);
    }
    if (req.method === 'PUT') {
      const len = +(req.headers.get('content-length') || 0);
      if (len > MAX) return res('{"error":"too large"}', 413);
      const body = await req.text();
      if (body.length > MAX) return res('{"error":"too large"}', 413);
      try { const o = JSON.parse(body); if (!o || o.v !== 1 || typeof o.c !== 'string') throw 0; } catch (e) { return res('{"error":"bad body"}', 400); }
      await env.HM.put(key, body);
      return res('{"ok":true}');
    }
    if (req.method === 'DELETE') {
      await env.HM.delete(key); // حذف النسخة المشفّرة نهائيًا (idempotent)
      return res('{"ok":true}');
    }
    return res('{"error":"method"}', 405);
  }
};
