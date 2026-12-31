# Cover Desk

[Study website](https://harsh23kashyap.github.io/cover-desk/)

A component study and interactive work review for Free Join. The estimate cover policy indexes 6.67% fewer rows on 96 authored cases while doing 26.53% more scalar probes and 20.31% more key iterations. Fixed relation order saves the same indexed rows. No runtime speedup is established.

The saved experiment uses the released Rust implementation pinned to c020bbc7964ba17594299a1910ad6b65eebdf0e0, with a small cover-ranking change and diagnostic counters. MIT attribution is in `native/UPSTREAM_LICENSE`. `study/PROTOCOL.md` was committed before execution; `FIRST_RESULTS.json` protects the first results. All 288 bag outputs and 1,152 counter values are independently checked.

## Reproduce and validate

Use Rust with the committed lockfile, Python 3 and Node 22+. Run from the repository root:

```sh
cargo test --locked --manifest-path native/Cargo.toml
python3 study/check_results.py
python3 study/check_counters.py
node study/check_site.mjs
python3 -m http.server 4450 --directory website --bind 127.0.0.1
```

The first native runner writes `results/records.json`; do not overwrite the protected run. To rerun, copy `study/cohort.json` into an isolated directory with sibling `native`, `study`, `results` folders and run the built binary from that `native` folder. Compare outputs to the protected records. See `results/fresh-replay.json` for the original fresh-process check.

Read `FINDINGS.md` for exact results and limits. The website replays saved records; it does not run the Rust engine in the browser. Input samples are diagrams, not captured execution traces. The review cost model uses explicit user assumptions, not latency measurements.
