// Hydro.js canonical adapter. The TSX components are lowered to Hydro's
// classic h() factory with Bun's transpiler, then compiled ahead of the timed
// loop with hydro-js-integrations' SSR compiler into a DOM-free string
// renderer; each timed call returns a fresh owned string.

import { readFileSync, writeFileSync } from "node:fs";
import { compileSSR } from "hydro-js-integrations/compiler";
import { runStringAdapter } from "../../../../tooling/adapters/string-adapter.mjs";
import {
  buildCardSections,
  buildProducts,
  buildTableRows,
} from "../shared/suite_data.mjs";

const transpiler = new Bun.Transpiler({
  loader: "tsx",
  tsconfig: {
    compilerOptions: { jsx: "react", jsxFactory: "h", jsxFragmentFactory: "h" },
  },
});
const compiled = new URL("./suite_components.compiled.mjs", import.meta.url);
writeFileSync(
  compiled,
  compileSSR(
    transpiler.transformSync(
      readFileSync(new URL("./suite_components.tsx", import.meta.url), "utf8"),
    ),
    {
      entries: ["renderCards", "renderTable", "renderProducts"],
      filename: "suite_components.tsx",
      dataHelpers: {
        "./helpers.mjs": [
          "formatCurrency",
          "formatDate",
          "formatDateTime",
          "formatPercent",
          "formatPrice",
          "formatRating",
          "formatTotal",
          "rowClass",
          "starClasses",
          "starPath",
          "statusClass",
        ],
      },
    },
  ),
);
const { renderCards, renderTable, renderProducts } = await import(
  compiled.href
);

const sections = buildCardSections();
const rows = buildTableRows();
const products = buildProducts();

const renderers = {
  cards: () => renderCards(sections),
  table: () => renderTable(rows),
  products: () => renderProducts(products),
};

runStringAdapter({
  id: "hydro-js",
  label: "Hydro.js",
  language: "JavaScript",
  allocationPolicy: "compiled hydro-js-integrations SSR; fresh owned string",
  render(workload) {
    const render = renderers[workload];
    if (!render) throw new Error(`Unsupported Hydro.js workload: ${workload}`);
    return render();
  },
});
