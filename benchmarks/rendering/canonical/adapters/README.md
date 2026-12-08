# Canonical adapters

[`roster.json`](../roster.json) is the complete public renderer roster. Adapter
sources remain in their native build trees under `benchmarks/rendering/src/` and
`benchmarks/rendering/external/`; this directory documents the shared contract without
duplicating package managers or lockfiles.

Every adapter accepts:

```text
--workload cards|table|products
--iterations N
--warmup N
--out RESULT.json
--dump OUTPUT.html
--dump-only
```

Fixture/application compilation and canonical input construction happen before
the timed loop. Each timed call creates a complete independently owned response.
The runner consumes the result, checks its renderer/workload identity, and will
not time any adapter until all roster parity cells pass.

The public scoreboard fixes the product workload at 96 cards. The dedicated
scaling capture runs the same adapter contract at 12, 96, and 768 cards:

```text
./rendering/run-all --product-scaling
```

The runner supplies `PROA_BENCH_PRODUCT_COUNT` to each fresh adapter process.
Adapters use this count for the fixture and report it as `workload_cardinality`.
The override is internal to this capture mode and does not change the default
workload.

## Implementation coverage

| Renderer                                                   | Canonical entry point                                                             |
| ---------------------------------------------------------- | --------------------------------------------------------------------------------- |
| Proa, Askama, MiniJinja, Sailfish, Leptos, Dioxus, Topcoat | `benchmarks/rendering/src/bin/representative_suite_bench.rs`                      |
| React                                                      | `benchmarks/rendering/external/react/suite_bench.mjs`                             |
| Marko                                                      | `benchmarks/rendering/external/marko/suite_bench.mjs`                             |
| Vue                                                        | `benchmarks/rendering/external/vue/suite_bench.mjs`                               |
| Svelte                                                     | `benchmarks/rendering/external/svelte/suite_bench.mjs`                            |
| Hydro.js                                                   | `benchmarks/rendering/external/hydro-js/suite_bench.mjs`                          |
| Rails                                                      | `benchmarks/rendering/external/rails/suite_bench.rb`                              |
| jte                                                        | `benchmarks/rendering/external/jte/src/main/java/proa/bench/jte/Bench.java`       |
| Rocker                                                     | `benchmarks/rendering/external/rocker/src/main/java/proa/bench/rocker/Bench.java` |
| Handlebars                                                 | `benchmarks/rendering/external/handlebars/suite_bench.mjs`                        |
| Go `html/template`                                         | `benchmarks/rendering/external/go/suite_bench.go`                                 |
| Jinja2                                                     | `benchmarks/rendering/external/jinja/suite_bench.py`                              |
| PHP                                                        | `benchmarks/rendering/external/php/suite_bench.php`                               |

MiniJinja compiles the selected template before timing. The table and product
grid build and serialize their presentation values during each render, as part
of rendering. The showcase runner prepares its context ahead of time, matching
the showcase contract. Each render produces a fresh owned string, with output
destruction outside the timer.

Generated coverage in the root README reflects the retained capture and its
parity and measurement checks.
