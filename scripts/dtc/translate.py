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
def load():
    # The model is old and stored in PyTorch's pickle format. Prefer a safetensors copy when the hub has one.
    for rev in [None, "refs/pr/1", "refs/pr/2", "refs/pr/3", "refs/pr/4"]:
        try:
            return MarianMTModel.from_pretrained(name, revision=rev, use_safetensors=True)
        except Exception as e:
            print("no safetensors at", rev, type(e).__name__, flush=True)
    # Last resort: the official Helsinki-NLP file, loaded directly (trusted source, runs only on the CI runner).
    from huggingface_hub import hf_hub_download
    from transformers import MarianConfig
    m = MarianMTModel(MarianConfig.from_pretrained(name))
    sd = torch.load(hf_hub_download(name, "pytorch_model.bin"), map_location="cpu", weights_only=False)
    print("loaded .bin", m.load_state_dict(sd, strict=False), flush=True)
    m.tie_weights()
    return m
model = load().eval()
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
