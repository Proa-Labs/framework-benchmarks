# Full-framework SSR

Production HTTP request, routing, SSR and framework response serialization to complete uncompressed HTML over loopback. Static fixture input is available locally; no database or external I/O. Full-document caching is disabled.

Captured: 2026-12-01T19:38:24.946Z. publication.

| Workload | Framework | Runtime | Capacity (responses/s) | Equal-load P50 (ms) | Equal-load P99 (ms) |
| --- | --- | --- | ---: | ---: | ---: |
| Component page | Proa 367cc10ae520 | Rust / Tokio | 75883.0 | 0.450 | 0.814 |
| Component page | Exact 94b8671f70fe | Bun 1.4.2 | 62.5 | 11.498 | 19.871 |
| Component page | Next.js 16.4.6 | Bun 1.4.2 | 371.2 | 5.654 | 12.847 |
| Component page | Astro 7.4.8 | Bun 1.4.2 | 6359.0 | 1.310 | 2.448 |
| Component page | SvelteKit 3.1.0 | Bun 1.4.2 | 5510.5 | 1.301 | 2.017 |
| Component page | Leptos 0.7.8 | Rust / Tokio | 26417.8 | 0.521 | 0.833 |
| Product grid | Proa 367cc10ae520 | Rust / Tokio | 15414.4 | 0.812 | 1.341 |
| Product grid | Exact 94b8671f70fe | Bun 1.4.2 | 25.5 | 35.361 | 56.824 |
| Product grid | Next.js 16.4.6 | Bun 1.4.2 | 108.7 | 14.326 | 33.111 |
| Product grid | Astro 7.4.8 | Bun 1.4.2 | 1822.6 | 1.978 | 4.459 |
| Product grid | SvelteKit 3.1.0 | Bun 1.4.2 | 1120.3 | 2.647 | 5.545 |
| Product grid | Leptos 0.7.8 | Rust / Tokio | 2757.0 | 1.182 | 1.605 |
| 1,000-row table | Proa 367cc10ae520 | Rust / Tokio | 4953.0 | 1.474 | 2.743 |
| 1,000-row table | Exact 94b8671f70fe | Bun 1.4.2 | 3.2 | 261.762 | 314.504 |
| 1,000-row table | Next.js 16.4.6 | Bun 1.4.2 | 19.2 | 46.685 | 75.320 |
| 1,000-row table | Astro 7.4.8 | Bun 1.4.2 | 268.2 | 7.061 | 10.965 |
| 1,000-row table | SvelteKit 3.1.0 | Bun 1.4.2 | 238.5 | 7.366 | 10.486 |
| 1,000-row table | Leptos 0.7.8 | Rust / Tokio | 679.1 | 2.666 | 3.059 |
| Airbnb landing page | Proa 367cc10ae520 | Rust / Tokio | 29138.9 | 1.038 | 1.148 |
| Airbnb landing page | Exact 94b8671f70fe | Bun 1.4.2 | 9.6 | 100.801 | 122.085 |
| Airbnb landing page | Next.js 16.4.6 | Bun 1.4.2 | 118.3 | 19.949 | 34.016 |
| Airbnb landing page | Astro 7.4.8 | Bun 1.4.2 | 1313.8 | 3.187 | 3.823 |
| Airbnb landing page | SvelteKit 3.1.0 | Bun 1.4.2 | 279.6 | 5.866 | 11.883 |
| Airbnb landing page | Leptos 0.7.8 | Rust / Tokio | 4241.4 | 1.363 | 1.751 |
| Nike catalog | Proa 367cc10ae520 | Rust / Tokio | 26785.3 | 1.078 | 1.269 |
| Nike catalog | Exact 94b8671f70fe | Bun 1.4.2 | 5.0 | 178.439 | 227.236 |
| Nike catalog | Next.js 16.4.6 | Bun 1.4.2 | 117.1 | 19.899 | 40.070 |
| Nike catalog | Astro 7.4.8 | Bun 1.4.2 | 955.1 | 3.611 | 5.119 |
| Nike catalog | SvelteKit 3.1.0 | Bun 1.4.2 | 157.6 | 9.615 | 11.438 |
| Nike catalog | Leptos 0.7.8 | Rust / Tokio | 2700.7 | 1.495 | 1.877 |
| GitHub PR review | Proa 367cc10ae520 | Rust / Tokio | 4217.5 | 2.076 | 2.378 |
| GitHub PR review | Exact 94b8671f70fe | Bun 1.4.2 | 1.1 | 745.663 | 936.954 |
| GitHub PR review | Next.js 16.4.6 | Bun 1.4.2 | 27.8 | 53.794 | 82.603 |
| GitHub PR review | Astro 7.4.8 | Bun 1.4.2 | 204.8 | 12.582 | 19.915 |
| GitHub PR review | SvelteKit 3.1.0 | Bun 1.4.2 | 43.8 | 33.683 | 36.403 |
| GitHub PR review | Leptos 0.7.8 | Rust / Tokio | 558.4 | 3.843 | 4.089 |
| Sentry logs | Proa 367cc10ae520 | Rust / Tokio | 2514.4 | 2.920 | 3.370 |
| Sentry logs | Exact 94b8671f70fe | Bun 1.4.2 | 0.3 | 2431.734 | 2549.855 |
| Sentry logs | Next.js 16.4.6 | Bun 1.4.2 | 8.5 | 168.476 | 224.988 |
| Sentry logs | Astro 7.4.8 | Bun 1.4.2 | 78.8 | 32.010 | 63.786 |
| Sentry logs | SvelteKit 3.1.0 | Bun 1.4.2 | 19.1 | 68.598 | 73.510 |
| Sentry logs | Leptos 0.7.8 | Rust / Tokio | 320.5 | 5.861 | 6.508 |
| ESPN game page | Proa 367cc10ae520 | Rust / Tokio | 55017.5 | 0.741 | 1.198 |
| ESPN game page | Exact 94b8671f70fe | Bun 1.4.2 | 14.0 | 67.283 | 78.738 |
| ESPN game page | Next.js 16.4.6 | Bun 1.4.2 | 246.4 | 9.944 | 16.957 |
| ESPN game page | Astro 7.4.8 | Bun 1.4.2 | 2499.2 | 1.854 | 2.615 |
| ESPN game page | SvelteKit 3.1.0 | Bun 1.4.2 | 493.2 | 3.520 | 3.962 |
| ESPN game page | Leptos 0.7.8 | Rust / Tokio | 10879.5 | 0.971 | 1.209 |

Equal load by workload: Component page: 10 requests/s; Product grid: 5 requests/s; 1,000-row table: 1 requests/s; Airbnb landing page: 1 requests/s; Nike catalog: 1 requests/s; GitHub PR review: 1 requests/s; Sentry logs: 0.25 requests/s; ESPN game page: 1 requests/s. 3 independent server starts per phase kind. No errors or generator-limited phases.

Different framework shells and hydration protocols produce different payload sizes.

This workload does not measure browser hydration, application startup, database I/O or developer experience.

A separate contract and capture from the synchronous pure-renderer suite; numbers must not be combined.

Every framework uses identical settings within each workload. Core fixtures use 64 capacity connections; showcase fixtures use 16, except Sentry logs (8). These are bounded-concurrency capacity measurements, not a search for each server’s optimal connection count.

Equal-load rates are 10 requests/s for component page, 5 for product grid, 1 for table and other showcase pages, and 0.25 for Sentry logs. Sentry latency runs for 40 seconds; other latency windows are 10 seconds. Lower rates keep the largest production response below overload. All raw sample counts are retained.

Capacity windows are 60 seconds for table, GitHub PR and Sentry logs, and 10 seconds otherwise. Settings are common to all frameworks for each workload.

Workloads run in parallel on matching isolated C4 hosts. All competitors within each workload share one physical host. Individual workload hosts and immutable shard captures are retained; no cross-host numbers are combined within a workload ranking.
