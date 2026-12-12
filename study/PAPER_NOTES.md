# Free Join — reading notes

The selected source is arXiv 2301.10841v2, not a claim to the latest implementation or the final published text. All 936 extracted lines, including references, were read. Rendered figures still need visual review.

Free Join unifies binary and worst-case optimal joins through generalized hash tries, conservative lookup factorization, column-oriented lazy tries (COLT), and vectorized execution. Its scope is full conjunctive joins with bag semantics. The experiments exclude outer/anti joins and five empty JOB queries. Reported author speedups have not been reproduced here.

Section 4.4 identifies an unresolved tradeoff: Generic Join chooses a small cover to minimize iteration, while traditional plans can avoid building an auxiliary index on a larger input. Section 5.4 finds Free Join remains sensitive to poor binary plans, particularly bushy intermediates. Section 6 explicitly leaves integrated optimization, better materialization, disk-resident behavior, and existing indexes open.

## Source observations

The released Rust artifact is pinned to c020bbc7964ba17594299a1910ad6b65eebdf0e0. Its MIT notice is retained. The main Makefile downloads IMDB and builds DuckDB; it has not been executed. A library-only compatibility check is in progress.

The actual `JoinContext::join` intersection branch calls `TrieRef::len()` on each candidate cover. `len()` forces a lazy trie. This differs from the paper discussion of using vector length as an estimate before expansion. `guess_len()` is available but the intersection branch does not use it. This is a source observation, not evidence of a performance defect or improvement.

A meaningful bounded study could compare the released exact-length cover selection with an explicitly specified lazy estimate policy. Any such study must preserve bag outputs, include duplicates and skew, charge index construction, and freeze its cohort and endpoint before running. No policy, primary endpoint, or cohort has yet been frozen. No result is claimed.
