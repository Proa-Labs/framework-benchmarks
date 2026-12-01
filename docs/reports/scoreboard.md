# Canonical scoreboard evidence

Seventeen renderers turn the same prepared data into the same three pages, and the scoreboard times only that render. This page holds the [current result](#current-result), the [renderer coverage](#renderer-coverage), and the [complete canonical evidence](#complete-canonical-evidence) behind the [front page](../../README.md)'s figures.

## Current result

<!-- canonical-scoreboard:start -->

**December 1, 2026 · Intel(R) Xeon(R) 6985P-C CPU @ 2.30GHz · linux**

On these workloads, the December 1, 2026 capture on Intel(R) Xeon(R) 6985P-C CPU @ 2.30GHz measured Proa rendering the component page 91.2× faster than React, the 1,000-row table 60.1× faster than React, and the product grid 47.5× faster than React. These ratios describe this capture, not every application.

> Lower is better. Strict rows pass unchanged DOM/class parity. Exact† uses an explicitly adapted fixture with equivalent content and native styles; its HTML differs. See [adaptation details](../../benchmarks/rendering/external/exact/README.md).

Each cell is `P50 render time · relative to Proa`.

| Renderer | Component page | 1,000-row table | Product grid | Airbnb landing page | Nike catalog | GitHub PR review | Sentry logs | ESPN game page |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Proa | 0.001 ms · 1.00× | 0.19 ms · 1.00× | 0.010 ms · 1.00× | 0.009 ms · 1.00× | 0.011 ms · 1.00× | 0.096 ms · 1.00× | 0.22 ms · 1.00× | 0.004 ms · 1.00× |
| Marko | 0.011 ms · 11.4× | 1.60 ms · 8.49× | 0.12 ms · 11.5× | 0.18 ms · 19.6× | 0.24 ms · 21.0× | 5.31 ms · 55.0× | 11.0 ms · 50.1× | 0.10 ms · 22.8× |
| React | 0.089 ms · 91.2× | 11.3 ms · 60.1× | 0.48 ms · 47.5× | 0.66 ms · 72.4× | 0.72 ms · 62.4× | 3.97 ms · 41.1× | 11.9 ms · 54.0× | 0.30 ms · 68.0× |
| Vue | 0.011 ms · 10.9× | 1.76 ms · 9.32× | 0.099 ms · 9.69× | 0.10 ms · 11.0× | 0.13 ms · 11.7× | 1.25 ms · 13.0× | 3.70 ms · 16.8× | 0.064 ms · 14.5× |
| Svelte | 0.010 ms · 10.3× | 1.70 ms · 9.02× | 0.11 ms · 10.3× | 0.11 ms · 12.6× | 0.14 ms · 12.5× | 0.86 ms · 8.92× | 2.91 ms · 13.2× | 0.081 ms · 18.3× |
| Rails | 0.080 ms · 82.3× | 9.54 ms · 50.6× | 0.56 ms · 54.3× | 0.65 ms · 70.8× | 0.92 ms · 79.8× | 5.45 ms · 56.5× | 12.7 ms · 57.6× | 0.34 ms · 75.8× |
| jte | 0.023 ms · 24.0× | 7.23 ms · 38.4× | 0.64 ms · 63.0× | 0.15 ms · 16.4× | 0.30 ms · 26.0× | 2.57 ms · 26.6× | 5.21 ms · 23.7× | 0.080 ms · 17.9× |
| Rocker | 0.037 ms · 38.2× | 10.9 ms · 58.1× | 0.77 ms · 75.6× | 0.52 ms · 57.2× | 0.68 ms · 59.2× | 5.53 ms · 57.3× | 5.95 ms · 27.0× | 0.29 ms · 66.3× |
| Handlebars | 0.027 ms · 27.7× | 4.47 ms · 23.7× | 0.22 ms · 21.1× | 0.54 ms · 58.5× | 1.13 ms · 98.3× | 18.6 ms · 193× | 16.6 ms · 75.4× | 0.42 ms · 93.5× |
| Go html/template | 0.14 ms · 148× | 14.7 ms · 78.1× | 1.18 ms · 116× | 2.72 ms · 297× | 5.31 ms · 463× | 33.4 ms · 347× | 73.7 ms · 335× | 1.34 ms · 302× |
| Jinja2 | 0.11 ms · 112× | 19.9 ms · 106× | 1.47 ms · 144× | 1.02 ms · 112× | 1.86 ms · 162× | 11.7 ms · 121× | 25.3 ms · 115× | 0.57 ms · 129× |
| PHP | 0.034 ms · 34.7× | 1.86 ms · 9.86× | 0.096 ms · 9.43× | 0.47 ms · 50.9× | 0.42 ms · 36.2× | 2.92 ms · 30.3× | 6.13 ms · 27.8× | 0.28 ms · 64.0× |
| Askama | 0.001 ms · 1.31× | 0.76 ms · 4.04× | 0.025 ms · 2.41× | 0.019 ms · 2.05× | 0.034 ms · 2.98× | 0.22 ms · 2.28× | 0.42 ms · 1.93× | 0.008 ms · 1.70× |
| MiniJinja | 0.056 ms · 57.6× | 2.38 ms · 12.7× | 0.18 ms · 17.6× | 0.23 ms · 24.8× | 0.56 ms · 48.4× | 3.08 ms · 32.0× | 6.74 ms · 30.6× | 0.16 ms · 36.0× |
| Sailfish | 0.002 ms · 1.96× | 0.65 ms · 3.43× | 0.024 ms · 2.34× | 0.011 ms · 1.23× | 0.016 ms · 1.43× | 0.12 ms · 1.22× | 0.27 ms · 1.22× | 0.005 ms · 1.08× |
| Leptos | 0.018 ms · 18.8× | 1.85 ms · 9.82× | 0.27 ms · 26.5× | 0.097 ms · 10.6× | 0.18 ms · 15.9× | 0.85 ms · 8.85× | 1.46 ms · 6.63× | 0.036 ms · 8.11× |
| Dioxus | 0.17 ms · 171× | 3.61 ms · 19.2× | 0.45 ms · 44.3× | 0.94 ms · 102× | 2.35 ms · 205× | 17.5 ms · 181× | 24.2 ms · 110× | 0.61 ms · 138× |
| Topcoat | 0.016 ms · 16.9× | 1.51 ms · 8.01× | 0.20 ms · 19.5× | 0.35 ms · 38.5× | 0.52 ms · 45.0× | 2.73 ms · 28.3× | 4.66 ms · 21.2× | 0.14 ms · 30.6× |
| Astro | 0.052 ms · 53.7× | 3.14 ms · 16.7× | 0.32 ms · 31.2× | 0.70 ms · 77.0× | 0.83 ms · 72.2× | 5.85 ms · 60.7× | 19.9 ms · 90.6× | 0.36 ms · 81.4× |
| SvelteKit | 0.012 ms · 12.6× | 1.88 ms · 9.97× | 0.098 ms · 9.59× | 0.10 ms · 11.3× | 0.16 ms · 14.2× | 0.84 ms · 8.69× | 3.33 ms · 15.2× | 0.060 ms · 13.6× |
| Next.js | 0.079 ms · 80.8× | 6.03 ms · 32.0× | 0.48 ms · 47.0× | 0.72 ms · 78.1× | 0.78 ms · 67.9× | 3.95 ms · 41.0× | 11.8 ms · 53.7× | 0.34 ms · 77.5× |
| Exact† | 5.74 ms · 5881× | 158 ms · 838× | 18.1 ms · 1768× | 64.6 ms · 7056× | 106 ms · 9217× | 483 ms · 5010× | 1511 ms · 6864× | 46.3 ms · 10408× |

Rows use the fixed order in [the canonical roster](../../benchmarks/rendering/canonical/roster.json); columns are never ranked independently.
<!-- canonical-scoreboard:end -->

### How to read the scoreboard

- **Two kinds of renderer share the table.** Proa, React, Vue, Svelte, Marko, Leptos, Dioxus, and Topcoat are component frameworks with a component model and, in most cases, streaming and client interactivity. Askama, Sailfish, jte, Rocker, Handlebars, Go `html/template`, Jinja2, PHP, and Rails Action View are template engines. In the PROA-only refresh, Proa has the lowest P50 on all three workloads, including against the retained Askama and Sailfish rows. Peer results retain their original capture date.
- **Contrary cells stay.** The refreshed Proa row leads Askama and Sailfish on all three P50s; their original measurements remain in the table. Both emit a 44,849-byte component page against Proa's 25,108 bytes because their templates keep authored whitespace. The semantic DOM is identical, and the byte counts are in the detailed table.
- **Ratios are per capture.** The multiples describe this machine and these three pages. The [HTTP captures](http-capacity.md) translate them into per-core capacity, which is the portable number.

### The three workloads

| Workload | Fixed shape |
| --- | --- |
| Component page | 4 sections, 32 cards, and 160 feature-list items |
| 1,000-row table | 12 columns with escaping, formatting, branches, and variable-length lists |
| Product grid | 96 product cards and 480 SVG stars |

The same deterministic input objects feed every adapter, and input and template construction happen before timing.

### Fairness rules

- Each listed renderer implements all three workloads and uses one pinned canonical runtime.
- Production or release builds return one complete, independently owned response per measured render.
- Routing, middleware, databases, HTTP transfer, hydration, and network latency are outside the scoreboard measurement; the HTTP sections state what they add back.
- Every adapter must pass the shared browser-DOM parity gate before any timing starts.
- Serializer metadata may differ where unavoidable; the detailed report records payload differences and exact-byte matches.

### Reading the adapters

Each renderer's page is real code in this repository, written the way its documentation recommends. Judge fairness by reading the product-grid implementations side by side:

| Renderer | Product grid source | HTTP server |
| --- | --- | --- |
| Proa | [`benchmarks/rendering/src/topcoat_product_grid.rs`](../../benchmarks/rendering/src/topcoat_product_grid.rs) | [`benchmarks/rendering/src/bin/proa_page_server.rs`](../../benchmarks/rendering/src/bin/proa_page_server.rs) |
| React | [`benchmarks/rendering/external/react/suite_components.mjs`](../../benchmarks/rendering/external/react/suite_components.mjs) | [`benchmarks/http/react_server.mjs`](../../benchmarks/http/react_server.mjs) |
| Marko | [`benchmarks/rendering/external/marko/suite_products.marko`](../../benchmarks/rendering/external/marko/suite_products.marko) | [`benchmarks/rendering/external/marko/page_server.mjs`](../../benchmarks/rendering/external/marko/page_server.mjs) |
| Go html/template | [`benchmarks/rendering/external/go/suite_bench.go`](../../benchmarks/rendering/external/go/suite_bench.go) | same file, `--serve` |
| Rails, jte, Rocker, Handlebars, Jinja2, PHP | [`benchmarks/rendering/external/`](../../benchmarks/rendering/external/) | scoreboard only |
| Askama, Sailfish, Leptos, Dioxus, Topcoat | [`benchmarks/rendering/src/`](../../benchmarks/rendering/src/) | scoreboard only |

The Proa product card is an ordinary typed component, and the React card is the same markup as `createElement` calls. Both are what a team would write, and both produce the same DOM:

```rust filename="benchmarks/rendering/src/topcoat_product_grid.rs"
impl<B: WriteBuf, L: DataLoader> WebRenderSync<L, B> for ProaProductCard<'_> {
    fn render(self, cx: &mut WebContext<L, B>) -> Result<(), WriteError> {
        let product = self.product;
        html_sync! {
            <a href={ProductUrl(product.id)} class="group flex flex-col rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:shadow-md">
                <div class="mb-4 flex h-32 items-center justify-center rounded-lg bg-slate-100 text-3xl font-bold text-slate-300">{text(&product.category)}</div>
                <p class="text-xs font-medium uppercase tracking-wide text-slate-400">{text(&product.category)}</p>
                <h3 class="mt-1 text-sm font-semibold text-slate-900 group-hover:text-indigo-600">{text(&product.name)}</h3>
                <div class="mt-2 flex items-center gap-1">
                    {ProaRatingStars(product.rating_tenths)}
                    <span class="text-xs text-slate-500">{Rating(product.rating_tenths)}" ("{product.review_count}")"</span>
                </div>
                <p class="mt-3 text-lg font-bold">{Price(product.price_cents)}</p>
            </a>
        }
        .render(cx)
    }
}
```

[Renderer coverage](#renderer-coverage) records which renderers are in the roster and which cells passed.

## Renderer coverage

<!-- canonical-coverage:start -->
| Renderer | Status | Detail |
| --- | --- | --- |
| Proa | Included | All 8 workloads passed parity in this capture. |
| Marko | Included | All 8 workloads passed parity in this capture. |
| React | Included | All 8 workloads passed parity in this capture. |
| Vue | Included | All 8 workloads passed parity in this capture. |
| Svelte | Included | All 8 workloads passed parity in this capture. |
| Rails | Included | All 8 workloads passed parity in this capture. |
| jte | Included | All 8 workloads passed parity in this capture. |
| Rocker | Included | All 8 workloads passed parity in this capture. |
| Handlebars | Included | All 8 workloads passed parity in this capture. |
| Go html/template | Included | All 8 workloads passed parity in this capture. |
| Jinja2 | Included | All 8 workloads passed parity in this capture. |
| PHP | Included | All 8 workloads passed parity in this capture. |
| Askama | Included | All 8 workloads passed parity in this capture. |
| MiniJinja | Included | All 8 workloads passed parity in this capture. |
| Sailfish | Included | All 8 workloads passed parity in this capture. |
| Leptos | Included | All 8 workloads passed parity in this capture. |
| Dioxus | Included | All 8 workloads passed parity in this capture. |
| Topcoat | Included | All 8 workloads passed parity in this capture. |
| Astro | Included | All 8 workloads passed parity in this capture. |
| SvelteKit | Included | All 8 workloads passed parity in this capture. |
| Next.js | Included | All 8 workloads passed parity in this capture. |
| Exact | Included | All 8 adapted workloads passed content and style checks; HTML differs. See the Exact adaptation notes. |
<!-- canonical-coverage:end -->

Every retained percentile, payload, digest, version, and limitation follows in [Complete canonical evidence](#complete-canonical-evidence).

## Complete canonical evidence

The scoreboard's own result JSON generates this section.

[![P50 to P95 range for every renderer and workload in the canonical capture](../figures/02-canonical-tail-dispersion.svg)](../figures/02-canonical-tail-dispersion.svg)

*Median against tail. A long bar is an unstable renderer, not a slow one; Marko's 1,000-row table is the capture's single flagged cell at 14.5× its own median. Drawn from [Detailed measurements](#detailed-measurements) · [Full size](../figures/02-canonical-tail-dispersion.svg) · [how the figures are built](../../tooling/charts/)*

<!-- canonical-details:start -->
### Capture metadata

- Capture: `canonical-ssr-v1-2026-12-01T18-34-02-000Z-a1547c47`
- Captured: 2026-12-01T18:34:02.000Z
- Completed: 2026-12-01T19:15:13.968Z
- Host: Intel(R) Xeon(R) 6985P-C CPU @ 2.30GHz, 16 logical CPUs, 63200763904 bytes RAM
- OS: linux (6.12.105+), x64
- Proa output: Fresh owned RenderBuffer per iteration. Allocation and rendering are timed; flattening/copying, encoding, parity, hashing and output destruction are outside the render timer.
- Harness commit: `3c9e5fe804edd2207643f4039a80458a30ad0ec1`
- Canonical source SHA-256: `7354c822593f76f45ef799bb41cbf6f39f07667252d5ee55470ef129e1ae9b2f`

### Detailed measurements

| Renderer | Workload | P50 | P95 | P99 | Mean | Process P50 range | Processes | Samples/process | Warmups/process | Payload bytes | Payload Δ vs Proa | Parity |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| Proa | Component page | 0.976 µs | 0.998 µs | 1.022 µs | 1.000 µs | 0.974 µs–0.985 µs | 5 | 2000 | 200 | 25,108 | +0 | semantic DOM pass |
| Proa | 1,000-row table | 188.411 µs | 204.771 µs | 217.674 µs | 191.446 µs | 187.501 µs–193.857 µs | 5 | 200 | 20 | 988,509 | +0 | semantic DOM pass |
| Proa | Product grid | 10.219 µs | 10.413 µs | 14.362 µs | 10.322 µs | 10.214 µs–10.388 µs | 5 | 500 | 50 | 284,908 | +0 | semantic DOM pass |
| Proa | Airbnb landing page | 9.154 µs | 9.939 µs | 13.068 µs | 9.448 µs | 8.998 µs–9.768 µs | 5 | 200 | 20 | 117,176 | +0 | shared showcase DOM/CSS pass |
| Proa | Nike catalog | 11.479 µs | 11.885 µs | 16.717 µs | 11.611 µs | 11.296 µs–11.513 µs | 5 | 200 | 20 | 127,711 | +0 | shared showcase DOM/CSS pass |
| Proa | GitHub PR review | 96.447 µs | 114.143 µs | 117.399 µs | 98.462 µs | 95.252 µs–97.072 µs | 5 | 100 | 10 | 597,831 | +0 | shared showcase DOM/CSS pass |
| Proa | Sentry logs | 220.067 µs | 245.731 µs | 255.982 µs | 225.647 µs | 217.852 µs–224.320 µs | 5 | 50 | 5 | 875,860 | +0 | shared showcase DOM/CSS pass |
| Proa | ESPN game page | 4.444 µs | 4.867 µs | 5.562 µs | 4.556 µs | 4.378 µs–4.697 µs | 5 | 200 | 20 | 32,846 | +0 | shared showcase DOM/CSS pass |
| Marko | Component page | 11.129 µs | 24.777 µs | 38.572 µs | 27.664 µs | 10.564 µs–11.171 µs | 5 | 2000 | 200 | 24,038 | -1,070 | semantic DOM pass |
| Marko | 1,000-row table | 1.599 ms | 5.169 ms | 7.970 ms | 2.283 ms | 1.543 ms–1.624 ms | 5 | 200 | 20 | 983,187 | -5,322 | semantic DOM pass |
| Marko | Product grid | 117.809 µs | 195.038 µs | 3.195 ms | 215.637 µs | 115.868 µs–122.136 µs | 5 | 500 | 50 | 282,604 | -2,304 | semantic DOM pass |
| Marko | Airbnb landing page | 179.353 µs | 3.470 ms | 6.487 ms | 548.039 µs | 159.214 µs–185.908 µs | 5 | 200 | 20 | 114,155 | -3,021 | shared showcase DOM/CSS pass |
| Marko | Nike catalog | 241.448 µs | 4.709 ms | 7.871 ms | 790.174 µs | 239.206 µs–250.376 µs | 5 | 200 | 20 | 121,831 | -5,880 | shared showcase DOM/CSS pass |
| Marko | GitHub PR review | 5.305 ms | 15.510 ms | 48.414 ms | 7.749 ms | 5.296 ms–5.348 ms | 5 | 100 | 10 | 577,769 | -20,062 | shared showcase DOM/CSS pass |
| Marko | Sentry logs | 11.034 ms | 19.125 ms | 124.053 ms | 15.072 ms | 10.948 ms–11.757 ms | 5 | 50 | 5 | 866,496 | -9,364 | shared showcase DOM/CSS pass |
| Marko | ESPN game page | 101.303 µs | 232.915 µs | 6.356 ms | 338.217 µs | 97.832 µs–105.505 µs | 5 | 200 | 20 | 32,321 | -525 | shared showcase DOM/CSS pass |
| React | Component page | 89.059 µs | 637.001 µs | 3.223 ms | 233.793 µs | 86.618 µs–96.578 µs | 5 | 2000 | 200 | 25,202 | +94 | semantic DOM pass |
| React | 1,000-row table | 11.331 ms | 21.550 ms | 37.904 ms | 11.461 ms | 9.139 ms–11.467 ms | 5 | 200 | 20 | 990,695 | +2,186 | semantic DOM pass |
| React | Product grid | 484.904 µs | 3.193 ms | 10.421 ms | 1.237 ms | 467.996 µs–510.865 µs | 5 | 500 | 50 | 285,868 | +960 | semantic DOM pass |
| React | Airbnb landing page | 662.311 µs | 6.583 ms | 25.996 ms | 2.249 ms | 615.668 µs–695.221 µs | 5 | 200 | 20 | 117,862 | +686 | shared showcase DOM/CSS pass |
| React | Nike catalog | 716.125 µs | 6.842 ms | 25.295 ms | 2.145 ms | 688.354 µs–760.055 µs | 5 | 200 | 20 | 128,853 | +1,142 | shared showcase DOM/CSS pass |
| React | GitHub PR review | 3.965 ms | 19.007 ms | 38.063 ms | 7.390 ms | 3.357 ms–4.392 ms | 5 | 100 | 10 | 601,633 | +3,802 | shared showcase DOM/CSS pass |
| React | Sentry logs | 11.882 ms | 50.932 ms | 78.319 ms | 21.266 ms | 10.750 ms–13.428 ms | 5 | 50 | 5 | 875,888 | +28 | shared showcase DOM/CSS pass |
| React | ESPN game page | 302.354 µs | 4.693 ms | 7.830 ms | 1.010 ms | 288.322 µs–312.899 µs | 5 | 200 | 20 | 33,334 | +488 | shared showcase DOM/CSS pass |
| Vue | Component page | 10.672 µs | 23.114 µs | 43.839 µs | 34.091 µs | 10.503 µs–11.192 µs | 5 | 2000 | 200 | 25,700 | +592 | semantic DOM pass |
| Vue | 1,000-row table | 1.756 ms | 4.807 ms | 7.853 ms | 2.342 ms | 1.689 ms–1.896 ms | 5 | 200 | 20 | 1,006,523 | +18,014 | semantic DOM pass |
| Vue | Product grid | 98.978 µs | 240.862 µs | 5.155 ms | 298.039 µs | 97.827 µs–104.570 µs | 5 | 500 | 50 | 287,420 | +2,512 | semantic DOM pass |
| Vue | Airbnb landing page | 100.536 µs | 223.823 µs | 6.276 ms | 339.482 µs | 99.629 µs–102.756 µs | 5 | 200 | 20 | 120,269 | +3,093 | shared showcase DOM/CSS pass |
| Vue | Nike catalog | 134.094 µs | 3.116 ms | 5.356 ms | 505.644 µs | 126.158 µs–143.907 µs | 5 | 200 | 20 | 154,091 | +26,380 | shared showcase DOM/CSS pass |
| Vue | GitHub PR review | 1.251 ms | 12.072 ms | 39.078 ms | 5.175 ms | 1.112 ms–1.360 ms | 5 | 100 | 10 | 855,405 | +257,574 | shared showcase DOM/CSS pass |
| Vue | Sentry logs | 3.702 ms | 8.986 ms | 14.255 ms | 4.541 ms | 2.992 ms–4.624 ms | 5 | 50 | 5 | 1,053,797 | +177,937 | shared showcase DOM/CSS pass |
| Vue | ESPN game page | 64.439 µs | 143.600 µs | 6.195 ms | 212.801 µs | 62.759 µs–67.223 µs | 5 | 200 | 20 | 36,340 | +3,494 | shared showcase DOM/CSS pass |
| Svelte | Component page | 10.014 µs | 26.616 µs | 46.070 µs | 27.256 µs | 9.496 µs–10.370 µs | 5 | 2000 | 200 | 25,748 | +640 | semantic DOM pass |
| Svelte | 1,000-row table | 1.700 ms | 6.217 ms | 9.930 ms | 2.847 ms | 1.674 ms–1.966 ms | 5 | 200 | 20 | 1,003,227 | +14,718 | semantic DOM pass |
| Svelte | Product grid | 105.591 µs | 219.975 µs | 3.147 ms | 248.533 µs | 102.432 µs–109.764 µs | 5 | 500 | 50 | 286,476 | +1,568 | semantic DOM pass |
| Svelte | Airbnb landing page | 114.937 µs | 300.402 µs | 4.216 ms | 307.908 µs | 104.332 µs–116.834 µs | 5 | 200 | 20 | 119,765 | +2,589 | shared showcase DOM/CSS pass |
| Svelte | Nike catalog | 143.746 µs | 1.019 ms | 3.860 ms | 319.358 µs | 137.815 µs–156.585 µs | 5 | 200 | 20 | 147,241 | +19,530 | shared showcase DOM/CSS pass |
| Svelte | GitHub PR review | 860.570 µs | 4.310 ms | 7.025 ms | 1.452 ms | 827.281 µs–895.591 µs | 5 | 100 | 10 | 675,234 | +77,403 | shared showcase DOM/CSS pass |
| Svelte | Sentry logs | 2.906 ms | 8.108 ms | 12.237 ms | 3.793 ms | 2.546 ms–3.292 ms | 5 | 50 | 5 | 1,118,535 | +242,675 | shared showcase DOM/CSS pass |
| Svelte | ESPN game page | 81.130 µs | 150.865 µs | 4.804 ms | 202.364 µs | 71.132 µs–90.392 µs | 5 | 200 | 20 | 36,180 | +3,334 | shared showcase DOM/CSS pass |
| Rails | Component page | 80.366 µs | 108.315 µs | 770.144 µs | 99.200 µs | 80.083 µs–82.097 µs | 5 | 2000 | 200 | 35,839 | +10,731 | semantic DOM pass |
| Rails | 1,000-row table | 9.543 ms | 10.065 ms | 10.250 ms | 9.394 ms | 9.497 ms–9.789 ms | 5 | 200 | 20 | 1,228,793 | +240,284 | semantic DOM pass |
| Rails | Product grid | 555.269 µs | 930.024 µs | 3.458 ms | 655.729 µs | 509.590 µs–574.623 µs | 5 | 500 | 50 | 296,823 | +11,915 | semantic DOM pass |
| Rails | Airbnb landing page | 648.309 µs | 959.033 µs | 1.744 ms | 712.786 µs | 645.611 µs–669.944 µs | 5 | 200 | 20 | 117,812 | +636 | shared showcase DOM/CSS pass |
| Rails | Nike catalog | 916.158 µs | 1.168 ms | 1.714 ms | 979.035 µs | 910.031 µs–937.282 µs | 5 | 200 | 20 | 128,143 | +432 | shared showcase DOM/CSS pass |
| Rails | GitHub PR review | 5.450 ms | 6.530 ms | 6.844 ms | 5.624 ms | 5.422 ms–5.588 ms | 5 | 100 | 10 | 601,500 | +3,669 | shared showcase DOM/CSS pass |
| Rails | Sentry logs | 12.680 ms | 13.168 ms | 18.331 ms | 12.910 ms | 12.513 ms–12.794 ms | 5 | 50 | 5 | 875,884 | +24 | shared showcase DOM/CSS pass |
| Rails | ESPN game page | 336.746 µs | 392.475 µs | 1.347 ms | 387.860 µs | 329.589 µs–342.535 µs | 5 | 200 | 20 | 32,857 | +11 | shared showcase DOM/CSS pass |
| jte | Component page | 23.415 µs | 29.641 µs | 214.378 µs | 53.991 µs | 15.142 µs–24.047 µs | 5 | 2000 | 200 | 25,109 | +1 | semantic DOM pass |
| jte | 1,000-row table | 7.228 ms | 19.563 ms | 29.544 ms | 9.133 ms | 6.867 ms–7.745 ms | 5 | 200 | 20 | 988,510 | +1 | semantic DOM pass |
| jte | Product grid | 643.677 µs | 3.757 ms | 4.418 ms | 1.275 ms | 636.331 µs–662.822 µs | 5 | 500 | 50 | 284,909 | +1 | semantic DOM pass |
| jte | Airbnb landing page | 149.944 µs | 3.164 ms | 5.349 ms | 442.521 µs | 139.679 µs–157.709 µs | 5 | 200 | 20 | 117,812 | +636 | shared showcase DOM/CSS pass |
| jte | Nike catalog | 298.633 µs | 3.386 ms | 4.416 ms | 676.633 µs | 267.076 µs–490.159 µs | 5 | 200 | 20 | 127,753 | +42 | shared showcase DOM/CSS pass |
| jte | GitHub PR review | 2.566 ms | 8.314 ms | 9.003 ms | 3.810 ms | 2.113 ms–2.765 ms | 5 | 100 | 10 | 598,870 | +1,039 | shared showcase DOM/CSS pass |
| jte | Sentry logs | 5.209 ms | 8.628 ms | 10.067 ms | 5.449 ms | 5.131 ms–5.650 ms | 5 | 50 | 5 | 875,884 | +24 | shared showcase DOM/CSS pass |
| jte | ESPN game page | 79.590 µs | 178.444 µs | 5.195 ms | 258.559 µs | 76.966 µs–84.743 µs | 5 | 200 | 20 | 32,853 | +7 | shared showcase DOM/CSS pass |
| Rocker | Component page | 37.245 µs | 47.677 µs | 3.058 ms | 77.259 µs | 37.050 µs–37.724 µs | 5 | 2000 | 200 | 25,109 | +1 | semantic DOM pass |
| Rocker | 1,000-row table | 10.945 ms | 18.991 ms | 31.018 ms | 10.027 ms | 10.205 ms–10.994 ms | 5 | 200 | 20 | 990,508 | +1,999 | semantic DOM pass |
| Rocker | Product grid | 772.755 µs | 4.140 ms | 5.230 ms | 1.628 ms | 738.414 µs–798.438 µs | 5 | 500 | 50 | 285,869 | +961 | semantic DOM pass |
| Rocker | Airbnb landing page | 523.801 µs | 4.473 ms | 6.264 ms | 1.153 ms | 478.068 µs–535.879 µs | 5 | 200 | 20 | 117,812 | +636 | shared showcase DOM/CSS pass |
| Rocker | Nike catalog | 679.153 µs | 4.428 ms | 5.650 ms | 1.272 ms | 663.920 µs–886.282 µs | 5 | 200 | 20 | 128,143 | +432 | shared showcase DOM/CSS pass |
| Rocker | GitHub PR review | 5.529 ms | 11.765 ms | 14.621 ms | 6.173 ms | 5.169 ms–6.136 ms | 5 | 100 | 10 | 601,500 | +3,669 | shared showcase DOM/CSS pass |
| Rocker | Sentry logs | 5.945 ms | 14.469 ms | 18.981 ms | 7.738 ms | 5.593 ms–6.479 ms | 5 | 50 | 5 | 875,884 | +24 | shared showcase DOM/CSS pass |
| Rocker | ESPN game page | 294.587 µs | 4.536 ms | 5.740 ms | 817.203 µs | 277.533 µs–324.717 µs | 5 | 200 | 20 | 32,857 | +11 | shared showcase DOM/CSS pass |
| Handlebars | Component page | 27.032 µs | 45.089 µs | 189.403 µs | 53.214 µs | 26.637 µs–32.578 µs | 5 | 2000 | 200 | 25,108 | +0 | semantic DOM pass |
| Handlebars | 1,000-row table | 4.468 ms | 7.792 ms | 15.343 ms | 5.251 ms | 4.412 ms–5.821 ms | 5 | 200 | 20 | 990,694 | +2,185 | semantic DOM pass |
| Handlebars | Product grid | 215.631 µs | 634.911 µs | 3.390 ms | 430.531 µs | 210.508 µs–257.891 µs | 5 | 500 | 50 | 285,868 | +960 | semantic DOM pass |
| Handlebars | Airbnb landing page | 535.067 µs | 3.521 ms | 4.630 ms | 846.840 µs | 518.965 µs–556.831 µs | 5 | 200 | 20 | 117,822 | +646 | shared showcase DOM/CSS pass |
| Handlebars | Nike catalog | 1.129 ms | 4.331 ms | 13.411 ms | 1.788 ms | 1.094 ms–1.177 ms | 5 | 200 | 20 | 128,247 | +536 | shared showcase DOM/CSS pass |
| Handlebars | GitHub PR review | 18.613 ms | 38.920 ms | 58.566 ms | 21.246 ms | 18.473 ms–19.495 ms | 5 | 100 | 10 | 602,885 | +5,054 | shared showcase DOM/CSS pass |
| Handlebars | Sentry logs | 16.583 ms | 51.913 ms | 58.494 ms | 21.841 ms | 15.432 ms–17.553 ms | 5 | 50 | 5 | 875,899 | +39 | shared showcase DOM/CSS pass |
| Handlebars | ESPN game page | 415.566 µs | 2.618 ms | 4.459 ms | 665.352 µs | 376.425 µs–424.008 µs | 5 | 200 | 20 | 32,868 | +22 | shared showcase DOM/CSS pass |
| Go html/template | Component page | 144.575 µs | 227.531 µs | 237.193 µs | 164.204 µs | 143.815 µs–144.627 µs | 5 | 2000 | 200 | 25,108 | +0 | semantic DOM pass |
| Go html/template | 1,000-row table | 14.708 ms | 15.713 ms | 16.383 ms | 14.749 ms | 14.653 ms–14.898 ms | 5 | 200 | 20 | 990,509 | +2,000 | semantic DOM pass |
| Go html/template | Product grid | 1.180 ms | 1.239 ms | 1.331 ms | 1.183 ms | 1.179 ms–1.182 ms | 5 | 500 | 50 | 285,676 | +768 | semantic DOM pass |
| Go html/template | Airbnb landing page | 2.715 ms | 3.231 ms | 3.522 ms | 2.721 ms | 2.676 ms–2.719 ms | 5 | 200 | 20 | 117,812 | +636 | shared showcase DOM/CSS pass |
| Go html/template | Nike catalog | 5.312 ms | 5.670 ms | 5.724 ms | 5.260 ms | 5.298 ms–5.392 ms | 5 | 200 | 20 | 129,559 | +1,848 | shared showcase DOM/CSS pass |
| Go html/template | GitHub PR review | 33.431 ms | 35.103 ms | 35.513 ms | 33.640 ms | 33.378 ms–34.015 ms | 5 | 100 | 10 | 605,634 | +7,803 | shared showcase DOM/CSS pass |
| Go html/template | Sentry logs | 73.720 ms | 75.462 ms | 76.330 ms | 73.526 ms | 72.655 ms–74.859 ms | 5 | 50 | 5 | 875,884 | +24 | shared showcase DOM/CSS pass |
| Go html/template | ESPN game page | 1.344 ms | 1.945 ms | 2.017 ms | 1.426 ms | 1.338 ms–1.350 ms | 5 | 200 | 20 | 32,857 | +11 | shared showcase DOM/CSS pass |
| Jinja2 | Component page | 109.405 µs | 116.570 µs | 121.269 µs | 109.821 µs | 106.875 µs–110.852 µs | 5 | 2000 | 200 | 25,108 | +0 | semantic DOM pass |
| Jinja2 | 1,000-row table | 19.913 ms | 21.507 ms | 25.227 ms | 20.223 ms | 19.845 ms–20.042 ms | 5 | 200 | 20 | 990,257 | +1,748 | semantic DOM pass |
| Jinja2 | Product grid | 1.468 ms | 1.491 ms | 1.529 ms | 1.469 ms | 1.441 ms–1.491 ms | 5 | 500 | 50 | 285,676 | +768 | semantic DOM pass |
| Jinja2 | Airbnb landing page | 1.021 ms | 1.069 ms | 1.090 ms | 1.026 ms | 1.011 ms–1.044 ms | 5 | 200 | 20 | 117,812 | +636 | shared showcase DOM/CSS pass |
| Jinja2 | Nike catalog | 1.862 ms | 1.931 ms | 1.976 ms | 1.871 ms | 1.847 ms–1.883 ms | 5 | 200 | 20 | 128,133 | +422 | shared showcase DOM/CSS pass |
| Jinja2 | GitHub PR review | 11.661 ms | 12.341 ms | 18.179 ms | 12.011 ms | 11.377 ms–11.824 ms | 5 | 100 | 10 | 600,990 | +3,159 | shared showcase DOM/CSS pass |
| Jinja2 | Sentry logs | 25.262 ms | 36.139 ms | 36.991 ms | 26.525 ms | 25.191 ms–25.496 ms | 5 | 50 | 5 | 875,884 | +24 | shared showcase DOM/CSS pass |
| Jinja2 | ESPN game page | 573.957 µs | 599.315 µs | 610.814 µs | 576.146 µs | 568.110 µs–595.714 µs | 5 | 200 | 20 | 32,857 | +11 | shared showcase DOM/CSS pass |
| PHP | Component page | 33.862 µs | 37.560 µs | 41.536 µs | 34.531 µs | 33.791 µs–34.728 µs | 5 | 2000 | 200 | 25,108 | +0 | semantic DOM pass |
| PHP | 1,000-row table | 1.859 ms | 1.932 ms | 1.980 ms | 1.866 ms | 1.840 ms–1.874 ms | 5 | 200 | 20 | 990,694 | +2,185 | semantic DOM pass |
| PHP | Product grid | 96.371 µs | 105.608 µs | 111.315 µs | 98.187 µs | 96.149 µs–99.341 µs | 5 | 500 | 50 | 285,868 | +960 | semantic DOM pass |
| PHP | Airbnb landing page | 465.904 µs | 488.799 µs | 504.029 µs | 472.799 µs | 463.707 µs–478.659 µs | 5 | 200 | 20 | 117,812 | +636 | shared showcase DOM/CSS pass |
| PHP | Nike catalog | 415.707 µs | 431.015 µs | 439.671 µs | 415.941 µs | 411.860 µs–437.678 µs | 5 | 200 | 20 | 128,247 | +536 | shared showcase DOM/CSS pass |
| PHP | GitHub PR review | 2.921 ms | 2.980 ms | 3.025 ms | 2.919 ms | 2.906 ms–2.947 ms | 5 | 100 | 10 | 601,520 | +3,689 | shared showcase DOM/CSS pass |
| PHP | Sentry logs | 6.127 ms | 6.706 ms | 6.739 ms | 6.120 ms | 6.080 ms–6.570 ms | 5 | 50 | 5 | 875,884 | +24 | shared showcase DOM/CSS pass |
| PHP | ESPN game page | 284.251 µs | 294.611 µs | 308.226 µs | 286.790 µs | 282.693 µs–292.067 µs | 5 | 200 | 20 | 32,858 | +12 | shared showcase DOM/CSS pass |
| Askama | Component page | 1.274 µs | 1.310 µs | 1.336 µs | 1.286 µs | 1.236 µs–1.299 µs | 5 | 2000 | 200 | 44,849 | +19,741 | semantic DOM pass |
| Askama | 1,000-row table | 760.309 µs | 787.403 µs | 804.850 µs | 761.212 µs | 741.649 µs–783.019 µs | 5 | 200 | 20 | 991,007 | +2,498 | semantic DOM pass |
| Askama | Product grid | 24.591 µs | 25.331 µs | 32.411 µs | 25.033 µs | 24.368 µs–25.367 µs | 5 | 500 | 50 | 285,676 | +768 | semantic DOM pass |
| Askama | Airbnb landing page | 18.789 µs | 19.770 µs | 25.853 µs | 19.058 µs | 18.323 µs–19.622 µs | 5 | 200 | 20 | 117,812 | +636 | shared showcase DOM/CSS pass |
| Askama | Nike catalog | 34.235 µs | 37.709 µs | 43.666 µs | 34.693 µs | 33.855 µs–36.154 µs | 5 | 200 | 20 | 128,133 | +422 | shared showcase DOM/CSS pass |
| Askama | GitHub PR review | 219.999 µs | 240.149 µs | 249.067 µs | 222.404 µs | 218.432 µs–226.420 µs | 5 | 100 | 10 | 601,061 | +3,230 | shared showcase DOM/CSS pass |
| Askama | Sentry logs | 423.981 µs | 445.071 µs | 455.357 µs | 425.815 µs | 420.646 µs–443.667 µs | 5 | 50 | 5 | 875,885 | +25 | shared showcase DOM/CSS pass |
| Askama | ESPN game page | 7.559 µs | 8.060 µs | 8.854 µs | 7.676 µs | 7.264 µs–7.627 µs | 5 | 200 | 20 | 32,857 | +11 | shared showcase DOM/CSS pass |
| MiniJinja | Component page | 56.191 µs | 62.607 µs | 65.636 µs | 57.049 µs | 56.076 µs–58.329 µs | 5 | 2000 | 200 | 44,849 | +19,741 | semantic DOM pass |
| MiniJinja | 1,000-row table | 2.384 ms | 2.471 ms | 2.505 ms | 2.389 ms | 2.371 ms–2.394 ms | 5 | 200 | 20 | 990,694 | +2,185 | semantic DOM pass |
| MiniJinja | Product grid | 179.537 µs | 187.683 µs | 197.200 µs | 181.174 µs | 178.862 µs–183.375 µs | 5 | 500 | 50 | 286,828 | +1,920 | semantic DOM pass |
| MiniJinja | Airbnb landing page | 226.986 µs | 236.298 µs | 251.857 µs | 230.770 µs | 225.679 µs–236.671 µs | 5 | 200 | 20 | 121,952 | +4,776 | shared showcase DOM/CSS pass |
| MiniJinja | Nike catalog | 555.538 µs | 578.060 µs | 691.135 µs | 561.228 µs | 552.622 µs–570.769 µs | 5 | 200 | 20 | 132,442 | +4,731 | shared showcase DOM/CSS pass |
| MiniJinja | GitHub PR review | 3.082 ms | 3.112 ms | 3.225 ms | 3.087 ms | 3.071 ms–3.144 ms | 5 | 100 | 10 | 603,225 | +5,394 | shared showcase DOM/CSS pass |
| MiniJinja | Sentry logs | 6.743 ms | 6.858 ms | 7.040 ms | 6.762 ms | 6.714 ms–6.823 ms | 5 | 50 | 5 | 885,899 | +10,039 | shared showcase DOM/CSS pass |
| MiniJinja | ESPN game page | 160.031 µs | 167.035 µs | 174.175 µs | 160.480 µs | 157.296 µs–161.358 µs | 5 | 200 | 20 | 33,023 | +177 | shared showcase DOM/CSS pass |
| Sailfish | Component page | 1.912 µs | 2.017 µs | 2.104 µs | 1.946 µs | 1.885 µs–1.919 µs | 5 | 2000 | 200 | 44,849 | +19,741 | semantic DOM pass |
| Sailfish | 1,000-row table | 646.124 µs | 676.457 µs | 700.472 µs | 650.384 µs | 640.543 µs–651.129 µs | 5 | 200 | 20 | 990,694 | +2,185 | semantic DOM pass |
| Sailfish | Product grid | 23.890 µs | 24.773 µs | 31.851 µs | 24.288 µs | 23.736 µs–24.453 µs | 5 | 500 | 50 | 285,868 | +960 | semantic DOM pass |
| Sailfish | Airbnb landing page | 11.220 µs | 11.778 µs | 15.943 µs | 11.374 µs | 11.160 µs–11.745 µs | 5 | 200 | 20 | 117,812 | +636 | shared showcase DOM/CSS pass |
| Sailfish | Nike catalog | 16.433 µs | 18.380 µs | 23.459 µs | 17.204 µs | 15.880 µs–17.209 µs | 5 | 200 | 20 | 128,247 | +536 | shared showcase DOM/CSS pass |
| Sailfish | GitHub PR review | 117.429 µs | 137.584 µs | 146.845 µs | 120.574 µs | 116.953 µs–121.797 µs | 5 | 100 | 10 | 601,520 | +3,689 | shared showcase DOM/CSS pass |
| Sailfish | Sentry logs | 268.813 µs | 289.897 µs | 304.543 µs | 273.645 µs | 267.979 µs–274.092 µs | 5 | 50 | 5 | 875,884 | +24 | shared showcase DOM/CSS pass |
| Sailfish | ESPN game page | 4.813 µs | 4.935 µs | 5.338 µs | 4.898 µs | 4.688 µs–4.934 µs | 5 | 200 | 20 | 32,858 | +12 | shared showcase DOM/CSS pass |
| Leptos | Component page | 18.324 µs | 18.728 µs | 24.816 µs | 18.702 µs | 18.229 µs–18.666 µs | 5 | 2000 | 200 | 25,219 | +111 | semantic DOM pass |
| Leptos | 1,000-row table | 1.851 ms | 1.886 ms | 1.942 ms | 1.855 ms | 1.846 ms–1.854 ms | 5 | 200 | 20 | 991,512 | +3,003 | semantic DOM pass |
| Leptos | Product grid | 270.447 µs | 280.702 µs | 293.935 µs | 273.325 µs | 269.808 µs–274.752 µs | 5 | 500 | 50 | 286,063 | +1,155 | semantic DOM pass |
| Leptos | Airbnb landing page | 96.994 µs | 118.018 µs | 129.504 µs | 99.015 µs | 95.640 µs–100.500 µs | 5 | 200 | 20 | 118,086 | +910 | shared showcase DOM/CSS pass |
| Leptos | Nike catalog | 182.867 µs | 214.153 µs | 228.682 µs | 189.904 µs | 182.462 µs–190.840 µs | 5 | 200 | 20 | 129,155 | +1,444 | shared showcase DOM/CSS pass |
| Leptos | GitHub PR review | 853.495 µs | 1.027 ms | 1.065 ms | 877.579 µs | 850.226 µs–877.764 µs | 5 | 100 | 10 | 603,135 | +5,304 | shared showcase DOM/CSS pass |
| Leptos | Sentry logs | 1.459 ms | 1.535 ms | 1.780 ms | 1.446 ms | 1.427 ms–1.526 ms | 5 | 50 | 5 | 884,362 | +8,502 | shared showcase DOM/CSS pass |
| Leptos | ESPN game page | 36.037 µs | 40.675 µs | 48.719 µs | 36.092 µs | 35.896 µs–38.116 µs | 5 | 200 | 20 | 33,105 | +259 | shared showcase DOM/CSS pass |
| Dioxus | Component page | 166.942 µs | 180.047 µs | 192.739 µs | 168.256 µs | 165.384 µs–171.046 µs | 5 | 2000 | 200 | 25,141 | +33 | semantic DOM pass |
| Dioxus | 1,000-row table | 3.611 ms | 3.793 ms | 3.866 ms | 3.619 ms | 3.507 ms–3.648 ms | 5 | 200 | 20 | 990,695 | +2,186 | semantic DOM pass |
| Dioxus | Product grid | 452.755 µs | 533.763 µs | 538.577 µs | 467.205 µs | 427.005 µs–454.315 µs | 5 | 500 | 50 | 285,868 | +960 | semantic DOM pass |
| Dioxus | Airbnb landing page | 935.788 µs | 983.939 µs | 1.071 ms | 941.380 µs | 929.495 µs–961.399 µs | 5 | 200 | 20 | 118,037 | +861 | shared showcase DOM/CSS pass |
| Dioxus | Nike catalog | 2.353 ms | 2.401 ms | 2.547 ms | 2.357 ms | 2.337 ms–2.753 ms | 5 | 200 | 20 | 128,297 | +586 | shared showcase DOM/CSS pass |
| Dioxus | GitHub PR review | 17.487 ms | 18.452 ms | 19.136 ms | 17.605 ms | 17.301 ms–18.111 ms | 5 | 100 | 10 | 601,612 | +3,781 | shared showcase DOM/CSS pass |
| Dioxus | Sentry logs | 24.205 ms | 25.094 ms | 25.731 ms | 24.275 ms | 23.767 ms–25.637 ms | 5 | 50 | 5 | 875,922 | +62 | shared showcase DOM/CSS pass |
| Dioxus | ESPN game page | 614.994 µs | 636.652 µs | 718.608 µs | 617.147 µs | 603.569 µs–632.755 µs | 5 | 200 | 20 | 32,877 | +31 | shared showcase DOM/CSS pass |
| Topcoat | Component page | 16.465 µs | 17.163 µs | 21.974 µs | 16.483 µs | 16.394 µs–16.538 µs | 5 | 2000 | 200 | 25,108 | +0 | semantic DOM pass |
| Topcoat | 1,000-row table | 1.510 ms | 1.805 ms | 1.832 ms | 1.589 ms | 1.501 ms–1.519 ms | 5 | 200 | 20 | 988,509 | +0 | semantic DOM pass |
| Topcoat | Product grid | 198.871 µs | 206.337 µs | 218.649 µs | 200.807 µs | 197.399 µs–203.341 µs | 5 | 500 | 50 | 284,908 | +0 | semantic DOM pass |
| Topcoat | Airbnb landing page | 352.283 µs | 382.477 µs | 444.786 µs | 369.417 µs | 347.442 µs–366.026 µs | 5 | 200 | 20 | 117,883 | +707 | shared showcase DOM/CSS pass |
| Topcoat | Nike catalog | 516.060 µs | 550.242 µs | 625.597 µs | 524.289 µs | 513.019 µs–525.086 µs | 5 | 200 | 20 | 127,822 | +111 | shared showcase DOM/CSS pass |
| Topcoat | GitHub PR review | 2.733 ms | 3.126 ms | 3.164 ms | 2.806 ms | 2.712 ms–2.837 ms | 5 | 100 | 10 | 598,922 | +1,091 | shared showcase DOM/CSS pass |
| Topcoat | Sentry logs | 4.663 ms | 5.054 ms | 5.182 ms | 4.730 ms | 4.649 ms–4.707 ms | 5 | 50 | 5 | 875,888 | +28 | shared showcase DOM/CSS pass |
| Topcoat | ESPN game page | 136.149 µs | 146.928 µs | 154.170 µs | 137.607 µs | 134.181 µs–138.412 µs | 5 | 200 | 20 | 32,868 | +22 | shared showcase DOM/CSS pass |
| Astro | Component page | 52.454 µs | 93.218 µs | 786.552 µs | 108.169 µs | 51.043 µs–53.282 µs | 5 | 2000 | 200 | 25,108 | +0 | semantic DOM pass |
| Astro | 1,000-row table | 3.145 ms | 8.102 ms | 11.609 ms | 3.996 ms | 2.981 ms–3.334 ms | 5 | 200 | 20 | 990,507 | +1,998 | semantic DOM pass |
| Astro | Product grid | 318.490 µs | 1.327 ms | 4.049 ms | 572.372 µs | 303.228 µs–347.246 µs | 5 | 500 | 50 | 285,868 | +960 | semantic DOM pass |
| Astro | Airbnb landing page | 704.792 µs | 5.764 ms | 8.379 ms | 1.494 ms | 652.273 µs–740.350 µs | 5 | 200 | 20 | 117,707 | +531 | shared showcase DOM/CSS pass |
| Astro | Nike catalog | 828.800 µs | 4.022 ms | 7.131 ms | 1.334 ms | 811.489 µs–880.231 µs | 5 | 200 | 20 | 128,069 | +358 | shared showcase DOM/CSS pass |
| Astro | GitHub PR review | 5.854 ms | 14.940 ms | 32.946 ms | 7.529 ms | 5.643 ms–6.176 ms | 5 | 100 | 10 | 601,482 | +3,651 | shared showcase DOM/CSS pass |
| Astro | Sentry logs | 19.933 ms | 54.173 ms | 79.347 ms | 23.932 ms | 19.510 ms–21.094 ms | 5 | 50 | 5 | 875,869 | +9 | shared showcase DOM/CSS pass |
| Astro | ESPN game page | 361.797 µs | 4.278 ms | 6.806 ms | 869.915 µs | 344.938 µs–392.441 µs | 5 | 200 | 20 | 32,821 | -25 | shared showcase DOM/CSS pass |
| SvelteKit | Component page | 12.284 µs | 20.312 µs | 33.487 µs | 34.330 µs | 11.671 µs–12.854 µs | 5 | 2000 | 200 | 25,770 | +662 | semantic DOM pass |
| SvelteKit | 1,000-row table | 1.878 ms | 6.386 ms | 7.347 ms | 2.840 ms | 1.683 ms–1.975 ms | 5 | 200 | 20 | 1,003,248 | +14,739 | semantic DOM pass |
| SvelteKit | Product grid | 98.005 µs | 223.898 µs | 3.337 ms | 248.171 µs | 92.293 µs–103.230 µs | 5 | 500 | 50 | 286,476 | +1,568 | semantic DOM pass |
| SvelteKit | Airbnb landing page | 103.227 µs | 227.604 µs | 4.188 ms | 304.613 µs | 93.775 µs–122.483 µs | 5 | 200 | 20 | 119,786 | +2,610 | shared showcase DOM/CSS pass |
| SvelteKit | Nike catalog | 162.778 µs | 727.517 µs | 4.338 ms | 318.868 µs | 155.649 µs–165.676 µs | 5 | 200 | 20 | 147,261 | +19,550 | shared showcase DOM/CSS pass |
| SvelteKit | GitHub PR review | 838.015 µs | 4.325 ms | 7.572 ms | 1.734 ms | 795.917 µs–895.005 µs | 5 | 100 | 10 | 675,254 | +77,423 | shared showcase DOM/CSS pass |
| SvelteKit | Sentry logs | 3.334 ms | 8.514 ms | 13.400 ms | 4.182 ms | 3.052 ms–3.580 ms | 5 | 50 | 5 | 1,118,556 | +242,696 | shared showcase DOM/CSS pass |
| SvelteKit | ESPN game page | 60.261 µs | 148.458 µs | 5.118 ms | 211.324 µs | 54.704 µs–62.526 µs | 5 | 200 | 20 | 36,201 | +3,355 | shared showcase DOM/CSS pass |
| Next.js | Component page | 78.827 µs | 151.657 µs | 2.914 ms | 166.530 µs | 75.477 µs–81.975 µs | 5 | 2000 | 200 | 25,201 | +93 | semantic DOM pass |
| Next.js | 1,000-row table | 6.026 ms | 21.178 ms | 32.556 ms | 9.229 ms | 5.857 ms–6.327 ms | 5 | 200 | 20 | 990,694 | +2,185 | semantic DOM pass |
| Next.js | Product grid | 480.154 µs | 2.466 ms | 5.192 ms | 861.036 µs | 470.260 µs–525.462 µs | 5 | 500 | 50 | 285,868 | +960 | semantic DOM pass |
| Next.js | Airbnb landing page | 715.056 µs | 6.833 ms | 36.985 ms | 2.533 ms | 630.665 µs–749.991 µs | 5 | 200 | 20 | 117,862 | +686 | shared showcase DOM/CSS pass |
| Next.js | Nike catalog | 778.889 µs | 7.173 ms | 32.096 ms | 2.424 ms | 727.062 µs–884.494 µs | 5 | 200 | 20 | 128,853 | +1,142 | shared showcase DOM/CSS pass |
| Next.js | GitHub PR review | 3.950 ms | 16.919 ms | 50.638 ms | 6.542 ms | 3.652 ms–5.254 ms | 5 | 100 | 10 | 601,633 | +3,802 | shared showcase DOM/CSS pass |
| Next.js | Sentry logs | 11.826 ms | 58.098 ms | 93.078 ms | 22.409 ms | 11.406 ms–14.721 ms | 5 | 50 | 5 | 875,888 | +28 | shared showcase DOM/CSS pass |
| Next.js | ESPN game page | 344.382 µs | 5.734 ms | 12.580 ms | 1.299 ms | 321.266 µs–367.202 µs | 5 | 200 | 20 | 33,334 | +488 | shared showcase DOM/CSS pass |
| Exact | Component page | 5.740 ms | 19.745 ms | 30.139 ms | 8.136 ms | 5.701 ms–5.793 ms | 5 | 2000 | 200 | 34,637 | +9,529 | adapted content and styles pass |
| Exact | 1,000-row table | 157.904 ms | 658.040 ms | 864.898 ms | 242.891 ms | 156.217 ms–162.537 ms | 5 | 200 | 20 | 1,025,844 | +37,335 | adapted content and styles pass |
| Exact | Product grid | 18.071 ms | 66.048 ms | 95.818 ms | 24.259 ms | 17.870 ms–18.435 ms | 5 | 500 | 50 | 261,879 | -23,029 | adapted content and styles pass |
| Exact | Airbnb landing page | 64.586 ms | 171.842 ms | 242.723 ms | 80.669 ms | 63.285 ms–66.976 ms | 5 | 200 | 20 | 634,312 | +517,136 | adapted business content and compiled native styles pass |
| Exact | Nike catalog | 105.795 ms | 292.189 ms | 386.391 ms | 133.914 ms | 104.172 ms–108.003 ms | 5 | 200 | 20 | 666,162 | +538,451 | adapted business content and compiled native styles pass |
| Exact | GitHub PR review | 483.244 ms | 1372.147 ms | 1593.053 ms | 624.531 ms | 473.490 ms–501.192 ms | 5 | 100 | 10 | 2,187,104 | +1,589,273 | adapted business content and compiled native styles pass |
| Exact | Sentry logs | 1510.510 ms | 5464.659 ms | 6899.537 ms | 2136.482 ms | 1470.610 ms–1532.905 ms | 5 | 50 | 5 | 8,959,674 | +8,083,814 | adapted business content and compiled native styles pass |
| Exact | ESPN game page | 46.260 ms | 135.810 ms | 196.304 ms | 59.051 ms | 45.874 ms–47.887 ms | 5 | 200 | 20 | 477,355 | +444,509 | adapted business content and compiled native styles pass |

### Tail observations

The report flags every cell whose process-median P95 is at least 3× its P50:

- Marko's 1,000-row table P95 was 3.23× its P50 (5.169 ms versus 1.599 ms).
- Marko's airbnb landing page P95 was 19.3× its P50 (3.470 ms versus 179.353 µs).
- Marko's nike catalog P95 was 19.5× its P50 (4.709 ms versus 241.448 µs).
- React's component page P95 was 7.15× its P50 (637.001 µs versus 89.059 µs).
- React's product grid P95 was 6.58× its P50 (3.193 ms versus 484.904 µs).
- React's airbnb landing page P95 was 9.94× its P50 (6.583 ms versus 662.311 µs).
- React's nike catalog P95 was 9.55× its P50 (6.842 ms versus 716.125 µs).
- React's github pr review P95 was 4.79× its P50 (19.007 ms versus 3.965 ms).
- React's sentry logs P95 was 4.29× its P50 (50.932 ms versus 11.882 ms).
- React's espn game page P95 was 15.5× its P50 (4.693 ms versus 302.354 µs).
- Vue's nike catalog P95 was 23.2× its P50 (3.116 ms versus 134.094 µs).
- Vue's github pr review P95 was 9.65× its P50 (12.072 ms versus 1.251 ms).
- Svelte's 1,000-row table P95 was 3.66× its P50 (6.217 ms versus 1.700 ms).
- Svelte's nike catalog P95 was 7.09× its P50 (1.019 ms versus 143.746 µs).
- Svelte's github pr review P95 was 5.01× its P50 (4.310 ms versus 860.570 µs).
- jte's product grid P95 was 5.84× its P50 (3.757 ms versus 643.677 µs).
- jte's airbnb landing page P95 was 21.1× its P50 (3.164 ms versus 149.944 µs).
- jte's nike catalog P95 was 11.3× its P50 (3.386 ms versus 298.633 µs).
- jte's github pr review P95 was 3.24× its P50 (8.314 ms versus 2.566 ms).
- Rocker's product grid P95 was 5.36× its P50 (4.140 ms versus 772.755 µs).
- Rocker's airbnb landing page P95 was 8.54× its P50 (4.473 ms versus 523.801 µs).
- Rocker's nike catalog P95 was 6.52× its P50 (4.428 ms versus 679.153 µs).
- Rocker's espn game page P95 was 15.4× its P50 (4.536 ms versus 294.587 µs).
- Handlebars's airbnb landing page P95 was 6.58× its P50 (3.521 ms versus 535.067 µs).
- Handlebars's nike catalog P95 was 3.84× its P50 (4.331 ms versus 1.129 ms).
- Handlebars's sentry logs P95 was 3.13× its P50 (51.913 ms versus 16.583 ms).
- Handlebars's espn game page P95 was 6.30× its P50 (2.618 ms versus 415.566 µs).
- Astro's product grid P95 was 4.17× its P50 (1.327 ms versus 318.490 µs).
- Astro's airbnb landing page P95 was 8.18× its P50 (5.764 ms versus 704.792 µs).
- Astro's nike catalog P95 was 4.85× its P50 (4.022 ms versus 828.800 µs).
- Astro's espn game page P95 was 11.8× its P50 (4.278 ms versus 361.797 µs).
- SvelteKit's 1,000-row table P95 was 3.40× its P50 (6.386 ms versus 1.878 ms).
- SvelteKit's nike catalog P95 was 4.47× its P50 (727.517 µs versus 162.778 µs).
- SvelteKit's github pr review P95 was 5.16× its P50 (4.325 ms versus 838.015 µs).
- Next.js's 1,000-row table P95 was 3.51× its P50 (21.178 ms versus 6.026 ms).
- Next.js's product grid P95 was 5.14× its P50 (2.466 ms versus 480.154 µs).
- Next.js's airbnb landing page P95 was 9.56× its P50 (6.833 ms versus 715.056 µs).
- Next.js's nike catalog P95 was 9.21× its P50 (7.173 ms versus 778.889 µs).
- Next.js's github pr review P95 was 4.28× its P50 (16.919 ms versus 3.950 ms).
- Next.js's sentry logs P95 was 4.91× its P50 (58.098 ms versus 11.826 ms).
- Next.js's espn game page P95 was 16.6× its P50 (5.734 ms versus 344.382 µs).
- Exact's component page P95 was 3.44× its P50 (19.745 ms versus 5.740 ms).
- Exact's 1,000-row table P95 was 4.17× its P50 (658.040 ms versus 157.904 ms).
- Exact's product grid P95 was 3.65× its P50 (66.048 ms versus 18.071 ms).
- Exact's sentry logs P95 was 3.62× its P50 (5464.659 ms versus 1510.510 ms).

### Parity

Chromium parses every untimed dump. The gate requires identical elements, non-class attributes, class membership, visible text, and body order. It ignores renderer-internal comments, resource-preload hints, non-semantic `<head>` order, class-token order, and adjacent hydration-split text nodes. The timed response is never normalized.

| Workload | Canonical DOM SHA-256 | Exact-byte matches |
| --- | --- | ---: |
| Component page | `43c50a97024231d49639400a5bfb18df7dbe5e94068cd42a732cea26ed0188b4` | 7/22 |
| 1,000-row table | `ba9bb6481cefab9898ff8c7d6c31405f3379c3ddaede2690e5c70ef46473356b` | 2/22 |
| Product grid | `5c89ccf8708043183838767b4bf61a68d9afc8bbf78830dc8886a851be162cfe` | 2/22 |
| Airbnb landing page | `2dcff4a961e752772ab464d4472f2ac158e9be0a13bcdf6add9462fb60325b56` | 1/22 |
| Nike catalog | `45c5220d4bc5999001d33a0cb1970d5e6682454c6557b6ea1c6deb38e86b8ce3` | 1/22 |
| GitHub PR review | `26f3cfd6b1d9f0f0d4c3903f5d0acd999b8c2fbba03d146a12c51ddc7eb4f581` | 1/22 |
| Sentry logs | `cb883e069423fa107f03a276629a1b3bcfe9eca728f7a1ee274999d83dd7ab49` | 1/22 |
| ESPN game page | `74b37bf1d8c5744d552f3ca62b938c2398a2d37d2f6f8fb7aff57b813def92fd` | 1/22 |

### Renderer and runtime versions

| Renderer/runtime | Version |
| --- | --- |
| Proa | 0.4.0 @ 367cc10ae520cdf00c16cb38b4ca46d4ab23ebd5 / rustc 1.95.0 (59807616e 2026-04-14) |
| Marko | 6.0.150 / Bun 1.4.2 |
| React | 19.2.4 / Bun 1.4.2 |
| Vue | 3.5.42 / Bun 1.4.2 |
| Svelte | 5.57.2 / Bun 1.4.2 |
| Rails | Rails 8.1.3.1 / ruby 4.0.6 (2026-07-14 revision 03b6d3f889) +PRISM [x86_64-linux] |
| jte | 3.2.4 / openjdk 17.0.21.1 2026-11-17 |
| Rocker | 2.4.0 / openjdk 17.0.21.1 2026-11-17 |
| Handlebars | 4.7.8 / Bun 1.4.2 |
| Go html/template | go version go1.25.5 linux/amd64 |
| Jinja2 | 3.1.6 / Python 3.13.18 |
| PHP | PHP 8.3.6 (cli) (built: Nov 18 2026 23:42:07) (NTS) |
| Askama | 0.15.6 / rustc 1.95.0 (59807616e 2026-04-14) |
| MiniJinja | 3.1.0 / rustc 1.95.0 (59807616e 2026-04-14) |
| Sailfish | 0.10.2 / rustc 1.95.0 (59807616e 2026-04-14) |
| Leptos | 0.7.8 / rustc 1.95.0 (59807616e 2026-04-14) |
| Dioxus | 0.6.3 + dioxus-ssr 0.6.2 / rustc 1.95.0 (59807616e 2026-04-14) |
| Topcoat | 0.3.1 / rustc 1.95.0 (59807616e 2026-04-14) |
| Playwright | 1.61.1 |
| Chromium | 149.0.7827.55 |
| Astro | 7.4.8 |
| SvelteKit | 3.1.0 |
| Next.js | Next.js 16.4.6 compiled page / bundled React DOM 19.3.0-canary-278794d7-20261002 / Bun 1.4.2 |
| Exact | 94b8671f70fe2e25b307a40e7fce66dc27c9f802 |

### Reproduction

```sh
./benchmarks/rendering/run-all
```

The runner builds every fixed-roster adapter, runs the complete parity matrix, stops before timing if any cell fails, rotates renderer process order, records per-process summaries, writes `latest.json`, and generates this report and the README tables.

Full commands recorded by the capture:

- `bun install --frozen-lockfile (repository root, all JavaScript workspaces)`
- `bundle check || bundle install (Rails adapter directory)`
- `cargo build --locked --release -p proa_bench --features topcoat --bin representative_suite_bench`
- `go build -trimpath -o benchmarks/rendering/external/go/build/canonical_suite benchmarks/rendering/external/go/suite_bench.go`
- `python3 -m venv benchmarks/rendering/external/jinja/.venv && pip install -r benchmarks/rendering/external/jinja/requirements.txt`
- `gradle --no-daemon --quiet installDist copyJteBinaryStaticContent (jte adapter directory)`
- `gradle --no-daemon --quiet installDist (Rocker adapter directory)`
- `"bun" "benchmarks/rendering/canonical/run.mjs" "--no-setup"`

### Known limitations

- Renderer-only latency excludes routing, middleware, databases, HTTP transfer, hydration, and network latency.
- Semantic DOM parity permits documented serializer metadata and whitespace differences; payload deltas remain visible.
- This capture describes one machine and these eight workloads; it is not a universal application ranking.
- Exact uses the disclosed exact-native-v1 adaptation: named native styles, generated classes, text/list wrappers and separated table borders. Content, attributes, formatting and representative computed CSS are checked separately; strict DOM parity is not claimed. Fresh per-render VM/runtime initialization, prepared-input binding, DOM construction and HTML serialization are inside timing; source compilation and input-data construction are outside.

### Raw and related evidence

- [Per-process summaries](../../benchmarks/rendering/results/raw/canonical-ssr-v1-2026-12-01T18-34-02-000Z-a1547c47/process-summaries.json.gz)
- [Result-table migration map](../../benchmarks/rendering/MIGRATION.md)
- [Exact adapted cards stylesheet](../../benchmarks/rendering/results/raw/canonical-ssr-v1-2026-12-01T18-34-02-000Z-a1547c47/cards-exact.css)
- [Exact adapted table stylesheet](../../benchmarks/rendering/results/raw/canonical-ssr-v1-2026-12-01T18-34-02-000Z-a1547c47/table-exact.css)
- [Exact adapted products stylesheet](../../benchmarks/rendering/results/raw/canonical-ssr-v1-2026-12-01T18-34-02-000Z-a1547c47/products-exact.css)
- [Exact adapted airbnb-home stylesheet](../../benchmarks/rendering/results/raw/canonical-ssr-v1-2026-12-01T18-34-02-000Z-a1547c47/airbnb-home-exact.css)
- [Exact adapted nike-catalog stylesheet](../../benchmarks/rendering/results/raw/canonical-ssr-v1-2026-12-01T18-34-02-000Z-a1547c47/nike-catalog-exact.css)
- [Exact adapted github-pr stylesheet](../../benchmarks/rendering/results/raw/canonical-ssr-v1-2026-12-01T18-34-02-000Z-a1547c47/github-pr-exact.css)
- [Exact adapted sentry-otel stylesheet](../../benchmarks/rendering/results/raw/canonical-ssr-v1-2026-12-01T18-34-02-000Z-a1547c47/sentry-otel-exact.css)
- [Exact adapted espn stylesheet](../../benchmarks/rendering/results/raw/canonical-ssr-v1-2026-12-01T18-34-02-000Z-a1547c47/espn-exact.css)
- [Unchanged fixture admission checks](../../benchmarks/rendering/results/raw/canonical-ssr-v1-2026-12-01T18-34-02-000Z-a1547c47/admissions.json)

Allocation measurements and construction-path controls remain separate from this renderer scoreboard. See the [engineering report](engineering.md) and [mechanism-specific notes](../engineering/README.md).

<!-- canonical-details:end -->

## Next steps

- [Front page](../../README.md)
  - The four figures and the reasons to trust them.
- [HTTP capacity, cold start and streaming](http-capacity.md)
  - What one core of each production server sustains, and what a fresh process costs.
- [Engineering, application and agent captures](engineering.md)
  - Product-grid scaling, the memcpy floor, Proa's buffer allocation, and the latest standalone engineering experiments.
- [Canonical benchmark protocol](../../benchmarks/rendering/protocol.md)
  - The parity gate, the fairness rules, and the workload shapes in full.
- [Rendering suite](../../benchmarks/rendering/)
  - The adapters, the runner, and the engineering laboratory behind the scoreboard.
