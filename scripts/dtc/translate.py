"""Machine-translate one chunk of English fault code texts to Swedish with the free Opus-MT model (Helsinki-NLP/opus-mt-en-sv, CC BY 4.0).

Usage: python scripts/dtc/translate.py <n>   reads dtc/work/seg-<n>.json, writes dtc/work/sv-<n>.json {english: swedish}
Runs on GitHub Actions (see .github/workflows/dtc.yml). The app marks these texts as machine translated.
"""
import json, re, sys, time
import torch
from transformers import MarianMTModel, MarianTokenizer

n = sys.argv[1]
segs = json.load(open(f"dtc/work/seg-{n}.json", encoding="utf8"))
name = "Helsinki-NLP/opus-mt-en-sv"
tok = MarianTokenizer.from_pretrained(name)
model = MarianMTModel.from_pretrained(name).eval()
torch.set_num_threads(4)


out, t0 = {}, time.time()
order = sorted(range(len(segs)), key=lambda i: len(segs[i]))
B = 32
for s in range(0, len(order), B):
    batch = [segs[i] for i in order[s:s + B]]
    enc = tok(batch, return_tensors="pt", padding=True, truncation=True, max_length=400)
    with torch.no_grad():
        gen = model.generate(**enc, num_beams=1, max_new_tokens=400)
    for en, sv in zip(batch, tok.batch_decode(gen, skip_special_tokens=True)):
        out[en] = sv.strip()
    if s % (B * 20) == 0:
        print(f"{s}/{len(segs)} {time.time() - t0:.0f}s", flush=True)
json.dump(out, open(f"dtc/work/sv-{n}.json", "w", encoding="utf8"), ensure_ascii=False)
print("done", len(out), f"{time.time() - t0:.0f}s")
