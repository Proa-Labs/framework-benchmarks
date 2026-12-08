// Pure data helpers the compiled renderer may call. The Hydro SSR compiler
// accepts only allowlisted imports, so arithmetic and lookups live here.

import {
  STAR_PATH,
  STATUS_CLASSES,
  formatCurrency,
} from "../shared/suite_data.mjs";

export {
  formatCurrency,
  formatDate,
  formatDateTime,
  formatPercent,
  formatPrice,
  formatRating,
} from "../shared/suite_data.mjs";

export function rowClass(index) {
  return index % 2 === 0 ? "bg-white" : "bg-gray-50";
}

export function statusClass(status) {
  return STATUS_CLASSES[status];
}

export function formatTotal(row) {
  return formatCurrency(row.amountCents + row.taxCents);
}

const FILLED_STAR = "h-4 w-4 text-amber-400";
const EMPTY_STAR = "h-4 w-4 text-slate-200";
const STAR_CLASSES = Array.from({ length: 6 }, (_, filled) =>
  Array.from({ length: 5 }, (_, index) =>
    index < filled ? FILLED_STAR : EMPTY_STAR,
  ),
);

export function starClasses(ratingTenths) {
  return STAR_CLASSES[Math.floor((ratingTenths + 5) / 10)];
}

export function starPath() {
  return STAR_PATH;
}
