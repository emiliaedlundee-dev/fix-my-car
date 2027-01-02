"""Better Swedish names for the fault codes.

The first machine translation of the short SAE titles ("Catalyst System Efficiency Below Threshold Bank 1")
was often poor, because the model read Title Case and the letters A, B, C as English words.
This script splits each title into: optional prefix ("Lost Communication With"), the part name,
its letter (A, B...), the kind of fault ("Circuit Low") and the location ("Bank 1 Sensor 2").
Only the part name is machine translated (in lower case, letters protected); the fault and location
parts come from fixed Swedish wording below, and the most common codes have hand-written names.

  python scripts/dtc/titles.py prep    writes dtc/work/seg-t.json (part names to translate)
  python scripts/dtc/translate.py t    (on Actions) writes dtc/work/sv-t.json
  python scripts/dtc/titles.py apply   writes the Swedish names into dtc/index.json and dtc/g/*.json
"""
import json, re, sys, glob, collections

IDX = "dtc/index.json"

# Hand-written names for the most common codes (checked against the English titles).
OVR = {
 "P0100": "Luftmassemätare A, krets", "P0101": "Luftmassemätare A: fel område/funktion", "P0102": "Luftmassemätare A: låg signal", "P0103": "Luftmassemätare A: hög signal",
 "P0106": "Insugstryckgivare (MAP): fel område/funktion", "P0113": "Insugsluftens tempgivare: hög signal", "P0115": "Kylvätskans tempgivare, krets",
 "P0117": "Kylvätskans tempgivare: låg signal", "P0118": "Kylvätskans tempgivare: hög signal", "P0120": "Gasspjällets lägesgivare A, krets", "P0121": "Gasspjällets lägesgivare A: fel område/funktion",
 "P0125": "Kylvätskan blir inte varm nog för bränslereglering", "P0128": "Termostat: kylvätskan under termostatens temperatur",
 "P0130": "Lambdasond, bank 1 givare 1: krets", "P0131": "Lambdasond, bank 1 givare 1: låg spänning", "P0133": "Lambdasond, bank 1 givare 1: långsam reaktion",
 "P0135": "Lambdasondens värme, bank 1 givare 1: krets", "P0136": "Lambdasond, bank 1 givare 2: krets", "P0141": "Lambdasondens värme, bank 1 givare 2: krets",
 "P0171": "För mager bränsleblandning, bank 1", "P0172": "För fet bränsleblandning, bank 1", "P0174": "För mager bränsleblandning, bank 2", "P0175": "För fet bränsleblandning, bank 2",
 "P0300": "Slumpmässig feltändning i flera cylindrar", "P0335": "Vevaxelgivare A, krets", "P0340": "Kamaxelgivare A, krets (bank 1 eller en givare)",
 "P0380": "Glödstift/glödstiftsvärme A, krets", "P0400": "EGR-flöde, fel", "P0401": "EGR-flöde för litet", "P0402": "EGR-flöde för stort",
 "P0420": "Katalysatorns verkningsgrad under gränsvärdet, bank 1", "P0430": "Katalysatorns verkningsgrad under gränsvärdet, bank 2",
 "P0440": "Bränsleångsystemet (EVAP), fel", "P0441": "Bränsleångsystemet (EVAP): felaktigt genomspolningsflöde", "P0442": "Bränsleångsystemet (EVAP): litet läckage",
 "P0446": "Bränsleångsystemet (EVAP): ventilationsstyrning, krets", "P0455": "Bränsleångsystemet (EVAP): stort läckage", "P0456": "Bränsleångsystemet (EVAP): mycket litet läckage",
 "P0500": "Hastighetsgivare A", "P0505": "Tomgångsreglering, fel", "P0506": "Tomgångsvarvtal lägre än väntat", "P0507": "Tomgångsvarvtal högre än väntat",
 "P0520": "Oljetrycksgivare/-kontakt A, krets", "P0562": "Låg systemspänning", "P0563": "Hög systemspänning", "P0600": "Seriell kommunikation, fel",
 "P0700": "Växellådans styrsystem (MIL-begäran)", "P0705": "Växelväljarens lägesgivare, krets", "P0715": "Växellådans ingående varvtalsgivare A, krets",
 "P0720": "Växellådans utgående varvtalsgivare, krets", "P0740": "Momentomvandlarens låskoppling, krets", "P2002": "Partikelfilter bank 1: verkningsgrad under gränsvärdet",
 "P2135": "Gasspjällets/gaspedalens lägesgivare A/B: spänningarna stämmer inte överens", "P242F": "Partikelfilter: askan begränsar flödet, bank 1",
 "U0100": "Förlorad kommunikation med motorstyrenheten (ECM/PCM) A", "U0101": "Förlorad kommunikation med växellådans styrenhet (TCM)", "U0121": "Förlorad kommunikation med ABS-styrenheten",
 "U0140": "Förlorad kommunikation med karosstyrenheten (BCM)", "U0155": "Förlorad kommunikation med instrumentpanelen",
}
for i in range(1, 13):
    OVR[f"P03{i:02d}"] = f"Feltändning i cylinder {i}"

PRE = {"Lost Communication With": "Förlorad kommunikation med", "Invalid Data Received From": "Ogiltiga data från"}
SUF = [
 ("Circuit Range/Performance", "krets, fel område/funktion"), ("Circuit Intermittent/Erratic", "krets, tillfälligt/oregelbundet fel"),
 ("Circuit Intermittent", "krets, tillfälligt fel"), ("Circuit Erratic", "krets, oregelbunden signal"), ("Circuit Low Voltage", "krets, låg spänning"), ("Circuit High Voltage", "krets, hög spänning"),
 ("Circuit Low", "krets, låg signal"), ("Circuit High", "krets, hög signal"), ("Circuit/Open", "krets/avbrott"), ("Circuit Open", "krets, avbrott"),
 ("Circuit Short to Ground", "krets, kortslutning till jord"), ("Circuit Short to Battery", "krets, kortslutning till plus"), ("Circuit Shorted", "krets, kortslutning"), ("Circuit", "krets"),
 ("Range/Performance", "fel område/funktion"), ("Performance", "funktion"), ("Intermittent/Erratic", "tillfälligt/oregelbundet fel"),
 ("Stuck Open", "fastnat öppen"), ("Stuck Closed", "fastnat stängd"), ("Stuck On", "fastnat på"), ("Stuck Off", "fastnat av"), ("Stuck", "fastnat"),
 ("Too High", "för hög"), ("Too Low", "för låg"), ("Too Lean", "för mager blandning"), ("Too Rich", "för fet blandning"), ("Over Temperature", "för hög temperatur"),
 ("Malfunction", "fel"), ("Correlation", "värdena stämmer inte överens"), ("Not Learned", "inte inlärd"), ("Incorrect", "felaktig"),
 ("Low", "låg"), ("High", "hög"), ("Open", "avbrott"), ("Intermittent", "tillfälligt fel"), ("Erratic", "oregelbunden"),
]
LOCW = {"Bank": "bank", "Sensor": "givare", "Cylinder": "cylinder", "Row": "rad", "Left": "vänster", "Right": "höger", "Front": "fram", "Rear": "bak"}
LOC = re.compile(r'(?:\s*[-–]?\s*(?:Bank \d(?: Sensor \d)?|Sensor \d|Cylinder \d+|Row \d|Left Front|Right Front|Left Rear|Right Rear|\((?:Bank|Sensor)[^)]*\))\s*)+$')
ACR = re.compile(r'^(?:[A-Z0-9/]{2,}|[A-Z][a-z]?[A-Z0-9][A-Za-z0-9/]*|NOx|HO2S|EV|O2|A/C)$')

def parse(t):
    m = LOC.search(t)
    loc = t[m.start():].strip() if m else ""
    core = t[:m.start()].strip() if m else t
    pre = ""
    for p in PRE:
        if core.startswith(p + " "):
            pre, core = p, core[len(p) + 1:]
    suf = ""
    for s, _ in SUF:
        if core.endswith(" " + s):
            suf, core = s, core[: -len(s)].strip()
            break
    des = ""
    m = re.search(r'\s([A-H](?:/[A-H])?)$', core)
    if m:
        des, core = m.group(1), core[: m.start()].strip()
    return pre, core, des, suf, loc

LET = {c: str(7001 + i) for i, c in enumerate("ABCDEFGHJKLMNXYZ")}
def mt_input(core):
    out = []
    for w in core.split():
        if len(w) == 1 and w in LET: out.append(LET[w])
        elif ACR.match(w): out.append(w)
        else: out.append(w.lower())
    s = " ".join(out)
    return s[:1].upper() + s[1:]
def restore(sv):
    for c, n in LET.items(): sv = sv.replace(n, c)
    return sv

FIX = [(r'[Mm]issbildning\w*', 'feltändning'), (r'[Ff]eltändningsfel', 'feltändning'), (r'\b[Dd]rivrutin\w*', 'förar'), (r'\bförar\s+', 'förar'),
       (r'\bstolen\b', 'sätet'), (r'\bbaksätet\b', 'bak'), (r'\bBank\b', 'bank'), (r'\bkamera\b', 'kam'), (r'\binjektionsspruta\b', 'insprutare'), (r'\binjektor\b', 'insprutare'), (r'\s+', ' ')]
def fix(s):
    for a, b in FIX: s = re.sub(a, b, s)
    return s.strip(" ,.:")

def loc_sv(loc):
    loc = loc.strip("() -–")
    return " ".join(LOCW.get(w, w) for w in loc.split())

def acr_case(sv, core):
    # The model sometimes changes the case of abbreviations (EVAP -> eVAP, EV -> ev). Put them back.
    for w in set(re.findall(r"[A-Za-z0-9/]+", core)) | set(re.findall(r"[A-Za-z0-9]+", core)):
        if ACR.match(w) and len(w) > 1:
            sv = re.sub(r"(?i)(?<![A-Za-zåäöÅÄÖ])" + re.escape(w) + r"(?![a-zåäö])", w, sv)
    return sv
def good(sv, core):
    if not sv: return False
    if re.search(r"70\d\d|\b70\d\b", sv): return False          # a protected letter got lost
    if len(sv) > 1.6 * len(core) + 12: return False                  # the model invented text
    return True
def lower1(s):
    w = s.split(" ", 1)[0]
    return s if (ACR.match(w) or any(ch.isupper() for ch in w[1:])) else s[:1].lower() + s[1:]

def build(code, title, tr):
    if code in OVR: return OVR[code]
    pre, core, des, suf, loc = parse(title)
    c = acr_case(fix(restore(tr.get(mt_input(core), ""))), core) if core else ""
    if core and not good(c, core): return ""
    c = c[:1].upper() + c[1:]
    if pre: c = PRE[pre] + " " + lower1(c)
    if des: c += " " + des
    s = dict(SUF).get(suf, "")
    out = c + (": " + s if s else "")
    if loc: out += ", " + loc_sv(loc)
    return out

ENG = re.compile(r'\b(?:Circuit|Sensor|Control|Performance|Range|Valve|Module|Switch|Pump|Motor|Pressure|Temperature|Position|Voltage|Supply|Stuck|Driver|Lean|Rich|Plug|Glow|Inlet|Outlet|Learning|Feedback|Input|Output|Request|Shift|Drive|Sense|Signal)\b')

def main():
    idx = json.load(open(IDX, encoding="utf8"))
    if sys.argv[1] == "prep":
        segs = sorted({mt_input(parse(r[1])[1]) for r in idx if r[0] not in OVR and parse(r[1])[1]})
        json.dump(segs, open("dtc/work/seg-t.json", "w", encoding="utf8"), ensure_ascii=False)
        print(len(segs), "part names to translate")
        return
    tr = json.load(open("dtc/work/sv-t.json", encoding="utf8"))
    new, dropped = {}, 0
    for r in idx:
        sv = build(r[0], r[1], tr)
        if sv: new[r[0]] = sv
        else: dropped += 1
    left = sum(1 for v in new.values() if ENG.search(v))
    for r in idx:
        r[2] = new.get(r[0], "")   # no Swedish name is better than a wrong one: the app then shows English
    json.dump(idx, open(IDX, "w", encoding="utf8"), ensure_ascii=False, separators=(",", ":"))
    for f in glob.glob("dtc/g/*.json"):
        g = json.load(open(f, encoding="utf8"))
        for e in g:
            e["t"]["sv"] = new.get(e["c"]) or None
        json.dump(g, open(f, "w", encoding="utf8"), ensure_ascii=False, separators=(",", ":"))
    print(len(new), "names updated;", dropped, "left in English;", left, "still contain English words")
    import random; random.seed(7)
    for r in random.sample(idx, 60): print(r[0], "|", r[1], "|", r[2])
    for c in ["P0171", "P0300", "P0420", "P0101", "U0100", "B0001", "C0035", "P0603", "B1000"]:
        print(c, [r[2] for r in idx if r[0] == c])

if __name__ == "__main__":
    main()
