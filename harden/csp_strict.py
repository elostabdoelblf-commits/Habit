"""CSP صارم (اختياري): بدل 'unsafe-inline' في script-src بنحسب sha256 لكل <script> مضمّن.
الاستخدام من harden/setup.sh لما CSP_STRICT=1. الدوال هنا نقية عشان تتختبر لوحدها."""
import base64, hashlib, re

_SCRIPT = re.compile(r'<script\b([^>]*)>(.*?)</script>', re.S | re.I)

def inline_scripts(html):
    """نصوص السكربتات المضمّنة (اللي مالهاش src) بالظبط زي ما المتصفح هيحسبها."""
    return [body for attrs, body in _SCRIPT.findall(html) if not re.search(r'\bsrc\s*=', attrs, re.I) and body.strip()]

def hashes(html):
    out = []
    for b in inline_scripts(html):
        h = "'sha256-" + base64.b64encode(hashlib.sha256(b.encode('utf-8')).digest()).decode() + "'"
        if h not in out:
            out.append(h)
    return out

def strict_script_src(html, extra=""):
    return "script-src 'self' " + " ".join(hashes(html)) + " 'wasm-unsafe-eval' blob: " + extra
