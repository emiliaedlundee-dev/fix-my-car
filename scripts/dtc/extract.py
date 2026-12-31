"""Read the OBDex generic code files (CC0) and list every unique English text that needs a Swedish translation.

Usage: python scripts/dtc/extract.py <obdex-folder> <chunks>
Writes dtc/work/codes.json (compact English data) and dtc/work/seg-<n>.json (texts to translate, split into chunks).
"""
import glob, json, os, re, sys
import yaml

src, chunks = sys.argv[1], int(sys.argv[2])
codes = []
for f in sorted(glob.glob(os.path.join(src, "data/generic/*.yaml"))):
    codes += yaml.safe_load(open(f, encoding="utf8"))

SENT = re.compile(r"(?<=[.!?])\s+(?=[A-Z0-9(])")
def sentences(t):
    return [s for s in SENT.split((t or "").strip()) if s]

def comp_text(c):
    return c.replace("_", " ")

segs = set()
out = []
for c in codes:
    t = c["title"]["en"].strip()
    d = c["description"]["en"].strip()
    causes = [[x.get("likelihood", ""), x["label"]["en"].strip()] for x in c.get("common_causes") or []]
    sym = [s["en"].strip() for s in c.get("symptoms") or []]
    comp = c.get("affected_components") or []
    r = c.get("repair") or {}
    segs.add(t)
    segs.update(sentences(d))
    segs.update(x[1] for x in causes)
    segs.update(sym)
    segs.update(comp_text(x) for x in comp)
    out.append({
        "c": c["code"], "k": c["category"], "t": t, "d": d, "comp": comp, "ca": causes, "sy": sym,
        "df": r.get("difficulty"), "diy": r.get("diy_possible"), "fl": c.get("flags") or {},
        "rel": c.get("related_codes") or [], "src": c.get("sources") or [], "rev": c.get("reviewed"),
    })

os.makedirs("dtc/work", exist_ok=True)
json.dump(out, open("dtc/work/codes.json", "w", encoding="utf8"), ensure_ascii=False)
segs = sorted(segs)
n = (len(segs) + chunks - 1) // chunks
for i in range(chunks):
    json.dump(segs[i * n:(i + 1) * n], open(f"dtc/work/seg-{i}.json", "w", encoding="utf8"), ensure_ascii=False)
print(len(out), "codes,", len(segs), "unique texts,", sum(len(s) for s in segs), "characters")
