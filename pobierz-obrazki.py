#!/usr/bin/env python3
"""Pobiera zdjęcia produktów do assets/img i przepisuje odwołania w data.js.

Uruchom w katalogu wdrozenia:  python3 pobierz-obrazki.py
"""
import json, os, re, sys
from concurrent.futures import ThreadPoolExecutor

try:
    import requests
except ImportError:
    sys.exit("Brak biblioteki requests: pip install requests")

DATA = os.path.join(os.path.dirname(__file__), "assets", "js", "data.js")
IMG = os.path.join(os.path.dirname(__file__), "assets", "img")

def load():
    raw = open(DATA, encoding="utf-8").read().strip()
    raw = re.sub(r"^window\.DATA\s*=\s*", "", raw)
    raw = raw.rstrip(";")
    return json.loads(raw)

def pid(url):
    m = re.search(r"productGfx_(\d+)_", url)
    return m.group(1) if m else None

def main():
    items = load()
    os.makedirs(IMG, exist_ok=True)
    urls = {}
    for it in items:
        for u in [it.get("i", "")] + list(it.get("g") or []):
            p = pid(u)
            if p and u.startswith("http"):
                urls[p] = u
    print("zdjęć do pobrania:", len(urls))
    sess = requests.Session()
    sess.headers.update({"User-Agent": "Mozilla/5.0"})

    def get(item):
        p, u = item
        dest = os.path.join(IMG, p + ".webp")
        if os.path.exists(dest) and os.path.getsize(dest) > 1000:
            return p, True
        try:
            r = sess.get(u, timeout=30)
            if r.status_code == 200 and len(r.content) > 500:
                open(dest, "wb").write(r.content)
                return p, True
        except Exception:
            pass
        return p, False

    ok = bad = 0
    with ThreadPoolExecutor(8) as ex:
        for p, good in ex.map(get, urls.items()):
            ok += good
            bad += (not good)
    print("pobrane:", ok, "błędy:", bad)

    for it in items:
        if it.get("i"):
            p = pid(it["i"])
            if p and os.path.exists(os.path.join(IMG, p + ".webp")):
                it["i"] = "assets/img/%s.webp" % p
        gal = []
        for u in it.get("g") or []:
            p = pid(u)
            if p and os.path.exists(os.path.join(IMG, p + ".webp")):
                gal.append("assets/img/%s.webp" % p)
        if gal:
            it["g"] = gal
    out = "window.DATA=" + json.dumps(items, ensure_ascii=False, separators=(",", ":")) + ";"
    open(DATA, "w", encoding="utf-8").write(out)
    print("data.js przepisany na pliki lokalne")

if __name__ == "__main__":
    main()
