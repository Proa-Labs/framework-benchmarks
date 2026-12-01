# HTTP capacity, cold start and streaming

The [Proa versus SvelteKit report](sveltekit.md) includes the production SvelteKit server below and a separate async comparison with browser completion. Its native promise-data stream has a different HTTP completion boundary from the resolved-HTML streams in this page.

One core of each framework's production server serves the same parity-gated pages over loopback HTTP. This page records [sustained capacity and latency at equal load](#canonical-pages-over-http-one-core-each), [cold start to first response](#cold-start-to-first-response), and [Suspense streaming](#suspense-streaming-over-http-one-core-each).

<!-- page-load:start -->
## Canonical pages over HTTP, one core each


**December 1, 2026 · Intel(R) Xeon(R) 6985P-C CPU @ 2.30GHz · 5 production servers · every response byte-identical to its parity-gated dump**

This is the capacity question behind the scoreboard: the same three parity-gated pages, served over real loopback HTTP/1.1 by each framework's ordinary production server, with every engine limited to one core of work. Proa runs one Tokio worker thread on Axum, React and Marko run one Bun process, and Go runs `GOMAXPROCS=1` on `net/http`. On the product grid, one Proa core sustained 16,339 complete responses per second against 1,255 for React, and spent 0.061 ms of CPU per response against React's 0.816 ms.

Each value is the median of 3 fresh server processes. **Capacity** rows use 64 closed-loop connections issuing requests back to back; throughput counts complete responses inside a fixed 5-second window after a 1-second pre-roll. **CPU per response** is the server process's exact CPU-time delta across all of its threads, including garbage-collector helpers, divided by successful responses. The load generator is 24 separate worker processes that hash every response; a phase is rejected if any worker's event loop exceeds 80% busy.

| Workload | Engine | Sustained responses/s | Proa ÷ engine | CPU per response | Cores used | Peak RSS |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Component page | Proa | 85,619 | 1.00× | 0.012 ms | 1.00 | 8.7 MiB |
| Component page | React | 6,397 | 13.4× | 0.164 ms | 1.00 | 96.3 MiB |
| Component page | Marko | 31,480 | 2.72× | 0.034 ms | 1.00 | 89.1 MiB |
| Component page | Go html/template | 5,333 | 16.1× | 0.187 ms | 1.00 | 16.2 MiB |
| Component page | SvelteKit | 5,703 | 15.0× | 0.190 ms | 1.00 | 112.2 MiB |
| Product grid | Proa | 16,339 | 1.00× | 0.061 ms | 0.99 | 9.2 MiB |
| Product grid | React | 1,255 | 13.0× | 0.816 ms | 1.00 | 117.3 MiB |
| Product grid | Marko | 4,180 | 3.91× | 0.245 ms | 1.00 | 114.7 MiB |
| Product grid | Go html/template | 743 | 22.0× | 1.344 ms | 1.00 | 15.7 MiB |
| Product grid | SvelteKit | 1,083 | 15.1× | 0.969 ms | 1.00 | 293.8 MiB |
| 1,000-row table | Proa | 2,531 | 1.00× | 0.394 ms | 1.00 | 10.5 MiB |
| 1,000-row table | React | 116 | 21.8× | 8.783 ms | 1.00 | 164.9 MiB |
| 1,000-row table | Marko | 421 | 6.02× | 2.443 ms | 1.00 | 115.3 MiB |
| 1,000-row table | Go html/template | 60 | 42.2× | 17.034 ms | 1.00 | 16.5 MiB |
| 1,000-row table | SvelteKit | 167 | 15.1× | 6.175 ms | 1.00 | 603.7 MiB |

Translating CPU per response into fleet size: the cores needed to serve 10,000 responses per second of each page, from the measured CPU per response. Real deployments add headroom, but the ratios carry over.

| Workload | Proa | React | Marko | Go html/template | SvelteKit |
| --- | ---: | ---: | ---: | ---: | ---: |
| Component page | 0.1 | 1.6 | 0.3 | 1.9 | 1.9 |
| Product grid | 0.6 | 8.2 | 2.5 | 13.4 | 9.7 |
| 1,000-row table | 3.9 | 87.8 | 24.4 | 170.3 | 61.8 |

**Latency at equal load** uses fixed-rate open-loop arrivals below every engine's knee, so the percentiles compare the same request-rate target rather than each server's own saturation point. Latency is measured from scheduled arrival and includes generator lag.

| Workload | Engine | Request rate (rps) | Complete P50 | Complete P99 | CPU per response | Peak RSS |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Component page | Proa | 2,000 | 0.12 ms | 0.61 ms | 0.022 ms | 7.3 MiB |
| Component page | React | 2,000 | 0.28 ms | 20.1 ms | 0.241 ms | 90.9 MiB |
| Component page | Marko | 2,000 | 0.14 ms | 1.59 ms | 0.081 ms | 63.2 MiB |
| Component page | Go html/template | 2,000 | 0.26 ms | 0.92 ms | 0.212 ms | 15.2 MiB |
| Component page | SvelteKit | 2,000 | 0.27 ms | 26.6 ms | 0.269 ms | 119.2 MiB |
| Product grid | Proa | 500 | 0.38 ms | 1.03 ms | 0.066 ms | 7.9 MiB |
| Product grid | React | 500 | 1.02 ms | 3.40 ms | 0.914 ms | 103.5 MiB |
| Product grid | Marko | 500 | 0.49 ms | 1.17 ms | 0.325 ms | 74.2 MiB |
| Product grid | Go html/template | 500 | 1.41 ms | 2.20 ms | 1.391 ms | 15.1 MiB |
| Product grid | SvelteKit | 500 | 1.02 ms | 14.3 ms | 0.996 ms | 120.3 MiB |
| 1,000-row table | Proa | 50 | 1.55 ms | 2.20 ms | 0.428 ms | 9.2 MiB |
| 1,000-row table | React | 50 | 8.84 ms | 16.4 ms | 9.270 ms | 142.8 MiB |
| 1,000-row table | Marko | 50 | 3.55 ms | 6.84 ms | 3.307 ms | 90.8 MiB |
| 1,000-row table | Go html/template | 50 | 17.5 ms | 18.5 ms | 17.337 ms | 15.4 MiB |
| 1,000-row table | SvelteKit | 50 | 6.38 ms | 16.2 ms | 7.392 ms | 160.6 MiB |

Every measured response was compared byte for byte against the dump the same engine produced through its canonical adapter, which is the dump that passed the scoreboard's browser-DOM parity gate.

| Engine version | Component page bytes | Product grid bytes | 1,000-row table bytes | HTTP responses |
| --- | ---: | ---: | ---: | --- |
| Proa 0.3.0 @ 367cc10a | 25,108 | 284,908 | 988,509 | byte-identical |
| React 19.2.4 | 25,202 | 285,868 | 990,695 | byte-identical |
| Marko 6.0.150 | 24,038 | 282,604 | 983,187 | byte-identical |
| Go html/template go1.25.5 | 25,108 | 285,676 | 990,509 | byte-identical |
| SvelteKit 3.1.0 / Svelte 5.57.2 / adapter-node 6.0.0 | 25,959 | 286,704 | 1,003,437 | byte-identical |

- Capture: [benchmarks/http/results/latest.json](../../benchmarks/http/results/latest.json); reproduce with `bun run bench:page-load`.
- Proa serves through `RouteResponse::ssr` on an Axum router; React through `renderToString` into `response.end`; Marko through its compiled template's `render().pipe(response)`; Go through `html/template` `Execute` into the `ResponseWriter`.
- JavaScript engines run with `NODE_ENV=production`: the driver sets it, each server's health endpoint reports it back, and React reports that it loaded the production `react-dom/server` build. The runner refuses to measure otherwise.
- Compression is disabled for every engine so CPU is not dominated by a shared compression setting. Routing, databases, and network latency are outside this measurement; HTTP parsing, response serialization, allocation, and each server's write path are inside it.
- This is a one-host, one-core capacity measurement. Multi-core deployments scale each engine by its own process or thread model; the per-response CPU cost is the portable number.
<!-- page-load:end -->

[![Sustained responses per second, CPU per response, and peak RSS for Proa, React, Marko, and Go html/template serving three canonical pages over HTTP on one core](../figures/08-canonical-pages-http.svg)](../figures/08-canonical-pages-http.svg)

*Sustained responses per second, CPU per response, and peak RSS from the capacity table above. Bars are medians of three fresh server processes. [Full size](../figures/08-canonical-pages-http.svg) · [how the figures are built](../../tooling/charts/)*

The same servers pay a start-up cost on every fresh process, measured next in [Cold start to first response](#cold-start-to-first-response).

<!-- cold-start:start -->
## Cold start to first response


**December 1, 2026 · Intel(R) Xeon(R) 6985P-C CPU @ 2.30GHz · 15 fresh processes per engine**

Every autoscaling event, cold serverless instance, per-tenant process, and developer restart pays this cost. Each row spawns the same production server used in the HTTP capacity section, polls its port every millisecond, and stops the clock when the first complete product-grid response ends; that response must be byte-identical to the engine's canonical dump. Proa's first response arrived in 6.80 ms at the median against 52.5 ms for React, whose figure includes Bun 1.4.2 start-up and loading React and the page module. Engines rotate every start, 2 untimed starts warm the disk cache, and the RSS column is sampled immediately after the first response.

| Engine | First response P50 | P95 | Max | First byte P50 | RSS after first response |
| --- | ---: | ---: | ---: | ---: | ---: |
| Proa 0.3.0 @ 367cc10a | 6.80 ms | 8.14 ms | 8.17 ms | 6.46 ms | 6.3 MiB |
| React | 52.5 ms | 55.1 ms | 55.6 ms | 52.2 ms | 57.2 MiB |
| Marko | 39.6 ms | 43.5 ms | 44.3 ms | 38.9 ms | 40.2 MiB |
| Go html/template | 11.9 ms | 13.3 ms | 13.4 ms | 10.6 ms | 9.8 MiB |
| SvelteKit | 62.6 ms | 65.9 ms | 70.1 ms | 62.2 ms | 51.1 MiB |

- Capture: [benchmarks/cold-start/results/latest.json](../../benchmarks/cold-start/results/latest.json); reproduce with `bun run bench:cold-start`.
- Servers, ports, and per-core limits are the same as the [HTTP capacity section](#canonical-pages-over-http-one-core-each). Wall time includes process creation, runtime start-up, module or binary loading, fixture construction, and the first render.
- Host one-minute load average when the capture started: 4.69 on 16 logical CPUs. Cold start is a few milliseconds of wall time, so it is the measurement most sensitive to other work on the machine; rerun it on an idle host before quoting absolute values.
<!-- cold-start:end -->

[![Median, P95 and slowest time from process spawn to first complete product-grid response for Proa, React, Marko and Go html/template, with RSS after the first response](../figures/09-cold-start.svg)](../figures/09-cold-start.svg)

*Fifteen fresh processes per engine. The bar is the median, the tick P95, and the hollow endpoint the slowest start. [Full size](../figures/09-cold-start.svg) · [how the figures are built](../../tooling/charts/)*

The product grid also streams, which is the subject of [Suspense streaming over HTTP](#suspense-streaming-over-http-one-core-each).

<!-- suspense-load:start -->
## Suspense streaming over HTTP, one core each


**December 1, 2026 · Intel(R) Xeon(R) 6985P-C CPU @ 2.30GHz · 8 async boundaries × 12 product cards · one worker thread or process per engine**

This is the product grid from the capacity section, streamed. Equivalent production-mode Proa, Marko, React, and Leptos applications run over real loopback HTTP/1.1. Every request streams a shell, starts 8 independent data operations across the 5, 8, 12, 18, 27, 40, 60, 90 ms delay tiers, may stream loading placeholders while those operations are pending, and completes only after every panel has resolved to its 12 product cards on the wire, 96 cards in all. Delayed values stay typed and in memory; there is no JSON serialization, deserialization, or external I/O in the measured request path. Rendering, boundary scheduling, replacement framing, and one flush per boundary are all inside the measurement.

Every engine is limited to one unit of concurrency: Proa and Leptos each run 1 Tokio worker thread, and Marko and React each run one Bun process. Proa serves this page through `RouteResponse::ssr_stream_send`, the compiler-proved `Send` streaming path introduced by [Proa PR #82](https://github.com/Proa-Labs/proa/pull/82): Axum polls the response stream directly, with no per-response bridge thread. The cores column shows what each process actually used, and CPU/request charges every thread of every engine the same way.

Each row is the median of 3 fresh-process phases under fixed-rate open-loop arrivals from 32 separate load-generator processes, so saturation remains visible as in-flight work and scheduled-arrival latency instead of being suppressed by a client waiting for each prior response. A 1-second pre-roll fills the async pipeline, then successful full responses completed inside a fixed 5-second observation window determine completion throughput. Complete-response percentiles and shell P50 cover requests arriving during that observation window and include load-generator scheduling lag and server queueing. CPU/request is the server process's exact CPU-time delta divided by successful responses across the full phase. Errors are summed across the 3 repeats. Publication aborts if scheduler-lag P95 exceeds 25 ms or any generator worker exceeds 80% busy in any phase, and each phase waits for the previous phase's client sockets to leave TIME_WAIT before it starts.

| Engine | Request rate (rps) | Window completions/s | Shell P50 | Complete P50 | Complete P95 | Complete P99 | CPU/request | Cores | Peak RSS | Max in-flight | Generator lag P95 | Errors |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Proa | 250 | 250 | 0.38 ms | 91.8 ms | 91.9 ms | 92.4 ms | 0.259 ms | 0.06 | 8.5 MiB | 24 | 0.01 ms | 0 |
| Proa | 500 | 500 | 0.30 ms | 91.4 ms | 91.6 ms | 92.4 ms | 0.249 ms | 0.12 | 9.8 MiB | 47 | 0.01 ms | 0 |
| Proa | 1,000 | 1000 | 0.20 ms | 91.3 ms | 91.9 ms | 92.4 ms | 0.249 ms | 0.25 | 12.0 MiB | 98 | 0.01 ms | 0 |
| Proa | 2,000 | 2000 | 0.24 ms | 91.3 ms | 93.3 ms | 95.9 ms | 0.265 ms | 0.52 | 18.2 MiB | 193 | 1.47 ms | 0 |
| Proa | 3,000 | 3002 | 0.87 ms | 92.0 ms | 104.4 ms | 110.6 ms | 0.281 ms | 0.83 | 26.2 MiB | 338 | 3.89 ms | 0 |
| Proa | 4,000 | 3469 | 24.7 ms | 558.2 ms | 1215.2 ms | 1327.1 ms | 0.280 ms | 0.99 | 183.4 MiB | 3,445 | 8.75 ms | 0 |
| Proa | 5,000 | 3368 | 456.2 ms | 1605.6 ms | 3132.5 ms | 3327.3 ms | 0.280 ms | 1.00 | 485.1 MiB | 10,003 | 7.77 ms | 0 |
| Proa | 6,000 | 3415 | 1222.6 ms | 2871.8 ms | 4731.8 ms | 5016.8 ms | 0.281 ms | 1.00 | 491.9 MiB | 15,893 | 9.06 ms | 0 |
| Marko | 250 | 250 | 0.49 ms | 90.5 ms | 91.4 ms | 92.6 ms | 1.028 ms | 0.25 | 93.1 MiB | 24 | 0.01 ms | 0 |
| Marko | 500 | 500 | 0.58 ms | 90.5 ms | 92.8 ms | 96.2 ms | 0.987 ms | 0.49 | 106.3 MiB | 54 | 0.01 ms | 0 |
| Marko | 1,000 | 1000 | 0.67 ms | 92.0 ms | 100.5 ms | 112.0 ms | 0.789 ms | 0.78 | 147.7 MiB | 133 | 0.04 ms | 0 |
| Marko | 2,000 | 964 | 3281.1 ms | 3350.1 ms | 7279.8 ms | 7321.9 ms | 0.924 ms | 0.92 | 1714.7 MiB | 6,553 | 0.03 ms | 0 |
| Marko | 3,000 | 1014 | 5572.8 ms | 6198.0 ms | 16573.6 ms | 19612.3 ms | 0.903 ms | 0.72 | 3189.9 MiB | 12,221 | 0.22 ms | 403 |
| Marko | 4,000 | 1054 | 9141.0 ms | 9804.4 ms | 14625.1 ms | 17479.5 ms | 0.866 ms | 1.00 | 3803.9 MiB | 18,228 | 0.55 ms | 289 |
| Marko | 5,000 | 1023 | 11815.7 ms | 12670.5 ms | 18780.3 ms | 23496.1 ms | 0.845 ms | 1.00 | 4114.7 MiB | 24,333 | 0.45 ms | 78 |
| Marko | 6,000 | 1066 | 15278.9 ms | 15279.1 ms | 23964.7 ms | 28382.3 ms | 0.847 ms | 1.00 | 3800.8 MiB | 30,444 | 0.64 ms | 404 |
| React | 250 | 250 | 1.15 ms | 95.4 ms | 102.1 ms | 106.3 ms | 3.604 ms | 0.89 | 100.1 MiB | 42 | 0.01 ms | 0 |
| React | 500 | 263 | 571.8 ms | 3542.1 ms | 5451.1 ms | 5540.3 ms | 3.804 ms | 1.00 | 412.8 MiB | 1,515 | 0.01 ms | 0 |
| React | 1,000 | 250 | 2684.8 ms | 9149.1 ms | 19742.1 ms | 20164.8 ms | 3.678 ms | 0.90 | 702.7 MiB | 4,534 | 0.01 ms | 0 |
| React | 2,000 | 205 | 5614.6 ms | 20344.3 ms | 36448.8 ms | 36841.1 ms | 5.793 ms | 0.99 | 3487.4 MiB | 10,786 | 0.01 ms | 14,137 |
| React | 3,000 | 287 | 19645.4 ms | 31830.5 ms | 60230.8 ms | 68323.1 ms | 5.348 ms | 0.76 | 3027.5 MiB | 16,559 | 0.01 ms | 19,528 |
| React | 4,000 | 208 | 43660.3 ms | 50409.1 ms | 70917.5 ms | 81498.2 ms | 6.110 ms | 0.84 | 4678.4 MiB | 22,960 | 0.01 ms | 35,986 |
| React | 5,000 | 220 | 39952.0 ms | 53664.2 ms | 84374.5 ms | 88692.7 ms | 5.064 ms | 0.60 | 3398.0 MiB | 28,899 | 0.01 ms | 31,238 |
| React | 6,000 | 235 | 52896.1 ms | 61565.2 ms | 99126.9 ms | 101420.5 ms | 4.859 ms | 0.70 | 4165.9 MiB | 34,824 | 0.01 ms | 34,445 |
| Leptos | 250 | 250 | 0.29 ms | 91.0 ms | 101.9 ms | 102.7 ms | 0.590 ms | 0.15 | 6.9 MiB | 26 | 0.01 ms | 0 |
| Leptos | 500 | 500 | 0.28 ms | 91.5 ms | 102.0 ms | 103.0 ms | 0.604 ms | 0.30 | 8.4 MiB | 52 | 0.01 ms | 0 |
| Leptos | 1,000 | 1000 | 0.19 ms | 91.2 ms | 102.8 ms | 102.8 ms | 0.571 ms | 0.56 | 11.4 MiB | 104 | 0.01 ms | 0 |
| Leptos | 2,000 | 1502 | 283.5 ms | 1114.5 ms | 2361.6 ms | 2434.9 ms | 0.646 ms | 1.00 | 141.2 MiB | 3,062 | 0.05 ms | 0 |
| Leptos | 3,000 | 1423 | 1175.5 ms | 3343.9 ms | 6186.3 ms | 6264.4 ms | 0.657 ms | 1.00 | 370.5 MiB | 9,460 | 0.09 ms | 0 |
| Leptos | 4,000 | 1330 | 2348.1 ms | 6520.5 ms | 10710.6 ms | 11054.1 ms | 0.674 ms | 1.00 | 387.2 MiB | 16,047 | 0.38 ms | 0 |
| Leptos | 5,000 | 1414 | 4352.5 ms | 8024.9 ms | 13639.2 ms | 14004.5 ms | 0.650 ms | 1.00 | 383.7 MiB | 21,660 | 0.33 ms | 0 |
| Leptos | 6,000 | 1373 | 7227.3 ms | 10692.0 ms | 17562.4 ms | 17821.0 ms | 0.654 ms | 1.00 | 381.0 MiB | 27,906 | 0.54 ms | 0 |

**Every comparative row uses one logical CPU.** Proa and Leptos each run one Tokio worker thread, and Marko and React each run one Bun process. Server CPU affinity is 0; the load generator runs separately. Above saturation, completed responses can plateau or decline while queueing and failures increase. This capture does not measure multicore capacity.

**Reference point, outside the comparison.** Proa alone was rerun at the top rate with 4 worker threads. CPU affinity remains 0; this changes thread count within the same CPU budget and does not measure multi-core scaling. Marko, React, and Leptos were not rerun with more workers, so this row is not comparable to theirs. With 4 threads Proa completed 3,569 responses per second at a request-rate target of 6,000 rps and a P99 of 5105.7 ms, using 1.00 cores.

| Proa worker threads | Request rate (rps) | Window completions/s | Complete P50 | Complete P99 | CPU/request | Cores | Peak RSS | Errors |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 4 | 6,000 | 3569 | 2271.5 ms | 5105.7 ms | 0.280 ms | 1.00 | 508.6 MiB | 0 |

The unloaded preflight checks all loading placeholders and resolved panels. Every measured response must contain the shell, all resolved panels, and every product card. Loading placeholders are optional during load: a boundary can resolve before its placeholder is flushed. Any placeholders present must have valid, unique boundary keys. The cards are the same markup the scoreboard's product-grid parity gate accepted from each engine. Wire bytes legitimately differ because each framework carries its own boundary-replacement protocol.

| Engine version | Fallback panels | Resolved panels | Product cards | Stream bytes |
| --- | ---: | ---: | ---: | ---: |
| Proa 0.3.0 @ 367cc10a | 8 | 8 | 96 | 387,511 |
| Marko 6.0.150 | 8 | 8 | 96 | 289,888 |
| React 19.2.4 | 8 | 8 | 96 | 292,213 |
| Leptos 0.7.8 | 8 | 8 | 96 | 295,801 |

- Capture: [benchmarks/streaming/results/latest.json](../../benchmarks/streaming/results/latest.json); reproduce with `bun run bench:suspense-load`.
- The report verifier checks the measured-source SHA-256 against this checkout or the retained source snapshot before generating these tables.
- Proa source: Cargo.lock revision 367cc10a; Rust release build with native Proa Suspense and the direct `ssr_stream_send` Axum route. The same binary also serves the bounded local-executor path (`ssr_stream`) at `/local` for engineering comparison; it is not part of the published rows.
- Marko source: optimized ahead-of-time Marko template using native &lt;await&gt; plus &lt;@placeholder&gt;; its compiler is not resident in the measured server.
- React source: production Bun React server build using renderToReadableStream, Suspense, and use. The shell pipes immediately; allReady is not awaited.
- Leptos source: native Suspense and Suspend render out-of-order HTML chunks on Axum with a single Tokio worker. The release binary renders the same product cards as the render-only adapter.
- JavaScript engines run with `NODE_ENV=production`: the driver sets it, each server's health endpoint reports it back, and React reports that it loaded the production `react-dom/server` build. The runner refuses to measure otherwise.
- Stream bytes differ by protocol, not content: Proa base64-encodes each resolved boundary inside an inert template, so its stream is roughly a third larger on the wire than React's for the same 96 cards. Compression is off in every engine here; enabling it would remove most of that gap, at a CPU cost this benchmark deliberately leaves out.
- This is a single-host capacity curve, not a universal ranking. Loopback transfer, each framework’s HTTP adapter, boundary protocol, allocation, scheduling, and render work are all intentionally inside the application boundary.
<!-- suspense-load:end -->

[![Overlaid HTTP streaming throughput and memory for Proa, Marko, React and SvelteKit, with four latency panels on a shared scale](../figures/07-suspense-load.svg)](../figures/07-suspense-load.svg)

*Every line is one core: response ends at each request-rate target, the P50, P95, and P99 of the full response, and peak memory. Once a line drops below the target rate the engine has saturated and its latency is queueing. Each latency panel marks its highest P99 with a leader from the axis. Marko and React come from the table above; Proa and SvelteKit come from the newer [SvelteKit comparison capture](sveltekit.md#http-streaming-capacity-and-latency), so the chart's Proa line will not match the Proa rows above exactly. SvelteKit's response end delivers data, not rendered HTML. [Full size](../figures/07-suspense-load.svg) · [how the figures are built](../../tooling/charts/)*

## Next steps

- [Front page](../../README.md)
  - The four figures and the reasons to trust them.
- [Canonical scoreboard evidence](scoreboard.md)
  - The render-only timings these servers wrap, for seventeen renderers.
- [Shared HTTP load driver](../../tooling/load/)
  - Why a benchmark never reports a client knee as a server knee.
- [Page-load suite](../../benchmarks/http/), [cold-start suite](../../benchmarks/cold-start/), and [Suspense suite](../../benchmarks/streaming/)
  - Each suite's contract, engines, and reproduction commands.
