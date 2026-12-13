"""Find free-licensed photos (Wikimedia Commons) of each car part in scripts/part_queries.json.
Writes parts/candidates.json {"Job": [{t, thumb, u, l, a, w, h}, ...]} (best first).
The chosen photos are then saved in parts/ with credits in parts/index.json.
Run by .github/workflows/parts.yml (Wikimedia's API blocks the Claude workspace)."""
import json, re, time, html, os, urllib.parse, urllib.request
UA = "FixMyCarBot/1.0 (https://github.com/emiliaedlundee-dev/fix-my-car)"
Q = json.load(open("scripts/part_queries.json", encoding="utf8"))
# Jobs listed in part_queries_redo.json are searched again with those queries; the rest are kept.
REDO = json.load(open("scripts/part_queries_redo.json", encoding="utf8")) if os.path.exists("scripts/part_queries_redo.json") else {}
OK = re.compile(r"^(CC BY(-SA)? [0-9.]+|CC0|Public domain)", re.I)
BAD = re.compile(r"\b(logo|icon|diagram|schematic|drawing|patent|advert|toy|lego|poster|stamp|map|chart|scheme|museum)\b|\.svg|\.tif|\.gif|\.pdf|\.webm|\.ogv", re.I)
def req(url, tries=6):
    for i in range(tries):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": UA}), timeout=60) as r:
                return r.read()
        except Exception as e:
            print("  retry", getattr(e, "code", e), flush=True); time.sleep(10 * (i + 1))
    return None
def search(q):
    u = "https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode({"action": "query", "format": "json", "generator": "search", "gsrsearch": q, "gsrnamespace": "6", "gsrlimit": "40", "prop": "imageinfo", "iiprop": "url|extmetadata|size", "iiurlwidth": "330", "iiextmetadatafilter": "LicenseShortName|Artist"})
    b = req(u)
    if not b: return []
    pages = sorted(json.loads(b).get("query", {}).get("pages", {}).values(), key=lambda p: p.get("index", 99))
    out = []
    for p in pages:
        t = p["title"]; ii = (p.get("imageinfo") or [{}])[0]; md = ii.get("extmetadata", {})
        lic = html.unescape(md.get("LicenseShortName", {}).get("value", ""))
        if BAD.search(t) or not OK.search(lic) or not t.lower().endswith((".jpg", ".jpeg", ".png")): continue
        if ii.get("width", 0) < 600: continue
        art = html.unescape(re.sub("<[^>]+>", "", md.get("Artist", {}).get("value", ""))).strip()[:100]
        out.append({"t": t, "thumb": ii.get("thumburl"), "url": ii.get("url"), "u": ii.get("descriptionurl"), "l": lic, "a": art, "w": ii.get("width"), "h": ii.get("height")})
    return out
os.makedirs("parts", exist_ok=True)
res = json.load(open("parts/candidates.json", encoding="utf8")) if os.path.exists("parts/candidates.json") else {}
todo = REDO if REDO else Q
for job, (q, rx) in todo.items():
    r = re.compile(rx, re.I)
    L = [x for x in search(q) if r.search(x["t"])]
    if len(L) < 4:
        seen = {x["t"] for x in L}
        L += [x for x in search(q + " car") if r.search(x["t"]) and x["t"] not in seen]
    if REDO:
        seen = {x["t"] for x in res.get(job, [])}
        res[job] = res.get(job, [])[:0] + [x for x in L if x["t"] not in seen][:8]
    else:
        res[job] = L[:8]
    print(job, len(L), flush=True)
    time.sleep(1)
json.dump(res, open("parts/candidates.json", "w", encoding="utf8"), ensure_ascii=False, indent=0)
