import fs from "node:fs";
import crypto from "node:crypto";
import assert from "node:assert/strict";
import { cost, prefixView, reviewExport } from "../website/engine.mjs";
const index = JSON.parse(fs.readFileSync("website/data/index.json"));
const cases = JSON.parse(fs.readFileSync("study/cohort.json"));
const records = JSON.parse(fs.readFileSync("results/records.json"));
for (const meta of index.cases) {
  const bytes = fs.readFileSync("website/data/" + meta.id + ".json");
  assert.equal(
    crypto.createHash("sha256").update(bytes).digest("hex"),
    meta.sha256,
  );
  const bundle = JSON.parse(bytes);
  assert.deepEqual(
    bundle.case,
    cases.find((c) => c.id === meta.id),
  );
  assert.deepEqual(
    bundle.records,
    records.filter((r) => r.case_id === meta.id),
  );
  for (const policy of ["exact", "estimate", "fixed"])
    for (let x = 0; x < 8; x++) {
      const v = prefixView(bundle.case, x, policy);
      assert(v.selected >= 0 && v.selected < 3);
      assert(v.common.every((z) => v.keys.every((keys) => keys.includes(z))));
    }
  const weights = { index_rows: 1, probes: 1, iterated: 1 };
  const result = cost(bundle.records, weights);
  assert.equal(
    result.delta,
    bundle.records[1].index_rows +
      bundle.records[1].probes +
      bundle.records[1].iterated -
      bundle.records[0].index_rows -
      bundle.records[0].probes -
      bundle.records[0].iterated,
  );
  assert.deepEqual(
    reviewExport(bundle, weights, "case", bundle.records, "test", "estimate", 0)
      .saved_records,
    bundle.records,
  );
}
assert.equal(
  cost(
    index.cases.flatMap((c) => c.metrics),
    { index_rows: 1, probes: 1, iterated: 1 },
  ).delta,
  -5376,
);
for (const n of [-1, NaN, Infinity, 1000001])
  assert.throws(() => cost(records, { index_rows: n, probes: 1, iterated: 1 }));
console.log(
  "96 public bundles, 2304 policy/prefix projections, exports and cost calculations verified.",
);
