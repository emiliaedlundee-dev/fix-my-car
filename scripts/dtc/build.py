"""Combine the English OBDex data and the Swedish machine translation into the files the app reads.

Usage: python scripts/dtc/build.py
Reads dtc/work/codes.json and dtc/work/sv-*.json. Writes:
  dtc/index.json      every code with title, severity and which file holds the rest, for search
  dtc/g/<P04>.json    full entries, one file per first three characters, loaded only when needed
  dtc/meta.json       counts, source and licence
Severity and "can I keep driving" are general rules from the kind of code (see RULES below), not a diagnosis.
"""
import glob, json, os, re

codes = json.load(open("dtc/work/codes.json", encoding="utf8"))
sv = {}
for f in glob.glob("dtc/work/sv-*.json"):
    sv.update(json.load(open(f, encoding="utf8")))

SENT = re.compile(r"(?<=[.!?])\s+(?=[A-Z0-9(])")
missing = set()
def tr(t):
    if not t: return t
    if t in sv: return sv[t]
    missing.add(t); return None
def tr_long(t):
    parts = [tr(s) for s in SENT.split(t.strip()) if s]
    return None if any(p is None for p in parts) else " ".join(parts)

# Severity: 3 = stop and get help, 2 = drive carefully to a workshop, 1 = usually fine to drive, get it checked soon.
# Each rule has a reason id that the app explains in plain words.
STOP = [
    ("oil", re.compile(r"oil pressure", re.I)),
    ("heat", re.compile(r"over.?temperature|overheat|temperature (too )?high|excessive temperature", re.I)),
    ("brake", re.compile(r"brake (fluid|pressure|booster)|master cylinder", re.I)),
    ("fuel_leak", re.compile(r"fuel (leak|pressure too high)", re.I)),
    ("hv", re.compile(r"isolation|insulation resistance|high voltage .*(leak|fault|interlock)", re.I)),
]
CAREFUL = [
    ("misfire", re.compile(r"misfire", re.I)),
    ("abs", re.compile(r"\b(abs|wheel speed|traction|stability|yaw rate)\b", re.I)),
    ("srs", re.compile(r"\b(airbag|srs|restraint|pretensioner|seat ?belt|occupant|deployment|squib|curtain|side impact|frontal)\b", re.I)),
    ("steer", re.compile(r"steering", re.I)),
    ("trans", re.compile(r"transmission|gear|clutch|torque converter|shift", re.I)),
    ("throttle", re.compile(r"throttle|pedal position|accelerator", re.I)),
    ("hybrid", re.compile(r"hybrid|battery pack|drive motor|inverter|high voltage", re.I)),
]
def severity(c):
    t = c["t"]
    for why, rx in STOP:
        if rx.search(t): return 3, why
    if c["k"] == "network": return 2, "network"
    for why, rx in CAREFUL:
        if rx.search(t): return 2, why
    if c["fl"].get("limp_mode_possible"): return 2, "limp"
    if c["fl"].get("emissions_relevant"): return 1, "emissions"
    return 1, "other"

index, groups = [], {}
for c in codes:
    sev, why = severity(c)
    e = {
        "c": c["c"], "k": c["k"],
        "t": {"en": c["t"], "sv": tr(c["t"])},
        "d": {"en": c["d"], "sv": tr_long(c["d"])},
        "comp": [{"en": x.replace("_", " "), "sv": tr(x.replace("_", " "))} for x in c["comp"]],
        "ca": [{"l": l, "en": t, "sv": tr(t)} for l, t in c["ca"]],
        "sy": [{"en": t, "sv": tr(t)} for t in c["sy"]],
        "df": c["df"], "diy": c["diy"], "fl": c["fl"], "rel": c["rel"], "src": c["src"], "rev": c["rev"],
        "sev": sev, "why": why,
    }
    g = c["c"][:3]
    groups.setdefault(g, []).append(e)
    index.append([c["c"], c["t"], e["t"]["sv"] or "", sev])

os.makedirs("dtc/g", exist_ok=True)
for f in glob.glob("dtc/g/*.json"): os.remove(f)
for g, L in groups.items():
    json.dump(L, open(f"dtc/g/{g}.json", "w", encoding="utf8"), ensure_ascii=False, separators=(",", ":"))
json.dump(index, open("dtc/index.json", "w", encoding="utf8"), ensure_ascii=False, separators=(",", ":"))
json.dump({
    "codes": len(index), "groups": len(groups), "missing_sv": len(missing),
    "source": "OBDex (github.com/foerbsnavi/obdex), generic SAE J2012 codes, data CC0 1.0",
    "sv": "Swedish machine translated with Opus-MT (Helsinki-NLP/opus-mt-en-sv, CC BY 4.0)",
}, open("dtc/meta.json", "w", encoding="utf8"), ensure_ascii=False, indent=1)
print(len(index), "codes in", len(groups), "files; texts without Swedish:", len(missing))
