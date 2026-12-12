export const fields = ["index_rows", "probes", "iterated"];
export function cost(records, weights) {
  if (
    fields.some(
      (k) => !Number.isFinite(weights[k]) || weights[k] < 0 || weights[k] > 1e6,
    )
  )
    throw new Error("Use finite weights from 0 to 1,000,000.");
  const scores = {};
  for (const r of records)
    scores[r.policy] =
      (scores[r.policy] || 0) +
      fields.reduce((n, k) => n + r[k] * weights[k], 0);
  return { scores, delta: scores.estimate - scores.exact };
}
export function prefixView(c, x, policy) {
  const rows = c.relations.map((rel) => rel.filter((r) => r[0] === x));
  const keys = rows.map((rs) =>
    [...new Set(rs.map((r) => r[1]))].sort((a, b) => a - b),
  );
  const sizes =
    policy === "exact"
      ? keys.map((k) => k.length)
      : policy === "estimate"
        ? rows.map((r) => r.length)
        : [0, 1, 2];
  const selected = sizes.indexOf(Math.min(...sizes));
  return {
    rows,
    keys,
    selected,
    common: keys[0].filter((k) => keys[1].includes(k) && keys[2].includes(k)),
  };
}
export function reviewExport(
  bundle,
  weights,
  scope,
  records,
  note,
  policy,
  prefix,
) {
  return {
    format: "cover-desk-review-v1",
    case: bundle.case,
    saved_records: bundle.records,
    review: {
      weights,
      scope,
      cost: cost(records, weights),
      note,
      selected_policy: policy,
      prefix,
    },
    limits:
      "Saved authored study. Cost weights are assumptions, not measured latency. No runtime speedup established.",
  };
}
