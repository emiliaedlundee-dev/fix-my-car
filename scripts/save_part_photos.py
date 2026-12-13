"""Download the chosen part photos (scripts/part_pick.json: job -> Commons file title,
taken from parts/candidates.json) into parts/, with credits in parts/index.json."""
import json, re, io, os, time, urllib.request
from PIL import Image
UA = "FixMyCarBot/1.0 (https://github.com/emiliaedlundee-dev/fix-my-car)"
C = json.load(open("parts/candidates.json", encoding="utf8"))
P = json.load(open("scripts/part_pick.json", encoding="utf8"))
IDX = "parts/index.json"
idx = json.load(open(IDX, encoding="utf8")) if os.path.exists(IDX) else {}
def slug(s): return re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")
def get(u):
    for i in range(3):
        try:
            with urllib.request.urlopen(urllib.request.Request(u, headers={"User-Agent": UA}), timeout=60) as r: return r.read()
        except Exception as e: print("retry", e); time.sleep(5 * (i + 1))
pool = {x["t"]: x for L in C.values() for x in L}
for job, title in P.items():
    if idx.get(job, {}).get("t") == title: continue
    x = pool.get(title)
    if not x: print("missing", job); continue
    u = re.sub(r"/\d+px-", "/960px-", x["thumb"]) if x["w"] > 960 else x["url"]
    b = get(u) or get(x["thumb"])
    if not b: print("failed", job); continue
    im = Image.open(io.BytesIO(b)).convert("RGB"); im.thumbnail((720, 720))
    f = slug(job) + ".jpg"; im.save("parts/" + f, quality=80, optimize=True)
    idx[job] = {"f": f, "t": title, "u": x["u"], "l": x["l"], "a": x["a"]}
    print("saved", job, im.size, flush=True)
for job in list(idx):
    if job not in P: os.remove("parts/" + idx[job]["f"]); del idx[job]
json.dump(idx, open(IDX, "w", encoding="utf8"), ensure_ascii=False, indent=0)
