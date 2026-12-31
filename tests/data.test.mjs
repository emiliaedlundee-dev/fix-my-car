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
