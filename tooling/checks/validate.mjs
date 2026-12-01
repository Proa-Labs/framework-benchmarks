import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import suites from "../../benchmarks/suites.json" with { type: "json" };
import { capturedRenderingContract } from "../capture/rendering-contract.mjs";
import { verifyRenderingShardEvidence } from "../capture/rendering-shards.mjs";
import { verifyRetainedSource } from "../capture/retained-source.mjs";

export async function validateCapture(id, path, root) {
  const suite = suites[id];
  assert.ok(suite, `Unknown suite: ${id}`);
  const result = JSON.parse(
    await readFile(
      path ?? join(root, suite.directory, "results/latest.json"),
      "utf8",
    ),
  );
  let renderingContract;
  if (id === "rendering") {
    const { validateCanonicalResult } = await import(
      "../../benchmarks/rendering/canonical/report.mjs"
    );
    renderingContract = capturedRenderingContract(root, result);
    validateCanonicalResult(
      result,
      renderingContract.roster,
      renderingContract.workloads,
    );
  } else {
    const { validateResult } = await import(
      new URL(`../../${suite.report}`, import.meta.url)
    );
    validateResult(result, true);
  }
  const directory = join(root, suite.directory, "results");
  verifyRetainedSource(directory, result);
  if (renderingContract)
    verifyRenderingShardEvidence(result, directory, renderingContract);
  return result;
}
