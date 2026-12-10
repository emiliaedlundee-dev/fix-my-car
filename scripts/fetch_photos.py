"""Find one free-licensed photo (Wikimedia Commons) for every car model in data.js.
Writes photos/<brand>-<model>.jpg and photos/index.json {"Brand|Model": {f, a, l, u}}.
Models already in photos/index.json are kept, so it can be re-run. Run by .github/workflows/photos.yml."""
import json, re, time, html, io, os, sys, urllib.parse, urllib.request
from PIL import Image
UA = "FixMyCarBot/1.0 (https://github.com/emiliaedlundee-dev/fix-my-car)"
src = open("data.js", encoding="utf8").read()
M = re.search(r"const MODELS=\{(.*?)\};", src, re.S).group(1)
BR = [(b, v.split(",")) for b, v in re.findall(r'"([^"]+)":"([^"]+)"', M)]
BADW = "interior innen engine motorraum rear heck back badge dash logo emblem wheel wheels felge detail cockpit inside seat seats trunk boot light lights lamp grille crash wreck damage damaged race racing rally police polizei taxi toy lego diecast miniature concept prototype limo limousine tuning rust interieur steering ambulance fire camper advert brochure drawing sketch map hinten heckansicht rückansicht tail engine bay dashboard key".split()
BAD = re.compile(r"\b(" + "|".join(BADW) + r")\b|model car|\.svg|\.tif|\.png", re.I)
OK = re.compile(r"^(CC BY(-SA)? [0-9.]+|CC0|Public domain)", re.I)
os.makedirs("photos", exist_ok=True)
IDX = "photos/index.json"
idx = json.load(open(IDX)) if os.path.exists(IDX) else {}
def req(url, tries=6):
    for i in range(tries):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": UA}), timeout=60) as r:
                return r.read()
        except Exception as e:
            print("  retry", getattr(e, "code", e), flush=True); time.sleep(10 * (i + 1))
    return None
def slug(s): return re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")
def search(q, mt, bn):
    u = "https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode({"action": "query", "format": "json", "generator": "search", "gsrsearch": q, "gsrnamespace": "6", "gsrlimit": "50", "prop": "imageinfo", "iiprop": "url|extmetadata|size", "iiurlwidth": "960", "iiextmetadatafilter": "LicenseShortName|Artist"})
    b = req(u)
    if not b: return []
    L = []
    for p in json.loads(b).get("query", {}).get("pages", {}).values():
        t = p["title"]; tl = t.lower(); flat = re.sub(r"[-_ ,()]", "", tl)
        ii = (p.get("imageinfo") or [{}])[0]; md = ii.get("extmetadata", {})
        lic = html.unescape(md.get("LicenseShortName", {}).get("value", ""))
        if not tl.endswith((".jpg", ".jpeg")) or mt not in flat or BAD.search(t[5:]) or not OK.search(lic): continue
        w, h = ii.get("width", 0), ii.get("height", 1)
        if w < 1000 or w < h * 1.25 or w > h * 2.2: continue
        sc = -p.get("index", 50) * 0.1
        if bn in flat: sc += 3
        if re.search(r"front|vorne|\bfl\b|3/4|frontansicht|vorderansicht|avant", tl): sc += 4
        if re.search(r"(19|20)\d\d", t): sc += 1
        if re.search(r"\b(img|dsc|p\d{5,})", tl): sc -= 1
        art = html.unescape(re.sub("<[^>]+>", "", md.get("Artist", {}).get("value", ""))).strip()[:100]
        L.append((sc, t, ii.get("thumburl"), ii.get("descriptionurl"), lic, art))
    return sorted(L, reverse=True)
found = 0
for b, ms in BR:
    bn = re.sub(r"[-_ ]", "", b.lower())
    for m in ms:
        k = f"{b}|{m}"
        if k in idx: continue
        mt = re.sub(r"[-_ ]", "", m.lower())
        L = search(f'"{b}" "{m}"', mt, bn) or search(f"{b} {m}", mt, bn)
        time.sleep(1)
        for sc, t, tu, page, lic, art in L[:3]:
            data = req(tu)
            if not data: continue
            try:
                im = Image.open(io.BytesIO(data)).convert("RGB")
            except Exception:
                continue
            im.thumbnail((800, 600))
            fn = f"photos/{slug(b)}-{slug(m)}.jpg"
            im.save(fn, "JPEG", quality=74, optimize=True, progressive=True)
            idx[k] = {"f": fn, "a": art or "Wikimedia Commons", "l": lic, "u": page}
            found += 1; print("OK ", k, "<-", t, flush=True)
            break
        else:
            print("-- ", k, "no photo", flush=True)
        json.dump(idx, open(IDX, "w", encoding="utf8"), ensure_ascii=False, indent=0, sort_keys=True)
        time.sleep(1)
print("found", found, "total", len(idx))
