# Lazy cover selection: prospective protocol

Question: In a bounded clover join, does selecting the intersection cover by existing `guess_len()` reduce indexed input rows relative to the released exact `len()` selection, while preserving bag output?

Source: Free Join arXiv2301.10841v2, read in full. Released Rust artifact c020bbc7964ba17594299a1910ad6b65eebdf0e0, MIT. This is a component experiment on an authored suite, not a reproduction of JOB/LSQB or a new full database optimizer.

Query: R(x), S(x,z,s), T(x,z,t), U(x,z,u), output (x,z,s,t,u). R has eight distinct x values. All S/T/U rows carry a distinct row identity as payload, preserving multiplicity of duplicate join keys. Six patterns (aligned, early disjoint, late disjoint, small/large duplicate concentration, sparse range), four nominal sizes16/32/64/128, four deterministic offsets =96 cases. Cohort generator and exact input bytes freeze before any cohort execution. Seeds are offsets, not independent population samples.

Three arms: released exact-size cover choice; estimate-size cover using existing `guess_len()`; fixed relation order as a simple control. Only this cover ranking changes. Same vector batch16, optimization0, trie representation, plan and bag materializer. Fresh tables for every arm. No adaptive policy selection. No result-dependent cohort changes or rerun to improve an outcome.

Primary endpoint: total rows visited during construction of Id trie nodes, estimate minus exact, summed across all96 cases. Secondary: per-case win/tie/loss, fixed-control comparison, Id-node builds, scalar `get` probes, and keys emitted by `for_each`. Instrumentation does not count vectorized root `get_many` probes or allocator bytes; it must not be labeled total CPU work. Primary is a structural work measure, not runtime or memory usage. No timing claim or population confidence interval.

Correctness gate: each of288 outputs must equal an independent Python bag join including payload identities and exact multiplicity. All rows must be retained in saved records, sorted only for order-insensitive comparison. A mismatch stops publication of any positive claim. Analyze all outcomes, including regressions and unchanged cases. A reduction in indexed rows alone does not prove faster execution.

Controls: source/library compatibility check already passed before cohort freeze, one lifetime warning retained. Pre-run controls separately exercise aligned duplicates, disjoint keys and source/estimate/fixed equivalence on hand-computable rows. Test fixtures are distinct from the96 study cases. Do not run full Makefile or silently fetch IMDB. Preserve first run and failures; any correction must be dated and separated from primary output.

Adaptations: vendored Rust crate with diagnostic counters and one policy dispatch at the intersection ranking expression; benchmark entry replaced with finite harness. The original upstream checkout remains unchanged. Formatting affects vendored layout only. Source-to-vendor diff and hashes are part of freeze. The candidate does not add a new WCOJ guarantee. Runtime/environment metadata and exact commit are recorded before running.
