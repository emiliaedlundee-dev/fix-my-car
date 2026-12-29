"""Find one free-licensed photo (Wikimedia Commons) for every car model in data.js.
Writes photos/<brand>-<model>.jpg and photos/index.json {"Brand|Model": {f, a, l, u}}.
Models already in photos/index.json are kept, so it can be re-run. Run by .github/workflows/photos.yml."""
import json, re, time, html, io, os, sys, urllib.parse, urllib.request
from PIL import Image
UA = "FixMyCarBot/1.0 (https://github.com/emiliaedlundee-dev/fix-my-car)"
src = open("data.js", encoding="utf8").read()
M = re.search(r"const MODELS=\{(.*?)\};", src, re.S).group(1)
BR = [(b, v.split(",")) for b, v in re.findall(r'"([^"]+)":"([^"]+)"', M)]
BADW = "buttons button console switches interior innen engine motorraum rear heck back badge dash logo emblem wheel wheels felge detail cockpit inside seat seats trunk boot light lights lamp grille crash wreck damage damaged race racing rally police polizei taxi toy lego diecast miniature concept prototype limo limousine tuning rust interieur steering ambulance fire camper advert brochure drawing sketch map hinten heckansicht rückansicht tail engine bay dashboard key crowd people spectators parade festival airplane aircraft plane motorcycle motorbike scooter bike".split()
BAD = re.compile(r"\b(" + "|".join(BADW) + r")\b|model car|\.svg|\.tif|\.png", re.I)
OK = re.compile(r"^(CC BY(-SA)? [0-9.]+|CC0|Public domain)", re.I)
os.makedirs("photos", exist_ok=True)
IDX = "photos/index.json"
idx = json.load(open(IDX)) if os.path.exists(IDX) else {}
START = time.time()
def req(url, tries=3):
    for i in range(tries):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": UA}), timeout=60) as r:
                return r.read()
        except Exception as e:
            print("  retry", getattr(e, "code", e), flush=True); time.sleep(15 * (i + 1))
    return None
def slug(s): return re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")
def search(q, mt, bn, brand=""):
    u = "https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode({"action": "query", "format": "json", "generator": "search", "gsrsearch": q, "gsrnamespace": "6", "gsrlimit": "50", "prop": "imageinfo", "iiprop": "url|extmetadata|size", "iiurlwidth": "960", "iiextmetadatafilter": "LicenseShortName|Artist"})
    for i in range(3):
        b = req(u)
        if not b: return None
        d = json.loads(b)
        if "error" not in d: break
        print("  api error", d["error"].get("code"), flush=True); time.sleep(15 * (i + 1))
    else: return None
    pages = d.get("query", {}).get("pages", {})
    print("  search", repr(q), len(pages), "results", flush=True)
    L = []
    for p in pages.values():
        t = p["title"]; tl = t.lower(); flat = re.sub(r"[-_ ,()]", "", tl)
        ii = (p.get("imageinfo") or [{}])[0]; md = ii.get("extmetadata", {})
        lic = html.unescape(md.get("LicenseShortName", {}).get("value", ""))
        if not tl.endswith((".jpg", ".jpeg")) or mt not in flat or BAD.search(re.sub(re.escape(brand), "", t[5:], flags=re.I) if brand else t[5:]) or not OK.search(lic): continue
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
REDO = json.load(open("scripts/photo_redo.json")) if os.path.exists("scripts/photo_redo.json") else {}
found = 0
for b, ms in BR:
    bn = re.sub(r"[-_ ]", "", b.lower())
    for m in ms:
        if time.time() - START > 1500: break
        k = f"{b}|{m}"
        mt = re.sub(r"[-_ ]", "", m.lower())
        old = idx.get(k)
        if k in REDO and idx.get(k + "#tried") == REDO[k]: continue
        if k in REDO and (not old or old.get("q") != REDO[k]):
            q, _, rx = REDO[k].partition("||")
            L = search(q, mt, bn, b)
            if L is None: print("-- ", k, "search busy, try later", flush=True); continue
            L = [x for x in L if (not old or x[3] != old.get("u")) and (not rx or re.search(rx, x[1].lower()))]
            L = [x for x in L if re.search(r"front|vorne|3/4|\bfl\b|avant", x[1].lower())] or L
        elif old: continue
        else: L = search(f'"{b}" "{m}"', mt, bn, b) or search(f"{b} {m}", mt, bn, b) or []
        time.sleep(3)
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
            if k in REDO: idx[k]["q"] = REDO[k]
            found += 1; print("OK ", k, "<-", t, flush=True)
            break
        else:
            print("-- ", k, "no photo", flush=True)
            if k in REDO and old:
                idx.pop(k, None)
                if os.path.exists(old["f"]): os.remove(old["f"])
                idx[k + "#tried"] = REDO[k]
        json.dump(idx, open(IDX, "w", encoding="utf8"), ensure_ascii=False, indent=0, sort_keys=True)
        time.sleep(3)
print("found", found, "total", len(idx))
