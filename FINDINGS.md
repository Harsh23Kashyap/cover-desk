# Cover selection: fewer indexed rows, more probing

The frozen 96-case authored clover suite compares the released exact-length intersection cover selection with an estimate using the existing `guess_len()` method, plus fixed relation order. Protocol commit: 85720dc. Upstream: c020bbc7964ba17594299a1910ad6b65eebdf0e0.

| Measure | Exact | Estimate | Fixed |
|---|---:|---:|---:|
| Indexed input rows |230400|215040|215040|
| Id-node builds |2592|2336|2336|
| Scalar probes |25088|31744|58112|
| Iterated keys |16384|19712|46080|
| Output rows |15360|15360|15360|

Primary: estimate minus exact is −15360 indexed rows (−6.67%). There are 32 wins, 64 ties, 0 losses on that specific measure. The fixed-order control saves the same indexed rows, so the reduction is not unique to the estimate policy. Estimate performs 6,656 additional scalar probes (+26.53%) and 3,328 additional key iterations (+20.31%). These units are not interchangeable CPU costs. A favorable index-row result is not a runtime speedup.

All 288 exact bag outputs were reconstructed independently in Python, including payload identities and duplicate-key multiplicity. A separate structural simulator reproduced all 1,152 saved counter values. A fresh process replay with the same frozen binary produced byte-identical output records. Authored controls separately passed duplicate and disjoint hand-computable examples. No full JOB/LSQB benchmark, DuckDB optimizer comparison, runtime improvement, memory reduction or new WCOJ guarantee is established.

The query is R(x),S(x,z,s),T(x,z,t),U(x,z,u). All data is authored; the four seed values are offsets rather than independent real workloads. Input is nonempty per relation/prefix; empty-input behavior is outside this suite. The source's range-sensitive DenseSet size issue is not exercised because every relation retains payload data and uses map nodes. Vectorized root `get_many` probes and output materialization are not counted by the scalar-probe counter. All three arms share those code paths, but unmeasured costs remain relevant.

The experiment exposes a concrete application: inspect a join's structural work and test explicit cost assumptions before changing cover policy. The website will replay saved measurements and make those assumptions visible. Its cost model is an illustration, not measured latency. New data distributions, wider queries, optimizer integration and a timing study are future work.

The vendored implementation retains the MIT license. Upstream source is otherwise represented by the adaptation diffs. One inherited lifetime-syntax warning is retained. Debug execution is intentional because this study reports deterministic structural counts, not wall-clock speed.
