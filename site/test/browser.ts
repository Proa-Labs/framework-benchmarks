// Playwright serializes page callbacks: fixture-only DOM assertions must not
// reference imported helpers. Missing required nodes still fail each scenario.
import type { FeatureRow } from "../feature-schema.ts";
import { required } from "../required.ts";

interface TestExport {
  experiment: string;
  captures?: Record<string, unknown>;
  unmeasured?: {
    id: string;
    workloads?: { workload: string; status: string; version: string }[];
  }[];
  workload: string;
  rows: {
    id: string;
    fixture?: string;
    adaptation?: import("../benchmark-types.ts").Renderer["renderingAdaptation"];
    flow?: { rps: number; meanMs: number; repeat: number };
    [key: string]: unknown;
  }[];
  toolTypes: string[];
}

import type axe from "axe-core";
import type { Page } from "playwright";
import type { BenchmarkData } from "../benchmark-types.ts";

declare global {
  interface Window {
    reactNavigationProbe?: string;
    initialComparisonProbe?: Element;
    axe: typeof axe;
  }
}

// Optional browser regression suite for local development and CI. Manual
// desktop-app browser verification can also use the same visible controls.
import assert from "node:assert/strict";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { chromium } from "playwright";
import { siteRoot } from "../build.ts";
import { startServer } from "../dev.ts";
import { features } from "../feature-schema.ts";
import { contrastRatio, readableBrand } from "../src/brand-colors.ts";
import { sortCoverageRows } from "../src/feature-summary.ts";
import { matchesGroups } from "../src/filters.ts";
import { verifyAnalytics } from "./analytics.ts";

const server = await startServer({ port: 0, live: false });
const benchmarkData: BenchmarkData = await (
  await fetch(`${server.url}/data/results.json`)
).json();
const renderCount = benchmarkData.rendering.rows.cards.length;
const memoryCount = benchmarkData.rendering.rows.cards.filter(
  (row) => row.memory,
).length;
const renderCells = Object.entries(benchmarkData.rendering.rows)
  .filter(([id]) => !benchmarkData.rendering.pendingWorkloads?.[id])
  .flatMap(([, rows]) => rows).length;
const unrankedIds = benchmarkData.framework.rows
  .filter(
    (row) =>
      !benchmarkData.rendering.rows.cards.some(
        (render) => render.id === row.id,
      ),
  )
  .map((row) => row.id);

const browser = await chromium.launch({ headless: true });
const errors: string[] = [];
const checks: string[] = [];
let page!: Page;
const ready = () => page.locator('[data-app-ready="true"]').waitFor();
const navigate = async (url: string) => {
  await page.goto(url);
  await ready();
};
const reload = async () => {
  await page.reload();
  await ready();
};

await mkdir(join(siteRoot, "test-results"), { recursive: true });
try {
  await verifyAnalytics(browser, server.url);
  checks.push(
    "Analytics loads once on production hosts and excludes local and PR traffic",
  );
  const context = await browser.newContext({
    viewport: { width: 1440, height: 1100 },
  });
  page = await context.newPage();
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") {
      const { url, lineNumber } = message.location();
      errors.push(`${message.text()} (${url}:${lineNumber + 1})`);
    }
  });
  page.on("response", (response) => {
    if (response.status() >= 400)
      errors.push(`${response.status()} ${response.url()}`);
  });
  // Keep this instrumentation on its own page: Playwright injects init scripts
  // into every future frame too, while fixture previews intentionally ban scripts.
  const hydrationPage = await context.newPage();
  await hydrationPage.addInitScript(() => {
    const observer = new MutationObserver(() => {
      const table = document.querySelector("[data-renderer-comparison]");
      if (table) {
        window.initialComparisonProbe = table;
        observer.disconnect();
      }
    });
    observer.observe(document, { childList: true, subtree: true });
  });
  await hydrationPage.goto(server.url);
  await hydrationPage.locator('[data-app-ready="true"]').waitFor();
  assert.equal(
    await hydrationPage.evaluate(
      () =>
        window.initialComparisonProbe ===
        document.querySelector("[data-renderer-comparison]"),
    ),
    true,
    "Hydration must preserve the server-rendered comparison table",
  );
  await hydrationPage.close();
  checks.push("server-rendered comparison nodes survive hydration");
  for (const view of [
    "rendering",
    "framework",
    "http",
    "streaming",
    "startup",
  ] as const) {
    await navigate(
      `${server.url}/?view=${view}&chart=bars&workload=cards&rate=1000&stream=completeP50`,
    );
    const expectedRows =
      view === "rendering"
        ? benchmarkData.rendering.rows.cards
        : view === "framework"
          ? benchmarkData.framework.workloads.cards
          : view === "http"
            ? benchmarkData.http.rows.cards
            : view === "streaming"
              ? benchmarkData.streaming.rows["1000"]
              : benchmarkData.startup.rows;
    const expected = new Set(expectedRows.map((row) => row.id));
    await page.getByText("Method & data", { exact: true }).click();
    assert.deepEqual(
      new Set(
        await page
          .locator(".fw-options [data-engine]")
          .evaluateAll((elements) =>
            elements.map((element) => (element as HTMLElement).dataset.engine),
          ),
      ),
      expected,
    );
    assert.equal(
      await page
        .getByRole("group", { name: "Tools to display", exact: true })
        .count(),
      1,
    );
    const identities = await page
      .locator(
        view === "streaming"
          ? ".fw-legend-item"
          : ".fw-row > .fw-result-identity",
      )
      .evaluateAll((elements) =>
        elements.map((identity) => {
          const name = identity.querySelector(".fw-renderer, button");
          const link = identity.querySelector(".fw-repo-link");
          return name && link
            ? {
                gap:
                  link.getBoundingClientRect().left -
                  name.getBoundingClientRect().right,
                nested: Boolean(link.closest("button")),
              }
            : null;
        }),
      );
    assert.equal(identities.length, expected.size);
    assert.ok(
      identities.every(
        (identity) =>
          identity &&
          identity.gap >= 0 &&
          identity.gap <= 8 &&
          !identity.nested,
      ),
      `${view}: repository links sit beside names`,
    );
    if (view !== "streaming") {
      const row = page.locator(".fw-row").first();
      await row.locator(".fw-row-action").click();
      assert.equal(await row.getAttribute("data-focused"), "true");
      assert.equal(
        await row.locator(".fw-row-action").getAttribute("aria-pressed"),
        "true",
      );
      await row.press("Escape");
    }
  }
  checks.push(
    "evidence tool choices match every experiment; repository links sit beside names with independent row actions",
  );

  for (const suite of ["framework", "http"] as const) {
    await navigate(`${server.url}/?view=${suite}&workload=products&chart=bars`);
    assert.equal(
      await page.getByRole("tab", { name: "HTTP E2E", exact: true }).count(),
      1,
    );
    assert.equal(
      await page
        .locator('[role="tab"][aria-selected="true"]')
        .getAttribute("id"),
      "experiment-http-e2e",
    );
    assert.equal(
      await page.locator("#experiment-panel").getAttribute("aria-labelledby"),
      "experiment-http-e2e",
    );
    assert.equal(
      await page.locator("[data-http-suite-view]").inputValue(),
      suite,
    );
    assert.equal(
      await page.locator('[data-view="framework"], [data-view="http"]').count(),
      0,
    );
  }
  await page.locator("[data-http-suite-view]").selectOption("framework");
  await page.locator('[data-workload="github-pr"]').click();
  await page.locator("[data-framework-view]").selectOption("p50");
  await page.locator("[data-http-suite-view]").selectOption("http");
  assert.equal(new URL(page.url()).searchParams.get("view"), "http");
  assert.equal(
    await page.locator('[data-workload="github-pr"]').isVisible(),
    false,
  );
  await page.locator("[data-http-view]").selectOption("p99");
  await page.locator("[data-http-suite-view]").selectOption("framework");
  assert.equal(new URL(page.url()).searchParams.get("workload"), "github-pr");
  assert.equal(await page.locator("[data-framework-view]").inputValue(), "p50");
  await page.locator("[data-http-suite-view]").selectOption("http");
  assert.equal(await page.locator("[data-http-view]").inputValue(), "p99");
  await reload();
  assert.equal(
    await page.locator("[data-http-suite-view]").inputValue(),
    "http",
  );
  await page.getByRole("tab", { name: "SSR", exact: true }).click();
  await page.locator("#experiment-rendering").press("ArrowRight");
  assert.equal(
    await page.locator("[data-http-suite-view]").inputValue(),
    "http",
  );
  assert.equal(await page.locator("[data-http-view]").inputValue(), "p99");
  await page.locator("#http-e2e-info").waitFor({ state: "visible" });
  await page.locator("#experiment-http-e2e").press("Escape");
  assert.equal(await page.locator("#http-e2e-info").isVisible(), false);
  await page.locator('[data-info-for="http-e2e-info"]').hover();
  await page.locator("#http-e2e-info").hover();
  assert.equal(await page.locator("#http-e2e-info").isVisible(), true);
  await page.locator("h1").hover();
  await page.locator("#experiment-http-e2e").blur();
  await page.locator("#http-e2e-info").waitFor({ state: "hidden" });
  checks.push(
    "HTTP E2E unifies legacy tabs, preserves separate suite settings and explains the boundary on hover and keyboard focus",
  );

  await navigate(`${server.url}/?chart=bars`);
  await page.locator(".fw-row").first().waitFor();
  assert.equal(await page.locator(".fw-row").count(), renderCount);
  assert.equal(
    await page.locator("#results-heading .fw-repo-link").count(),
    renderCount,
  );
  for (const link of await page
    .locator("#results-heading .fw-repo-link")
    .all()) {
    assert.match(
      (await link.getAttribute("href")) ?? "",
      /^https:\/\/github\.com\//,
    );
    assert.equal(
      await link.evaluate((element) => !!element.closest("button")),
      false,
    );
  }

  const renderingInfo = page.locator('[data-info-for="rendering-info"]');
  await renderingInfo.hover();
  assert.equal(await page.locator("#rendering-info").isVisible(), true);
  await page.locator("#rendering-info").hover();
  assert.equal(await page.locator("#rendering-info").isVisible(), true);
  await page.locator("h1").hover();
  await page.locator("#rendering-info").waitFor({ state: "hidden" });
  await page.locator("#experiment-rendering").focus();
  assert.equal(await page.locator("#rendering-info").isVisible(), true);
  await page.locator("#experiment-rendering").press("Escape");
  assert.equal(await page.locator("#rendering-info").isVisible(), false);
  await page.screenshot({
    path: join(siteRoot, "test-results/desktop.png"),
    fullPage: true,
  });
  await page.getByLabel("SSR analysis", { exact: true }).selectOption("rss");
  assert.equal(new URL(page.url()).searchParams.get("render"), "rss");
  assert.equal(await page.locator(".fw-row").count(), memoryCount);
  if (!memoryCount)
    assert.match(
      required(await page.locator(".fw-empty").textContent()),
      /RSS was not recorded/,
    );
  else
    assert.match(
      required(await page.locator(".fw-row").first().textContent()),
      /MiB/,
    );
  assert.equal(await page.locator('[data-chart="balls"]').isVisible(), false);
  await reload();
  assert.equal(await page.locator("[data-render-view]").inputValue(), "rss");
  await page.getByText("Method & data", { exact: true }).click();
  const memoryExport = JSON.parse(
    decodeURIComponent(
      required(await page.locator("[data-json]").getAttribute("href"))
        .split(",")
        .slice(1)
        .join(","),
    ),
  );
  assert.equal(
    memoryExport.measurementStatus,
    memoryCount ? "measured" : "not measured",
  );
  assert.equal(memoryExport.rows.length, memoryCount);
  await page.locator('[data-chart="compare"]').click();
  assert.match(
    required(await page.locator(".fw-comparison").textContent()),
    /MiB/,
  );
  assert.doesNotMatch(
    required(await page.locator(".fw-comparison").textContent()),
    /µs/,
  );
  for (const width of [375, 751, 1440]) {
    await page.setViewportSize({ width, height: 934 });
    const analysis = page.getByLabel("SSR analysis", { exact: true });
    assert.equal(
      await analysis.isVisible(),
      true,
      `Measurement selector at ${width}px`,
    );
    await analysis.selectOption("p50");
    assert.equal(new URL(page.url()).searchParams.get("chart"), "compare");
    assert.ok(
      (
        await page.locator(".fw-comparison thead small").allTextContents()
      ).every((unit) => unit === "µs"),
    );
    await analysis.selectOption("rss");
    assert.ok(
      (
        await page.locator(".fw-comparison thead small").allTextContents()
      ).every((unit) => unit === "MiB"),
    );
    if (width === 751)
      await page.screenshot({
        path: join(siteRoot, "test-results/render-memory-comparison.png"),
      });
  }
  await page.setViewportSize({ width: 1440, height: 1100 });
  checks.push(
    "all-workload measurement selector switches render time and RSS at mobile, tablet and desktop widths",
  );
  await page.locator('[data-workload="cards"]').click();
  await page.locator('[data-chart="bars"]').click();
  await page.screenshot({
    path: join(siteRoot, "test-results/render-memory.png"),
    fullPage: true,
  });
  await page.getByLabel("SSR analysis", { exact: true }).selectOption("p50");
  assert.equal(await page.locator(".fw-row").count(), renderCount);
  checks.push(
    "render RSS selection survives reload and exports only recorded memory",
  );
  const sentryPreview = await context.newPage();
  for (const filename of ["sentry-otel", "framework-sentry-otel"]) {
    await sentryPreview.goto(`${server.url}/previews/${filename}.html`);
    for (const width of [375, 751, 1280]) {
      await sentryPreview.setViewportSize({ width, height: 934 });
      assert.equal(
        await sentryPreview.locator(".log-row:visible").count(),
        400,
      );
      assert.equal(
        await sentryPreview
          .locator(".trace-stats > div:last-child dd")
          .textContent(),
        "400",
      );
      assert.equal(
        await sentryPreview.locator(".auto-refresh").isEnabled(),
        false,
      );
      assert.equal(await sentryPreview.locator(".loading-more i").count(), 0);
      const layout = await sentryPreview.evaluate(() => ({
        width: innerWidth,
        contentWidth: document.documentElement.scrollWidth,
        badgeGaps: [...document.querySelectorAll(".web-vitals > span")].map(
          (badge) => {
            const label = badge.querySelector("b");
            const text = [...badge.childNodes].find(
              (node) =>
                node.nodeType === Node.TEXT_NODE && node.textContent?.trim(),
            );
            if (!label || !text)
              throw new Error("Missing metric label or value");
            const range = document.createRange();
            range.selectNodeContents(text);
            return (
              range.getBoundingClientRect().left -
              label.getBoundingClientRect().right
            );
          },
        ),
        masks: [...document.querySelectorAll(".primary-nav .nav-icon")].map(
          (icon) => ({
            mask: getComputedStyle(icon).maskImage,
            before: getComputedStyle(icon, "::before").content,
            after: getComputedStyle(icon, "::after").content,
          }),
        ),
      }));
      assert.ok(
        layout.contentWidth <= layout.width,
        `${filename}/${width}: page overflows`,
      );
      assert.ok(
        layout.badgeGaps.every((gap) => gap >= 7),
        `${filename}/${width}: cramped metric badges`,
      );
      assert.equal(layout.masks.length, 5);
      assert.ok(
        layout.masks.every(
          (icon) =>
            icon.mask.includes("data:image/svg+xml") &&
            icon.before === "none" &&
            icon.after === "none",
        ),
      );
      if (filename === "sentry-otel" && width === 751)
        await sentryPreview.screenshot({
          path: join(siteRoot, "test-results/sentry-preview.png"),
        });
    }
    await sentryPreview.locator(".loading-more").scrollIntoViewIfNeeded();
    if (filename === "sentry-otel")
      await sentryPreview.screenshot({
        path: join(siteRoot, "test-results/sentry-preview-complete.png"),
      });
  }
  await sentryPreview.close();
  checks.push(
    "both Sentry previews show all 400 rows, match metric spacing and vector icons, and fit mobile through desktop",
  );
  const initialTheme = required(
    await page.locator("html").getAttribute("data-theme"),
  );
  const toggledTheme = initialTheme === "dark" ? "light" : "dark";
  const toggle = page.getByRole("button", {
    name: "Toggle theme",
    exact: true,
  });
  await toggle.click();
  assert.equal(
    required(await page.locator("html").getAttribute("data-theme")),
    toggledTheme,
  );
  assert.equal(
    await required(toggle.getAttribute("aria-pressed")),
    String(toggledTheme === "dark"),
  );
  await reload();
  assert.equal(
    required(await page.locator("html").getAttribute("data-theme")),
    toggledTheme,
  );
  await page.getByRole("link", { name: "About", exact: true }).click();
  assert.equal(
    required(await page.locator("html").getAttribute("data-theme")),
    toggledTheme,
  );
  await page
    .getByRole("button", { name: "Toggle theme", exact: true })
    .press("Enter");
  await navigate(server.url);
  assert.equal(
    required(await page.locator("html").getAttribute("data-theme")),
    initialTheme,
  );
  const systemContext = await browser.newContext({ colorScheme: "light" });
  const systemPage = await systemContext.newPage();
  await systemPage.goto(server.url);
  assert.equal(
    await required(systemPage.locator("html").getAttribute("data-theme")),
    "light",
  );
  await systemPage.emulateMedia({ colorScheme: "dark" });
  await systemPage.waitForFunction(
    () => document.documentElement.dataset.theme === "dark",
  );
  await systemPage
    .getByRole("button", { name: "Toggle theme", exact: true })
    .click();
  await systemPage.emulateMedia({ colorScheme: "light" });
  await systemPage.emulateMedia({ colorScheme: "dark" });
  assert.equal(
    await required(systemPage.locator("html").getAttribute("data-theme")),
    "light",
  );
  await systemContext.close();
  await page.bringToFront();
  checks.push(
    "theme toggle, keyboard, persistence, navigation and system preference",
  );
  for (const suite of ["rendering", "http", "streaming", "startup"]) {
    await page
      .locator(`[data-view="${suite === "http" ? "http-e2e" : suite}"]`)
      .click();
    if (suite === "http")
      await page.locator("[data-http-suite-view]").selectOption("http");
    if (suite === "rendering")
      await page.locator('[data-workload="cards"]').click();
    for (const chart of suite === "streaming"
      ? ["lines"]
      : ["bars", "lines", "balls", "table"]) {
      if (suite !== "streaming")
        await page.locator(`[data-chart="${chart}"]`).click();
      assert.equal(
        await required(
          page.locator(`[data-chart="${chart}"]`).getAttribute("aria-pressed"),
        ),
        "true",
      );
      assert.ok(
        required(await page.locator("[data-results]").textContent()).length >
          0 || (await page.locator(".fw-chart").count()) > 0,
      );
      checks.push(`${suite}/${chart}`);
    }
  }
  await page.locator('[data-view="http-e2e"]').click();
  await page.locator("[data-http-suite-view]").selectOption("http");
  await page.locator('[data-chart="bars"]').click();
  await page.locator("[data-http-view]").selectOption("waterfall");
  assert.match(
    required(await page.locator("[data-chart-note]").textContent()),
    /waterfall/,
  );
  await page.locator("[data-http-view]").selectOption("breakdown");
  assert.match(
    required(await page.locator("[data-results]").textContent()),
    /not separated/,
  );
  await page.getByRole("link", { name: "About", exact: true }).click();
  await page
    .getByRole("heading", { name: "Why frameworks.run exists", exact: true })
    .waitFor();
  assert.equal(await page.getByRole("heading", { level: 1 }).count(), 1);
  assert.equal(
    new URL(
      required(
        await page
          .locator('.fw-top-actions [aria-current="page"]')
          .getAttribute("href"),
      ),
      page.url(),
    ).pathname,
    "/about",
  );
  assert.equal(
    await page.locator('.fw-sections a[href="/features"]').count(),
    1,
  );
  await page
    .locator("header")
    .getByRole("link", { name: "Blog", exact: true })
    .click();
  await page.getByRole("heading", { level: 1, name: "Blog" }).waitFor();
  assert.equal(
    await page.locator('header a[href="/blog"]').getAttribute("aria-current"),
    "page",
  );
  const postTitle = "State of Web Frameworks 2026";
  const postPath = "/blog/state-of-web-frameworks-2026";
  assert.equal(await page.getByRole("main").getByRole("article").count(), 1);
  await page.getByRole("link", { name: postTitle }).click();
  await page.getByRole("heading", { level: 1, name: postTitle }).waitFor();
  const jumpLink = page
    .getByRole("navigation", { name: "On this page" })
    .getByRole("link", { name: "Framework routes under load" });
  await jumpLink.click();
  assert.equal(new URL(page.url()).hash, "#framework-routes-under-load");
  assert.equal(await page.getByRole("table").getByRole("row").count(), 7);
  await page.getByRole("link", { name: "All posts" }).click();
  await page.getByRole("heading", { level: 1, name: "Blog" }).waitFor();
  checks.push(
    "blog lists only the annual report and the sidebar jumps to findings",
  );
  await navigate(server.url);
  await page.locator('[data-view="streaming"]').click();
  assert.equal(await page.locator(".fw-stream-panel").count(), 2);
  assert.equal(await page.locator("[data-load-points]").isVisible(), false);
  await page.locator("[data-stream-view]").selectOption("throughput");
  await page.locator('[data-view="rendering"]').click();
  assert.equal(await page.locator("[data-renderer-comparison]").count(), 1);
  assert.equal(
    required(
      await page.locator('[data-chart="compare"]').getAttribute("aria-pressed"),
    ),
    "true",
  );
  await page.locator('[data-workload="cards"]').click();
  await page.locator('[data-chart="bars"]').click();
  await page.locator('[data-view="streaming"]').click();
  assert.equal(await page.locator(".fw-view-switch").isVisible(), false);
  assert.equal(
    await page.locator("[data-stream-view]").inputValue(),
    "throughput",
  );
  await page.locator('[data-view="rendering"]').click();
  assert.equal(
    required(
      await page
        .locator('[data-workload="cards"]')
        .getAttribute("aria-pressed"),
    ),
    "true",
  );
  assert.equal(
    required(
      await page.locator('[data-chart="bars"]').getAttribute("aria-pressed"),
    ),
    "true",
  );
  assert.equal(await page.locator(".fw-row").count(), renderCount);
  await reload();
  assert.equal(
    required(
      await page
        .locator('[data-workload="cards"]')
        .getAttribute("aria-pressed"),
    ),
    "true",
  );
  assert.equal(
    required(
      await page.locator('[data-chart="bars"]').getAttribute("aria-pressed"),
    ),
    "true",
  );
  checks.push(
    "experiment tabs restore their own workload, chart and load without leaking state",
  );
  await navigate(server.url);
  await page.locator('[data-section="ecosystem"]').click();
  assert.equal(await page.getByRole("main").count(), 1);
  assert.equal(await page.getByRole("main").getAttribute("data-ecosystem"), "");
  assert.equal(
    await page.locator(".fw-catalog-row").count(),
    benchmarkData.ecosystem.length,
  );
  for (const width of [360, 390]) {
    await page.setViewportSize({ width, height: 1000 });
    assert.equal(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      true,
    );
    assert.equal(
      await page
        .locator(".fw-catalog-row > small:nth-of-type(2)")
        .evaluateAll((nodes) =>
          nodes.every(
            (node) => node.getBoundingClientRect().right <= innerWidth,
          ),
        ),
      true,
    );
  }
  await page.setViewportSize({ width: 1440, height: 1100 });
  checks.push("Ecosystem main landmark and readable mobile directory columns");
  await navigate(
    `${server.url}/?view=http&chart=table&workload=table&http=rss&selected=react,marko`,
  );
  assert.equal(await page.locator(".fw-data-table tbody tr").count(), 2);
  assert.equal(await page.locator("[data-http-view]").inputValue(), "rss");
  await page.getByText("Method & data", { exact: true }).click();
  const exported = required(
    await page.locator("[data-json]").getAttribute("href"),
  );
  const decoded: TestExport = JSON.parse(
    decodeURIComponent(exported.split(",").slice(1).join(",")),
  );
  assert.deepEqual(
    new Set(decoded.rows.map((r) => r.id)),
    new Set(["react", "marko"]),
  );
  for (const width of [360, 390, 751, 768]) {
    await page.setViewportSize({ width, height: 1000 });
    await navigate(`${server.url}/?chart=bars`);
    await page.locator(".fw-row").first().waitFor();
    const size = await page.evaluate(() => ({
      viewport: innerWidth,
      content: document.documentElement.scrollWidth,
    }));
    assert.ok(
      size.content <= size.viewport + 1,
      `${width}px viewport overflows: ${size.content}`,
    );
    for (const selector of [
      ".fw-renderer",
      ".fw-number",
      ".fw-workload-choice button[data-workload]",
    ]) {
      const sizes = await page
        .locator(`${selector}:visible`)
        .evaluateAll((elements) =>
          elements.map((el) =>
            Number.parseFloat(getComputedStyle(el).fontSize),
          ),
        );
      assert.ok(
        sizes.length > 0 && sizes.every((size) => size >= 14),
        `${width}px: ${selector} must remain readable`,
      );
    }
    await page.screenshot({
      path: join(siteRoot, `test-results/mobile-${width}.png`),
      fullPage: true,
    });
    await navigate(
      `${server.url}/?view=streaming&chart=lines&stream=completion`,
    );
    // Read geometry in the same browser task that observes the completed redraw.
    // A second evaluation can race another responsive layout/ResizeObserver pass.
    const chartGeometry = await page.waitForFunction(() => {
      const charts = [
        ...document.querySelectorAll<SVGSVGElement>(".fw-chart"),
      ].map((svg) => ({
        width: svg.getBoundingClientRect().width,
        drawing: svg.viewBox.baseVal.width,
        textHeight:
          svg.querySelector("text")?.getBoundingClientRect().height || 0,
      }));
      return charts.length === 2 &&
        charts.every((chart) => Math.abs(chart.width - chart.drawing) < 1)
        ? charts
        : null;
    });
    const charts = await chartGeometry.jsonValue();
    assert.ok(charts);
    assert.equal(charts.length, 2);
    for (const chart of charts) {
      assert.ok(
        Math.abs(chart.width - chart.drawing) < 1,
        `${width}px: SVG labels must not shrink with the chart`,
      );
      assert.ok(
        chart.textHeight >= 12,
        `${width}px: plotted labels must remain readable`,
      );
    }
    await navigate(`${server.url}/?view=rendering&chart=compare`);
    const comparisonLayout = await page
      .locator(".fw-comparison")
      .evaluate((table) => {
        const headingBottom = Math.max(
          ...Array.from(
            table.querySelectorAll("thead th"),
            (cell) => cell.getBoundingClientRect().bottom,
          ),
        );
        const firstRow = table.querySelector("tbody tr");
        const measurement = table.querySelector(".fw-comparison-cell > button");
        if (!firstRow || !measurement)
          throw new Error("Missing comparison layout");
        return {
          headingBottom,
          firstRowTop: firstRow.getBoundingClientRect().top,
          padding: Number.parseFloat(getComputedStyle(measurement).paddingTop),
        };
      });
    assert.ok(
      comparisonLayout.headingBottom <= comparisonLayout.firstRowTop + 1,
      `${width}px: comparison headings overlap the measurements`,
    );
    assert.ok(
      comparisonLayout.padding >= 12,
      `${width}px: measurement cells need breathing room`,
    );
    const scrollingNames = await page
      .locator(".fw-table-scroll")
      .evaluate((scroll) => {
        const name = scroll.querySelector("tbody th");
        if (!name) throw new Error("Missing framework name");
        const before = name.getBoundingClientRect().left;
        scroll.scrollLeft = scroll.scrollWidth;
        return { before, after: name.getBoundingClientRect().left };
      });
    assert.ok(
      Math.abs(scrollingNames.before - scrollingNames.after) < 1,
      `${width}px: framework names must stay visible while measurements scroll`,
    );
    const lastMeasurement = page
      .locator(".fw-comparison tbody tr")
      .first()
      .locator("td button")
      .last();
    await lastMeasurement.focus();
    await lastMeasurement.press("Shift+Tab");
    const focusedCell = await page.evaluate(() => {
      const cell = document.activeElement;
      const name = document.querySelector(".fw-comparison thead th");
      if (!cell || !name) throw new Error("Missing keyboard comparison target");
      return {
        left: cell.getBoundingClientRect().left,
        nameRight: name.getBoundingClientRect().right,
      };
    });
    assert.ok(
      focusedCell.left >= focusedCell.nameRight - 1,
      `${width}px: keyboard measurements must not hide behind pinned names`,
    );
    await page.keyboard.press("Escape");
    checks.push(`responsive/${width}`);
  }
  await navigate(server.url);
  assert.equal(
    await page
      .locator("[data-renderer-comparison] tbody tr[data-renderer-row]")
      .count(),
    renderCount,
  );
  assert.equal(
    await page
      .locator("[data-renderer-comparison] tbody [data-stat-suite=rendering]")
      .count(),
    renderCells,
  );
  await page.locator('[data-sort-workload="table"]').click();
  assert.equal(
    await required(
      page
        .locator('[data-sort-workload="table"]')
        .locator("..")
        .getAttribute("aria-sort"),
    ),
    "ascending",
  );
  const comparisonExport: TestExport = JSON.parse(
    decodeURIComponent(
      required(await page.locator("[data-json]").getAttribute("href"))
        .split(",")
        .slice(1)
        .join(","),
    ),
  );
  assert.equal(comparisonExport.workload, "all");
  assert.equal(comparisonExport.rows.length, renderCells);
  assert.equal(comparisonExport.experiment, "rendering");
  assert.deepEqual(Object.keys(comparisonExport.captures || {}), ["rendering"]);
  assert.ok(
    comparisonExport.rows.every(
      (row) => row.suite === "rendering" && row.unit === "µs",
    ),
  );
  for (const id of unrankedIds)
    assert.ok(comparisonExport.unmeasured?.some((row) => row.id === id));
  assert.deepEqual(
    new Set(comparisonExport.rows.map((r) => r.workload)),
    new Set(
      benchmarkData.workloads
        .filter((w) => !benchmarkData.rendering.pendingWorkloads?.[w.id])
        .map((w) => w.id),
    ),
  );
  await page.locator('[data-workload="products"]').click();
  assert.equal(await page.locator(".fw-row").count(), renderCount);
  await page.locator('[data-workload="cards"]').click();
  assert.equal(await page.locator(".fw-row").count(), renderCount);
  checks.push(
    "all-workload comparison, column sorting, complete exports and direct workload switching",
  );
  await page
    .getByRole("button", { name: "All workloads", exact: true })
    .click();
  assert.equal(await page.locator(".fw-uncaptured").count(), 0);
  assert.equal(await page.locator("[data-framework-comparison]").count(), 0);
  assert.equal(
    await page.locator("[data-renderer-comparison] thead th").count(),
    benchmarkData.workloads.length + 1,
  );
  assert.equal(
    await page.locator("[data-renderer-pending]").count(),
    unrankedIds.length,
  );
  for (const workload of benchmarkData.workloads) {
    const pending = benchmarkData.rendering.pendingWorkloads?.[workload.id];
    const adapted = pending
      ? undefined
      : benchmarkData.rendering.rows[workload.id].find(
          (row) => row.id === "exact",
        );
    const cell = page.locator(
      adapted
        ? `[data-stat-suite="rendering"][data-focus="exact"][data-stat-workload="${workload.id}"]`
        : `[data-render-support="exact"][data-support-workload="${workload.id}"]`,
    );
    if (adapted)
      assert.match(adapted.fixture ?? "", /^exact-(?:showcase-)?native-v1$/);
    else
      assert.match(
        required(await cell.textContent()),
        pending ? /Not measured/ : /Unsupported/,
      );
    await cell.hover();
    const popup = page.locator("[data-percentile-popup]");
    await popup.waitFor({ state: "visible" });
    const exactProject = benchmarkData.renderers.find(
      (row) => row.id === "exact",
    );
    const support = pending
      ? { reason: pending, version: exactProject?.version ?? "" }
      : exactProject?.renderingUnsupported?.[workload.id];
    assert.equal(
      await popup.locator(".fw-popover-scope p").first().textContent(),
      adapted ? required(adapted.adaptation).reason : required(support).reason,
    );
    if (adapted) {
      assert.equal(
        await popup
          .getByRole("link", { name: "Exact’s styling guide ↗" })
          .getAttribute("href"),
        required(adapted.adaptation).source,
      );
      assert.equal(
        await popup
          .getByRole("link", { name: "What we changed ↗" })
          .getAttribute("href"),
        required(adapted.adaptation).details,
      );
    } else
      assert.ok(
        required(await popup.textContent()).includes(required(support).version),
      );
    await popup.hover();
    // Scrolling while reading a linked explanation must preserve the popup,
    // including when the pointer has already left its original table cell.
    await page.evaluate(() => window.scrollBy(0, 32));
    await page.evaluate(
      () =>
        new Promise<void>((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
        ),
    );
    assert.equal(await popup.isVisible(), true);
    assert.equal(
      await cell.getAttribute("aria-describedby"),
      "fw-percentile-popover",
    );
    await cell.focus();
    await cell.press("Escape");
    // Let the hidden popup uncover any other cell beneath the stationary mouse.
    await page.evaluate(
      () =>
        new Promise<void>((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
        ),
    );
    assert.equal(await popup.isVisible(), false);
    await cell.click();
    assert.equal(await popup.isVisible(), true);
    await page.locator("h1").click();
    assert.equal(await popup.isVisible(), false);
  }
  const adaptedRows = comparisonExport.rows.filter((row) => row.id === "exact");
  if (adaptedRows.length) {
    assert.equal(
      adaptedRows.length,
      benchmarkData.workloads.filter(
        (w) => !benchmarkData.rendering.pendingWorkloads?.[w.id],
      ).length,
    );
    for (const row of adaptedRows) {
      assert.match(row.fixture ?? "", /^exact-(?:showcase-)?native-v1$/);
      assert.ok(row.adaptation?.source);
    }
  } else {
    const exactExport = comparisonExport.unmeasured?.find(
      (row) => row.id === "exact",
    );
    assert.equal(
      exactExport?.workloads?.filter((cell) => cell.status === "unsupported")
        .length,
      benchmarkData.workloads.length,
    );
  }
  const adaptedName = page.locator('[data-render-adaptation="exact"]');
  // A real pointer move must reopen a dismissed note even on browsers that
  // report zero movement deltas. Keep the actual viewport coordinates intact.
  await page.evaluate(() => {
    document.addEventListener(
      "pointermove",
      (event) =>
        Object.defineProperties(event, {
          movementX: { value: 0 },
          movementY: { value: 0 },
        }),
      { capture: true },
    );
  });
  await adaptedName.hover();
  const adaptedPopup = page.locator("[data-adaptation-explanation]");
  await adaptedPopup.waitFor({ state: "visible" });
  assert.equal(await adaptedPopup.getByRole("link").count(), 2);
  for (let repeat = 0; repeat < 3; repeat++) {
    if (repeat) await page.locator("h1").click();
    await adaptedName.focus();
    await adaptedName.press("Tab");
    assert.equal(
      await adaptedPopup
        .getByRole("link")
        .first()
        .evaluate((el) => el === document.activeElement),
      true,
    );
    assert.equal(await adaptedPopup.isVisible(), true);
    // Pointer movement must not replace a note while its source link has focus.
    await page
      .locator('.fw-comparison-cell [data-focus="proa"]')
      .first()
      .hover();
    assert.equal(
      await adaptedPopup
        .getByRole("link")
        .first()
        .evaluate((el) => el === document.activeElement),
      true,
    );
    await adaptedPopup.getByRole("link").first().press("Escape");
    assert.equal(await adaptedPopup.isVisible(), false);
    assert.equal(
      await adaptedName.evaluate((el) => el === document.activeElement),
      true,
    );
  }
  const decoration = await adaptedName
    .locator(".fw-fixture-adapted")
    .evaluate((el) => ({
      style: getComputedStyle(el).textDecorationStyle,
      thickness: getComputedStyle(el).textDecorationThickness,
    }));
  assert.deepEqual(decoration, { style: "wavy", thickness: "1px" });
  await page.locator("h1").click();
  checks.push(
    "Exact adapted fixture keeps numeric timing, red annotation, accessible source links and hover/focus/tap explanations explicit",
  );
  const relatedData: BenchmarkData = await (
    await context.request.get(`${server.url}/data/results.json`)
  ).json();
  await page.getByRole("tab", { name: "HTTP E2E", exact: true }).click();
  await page.locator("[data-http-suite-view]").selectOption("framework");
  await page.locator("[data-framework-view]").selectOption("p50");
  for (const workload of relatedData.framework.workloadDefinitions) {
    await page.locator(`[data-workload="${workload.id}"]`).click();
    const pending = relatedData.framework.pendingWorkloads?.[workload.id];
    const rows = relatedData.framework.workloads[workload.id];
    assert.equal(
      await page.locator(".fw-row").count(),
      pending ? 0 : rows.length,
    );
    if (pending) {
      assert.equal(await page.locator(".fw-empty").textContent(), pending);
      continue;
    }
    for (const row of rows) {
      const cell = page.locator(`.fw-row[data-focus="${row.id}"]`);
      assert.equal(
        await cell.locator(".fw-number").textContent(),
        `${Number(row.p50).toLocaleString("en-US", { maximumFractionDigits: Number(row.p50) < 10 ? 2 : 1 })}ms`,
      );
      await cell.hover();
      await page
        .locator("[data-percentile-popup]")
        .waitFor({ state: "visible" });
      assert.equal(
        await page.locator(".fw-popover-unit").first().textContent(),
        "ms",
      );
      assert.deepEqual(
        await page.locator(".fw-percentile-number strong").allTextContents(),
        (["p50", "p95", "p99"] as const).map((q) =>
          row.percentiles.equalLoad[q].toLocaleString("en-US", {
            maximumFractionDigits:
              row.percentiles.equalLoad[q] >= 1000
                ? 0
                : row.percentiles.equalLoad[q] < 10
                  ? 3
                  : 2,
          }),
        ),
      );
      assert.match(
        required(await page.locator(".fw-popover-scope").textContent()),
        new RegExp(`${row.equalLoadRps} requests/s`),
      );
    }
  }
  const raw = await context.request.get(
    new URL(relatedData.framework.download, server.url).href,
  );
  assert.equal(raw.status(), 200);
  const rawCapture = await raw.json();
  assert.equal(
    rawCapture.captureKind,
    relatedData.framework.reviewRefresh ? "review" : "publication",
  );
  if (relatedData.framework.reviewRefresh) {
    assert.equal(await page.locator("[data-review-note]").isVisible(), true);
    const evidence = await context.request.get(
      `${server.url}/data/proa-refresh/manifest.json`,
    );
    assert.equal(evidence.status(), 200);
    assert.equal((await evidence.json()).reviewOnly, true);
    const original = await (
      await context.request.get(
        `${server.url}/data/proa-refresh/baseline/framework.json`,
      )
    ).json();
    assert.deepEqual(
      rawCapture.engines.filter((e: { id: string }) => e.id !== "proa"),
      original.engines.filter((e: { id: string }) => e.id !== "proa"),
    );
  }
  await page.getByRole("tab", { name: "SSR", exact: true }).click();
  assert.equal(await page.locator("[data-renderer-comparison]").count(), 1);
  assert.equal(await page.locator("[data-framework-comparison]").count(), 0);
  await page.locator('[data-type="frameworks"]').uncheck();
  assert.equal(await page.locator('[data-type="baselines"]').count(), 0);
  assert.equal(await page.locator('[data-stat-suite="framework"]').count(), 0);
  checks.push(
    "SSR keeps render-only columns and exports, and Framework SSR displays every measured tool with millisecond hover percentiles",
  );
  const filtered: TestExport = JSON.parse(
    decodeURIComponent(
      required(await page.locator("[data-json]").getAttribute("href"))
        .split(",")
        .slice(1)
        .join(","),
    ),
  );
  assert.deepEqual(filtered.toolTypes, ["templates"]);
  const templateIds = new Set(
    benchmarkData.renderers
      .filter((renderer) => matchesGroups(renderer, ["templates"]))
      .map((renderer) => renderer.id),
  );
  assert.deepEqual(
    new Set(filtered.rows.map((row) => row.id)),
    new Set(
      comparisonExport.rows
        .filter((row) => templateIds.has(row.id))
        .map((row) => row.id),
    ),
  );
  assert.ok(filtered.rows.some((r) => r.id === "php"));
  assert.ok(filtered.rows.some((r) => r.id === "go-html-template"));
  await reload();
  assert.equal(
    await page.locator('[data-type="frameworks"]').isChecked(),
    false,
  );
  await page
    .getByRole("button", { name: "Preview Component page", exact: true })
    .click();
  assert.equal(
    await page
      .locator(".fw-fixture-dialog")
      .evaluate((el) => (el as HTMLDialogElement).open),
    true,
  );
  assert.equal(
    required(await page.locator("[data-fixture-frame]").getAttribute("src")),
    "previews/cards.html",
  );
  await page
    .getByRole("button", { name: "Close workload preview", exact: true })
    .press("Escape");
  assert.equal(
    await page
      .locator(".fw-fixture-dialog")
      .evaluate((el) => (el as HTMLDialogElement).open),
    false,
  );
  checks.push(
    "type filters, URL persistence, explicit unmeasured entries and real fixture preview",
  );
  await page.setViewportSize({ width: 1200, height: 1000 });
  await navigate(`${server.url}/?view=streaming&log=true`);
  assert.equal(
    await page.getByRole("group", { name: "Chart scale", exact: true }).count(),
    0,
  );
  assert.equal(
    await page.locator(".fw-chart text").filter({ hasText: /^0 s$/ }).count(),
    2,
  );
  assert.equal(await page.locator(".fw-stream-panel").count(), 2);
  assert.equal(await page.locator("[data-load-points]").isVisible(), false);
  assert.equal(await page.locator(".fw-view-switch").isVisible(), false);
  const streamingExport: TestExport = JSON.parse(
    decodeURIComponent(
      required(await page.locator("[data-json]").getAttribute("href"))
        .split(",")
        .slice(1)
        .join(","),
    ),
  );
  const measuredSeries = await page
    .locator('[data-completion-panel="P50"] [data-series]')
    .count();
  assert.equal(streamingExport.rows.length, measuredSeries * 8 * 2);
  assert.deepEqual(
    new Set(streamingExport.rows.map((r) => r.metric)),
    new Set(["completeP50", "completeP99"]),
  );
  checks.push(
    "paired P50/P99 load curves, linear-only scales and complete exports",
  );
  for (const legacyChart of ["balls", "bars", "table"]) {
    await navigate(
      `${server.url}/?view=streaming&chart=${legacyChart}&rate=3000`,
    );
    assert.equal(await page.locator(".fw-view-switch").isVisible(), false);
    assert.equal(await page.locator("[data-load-points]").isVisible(), false);
    assert.equal(await page.locator(".fw-stream-panel").count(), 2);
  }
  checks.push(
    "streaming is load-curve-only and legacy chart links recover safely",
  );
  await navigate(`${server.url}/?chart=bars`);
  const miniature = await page
    .locator(".fw-workload-thumb img")
    .first()
    .elementHandle();
  assert.ok(miniature);
  assert.ok(
    await miniature.evaluate((el) => {
      const box = el.getBoundingClientRect(),
        parent = el.parentElement?.getBoundingClientRect();
      return (
        parent && box.width >= 20 && Math.abs(box.width - parent.width) < 1
      );
    }),
    "Raster miniature must fill its slot without the old SVG scale transform",
  );
  await page.locator('[data-workload="products"]').click();
  assert.equal(await miniature.evaluate((el) => el.isConnected), true);
  const firstRow = page.locator(".fw-row").first();
  const before = await firstRow.boundingBox();
  await firstRow.hover();
  const popupBefore = await page
    .locator("[data-percentile-popup]")
    .boundingBox();
  await firstRow.click();
  const after = await firstRow.boundingBox();
  assert.deepEqual(after, before);
  assert.deepEqual(
    await page.locator("[data-percentile-popup]").boundingBox(),
    popupBefore,
  );
  assert.equal(await page.locator("[data-percentile-popup]").isVisible(), true);
  checks.push("workload thumbnail identity and stable row/popover geometry");
  for (const workload of benchmarkData.workloads.filter((w) =>
    [
      "airbnb-home",
      "nike-catalog",
      "github-pr",
      "sentry-otel",
      "espn",
    ].includes(w.id),
  )) {
    for (const view of ["rendering", "framework"] as const) {
      await navigate(
        `${server.url}/?view=${view}&workload=${workload.id}&chart=bars`,
      );
      const expectedRows = benchmarkData[view].pendingWorkloads?.[workload.id]
        ? 0
        : view === "rendering"
          ? benchmarkData.rendering.rows[workload.id].length
          : benchmarkData.framework.workloads[workload.id].length;
      assert.equal(await page.locator(".fw-row").count(), expectedRows);
      assert.equal(
        new URL(page.url()).searchParams.get("workload"),
        workload.id,
      );
    }
    const response = await context.request.get(
      `${server.url}/previews/${workload.id}.html`,
    );
    assert.equal(response.status(), 200);
    assert.match(await response.text(), /data-bench-request=/);
  }
  // Restore the single-workload row used by the following hover checks.
  await navigate(`${server.url}/?view=rendering&workload=cards&chart=bars`);

  await firstRow.press("Escape");
  const jte = page.locator('.fw-row[data-focus="jte"]');
  await jte.hover();
  const colors = await jte.evaluate((el) => {
    const color = getComputedStyle(el).color;
    return {
      color,
      label: getComputedStyle(el.querySelector(".fw-renderer")!).color,
      value: getComputedStyle(el.querySelector(".fw-number")!).color,
      logo: getComputedStyle(el.querySelector(".fw-logo-mark")!, "::after")
        .backgroundColor,
      logoOpacity: getComputedStyle(
        el.querySelector(".fw-logo-mark")!,
        "::after",
      ).opacity,
      box: getComputedStyle(el.querySelector(".fw-box")!).borderColor,
      median: getComputedStyle(el.querySelector(".fw-median")!).backgroundColor,
    };
  });
  assert.equal(colors.logoOpacity, "1");
  for (const key of ["label", "value", "logo", "box", "median"] as const)
    assert.equal(colors[key], colors.color);
  checks.push("row label, value, logo and boxplot share the hover color");
  await page
    .getByRole("button", { name: "All workloads", exact: true })
    .click();
  for (const workload of ["cards", "products", "table"]) {
    const cell = page.locator(
      `[data-focus="askama"][data-stat-workload="${workload}"]`,
    );
    await cell.hover();
    assert.equal(
      await page.locator("[data-percentile-popup]").isVisible(),
      true,
    );
    const expected = await page.evaluate(async (workload) => {
      const data: BenchmarkData = await (
        await fetch("/data/results.json")
      ).json();
      return data.rendering.rows[workload].find((r) => r.id === "askama")!;
    }, workload);
    assert.deepEqual(
      await page
        .locator(".fw-percentile-number .fw-popover-unit")
        .allTextContents(),
      ["µs", "µs", "µs"],
    );
    assert.equal(await page.locator(".fw-popover-heading > span").count(), 0);
    const shown = await page
      .locator(".fw-percentile-value strong")
      .allTextContents();
    for (const [index, percentile] of (
      ["p50", "p95", "p99"] as const
    ).entries())
      assert.ok(
        Math.abs(
          Number(shown[index].replaceAll(",", "")) - expected[percentile],
        ) < 0.01,
      );
  }
  const comparisonCell = page.locator(
    '[data-focus="askama"][data-stat-workload="table"]',
  );
  const comparisonTip = await page
    .locator("[data-percentile-popup]")
    .boundingBox();
  await comparisonCell.click();
  assert.deepEqual(
    await page.locator("[data-percentile-popup]").boundingBox(),
    comparisonTip,
  );
  await page
    .locator('[data-focus="sailfish"][data-stat-workload="products"]')
    .hover();
  assert.equal(
    required(await page.locator(".fw-popover-title").textContent()),
    "Sailfish",
  );
  assert.match(
    required(await page.locator(".fw-popover-scope").textContent()),
    /Product grid/,
  );
  await comparisonCell.press("Escape");
  assert.equal(
    await page.locator("[data-percentile-popup]").isVisible(),
    false,
  );
  await comparisonCell.press("Shift+Tab");
  assert.equal(await page.locator("[data-percentile-popup]").isVisible(), true);
  checks.push(
    "comparison cells show their own workload percentiles on hover and keyboard focus without click shifts",
  );
  await page.locator('[data-view="http-e2e"]').click();
  await page.locator("[data-http-suite-view]").selectOption("framework");
  await page.locator('[data-workload="cards"]').click();
  await page.locator('[data-chart="bars"]').click();
  assert.equal(
    await page.locator(".fw-row").count(),
    benchmarkData.framework.workloads.cards.length,
  );
  assert.equal(
    await page.locator("[data-framework-view]").inputValue(),
    "throughput",
  );
  await page.locator("[data-framework-view]").selectOption("p99");
  assert.match(
    required(await page.locator("[data-heading]").textContent()),
    /equal-load P99/,
  );
  for (const chart of ["lines", "table"]) {
    await page.locator(`[data-chart="${chart}"]`).click();
    assert.equal(
      await required(
        page.locator(`[data-chart="${chart}"]`).getAttribute("aria-pressed"),
      ),
      "true",
    );
  }
  await page
    .getByRole("button", { name: "Preview Component page", exact: true })
    .click();
  await page
    .frameLocator("[data-fixture-frame]")
    .locator("[data-bench-card]")
    .nth(31)
    .waitFor();
  assert.equal(
    await page
      .frameLocator("[data-fixture-frame]")
      .locator("[data-bench-card]")
      .count(),
    32,
  );
  await page
    .getByRole("button", { name: "Close workload preview", exact: true })
    .click();
  const frameworkData: BenchmarkData = await (
    await context.request.get(`${server.url}/data/results.json`)
  ).json();
  await page.locator('[data-chart="bars"]').click();
  for (const workload of ["products", "table", "cards"]) {
    await page.locator(`[data-workload="${workload}"]`).click();
    assert.equal(
      await page.locator(".fw-row").count(),
      frameworkData.framework.workloads[workload].length,
    );
    assert.equal(new URL(page.url()).searchParams.get("workload"), workload);
    await page.locator("[data-framework-view]").selectOption("p50");
    await page.locator('.fw-row[data-focus="sveltekit"]').hover();
    await page.locator("[data-percentile-popup]").waitFor({ state: "visible" });
    const definition = required(
      frameworkData.framework.workloadDefinitions.find(
        (w) => w.id === workload,
      ),
    );
    assert.ok(
      required(await page.locator(".fw-popover-scope").textContent()).includes(
        `${definition.fixedRateRps} requests/s`,
      ),
    );
    await page
      .getByRole("button", { name: `Preview ${definition.label}`, exact: true })
      .click();
    const selector =
      workload === "cards"
        ? "[data-bench-card]"
        : workload === "products"
          ? "[data-bench-product]"
          : "[data-bench-row]";
    const count =
      workload === "cards" ? 32 : workload === "products" ? 96 : 1000;
    await page
      .frameLocator("[data-fixture-frame]")
      .locator(selector)
      .nth(count - 1)
      .waitFor();
    assert.equal(
      await page.frameLocator("[data-fixture-frame]").locator(selector).count(),
      count,
    );
    await page
      .getByRole("button", { name: "Close workload preview", exact: true })
      .click();
  }
  checks.push(
    "all three full-framework workloads have five measured rows, persisted selections, admitted previews and workload-specific hover",
  );
  await navigate(`${server.url}/features`);
  const featureData: { rows: FeatureRow[] } = await page.evaluate(async () =>
    (await fetch("/data/features.json")).json(),
  );
  const expectedOrder = sortCoverageRows(
    featureData.rows,
    "all",
    "support",
    "desc",
  ).map((row) => row.id);
  const actualOrder = () =>
    page
      .locator("[data-feature-summary-row]")
      .evaluateAll((nodes) =>
        nodes
          .filter((node) => !(node as HTMLElement).hidden)
          .map((node) => node.dataset.featureSummaryRow),
      );
  assert.deepEqual(await actualOrder(), expectedOrder);
  const visibleTotals = () =>
    page
      .locator(
        "[data-feature-summary-row]:visible [data-feature-summary-total]",
      )
      .allTextContents()
      .then((values) =>
        values.map((value) => Number(value.split("/")[0].trim())),
      );
  const assertCoverageGeometry = async () => {
    const rows = await page
      .locator("[data-feature-summary-row]:visible")
      .evaluateAll((nodes) =>
        nodes.map((node) => {
          const bar = node.querySelector(".fw-coverage-bar")!;
          const segments = [...bar.querySelectorAll("[data-coverage]")];
          const [supported, total] = node
            .querySelector("[data-feature-summary-total]")!
            .textContent.split("/")
            .map(Number);
          return {
            id: node.dataset.featureSummaryRow,
            supported,
            total,
            fullWidth: bar.getBoundingClientRect().width,
            filledWidth: segments.reduce(
              (sum, segment) => sum + segment.getBoundingClientRect().width,
              0,
            ),
            states: segments.map(
              (segment) => (segment as HTMLElement).dataset.coverage,
            ),
          };
        }),
      );
    for (const row of rows) {
      assert.ok(
        Math.abs(
          row.filledWidth - (row.fullWidth * row.supported) / row.total,
        ) < 1,
        `bar length matches ${row.id} supported count`,
      );
      assert.ok(
        row.states.every((state) =>
          ["native", "official", "community"].includes(state ?? ""),
        ),
      );
    }
    for (let index = 1; index < rows.length; index++)
      assert.ok(
        rows[index].filledWidth <= rows[index - 1].filledWidth + 1,
        "bar lengths follow descending totals",
      );
  };
  await assertCoverageGeometry();
  const descendingTotals = await visibleTotals();
  assert.deepEqual(
    descendingTotals,
    [...descendingTotals].sort((a, b) => b - a),
  );
  for (const row of featureData.rows) {
    const supported = Object.values(row.capabilities).filter((cell) =>
      ["native", "official", "community"].includes(cell.status),
    ).length;
    assert.equal(
      Number(
        required(
          await page
            .locator(`[data-feature-summary-total="${row.id}"]`)
            .textContent(),
        )
          .split("/")[0]
          .trim(),
      ),
      supported,
    );
  }
  await page
    .getByRole("button", { name: "What counts as supported?", exact: true })
    .focus();
  assert.equal(await page.locator("#supported-definition").isVisible(), true);
  await page
    .getByRole("button", { name: "What counts as supported?", exact: true })
    .press("Tab");

  assert.equal(await page.locator(".fw-feature-selection").isVisible(), false);
  assert.equal(await page.locator("[data-feature-summary-context]").count(), 0);
  const featureRow = page.locator('[data-feature-summary-row="nuxt"]');
  await featureRow.hover();
  const featureColors = await featureRow.evaluate((el) => ({
    brand: getComputedStyle(el).color,
    title: getComputedStyle(el.querySelector(".fw-coverage-project")!).color,
    total: getComputedStyle(el.querySelector(".fw-coverage-total")!).color,
    logo: getComputedStyle(el.querySelector(".fw-logo-mark")!, "::after")
      .backgroundColor,
    opacity: getComputedStyle(el.querySelector(".fw-logo-mark")!, "::after")
      .opacity,
  }));
  assert.equal(featureColors.title, featureColors.brand);
  assert.equal(featureColors.total, featureColors.brand);
  assert.equal(featureColors.logo, featureColors.brand);
  assert.equal(featureColors.opacity, "1");
  const brandAudit = [];
  const cssHex = (value: string) =>
    `#${required(value.match(/[\d.]+/g))
      .slice(0, 3)
      .map((channel) =>
        Math.round(Number(channel) * (value.startsWith("color(srgb") ? 255 : 1))
          .toString(16)
          .padStart(2, "0"),
      )
      .join("")}`;
  for (const theme of ["light", "dark"]) {
    if (
      required(await page.locator("html").getAttribute("data-theme")) !== theme
    )
      await page
        .getByRole("button", { name: "Toggle theme", exact: true })
        .click();
    for (const row of featureData.rows) {
      const target = page.locator(`[data-feature-summary-row="${row.id}"]`);
      const segmentColors = await target
        .locator("[data-coverage]")
        .evaluateAll((nodes) =>
          nodes.map((node) => getComputedStyle(node).backgroundColor),
        );
      await target.locator("[data-feature-profile]").hover();
      const colors = await target.evaluate((el) => ({
        row: getComputedStyle(el).color,
        background: getComputedStyle(el).backgroundColor,
        name: getComputedStyle(el.querySelector(".fw-coverage-project")!).color,
        total: getComputedStyle(el.querySelector(".fw-coverage-total")!).color,
        denominator: getComputedStyle(
          el.querySelector(".fw-coverage-total small")!,
        ).color,
        logo: getComputedStyle(el.querySelector(".fw-logo-mark")!, "::after")
          .backgroundColor,
        maskOpacity: getComputedStyle(
          el.querySelector(".fw-logo-mark")!,
          "::after",
        ).opacity,
        imageOpacity: getComputedStyle(el.querySelector(".fw-logo")!).opacity,
        loaded:
          el.querySelector<HTMLImageElement>(".fw-logo")!.naturalWidth > 0,
      }));
      for (const part of ["name", "total", "denominator", "logo"] as const)
        assert.equal(colors[part], colors.row, `${row.id}/${theme}/${part}`);
      assert.equal(colors.maskOpacity, "1");
      assert.equal(colors.imageOpacity, "0");
      assert.equal(colors.loaded, true, `${row.id} logo loaded`);
      const actual = cssHex(colors.row);
      const expected =
        row.color === "var(--fw-fg)"
          ? theme === "light"
            ? "#202630"
            : "#efeff1"
          : readableBrand(row.color, theme === "light" ? "#eaf0f7" : "#0e1116");
      assert.equal(actual, expected, `${row.id}/${theme} palette`);
      const contrast = contrastRatio(actual, cssHex(colors.background));
      assert.ok(contrast >= 4.5, `${row.id}/${theme} contrast ${contrast}`);
      assert.deepEqual(
        await target
          .locator("[data-coverage]")
          .evaluateAll((nodes) =>
            nodes.map((node) => getComputedStyle(node).backgroundColor),
          ),
        segmentColors,
        "support-state colors remain stable",
      );
      await page.locator("h1").hover();
      await target.locator("[data-feature-profile]").focus();
      assert.equal(
        await target.evaluate((el) => getComputedStyle(el).color),
        colors.row,
        `${row.id}/${theme} keyboard highlight`,
      );
      for (const segment of await target.locator("[data-coverage]").all()) {
        await segment.hover();
        const segmentStyle = await segment.evaluate((el) => ({
          color: getComputedStyle(el).color,
          background: getComputedStyle(el).backgroundColor,
          filter: getComputedStyle(el).filter,
        }));
        assert.equal(
          segmentStyle.filter,
          "none",
          "hover keeps support labels readable",
        );
        assert.ok(
          contrastRatio(
            cssHex(segmentStyle.color),
            cssHex(segmentStyle.background),
          ) >= 4.5,
          `${row.id}/${theme} segment label contrast`,
        );
      }
      brandAudit.push({
        id: row.id,
        theme,
        sourceColor: row.color,
        hoverColor: actual,
        contrast,
      });
    }
  }
  await writeFile(
    join(siteRoot, "test-results/brand-hover-audit.json"),
    JSON.stringify(brandAudit, null, 2),
  );
  checks.push(
    "all 27 brand highlights in both themes: hover, keyboard focus, logo masks and text contrast",
  );
  for (const width of [751, 390, 1440]) {
    await page.setViewportSize({ width, height: 1100 });
    const headingCenters = await page
      .locator(".fw-coverage-head")
      .evaluate((el) =>
        [
          ...el.querySelectorAll(
            "[data-coverage-sort], .fw-coverage-help > button",
          ),
        ].map((node) => {
          const rect = node.getBoundingClientRect();
          return { center: rect.top + rect.height / 2, height: rect.height };
        }),
      );
    for (const heading of headingCenters) {
      assert.ok(
        Math.abs(heading.center - headingCenters[0].center) <= 1,
        `heading center at ${width}px`,
      );
      assert.equal(heading.height, 30);
    }
  }
  await page.locator('[data-coverage-sort="support"]').click();
  assert.deepEqual(
    await actualOrder(),
    sortCoverageRows(featureData.rows, "all", "support", "asc").map(
      (row) => row.id,
    ),
  );
  await reload();
  assert.equal(
    await required(
      page
        .locator('[data-coverage-sort="support"]')
        .locator("..")
        .getAttribute("aria-sort"),
    ),
    "ascending",
  );
  const ascendingTotals = await visibleTotals();
  assert.deepEqual(
    ascendingTotals,
    [...ascendingTotals].sort((a, b) => a - b),
  );
  await page.locator('[data-coverage-sort="supported"]').click();
  const supportedTotals = await visibleTotals();
  assert.deepEqual(
    supportedTotals,
    [...supportedTotals].sort((a, b) => b - a),
  );
  await page
    .locator('[data-feature-summary-row="php"] [data-feature-profile]')
    .click();
  const profile = page.locator(".fw-feature-dialog");
  assert.equal(await profile.isVisible(), true);
  assert.equal(await profile.locator(".fw-feature-detail[open]").count(), 0);
  assert.equal(
    await profile.locator(".fw-feature-detail").count(),
    features.filter((feature) => feature.group === "rendering").length,
  );
  const streamingFinding = profile
    .locator(".fw-feature-detail")
    .filter({ hasText: "HTML streaming" });
  await streamingFinding.locator(":scope > summary").click();
  assert.equal(
    await streamingFinding
      .getByRole("link", { name: "Source", exact: false })
      .isVisible(),
    true,
  );
  await streamingFinding.getByText("What we compare", { exact: true }).click();
  assert.equal(
    await streamingFinding.locator(".fw-feature-definition p").isVisible(),
    true,
  );
  await profile.locator('[data-profile-category="database"]').click();
  assert.equal(
    await profile.locator(".fw-feature-detail").count(),
    features.filter((feature) => feature.group === "database").length,
  );
  assert.equal(
    await required(
      profile
        .locator('[data-profile-category="database"]')
        .getAttribute("aria-pressed"),
    ),
    "true",
  );
  for (const width of [390, 751, 1440]) {
    await page.setViewportSize({ width, height: 935 });
    const geometry = await profile.evaluate((el) => {
      const rect = el.getBoundingClientRect();
      return {
        left: rect.left,
        right: rect.right,
        top: rect.top,
        bottom: rect.bottom,
        width: el.clientWidth,
        scroll: el.scrollWidth,
      };
    });
    assert.ok(geometry.left >= 0 && geometry.right <= width);
    assert.ok(geometry.top >= 0 && geometry.bottom <= 935);
    assert.ok(
      Math.abs(geometry.left - (width - geometry.right)) < 2,
      "profile is horizontally centered",
    );
    assert.ok(
      Math.abs(geometry.top - (935 - geometry.bottom)) < 2,
      "profile is vertically centered",
    );
    assert.ok(
      geometry.scroll <= geometry.width + 1,
      "profile has no horizontal overflow",
    );
  }
  await profile.getByRole("button", { name: "Close feature details" }).click();
  assert.equal(await profile.isVisible(), false);
  await page
    .locator('[data-feature-summary-row="php"] [data-feature-profile]')
    .click();
  await profile.press("Escape");
  assert.equal(await profile.isVisible(), false);
  checks.push(
    "compact feature profiles, category navigation, expandable evidence and responsive dialog bounds",
  );
  await page.locator('[data-feature-group="database"]').click();
  await assertCoverageGeometry();
  await page.locator('[data-feature-display="matrix"]').click();
  await page.locator('[data-feature-cell="rails/orm"]').click();
  assert.equal(await page.locator(".fw-feature-dialog").isVisible(), true);
  assert.match(
    required(await page.locator(".fw-feature-detail-status").textContent()),
    /Built-in/,
  );
  await page.locator(".fw-feature-dialog").press("Escape");
  await page.locator('[data-feature-group="accessibility"]').click();
  assert.equal(
    await page.locator("thead [data-feature-column]:visible").count(),
    2,
  );
  await page.locator('[data-feature-cell="proa/a11yChecks"]').click();
  assert.match(
    required(await page.locator(".fw-feature-dialog").textContent()),
    /Compile-time checks/,
  );
  assert.match(
    required(await page.locator(".fw-feature-dialog").textContent()),
    /2026-11-11/,
  );
  await page.locator(".fw-feature-dialog").press("Escape");
  await page.locator('[data-feature-group="security"]').click();
  await page.locator('[data-feature-cell="rails/htmlSanitization"]').click();
  assert.match(
    required(await page.locator(".fw-feature-detail-status").textContent()),
    /Built-in/,
  );
  await page.locator(".fw-feature-dialog").press("Escape");
  checks.push(
    "expanded accessibility and security categories expose dated, sourced findings",
  );
  await page.locator('[data-feature-group="routing"]').click();
  for (const [id, guide, url] of [
    [
      "parallelRoutes",
      "Next.js parallel routes guide",
      "https://nextjs.org/docs/app/api-reference/file-conventions/parallel-routes#behavior",
    ],
    [
      "interceptedRoutes",
      "Next.js route interception guide",
      "https://nextjs.org/docs/app/api-reference/file-conventions/intercepting-routes",
    ],
  ]) {
    const dialog = page.locator(".fw-feature-dialog");
    for (const trigger of [
      `[data-feature-definition="${id}"]`,
      `[data-feature-cell="proa/${id}"]`,
    ]) {
      await page.locator(trigger).click();
      const link = dialog.getByRole("link", { name: guide });
      assert.equal(await link.isVisible(), true);
      assert.equal(await link.getAttribute("href"), url);
      await dialog.press("Escape");
    }
  }
  checks.push("routing definitions and Proa cells expose Next.js examples");
  await navigate(
    `${server.url}/features?group=all&display=matrix&tools=nextjs`,
  );
  const picker = page.locator("#fw-tool-picker");
  const toolSearch = picker.getByRole("combobox", { name: "Search tools" });
  await page.locator("[data-tool-picker-trigger]").click();
  await picker.getByRole("button", { name: "Clear", exact: true }).click();
  assert.equal(new URL(page.url()).searchParams.get("tools"), "");
  assert.equal(await page.locator(".fw-feature-table tbody tr").count(), 0);
  assert.equal(
    await picker
      .getByRole("option", { name: /Proa/ })
      .getAttribute("aria-selected"),
    "false",
  );
  await reload();
  await page.locator("[data-tool-picker-trigger]").click();
  await toolSearch.fill("Topcoat");
  await picker.getByRole("option", { name: /Topcoat/ }).click();
  await toolSearch.fill("Proa");
  await toolSearch.press("ArrowDown");
  await toolSearch.press("Enter");
  await picker.getByRole("button", { name: "Done" }).click();
  assert.equal(new URL(page.url()).searchParams.get("tools"), "proa,topcoat");
  assert.deepEqual(
    await page
      .locator(".fw-feature-table tbody tr")
      .evaluateAll((rows) =>
        rows.map((row) => row.getAttribute("data-feature-row")).sort(),
      ),
    ["proa", "topcoat"],
  );
  checks.push("cleared tool selections can be rebuilt by mouse and keyboard");
  await navigate(`${server.url}/features?tools=solid,solidstart`);
  assert.equal(await page.locator(".fw-feature-selection").isVisible(), true);
  assert.equal(await page.locator("[data-tool-remove]").count(), 2);
  assert.equal(
    await page.locator("[data-feature-summary-row]:visible").count(),
    2,
  );
  await navigate(
    `${server.url}/features?group=rendering&display=matrix&tools=exact,nuxt`,
  );
  await page.locator('[data-feature-cell="exact/suspense"]').click();
  assert.match(
    required(await page.locator(".fw-feature-detail-status").textContent()),
    /Not established/,
  );
  await page.locator(".fw-feature-dialog").press("Escape");
  assert.match(
    required(
      await page.locator('[data-feature-cell="nuxt/streaming"]').textContent(),
    ),
    /Experimental SSR streaming/,
  );
  assert.doesNotMatch(
    required(await page.locator(".fw-feature-table").textContent()),
    /See note/,
  );
  checks.push(
    "feature-only roster, qualified evidence, default support sorting, URL persistence, chips and branded hover",
  );
  // Internal links retain the document and React state; route effects must
  // dispose chart listeners before mounting a new performance explorer.
  await page.evaluate(() => {
    window.reactNavigationProbe = "retained";
  });
  await page.getByRole("link", { name: "About", exact: true }).click();
  await page
    .getByRole("heading", { name: "Why frameworks.run exists", exact: true })
    .waitFor();
  await ready();
  assert.equal(await page.title(), "Why frameworks.run exists · Frameworks");
  await page.getByRole("link", { name: "Features", exact: true }).click();
  await page.locator("#feature-comparison").waitFor();
  await ready();
  assert.equal(await page.title(), "Features · Frameworks");
  for (let mount = 0; mount < 2; mount++) {
    await page.getByRole("link", { name: "Performance", exact: true }).click();
    await page.locator("#experiment-rendering").waitFor();
    await ready();
    assert.equal(
      await page
        .locator("[data-renderer-comparison] tbody tr[data-renderer-row]")
        .count(),
      renderCount,
    );
    await page
      .locator("[data-renderer-comparison] tbody tr[data-renderer-row]")
      .first()
      .hover();
    await page.locator("[data-percentile-popup]").waitFor({ state: "visible" });
    await page.getByRole("link", { name: "Features", exact: true }).click();
    await page.locator("#feature-comparison").waitFor();
    await ready();
  }
  assert.equal(
    await page.evaluate(() => window.reactNavigationProbe),
    "retained",
  );
  checks.push(
    "TanStack routes preserve the document, page titles and remounted chart hover behavior",
  );
  await page.getByRole("link", { name: "Performance", exact: true }).click();
  await page.locator("#experiment-rendering").waitFor();
  await ready();
  await page.locator('[data-section="ecosystem"]').click();
  await page.locator("[data-ecosystem]").waitFor({ state: "visible" });
  await page
    .getByRole("link", { name: "frameworks.run home", exact: true })
    .click();
  await page.locator("[data-performance]").waitFor({ state: "visible" });
  assert.equal(
    required(await page.locator("#site-title").textContent()),
    "Web framework benchmarks",
  );
  const noJS = await browser.newContext({
    javaScriptEnabled: false,
    viewport: { width: 1440, height: 1100 },
  });
  const initial = await noJS.newPage();
  for (const [path, selector, count] of [
    [
      "/",
      "[data-renderer-comparison] tbody tr[data-renderer-row]",
      renderCount,
    ],
    ["/", "[data-framework-comparison] tbody tr[data-framework-row]", 0],
    ["/?chart=bars&workload=products&selected=proa,react", ".fw-row", 2],
    [
      "/?view=framework&workload=cards",
      ".fw-row",
      benchmarkData.framework.workloads.cards.length,
    ],
    [
      "/?view=framework&workload=products",
      ".fw-row",
      benchmarkData.framework.workloads.products.length,
    ],
    [
      "/?view=framework&workload=table",
      ".fw-row",
      benchmarkData.framework.workloads.table.length,
    ],
    [
      "/?view=http&workload=products",
      ".fw-row",
      benchmarkData.http.rows.products.length,
    ],
    ["/?view=streaming", ".fw-stream-panel svg", 2],
    [
      "/features?group=server&display=matrix&tools=astro,nextjs",
      ".fw-feature-table tbody tr:visible",
      2,
    ],
  ] as const) {
    const response = required(
      await initial.goto(server.url + path, {
        waitUntil: "domcontentloaded",
      }),
    );
    assert.equal(response.status(), 200, path);
    assert.equal(await initial.locator(selector).count(), count, path);
    const html = await response.text();
    assert.doesNotMatch(html, /This explorer needs JavaScript/);
  }
  await initial.goto(`${server.url}/?chart=compare`);
  const captures: BenchmarkData = await (
    await context.request.get(`${server.url}/data/results.json`)
  ).json();
  const expectedNote = captures.rendering.refresh?.note || "";
  const serverNote = initial.locator("[data-capture-note-copy]");
  assert.equal(await serverNote.isVisible(), false);
  assert.equal(await serverNote.textContent(), expectedNote);
  await initial.evaluate(() => document.fonts.ready);
  const serverTable = required(
    await initial.locator("[data-renderer-comparison]").boundingBox(),
  );
  await navigate(`${server.url}/?chart=compare`);
  await page.evaluate(() => document.fonts.ready);
  assert.equal(await page.locator("[data-capture-note]").isVisible(), false);
  assert.equal(
    await page.locator("[data-capture-note-copy]").textContent(),
    expectedNote,
  );
  const hydratedTable = required(
    await page.locator("[data-renderer-comparison]").boundingBox(),
  );
  assert.ok(Math.abs(serverTable.y - hydratedTable.y) < 1);
  await initial.getByText("Method & data", { exact: true }).click();
  assert.equal(await serverNote.isVisible(), Boolean(expectedNote));
  await page.getByText("Method & data", { exact: true }).click();
  assert.equal(
    await page.locator("[data-capture-note]").isVisible(),
    Boolean(expectedNote),
  );
  checks.push(
    "capture disclosure is server-rendered inside Method & data without shifting the hydrated table",
  );
  await initial.goto(`${server.url}/?view=startup`);
  const serverDescription = initial.locator("[data-experiment-description]");
  assert.equal(await serverDescription.isVisible(), true);
  const coldStartDefinition = await serverDescription.textContent();
  await page.getByRole("tab", { name: "Cold Start", exact: true }).click();
  assert.equal(
    await page.locator("[data-experiment-description]").isVisible(),
    true,
  );
  assert.equal(
    await page.locator("[data-experiment-description]").textContent(),
    coldStartDefinition,
  );
  assert.equal(
    await page.locator("[data-capture-note]").isVisible(),
    Boolean(captures.startup.reviewRefresh),
  );
  assert.equal(
    await page.locator("[data-capture-note-copy]").textContent(),
    captures.startup.reviewRefresh?.note || "",
  );
  await page.getByRole("tab", { name: "SSR", exact: true }).click();
  assert.equal(
    await page.locator("[data-experiment-description]").isVisible(),
    false,
  );
  assert.equal(
    await page.locator("[data-capture-note-copy]").textContent(),
    expectedNote,
  );
  checks.push(
    "Cold Start definition renders on the server and follows experiment tab selection",
  );
  for (const [view, label] of [
    ["framework", "HTTP E2E"],
    ["http", "HTTP E2E"],
    ["streaming", "Streaming SSR"],
    ["startup", "Cold Start"],
    ["rendering", "SSR"],
  ]) {
    await initial.goto(`${server.url}/?view=${view}`);
    await page.getByRole("tab", { name: label, exact: true }).click();
    if (view === "framework" || view === "http")
      await page.locator("[data-http-suite-view]").selectOption(view);
    for (const current of [initial, page])
      assert.equal(
        await current.locator("[data-coverage-note]").isVisible(),
        view !== "rendering",
      );
  }
  checks.push(
    "partial experiment coverage is disclosed in SSR and follows the unified HTTP suites and other experiment tabs",
  );
  await initial.goto(`${server.url}/methodology`);
  const methodology = required(await initial.locator("main").textContent());
  for (const workload of captures.framework.workloadDefinitions) {
    assert.ok(
      methodology.includes(
        `${workload.label}: ${workload.fixedRateRps} requests/s`,
      ),
    );
    assert.ok(
      methodology.includes(
        `${workload.label}: ${workload.capacityDurationSeconds} seconds`,
      ),
    );
  }
  checks.push(
    "server-rendered methodology follows each workload's captured load rate",
  );
  await initial.goto(server.url);
  await initial.getByRole("link", { name: "Ecosystem", exact: true }).click();
  assert.equal(await initial.locator("h1").textContent(), "The ecosystem");
  await initial.getByRole("link", { name: "Performance", exact: true }).click();
  await initial
    .locator("[data-renderer-comparison] tbody tr[data-renderer-row]")
    .first()
    .waitFor();
  assert.equal(
    await initial
      .locator("[data-renderer-comparison] tbody tr[data-renderer-row]")
      .count(),
    renderCount,
  );
  assert.match(
    methodology,
    /Exact uses its production JavaScript SSR backend on Bun/,
  );
  await initial.goto(`${server.url}/?view=framework&framework=p50`);
  await initial.waitForLoadState("load");
  assert.match(
    required(
      await initial.locator('.fw-row[data-focus="exact"]').textContent(),
    ),
    /Exact \(JS SSR\)/,
  );
  checks.push(
    "header navigation and backend disclosures work without JavaScript",
  );
  await initial.goto(`${server.url}/blog`);
  await initial.getByRole("link", { name: postTitle }).click();
  await initial.getByRole("heading", { level: 1, name: postTitle }).waitFor();
  await initial
    .getByRole("navigation", { name: "On this page" })
    .getByRole("link", { name: "Rendering the same HTML" })
    .click();
  assert.equal(new URL(initial.url()).hash, "#rendering-the-same-html");
  checks.push(
    "the annual report and its table of contents work without JavaScript",
  );
  await noJS.close();
  checks.push(
    "Cloudflare request-time SSR sends selected benchmark tables, bars, streaming panels and feature filters with JavaScript disabled",
  );
  const reduced = await browser.newContext({ reducedMotion: "reduce" });
  const reducedPage = await reduced.newPage();
  await reducedPage.goto(`${server.url}/?chart=balls`);
  await reducedPage.locator('[data-app-ready="true"]').waitFor();
  assert.equal(await reducedPage.locator("[data-play]").isDisabled(), true);
  await reduced.close();
  await navigate(`${server.url}/?view=rendering&workload=cards&chart=bars`);
  await page.locator('[data-workload="products"]').click();
  await page.locator('a[data-section="ecosystem"]').click();
  await page.locator("[data-ecosystem]").waitFor({ state: "visible" });
  await page.locator('a[data-section="performance"]').click();
  await page.locator("[data-performance]").waitFor({ state: "visible" });
  assert.match(page.url(), /workload=products/);
  assert.match(
    required(
      await page.locator('a[data-section="ecosystem"]').getAttribute("href"),
    ),
    /workload=products/,
  );
  checks.push(
    "section links preserve live chart state and expose working fallback URLs",
  );
  const axeSource = await readFile(
    join(siteRoot, "node_modules/axe-core/axe.min.js"),
    "utf8",
  );
  const accessibilityViolations = () =>
    page.evaluate(async () => {
      const result = await window.axe.run(document, {
        runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21aa"] },
      });
      return result.violations.map(({ id, nodes }) => ({
        id,
        targets: nodes.map(({ target }) => target),
      }));
    });
  for (const theme of ["light", "dark"]) {
    for (const path of [
      "/",
      "/?view=streaming",
      "/?view=framework",
      "/?view=http",
      "/features",
      "/features?display=matrix&group=server&tools=nextjs,astro,exact,proa",
      "/about",
      "/methodology",
      "/blog",
      postPath,
    ]) {
      await page.setViewportSize({ width: 1280, height: 1000 });
      if (path.startsWith("/blog")) await page.goto(server.url + path);
      else await navigate(server.url + path);
      await page.evaluate((theme) => {
        document.documentElement.dataset.theme = theme;
      }, theme);
      await page.addScriptTag({ content: axeSource });
      assert.deepEqual(
        await accessibilityViolations(),
        [],
        `${theme} ${path} accessibility`,
      );
      if (path === "/features") {
        await page.locator('[data-feature-profile="nextjs"]').click();
        await page.locator(".fw-feature-dialog[open]").waitFor();
        assert.deepEqual(
          await accessibilityViolations(),
          [],
          `${theme} feature profile accessibility`,
        );
        await page.locator(".fw-feature-dialog").press("Escape");
        await page.locator("[data-tool-picker-trigger]").click();
        assert.deepEqual(
          await accessibilityViolations(),
          [],
          `${theme} tool picker accessibility`,
        );
        await page.locator("#fw-tool-picker").press("Escape");
      }
    }
    for (const view of ["http", "framework", "streaming"]) {
      await navigate(`${server.url}/?view=${view}`);
      const selects = page.locator("select:visible");
      assert.equal(await selects.count(), view === "streaming" ? 1 : 2);
      for (const select of await selects.all()) {
        const style = await select.evaluate((element) => {
          const css = getComputedStyle(element);
          return {
            appearance: css.appearance,
            inset: css.backgroundPosition,
            padding: parseFloat(css.paddingRight),
            image: css.backgroundImage,
          };
        });
        assert.equal(style.appearance, "none");
        assert.ok(style.inset.includes("12px"));
        assert.ok(style.padding >= 34);
        assert.ok(style.image.includes("svg"));
      }
    }
  }
  await page.setViewportSize({ width: 320, height: 740 });
  for (const path of ["/blog", postPath]) {
    await page.goto(server.url + path);
    assert.equal(
      await page.evaluate(() => document.documentElement.scrollWidth),
      320,
    );
  }
  checks.push("blog index and article fit a 320px viewport");
  await page.setViewportSize({ width: 375, height: 812 });
  await navigate(`${server.url}/features`);
  await page.addScriptTag({ content: axeSource });
  assert.deepEqual(
    await accessibilityViolations(),
    [],
    "mobile features accessibility",
  );
  const mobileSelect = page.locator("select:visible");
  assert.equal(await mobileSelect.count(), 1);
  assert.ok(
    await mobileSelect.evaluate(
      (element) => parseFloat(getComputedStyle(element).paddingRight) >= 34,
    ),
  );
  await mobileSelect.selectOption("metadata");
  assert.match(page.url(), /group=metadata/);
  checks.push(
    "public pages pass WCAG A/AA automated checks in both themes; all analysis and mobile selects retain inset arrows",
  );
  assert.deepEqual(errors, []);
  await writeFile(
    join(siteRoot, "test-results/browser.json"),
    JSON.stringify({ checks, errors }, null, 2),
  );
  console.log(
    `Passed ${checks.length} browser scenarios, exports, URL state, About, and reduced motion.`,
  );
  await context.close();
} catch (error) {
  if (page && !page.isClosed()) {
    await writeFile(
      join(siteRoot, "test-results/failure.json"),
      JSON.stringify(
        {
          url: page.url(),
          checks,
          errors,
          error: error instanceof Error ? error.message : String(error),
          rendering: await page
            .locator('[data-view="rendering"]')
            .evaluateAll((nodes) =>
              nodes.map((node) => ({
                html: node.outerHTML,
                rect: node.getBoundingClientRect().toJSON(),
                display: getComputedStyle(node).display,
                visibility: getComputedStyle(node).visibility,
              })),
            ),
        },
        null,
        2,
      ),
    );
    try {
      await page.screenshot({
        path: join(siteRoot, "test-results/failure.png"),
        fullPage: true,
        timeout: 5000,
      });
    } catch {
      /* A rendering failure must not hide the original test error. */
    }
  }
  throw error;
} finally {
  await browser.close();
  await server.close();
}
