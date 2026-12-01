import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { chromium, type Page } from "playwright";
import type { BenchmarkData } from "../benchmark-types.ts";
import { required } from "../required.ts";

// Exercise the deployed assets too: a successful upload does not prove that
// clean URLs, route chunks and production hover handlers work together.
export async function verifyPreview(url: string, expectedEntryScript?: string) {
  const browser = await chromium.launch({ headless: true });
  try {
    // The alias can serve the current build on one route and an older build on
    // another while it propagates. Check each document before comparing values.
    const navigate = async (
      page: Page,
      path: string,
      waitUntil: "load" | "domcontentloaded" = "load",
    ) => {
      const target = new URL(path, url).href;
      for (let attempt = 0; ; attempt++) {
        const response = required(await page.goto(target, { waitUntil }));
        if (
          !expectedEntryScript ||
          (await response.text()).includes(expectedEntryScript)
        )
          return response;
        assert.ok(
          attempt < 10,
          `Browser preview still serves a previous build at ${path}`,
        );
        await Bun.sleep(2000);
      }
    };
    const initial = await browser.newPage({ javaScriptEnabled: false });
    const initialResponse = await navigate(initial, "/");
    assert.equal(
      initialResponse.headers()["content-security-policy"],
      "object-src 'none'; base-uri 'self'; frame-ancestors 'none'",
    );
    if (new URL(url).hostname.endsWith(".workers.dev"))
      // Cloudflare's version-preview layer may replace this header with
      // its own noindex value. Test the required directive, not formatting.
      assert.match(
        initialResponse.headers()["x-robots-tag"] || "",
        /(?:^|,\s*)noindex(?:,|$)/i,
      );
    assert.equal(await initial.locator('meta[name="description"]').count(), 1);
    assert.equal(
      await initial.locator('link[rel="canonical"]').getAttribute("href"),
      "https://frameworks.run/",
    );
    assert.ok(
      (await initial.locator("[data-renderer-comparison] tbody tr").count()) >
        0,
      "Preview must include benchmark results without JavaScript",
    );
    const data: BenchmarkData = await (
      await initial.request.get(new URL("/data/results.json", url).href)
    ).json();
    const table = initial.locator("[data-renderer-comparison]");
    assert.equal(
      await table.locator("thead th").count(),
      data.workloads.length + 1,
    );
    assert.equal(
      await initial.locator("[data-framework-comparison]").count(),
      0,
    );
    for (const workload of data.workloads.filter(
      (w) => !data.rendering.pendingWorkloads?.[w.id],
    ))
      for (const row of data.rendering.rows[workload.id]) {
        const expected = Number(row.p50).toLocaleString("en-US", {
          maximumFractionDigits: Number(row.p50) < 10 ? 2 : 1,
        });
        assert.equal(
          await table
            .locator(
              `td [data-stat-suite="rendering"][data-focus="${row.id}"][data-stat-workload="${workload.id}"].fw-comparison-value`,
            )
            .textContent(),
          expected,
          `${row.id}/${workload.id} must be a render-only value in server HTML`,
        );
      }
    for (const workload of data.framework.workloadDefinitions.filter(
      (w) => !data.framework.pendingWorkloads?.[w.id],
    )) {
      await navigate(
        initial,
        `/?view=framework&framework=p50&workload=${workload.id}`,
      );
      for (const row of data.framework.workloads[workload.id]) {
        const expected = Number(row.p50).toLocaleString("en-US", {
          maximumFractionDigits: Number(row.p50) < 10 ? 2 : 1,
        });
        assert.equal(
          await initial
            .locator(`.fw-row[data-focus="${row.id}"] .fw-number`)
            .textContent(),
          `${expected}ms`,
        );
      }
    }
    await navigate(
      initial,
      "/features?group=server&display=matrix&tools=astro,nextjs",
      "domcontentloaded",
    );
    assert.equal(
      await initial.locator(".fw-feature-table tbody tr:visible").count(),
      2,
      "Server must apply query-string selections",
    );
    await initial.close();
    const page = await browser.newPage();
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("response", (response) => {
      if (response.status() >= 400)
        errors.push(`${response.status()} ${response.url()}`);
    });
    await navigate(page, "/features");
    await page.locator('[data-app-ready="true"]').waitFor();
    await page.getByRole("button", { name: "Matrix", exact: true }).click();
    await page.locator(".fw-feature-table").waitFor({ state: "visible" });
    await page.getByRole("button", { name: "Overview", exact: true }).click();
    await page.locator(".fw-feature-overview").waitFor({ state: "visible" });
    await page.getByRole("link", { name: "Performance", exact: true }).click();
    await page
      .locator("[data-renderer-comparison]")
      .waitFor({ state: "visible" });
    await page.locator('[data-app-ready="true"]').waitFor();
    await page.locator("[data-stat-workload]").first().hover();
    await page.locator("[data-percentile-popup]").waitFor({ state: "visible" });
    await page.getByRole("tab", { name: "HTTP E2E", exact: true }).click();
    await page.locator("[data-http-suite-view]").selectOption("framework");
    await page.locator("[data-framework-view]").selectOption("p50");
    for (const workload of data.framework.workloadDefinitions.filter(
      (w) => !data.framework.pendingWorkloads?.[w.id],
    )) {
      await page.locator(`[data-workload="${workload.id}"]`).click();
      for (const row of data.framework.workloads[workload.id]) {
        const cell = page.locator(`.fw-row[data-focus="${row.id}"]`);
        await cell.hover();
        const popup = page.locator("[data-percentile-popup]");
        await popup.waitFor({ state: "visible" });
        assert.equal(
          await popup.locator(".fw-popover-unit").first().textContent(),
          "ms",
        );
        assert.match(
          required(await popup.locator(".fw-popover-scope").textContent()),
          /Scheduled response/,
        );
        const expectedPercentiles = (["p50", "p95", "p99"] as const).map(
          (q) => {
            const value = row.percentiles.equalLoad[q];
            return value.toLocaleString("en-US", {
              maximumFractionDigits: value >= 1000 ? 0 : value < 10 ? 3 : 2,
            });
          },
        );
        assert.deepEqual(
          await popup.locator(".fw-percentile-number strong").allTextContents(),
          expectedPercentiles,
        );
      }
    }
    assert.deepEqual(errors, [], "Deployed preview has browser errors");
    console.log(
      `Verified preview routes, feature views, all framework cells without JavaScript and their hover percentiles: ${url}`,
    );
  } finally {
    await browser.close();
  }
}
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1])
  await verifyPreview(required(process.argv[2]));
