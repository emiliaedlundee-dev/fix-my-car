// Checks the fault code data: run with `node --test tests/`
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

const idx = JSON.parse(fs.readFileSync("dtc/index.json", "utf8"));
const meta = JSON.parse(fs.readFileSync("dtc/meta.json", "utf8"));

test("index has every code once, with a valid code and severity", () => {
  assert.equal(idx.length, meta.codes);
  const seen = new Set();
  for (const [c, en, , sev] of idx) {
    assert.match(c, /^[PBCU][0-3][0-9A-F]{3}$/);
    assert.ok(en && en.length > 3, c);
    assert.ok([1, 2, 3].includes(sev), c);
    assert.ok(!seen.has(c), "duplicate " + c);
    seen.add(c);
  }
});

test("every code has a full entry, a source and no repair cost", () => {
  const codes = new Set(idx.map(x => x[0]));
  let n = 0;
  for (const f of fs.readdirSync("dtc/g")) {
    for (const e of JSON.parse(fs.readFileSync("dtc/g/" + f, "utf8"))) {
      n++;
      assert.ok(codes.has(e.c), e.c);
      assert.equal(e.c.slice(0, 3) + ".json", f);
      assert.ok(e.t.en && e.d.en, e.c);
      assert.ok(Array.isArray(e.src) && e.src.length > 0, "no source " + e.c);
      assert.ok(!("cost" in e) && !("estimated_cost_eur" in e) && !JSON.stringify(e).includes("estimated_cost"), "cost field in " + e.c);
      for (const x of e.ca) assert.ok(["high", "medium", "low"].includes(x.l), e.c);
    }
  }
  assert.equal(n, idx.length);
});

test("dangerous faults are marked stop", () => {
  const sev = Object.fromEntries(idx.map(x => [x[0], x[3]]));
  for (const c of ["P0520", "P0217"]) assert.equal(sev[c], 3, c);
  for (const c of ["P0300", "C0035", "U0100"]) assert.equal(sev[c], 2, c);
  for (const c of ["P0420", "P0442"]) assert.equal(sev[c], 1, c);
});

test("code rules: generic and manufacturer ranges", () => {
  const ctx = { window: {}, sessionStorage: { getItem: () => "" } };
  vm.runInNewContext(fs.readFileSync("diag.js", "utf8"), ctx);
  const { classify, normCode, CODE_RX } = ctx.window.FMC_DIAG;
  assert.equal(normCode(" p0420 "), "P0420");
  assert.equal(normCode("P-0 4 2 0"), "P0420");
  assert.ok(CODE_RX.test("U0100") && !CODE_RX.test("P04200") && !CODE_RX.test("X0420"));
  assert.equal(classify("P0420"), "generic");
  assert.equal(classify("P2270"), "generic");
  assert.equal(classify("P1234"), "maker");
  assert.equal(classify("P3000"), "maker");
  assert.equal(classify("P3400"), "generic");
  assert.equal(classify("B1000"), "maker");
  assert.equal(classify("U0100"), "generic");
  assert.equal(classify("C2000"), "maker");
});

test("symptom guide: every path ends in a result, both languages, real guides", () => {
  const ctx = { window: {} };
  vm.runInNewContext(fs.readFileSync("symptoms.js", "utf8"), ctx);
  const raw = fs.readFileSync("data.js", "utf8");
  const { SYM } = ctx.window.FMC_SYM;
  let results = 0;
  const two = (x, w) => { assert.ok(Array.isArray(x) && x.length === 2 && x[0].trim() && x[1].trim() && x[0] === x[0].trim() && x[1] === x[1].trim(), w); };
  const walk = (n, w) => {
    if (n.q) { two(n.q, w); assert.ok(n.y && n.n, w); walk(n.y, w + "/y"); walk(n.n, w + "/n"); return; }
    results++;
    two(n.r, w); assert.ok([1, 2, 3].includes(n.s), w); assert.ok(n.a.length > 0, w);
    n.a.forEach(a => two(a, w)); if (n.x) two(n.x, w);
    if (n.s === 3) assert.ok(n.x, "stop result needs advice " + w);
    for (const g of n.g) assert.ok(raw.includes(`,"${g}",`), "unknown guide " + g + " in " + w);
  };
  for (const s of SYM) { two(s.n, s.id); walk(s.t, s.id); }
  assert.ok(results >= 25, "results " + results);
});

test("OBD2 reader replies are parsed correctly", () => {
  const ctx = { window: {}, setTimeout };
  vm.runInNewContext(fs.readFileSync("obd.js", "utf8"), ctx);
  const P = ctx.window.FMC_OBD.PARSE;
  assert.equal(P.decodeDTC("0133"), "P0133");
  assert.equal(P.decodeDTC("4123"), "C0123");
  assert.equal(P.decodeDTC("9234"), "B1234");
  assert.equal(P.decodeDTC("C100"), "U0100");
  // CAN, one control unit, one frame
  assert.deepEqual([...P.parseDTCs("43 02 01 33 04 20 \r\r>", "03", true)], ["P0133", "P0420"]);
  // CAN, no codes
  assert.deepEqual([...P.parseDTCs("43 00\r", "03", true)], []);
  // CAN, multi frame
  assert.deepEqual([...P.parseDTCs("00A\r0: 43 04 01 33 01 71\r1: 04 20 03 00 00 00 00\r", "03", true)], ["P0133", "P0171", "P0420", "P0300"]);
  // older protocols: three codes per line, zero padded
  assert.deepEqual([...P.parseDTCs("43 01 33 00 00 00 00\r43 03 00 00 00 00 00\r", "03", false)], ["P0133", "P0300"]);
  // pending codes, NO DATA, searching
  assert.deepEqual([...P.parseDTCs("SEARCHING...\rNO DATA\r", "07", true)], []);
  assert.deepEqual([...P.parseDTCs("47 01 01 71", "07", true)], ["P0171"]);
  assert.equal(P.errorIn("SEARCHING...\rUNABLE TO CONNECT\r"), "UNABLE TO CONNECT");
  assert.equal(P.errorIn("41 00 BE 3E B8 11"), "");
  assert.equal(P.isCanProtocol("A6"), true);
  assert.equal(P.isCanProtocol("3"), false);
  // status: engine light on, 2 codes, petrol, catalyst not ready
  const s = P.parseStatus("41 01 82 07 65 04");
  assert.equal(s.mil, true); assert.equal(s.count, 2); assert.equal(s.diesel, false);
  const cat = s.monitors.find(m => m.n === "catalyst"); assert.equal(cat.ok, true);
  const evap = s.monitors.find(m => m.n === "evap"); assert.equal(evap.ok, false);
  assert.equal(P.parseStatus("NO DATA"), null);
  assert.deepEqual([...P.pidBytes("41 05 7B", "05")], [0x7b]);
});

test("My car: saved data is protected", () => {
  const mem = () => { const m = {}; return { getItem: k => (k in m ? m[k] : null), setItem: (k, v) => { m[k] = String(v); }, m }; };
  const ctx = { window: { localStorage: mem() }, navigator: {}, Date, Math, JSON, Number, Set };
  vm.runInNewContext(fs.readFileSync("garage.js", "utf8"), ctx);
  const G = ctx.window.FMC_GARAGE;
  const car = { id: "a1", brand: "Volvo", mod: "V70", year: "2008", km: 250000, reg: "abc 123" };
  const d = G.sanitize({ cars: [car, { junk: 1 }, null], cur: "a1", log: [{ id: "l1", car: "a1", t: "repair", date: "2026-01-02", km: "", text: "Bytte klossar", codes: ["P0420", "bad", "<script>"] }, { car: "zz", t: "note" }], rem: [{ id: "r1", car: "a1", title: "Olja", km: 260000 }, { car: "a1", title: "no date or km" }] });
  assert.equal(d.cars.length, 1); assert.equal(d.cars[0].reg, "ABC 123"); assert.equal(d.cars[0].km, 250000);
  assert.equal(d.log.length, 1); assert.equal(d.log[0].km, null); assert.deepEqual([...d.log[0].codes], ["P0420"]);
  assert.equal(d.rem.length, 1);
  // reminders: due by mileage and by date
  assert.equal(G.due({ km: 250800 }, { km: 250000 }, "2026-01-01"), true);
  assert.equal(G.due({ km: 262000 }, { km: 250000 }, "2026-01-01"), false);
  assert.equal(G.due({ date: "2026-01-20" }, {}, "2026-01-01"), true);
  assert.equal(G.due({ date: "2026-06-01" }, {}, "2026-01-01"), false);
  assert.equal(G.due({ date: "2026-01-20", done: true }, {}, "2026-01-01"), false);
  // every save keeps the previous version, and a broken save falls back to it
  const ls = mem();
  G.store(ls, d);
  const d2 = G.sanitize(d); d2.cars[0].km = 251000; G.store(ls, d2);
  assert.equal(JSON.parse(ls.m[G.BAK]).cars[0].km, 250000);
  ls.m[G.KEY] = "{broken json";
  assert.equal(G.load(ls).cars[0].km, 250000);
  ls.m[G.KEY] = JSON.stringify({ cars: "nope" });
  assert.equal(G.load(ls).cars.length, 1);
  // export and import round trip, merging without duplicates, and junk is refused
  const txt = G.exportText(d2);
  const back = G.importText(txt, G.empty());
  assert.equal(back.cars.length, 1); assert.equal(back.log.length, 1); assert.equal(back.rem.length, 1);
  const twice = G.importText(txt, back);
  assert.equal(twice.cars.length, 1); assert.equal(twice.log.length, 1);
  assert.throws(() => G.importText("hello", d2));
  assert.throws(() => G.importText("{}", d2));
});

test("troubleshooting guides are complete in both languages and link to real guides", () => {
  const ctx = { window: {} };
  vm.runInNewContext(fs.readFileSync("checks.js", "utf8"), ctx);
  const raw = fs.readFileSync("data.js", "utf8");
  const { TG } = ctx.window.FMC_TG;
  const two = (x, w) => assert.ok(Array.isArray(x) && x.length === 2 && x[0].trim() && x[1].trim(), w);
  const ids = new Set();
  for (const g of TG) {
    assert.ok(!ids.has(g.id)); ids.add(g.id);
    two(g.n, g.id); two(g.warn, g.id); [...g.need, ...g.steps, ...g.read].forEach(x => two(x, g.id));
    assert.ok(g.steps.length >= 3 && g.read.length >= 2, g.id);
    for (const j of g.jobs) assert.ok(raw.includes(`,"${j}",`), "unknown guide " + j);
  }
  for (const id of ["battery", "alternator", "starter", "brakes", "exhaust", "lambda", "egr", "coils", "plugs", "cooling", "oil", "sensors"]) assert.ok(ids.has(id), id);
});

test("MOT: due dates follow Transportstyrelsen's 36/24/14 month rule and the list links to real guides", () => {
  const ctx = { window: {}, localStorage: { getItem: () => null, setItem() {} } };
  vm.runInNewContext(fs.readFileSync("mot.js", "utf8"), ctx);
  const M = ctx.window.FMC_MOT, raw = fs.readFileSync("data.js", "utf8");
  assert.equal(M.dueMonth("first", "2024-05"), "2027-05");
  assert.equal(M.dueMonth("last", "2026-11", 1), "2028-11");
  assert.equal(M.dueMonth("last", "2026-11", 2), "2028-01");
  assert.equal(M.dueMonth("last", "2026-12", 2), "2028-02");
  assert.equal(M.dueMonth("last", "", 2), "");
  for (const [id, t, g] of M.ITEMS) { assert.ok(t[0] && t[1], id); for (const j of g) assert.ok(raw.includes(`,"${j}",`), "unknown guide " + j); }
});

test("workshop: data is cleaned, numbered and backed up", () => {
  const mem = () => { const m = {}; return { getItem: k => (k in m ? m[k] : null), setItem: (k, v) => { m[k] = String(v); }, m }; };
  const ctx = { window: { localStorage: mem() }, document: { addEventListener() {} }, navigator: {} };
  vm.runInNewContext(fs.readFileSync("workshop.js", "utf8"), ctx);
  const W = ctx.window.FMC_SHOP_LOGIC;
  const d = W.sanitize({ cust: [{ id: "c1", name: "Anna" }, { name: "" }], orders: [{ id: "o1", cust: "c1", car: { reg: "abc123", km: "120000" }, codes: ["P0420", "x"] }, { id: "o2", cust: "c1" }, { id: "o3", cust: "nobody" }] });
  assert.equal(d.cust.length, 1); assert.equal(d.orders.length, 2);
  assert.deepEqual([...d.orders.map(o => o.no)], [1, 2]);
  assert.equal(d.orders[0].car.reg, "ABC123"); assert.equal(d.orders[0].car.km, 120000); assert.deepEqual([...d.orders[0].codes], ["P0420"]);
  // without a subscription nothing can be added from the OBD2 reader
  assert.equal(ctx.window.FMC_SHOP.addCodes(["P0420"]), false);
  const ls = mem(); W.store(ls, d); W.store(ls, W.sanitize({ ...d, cust: [] }));
  ls.m[W.KEY] = "{bad"; assert.equal(W.load(ls).cust.length, 1);
});
