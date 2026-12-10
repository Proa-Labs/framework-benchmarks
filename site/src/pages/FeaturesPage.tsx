import type { Capability, Feature, FeatureRow } from "../../feature-schema.ts";
import { required } from "../../required.ts";

interface FeatureSettings {
  group: string;
  display: string;
  sort: string;
  order: string;
  tools: string[] | null;
  types: string[];
}
interface Selection {
  row?: string;
  feature?: string;
  status?: Capability["status"];
  definition?: boolean;
}

import { useLocation } from "@tanstack/react-router";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import evidence from "../../.generated/features.json";
import {
  featureGroups,
  features,
  supportStates,
} from "../../feature-schema.ts";
import { brandStyle } from "../brand-colors.ts";
import { Footer } from "../components/Footer.tsx";
import { Header } from "../components/Header.tsx";
import { Logo } from "../components/Logo.tsx";
import { readToolSelection } from "../feature-selection.ts";
import {
  type CoverageInput,
  SUPPORTED_STATES,
  sortCoverageRows,
  summarizeCapabilities,
} from "../feature-summary.ts";
import {
  ALL_GROUPS,
  matchesGroups,
  normalizeGroups,
  TOOL_GROUPS,
} from "../filters.ts";

const defaults = {
  group: "all",
  display: "overview",
  sort: "support",
  order: "desc",
  tools: null,
  types: [...ALL_GROUPS],
};
const categories = [{ id: "all", label: "All features" }, ...featureGroups];
const updatedDateLabel = new Intl.DateTimeFormat("en-US", {
  year: "numeric",
  month: "short",
  day: "numeric",
  timeZone: "UTC",
}).format(new Date(evidence.updatedOn));
const count = (group: string) =>
  features.filter((feature) => group === "all" || feature.group === group)
    .length;
const colorStyle = (color: string) =>
  Object.fromEntries(
    brandStyle(color)
      .split(";")
      .map((entry) => {
        const separator = entry.indexOf(":");
        return [entry.slice(0, separator), entry.slice(separator + 1)];
      }),
  );
const statusLabel = (capability: Capability) =>
  capability.status === "partial"
    ? capability.label
    : supportStates[capability.status].label;

function readSettings(search: string): FeatureSettings {
  const params = new URLSearchParams(search);
  const requested =
    params.get("group") === "application" ? "routing" : params.get("group");
  const tools = readToolSelection(params, evidence.rows);
  const sort = ["tool", "support", "supported"].includes(
    params.get("sort") ?? "",
  )
    ? required(params.get("sort"))
    : "support";
  return {
    group: categories.some((group) => group.id === requested)
      ? required(requested)
      : "all",
    display: params.get("display") === "matrix" ? "matrix" : "overview",
    sort,
    order: ["asc", "desc"].includes(params.get("order") ?? "")
      ? required(params.get("order"))
      : sort === "tool"
        ? "asc"
        : "desc",
    tools: tools === null ? null : [...tools],
    types: params.has("types")
      ? normalizeGroups(required(params.get("types")).split(","))
      : defaults.types,
  };
}
function writeSettings(settings: FeatureSettings) {
  const url = new URL(location.href);
  url.searchParams.set("group", settings.group);
  url.searchParams.set("display", settings.display);
  for (const key of ["sort", "order", "tools", "types", "q"])
    url.searchParams.delete(key);
  if (settings.sort !== "support" || settings.order !== "desc") {
    url.searchParams.set("sort", settings.sort);
    url.searchParams.set("order", settings.order);
  }
  if (settings.tools !== null)
    url.searchParams.set("tools", [...settings.tools].sort().join(","));
  if (settings.types.length !== defaults.types.length)
    url.searchParams.set("types", settings.types.join(","));
  history.replaceState(history.state, "", url);
}

function CloseIcon() {
  return (
    <svg
      viewBox="0 0 20 20"
      width="18"
      height="18"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      aria-hidden="true"
    >
      <path d="m5 5 10 10M15 5 5 15" />
    </svg>
  );
}
function Chevron() {
  return (
    <svg
      viewBox="0 0 16 16"
      width="14"
      height="14"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      aria-hidden="true"
    >
      <path d="m5 6 3 3 3-3" />
    </svg>
  );
}

function FeatureDefinition({ feature }: { feature: Feature }) {
  return (
    <>
      {feature.definition}
      {feature.examples && (
        <span className="mt-2 flex flex-wrap gap-x-3 gap-y-1">
          {feature.examples.map(({ label, url }) => (
            <a
              key={url}
              href={url}
              target="_blank"
              rel="noreferrer"
              className="underline underline-offset-2"
            >
              {label} ↗
            </a>
          ))}
        </span>
      )}
    </>
  );
}

function CapabilityDetail({
  row,
  feature,
  expanded = false,
}: {
  row: FeatureRow;
  feature: Feature;
  expanded?: boolean;
}) {
  const capability = row.capabilities[feature.id];
  const status = supportStates[capability.status];
  const assessment = capability.assessment;
  return (
    <details className="fw-feature-detail" open={expanded || undefined}>
      <summary>
        <span className="fw-feature-detail-name">{feature.label}</span>
        <span
          className="fw-feature-detail-status"
          data-support={capability.status}
        >
          {status.symbol} {statusLabel(capability)}
        </span>
        <Chevron />
      </summary>
      <div className="fw-feature-evidence">
        {capability.label && capability.status !== "partial" && (
          <span className="fw-feature-evidence-label">{capability.label}</span>
        )}
        <p>{capability.note}</p>
        {assessment && (
          <aside className="fw-api-assessment">
            <h4>Design assessment</h4>
            <p>{assessment.summary}</p>
            <h5>Strengths</h5>
            <ul>
              {assessment.strengths.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
            <h5>Tradeoffs &amp; review gaps</h5>
            <ul>
              {assessment.tradeoffs.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
            <small>
              Based on linked documentation; hands-on ergonomics have not been
              rated.
            </small>
          </aside>
        )}
        <div className="fw-feature-evidence-footer">
          <details
            className="fw-feature-definition"
            open={expanded && Boolean(feature.examples?.length)}
          >
            <summary>What we compare</summary>
            <p>
              <FeatureDefinition feature={feature} />
            </p>
          </details>
          {capability.url && (
            <a href={capability.url} target="_blank" rel="noreferrer">
              Source ↗
            </a>
          )}
        </div>
      </div>
    </details>
  );
}

function FeatureDialog({
  selection,
  group,
  onClose,
  rows = evidence.rows as FeatureRow[],
}: {
  selection: Selection | null;
  group: string;
  onClose: () => void;
  rows?: FeatureRow[];
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const [category, setCategory] = useState("rendering");
  useLayoutEffect(() => {
    if (!selection) return;
    setCategory(group === "all" ? featureGroups[0].id : group);
    dialog.current?.showModal();
    if (panel.current) panel.current.scrollTop = 0;
  }, [selection, group]);
  const row = rows.find((row) => row.id === selection?.row);
  const feature = features.find((feature) => feature.id === selection?.feature);
  const summary = row && summarizeCapabilities(row);
  const selected =
    row && selection?.status
      ? features.filter(
          (feature) =>
            (group === "all" || feature.group === group) &&
            row.capabilities[feature.id].status === selection?.status,
        )
      : [];
  const title = selection?.definition
    ? feature?.label
    : row
      ? `${row.label}${selection?.status ? ` · ${supportStates[selection?.status].label}` : ""}`
      : "";
  const close = () => dialog.current?.close();
  return (
    <dialog
      ref={dialog}
      className="fw-feature-dialog"
      aria-labelledby="feature-dialog-title"
      onClose={onClose}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          event.preventDefault();
          close();
        }
      }}
      onClick={(event) => {
        if (event.target !== dialog.current) return;
        const box = dialog.current?.getBoundingClientRect();
        if (
          event.clientX < box.left ||
          event.clientX > box.right ||
          event.clientY < box.top ||
          event.clientY > box.bottom
        )
          close();
      }}
    >
      <div className="fw-feature-dialog-heading">
        <h2 id="feature-dialog-title">
          {row && (
            <img
              className="fw-logo"
              data-logo={row.id}
              src={`/${row.logo}`}
              width="26"
              height="26"
              alt=""
            />
          )}
          {title}
        </h2>
        <button
          type="button"
          data-close-feature=""
          aria-label="Close feature details"
          onClick={close}
        >
          <CloseIcon />
        </button>
      </div>
      <div ref={panel} data-feature-detail="">
        {selection?.definition ? (
          <p className="fw-profile-findings">
            {feature && <FeatureDefinition feature={feature} />}
          </p>
        ) : (
          row && (
            <>
              <div className="fw-profile-intro">
                <p>
                  {selection?.status
                    ? `${selected.length} of ${summarizeCapabilities(row, group).total} capabilities. ${supportStates[selection?.status].description}`
                    : row.scope}
                </p>
                {!selection?.status && (
                  <span>
                    {feature
                      ? `Reviewed ${row.capabilities[feature.id].reviewedOn || row.reviewedOn}`
                      : `${required(summary).supported} supported · Updated ${row.updatedOn || row.reviewedOn}`}
                  </span>
                )}
              </div>
              {selection?.status ? (
                <div className="fw-profile-findings">
                  {selected.map((feature) => (
                    <CapabilityDetail
                      key={feature.id}
                      row={row}
                      feature={feature}
                    />
                  ))}
                </div>
              ) : feature ? (
                <div className="fw-profile-findings">
                  <CapabilityDetail row={row} feature={feature} expanded />
                </div>
              ) : (
                <div className="fw-profile-layout">
                  <nav
                    className="fw-profile-nav"
                    aria-label="Profile categories"
                  >
                    {featureGroups.map((entry) => (
                      <button
                        key={entry.id}
                        type="button"
                        data-profile-category={entry.id}
                        aria-pressed={category === entry.id}
                        onClick={() => {
                          setCategory(entry.id);
                          const capabilities =
                            panel.current?.querySelector<HTMLElement>(
                              ".fw-profile-capabilities",
                            );
                          if (capabilities) capabilities.scrollTop = 0;
                        }}
                      >
                        <span>{entry.label}</span>
                        <small>{count(entry.id)}</small>
                      </button>
                    ))}
                  </nav>
                  <section
                    className="fw-profile-capabilities"
                    aria-label="Category capabilities"
                  >
                    <h3 className="fw-profile-category-title">
                      {
                        featureGroups.find((entry) => entry.id === category)
                          ?.label
                      }
                    </h3>
                    {features
                      .filter((feature) => feature.group === category)
                      .map((feature) => (
                        <CapabilityDetail
                          key={feature.id}
                          row={row}
                          feature={feature}
                        />
                      ))}
                  </section>
                </div>
              )}
            </>
          )
        )}
      </div>
    </dialog>
  );
}

export function CoverageBar({
  row,
  group,
  onSelect,
}: {
  row: CoverageInput & { id?: string; label: string };
  group: string;
  onSelect: (selection: Selection) => void;
}) {
  const { counts, total } = summarizeCapabilities(row, group);
  const states = SUPPORTED_STATES.filter((status) => counts[status] > 0);
  const breakdown = states
    .map(
      (status) =>
        `${counts[status]} ${supportStates[status].label.toLowerCase()}`,
    )
    .join(", ");
  return (
    <button
      type="button"
      className="fw-coverage-open"
      aria-label={`${row.label}: ${breakdown || "no documented support"}. View all findings`}
      onClick={() => onSelect({ row: row.id })}
    >
      {states.map((status) => (
        <span
          key={status}
          data-coverage={status}
          style={{ "--coverage-width": `${(counts[status] / total) * 100}%` }}
          aria-hidden="true"
        >
          {counts[status] / total >= 0.075 && (
            <span className="fw-coverage-count">{counts[status]}</span>
          )}
        </span>
      ))}
    </button>
  );
}

export function FeaturesPage({
  rows = evidence.rows as FeatureRow[],
}: {
  rows?: FeatureRow[];
}) {
  const location = useLocation();
  const [settings, setSettings] = useState(() =>
    readSettings(location.searchStr),
  );
  const root = useRef<HTMLDivElement>(null);
  const previousSearch = useRef(location.searchStr);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState<string | null>(null);
  const [selection, setSelection] = useState<Selection | null>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const table = useRef<HTMLDivElement>(null);
  const { group, display, sort, order, tools, types } = settings;
  useLayoutEffect(() => {
    document.title = "Features · Frameworks";
    // useState already read the initial server URL. Do not render the entire
    // feature comparison a second time merely to mark hydration complete.
    if (previousSearch.current !== location.searchStr) {
      previousSearch.current = location.searchStr;
      setSettings(readSettings(location.searchStr));
    }
    if (root.current) root.current.dataset.appReady = "true";
  }, [location.searchStr]);
  useLayoutEffect(() => {
    if (pickerOpen) search.current?.focus();
  }, [pickerOpen]);
  useEffect(() => {
    if (!pickerOpen) return;
    const outside = (event: Event) => {
      if (
        !(event.target instanceof Element) ||
        !event.target.closest(".fw-tool-select")
      )
        setPickerOpen(false);
    };
    document.addEventListener("click", outside);
    document.addEventListener("focusin", outside);
    return () => {
      document.removeEventListener("click", outside);
      document.removeEventListener("focusin", outside);
    };
  }, [pickerOpen]);
  const change = (update: Partial<FeatureSettings>) => {
    const next = { ...settings, ...update };
    setSettings(next);
    writeSettings(next);
  };
  const selected = (row: FeatureRow) =>
    tools === null || tools.includes(row.id);
  const visible = (row: FeatureRow) =>
    matchesGroups(row, types) && selected(row);
  const searchTerm = query.trim().toLowerCase();
  const options = rows.filter(
    (row) =>
      matchesGroups(row, types) && row.label.toLowerCase().includes(searchTerm),
  );
  const toggleTool = (id: string) => {
    const current = tools ?? rows.map((row) => row.id);
    change({
      tools: current.includes(id)
        ? current.filter((value) => value !== id)
        : [...current, id],
    });
    search.current?.focus();
  };
  const openPicker = () => {
    setQuery("");
    setActive(null);
    setPickerOpen(true);
  };
  const closePicker = () => {
    setPickerOpen(false);
    trigger.current?.focus();
  };
  const category = featureGroups.find((entry) => entry.id === group);
  const sortBy = (key: string) =>
    change({
      sort: key,
      order:
        key === sort
          ? order === "asc"
            ? "desc"
            : "asc"
          : key === "tool"
            ? "asc"
            : "desc",
    });
  const selectGroup = (group: string) => {
    change({ group });
    if (table.current) table.current.scrollLeft = 0;
  };
  const selectedRows = rows.filter((row) => tools?.includes(row.id));
  const sortButton = (key: string, label: string) => (
    <button type="button" data-coverage-sort={key} onClick={() => sortBy(key)}>
      {label}{" "}
      <span data-sort-arrow="" aria-hidden="true">
        {key === sort ? (order === "asc" ? "↑" : "↓") : ""}
      </span>
    </button>
  );
  const sortAria = (key: string) =>
    sort === key ? (order === "asc" ? "ascending" : "descending") : "none";
  return (
    <div
      id="frameworks-explorer"
      className="fw-features-shell"
      ref={root}
      data-app-ready="false"
    >
      <Header active="features" />
      <section className="fw-intro" aria-labelledby="site-title">
        <h1 id="site-title">Features</h1>
      </section>
      <main className="fw-features" id="feature-comparison">
        <div className="fw-features-layout">
          <aside
            className="fw-feature-sidebar min-w-0"
            aria-label="Feature categories"
          >
            <label className="fw-feature-mobile-category">
              Category
              <select
                data-feature-mobile-category=""
                className="fw-native-select"
                value={group}
                onChange={(event) => selectGroup(event.target.value)}
              >
                {categories.map((entry) => (
                  <option key={entry.id} value={entry.id}>
                    {entry.label}
                  </option>
                ))}
              </select>
            </label>
            <fieldset className="fw-feature-groups flex flex-col">
              <legend>Categories</legend>
              {categories.map((entry) => (
                <button
                  key={entry.id}
                  type="button"
                  data-feature-group={entry.id}
                  aria-pressed={group === entry.id}
                  onClick={() => selectGroup(entry.id)}
                >
                  <span>{entry.label}</span>
                  <small>{count(entry.id)}</small>
                </button>
              ))}
            </fieldset>
          </aside>
          <section
            className="fw-feature-results min-w-0"
            aria-labelledby="feature-category-title"
          >
            <div className="fw-features-controls">
              <div className="fw-feature-heading flex items-center">
                <h2 id="feature-category-title" data-feature-category-title="">
                  {category?.label || "All features"}
                </h2>
                <details className="fw-feature-category-info">
                  <summary aria-label="About this feature category">ⓘ</summary>
                  <p data-feature-category-description="">
                    {category?.description ||
                      "Counts depend on the capability list, not API quality. Select a category for a focused comparison, or a finding for its source and limitations."}
                  </p>
                </details>
              </div>
              <div className="fw-tool-select">
                <button
                  ref={trigger}
                  type="button"
                  className="fw-tool-select-trigger"
                  data-tool-picker-trigger=""
                  aria-expanded={pickerOpen}
                  aria-controls="fw-tool-picker"
                  aria-haspopup="dialog"
                  onClick={() => (pickerOpen ? closePicker() : openPicker())}
                >
                  <svg
                    viewBox="0 0 20 20"
                    width="15"
                    height="15"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    aria-hidden="true"
                  >
                    <path d="M3 5h14M5 10h10M8 15h4" />
                  </svg>
                  <span>Tools</span>
                  <span
                    className="fw-tool-select-count"
                    data-tool-picker-count=""
                  >
                    {tools === null ? "All" : tools.length}
                  </span>
                  <Chevron />
                </button>
                <div
                  id="fw-tool-picker"
                  className="fw-tool-picker"
                  role="dialog"
                  aria-label="Filter tools"
                  hidden={!pickerOpen}
                  onKeyDown={(event) => {
                    if (event.key === "Escape") {
                      event.preventDefault();
                      event.stopPropagation();
                      closePicker();
                    }
                  }}
                >
                  <label className="fw-tool-search">
                    <svg
                      viewBox="0 0 20 20"
                      width="15"
                      height="15"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      aria-hidden="true"
                    >
                      <circle cx="8.5" cy="8.5" r="5.5" />
                      <path d="m13 13 4 4" />
                    </svg>
                    <input
                      ref={search}
                      type="search"
                      role="combobox"
                      data-tool-search=""
                      aria-label="Search tools"
                      aria-autocomplete="list"
                      aria-expanded={pickerOpen}
                      aria-controls="fw-tool-options"
                      aria-activedescendant={
                        active ? `tool-option-${active}` : undefined
                      }
                      placeholder="Search tools…"
                      autoComplete="off"
                      value={query}
                      onChange={(event) => {
                        setQuery(event.target.value);
                        setActive(null);
                      }}
                      onKeyDown={(event) => {
                        const index = options.findIndex(
                          (row) => row.id === active,
                        );
                        if (
                          ["ArrowDown", "ArrowUp", "Home", "End"].includes(
                            event.key,
                          ) &&
                          options.length
                        ) {
                          event.preventDefault();
                          const next =
                            event.key === "Home"
                              ? 0
                              : event.key === "End"
                                ? options.length - 1
                                : event.key === "ArrowDown"
                                  ? (index + 1) % options.length
                                  : (index <= 0 ? options.length : index) - 1;
                          setActive(options[next].id);
                          document
                            .getElementById(`tool-option-${options[next].id}`)
                            ?.scrollIntoView({ block: "nearest" });
                        }
                        if (event.key === "Enter" && index >= 0) {
                          event.preventDefault();
                          toggleTool(options[index].id);
                        }
                      }}
                    />
                  </label>
                  <fieldset
                    className="fw-tool-types"
                    aria-label="Project types"
                  >
                    {TOOL_GROUPS.map((type) => (
                      <label key={type.id}>
                        <input
                          type="checkbox"
                          data-feature-type={type.id}
                          checked={types.includes(type.id)}
                          onChange={(event) => {
                            change({
                              types: event.target.checked
                                ? [...types, type.id]
                                : types.filter((id) => id !== type.id),
                            });
                            setActive(null);
                          }}
                        />{" "}
                        {type.label}
                      </label>
                    ))}
                  </fieldset>
                  <div className="fw-tool-picker-actions">
                    <button
                      type="button"
                      data-tool-select-all=""
                      onClick={() => {
                        change({ tools: null });
                        search.current?.focus();
                      }}
                    >
                      All tools
                    </button>
                    <button
                      type="button"
                      data-tool-select-none=""
                      onClick={() => {
                        change({ tools: [] });
                        search.current?.focus();
                      }}
                    >
                      Clear
                    </button>
                  </div>
                  <div
                    id="fw-tool-options"
                    role="listbox"
                    aria-label="Tools"
                    aria-multiselectable="true"
                  >
                    {options.map((row) => (
                      <button
                        key={row.id}
                        type="button"
                        role="option"
                        id={`tool-option-${row.id}`}
                        data-tool-option={row.id}
                        data-active={active === row.id ? "" : undefined}
                        aria-selected={selected(row)}
                        tabIndex={-1}
                        onClick={() => toggleTool(row.id)}
                      >
                        <span className="fw-tool-check" aria-hidden="true">
                          ✓
                        </span>
                        <Logo row={row} size={17} />
                        <span>
                          {row.label}
                          <small>{row.kind}</small>
                        </span>
                      </button>
                    ))}
                  </div>
                  <p
                    className="fw-tool-no-match"
                    data-tool-no-match=""
                    hidden={options.length > 0}
                  >
                    No matching tools.
                  </p>
                  <div className="fw-tool-picker-footer">
                    <span data-tool-selection-status="" role="status">
                      {tools === null
                        ? "All tools selected"
                        : `${tools.length} selected`}
                    </span>
                    <button
                      type="button"
                      data-tool-picker-done=""
                      onClick={closePicker}
                    >
                      Done
                    </button>
                  </div>
                </div>
              </div>
            </div>
            <div className="fw-feature-selection" hidden={tools === null}>
              <div data-tool-chips="" className="fw-tool-chips">
                {selectedRows.slice(0, 4).map((row) => (
                  <button
                    key={row.id}
                    type="button"
                    className="fw-tool-chip"
                    data-tool-remove={row.id}
                    aria-label={`Remove ${row.label}`}
                    onClick={() => {
                      change({
                        tools: required(tools).filter((id) => id !== row.id),
                      });
                      trigger.current?.focus();
                    }}
                  >
                    {row.label}
                    <span aria-hidden="true">×</span>
                  </button>
                ))}
                {selectedRows.length > 4 && (
                  <button
                    type="button"
                    className="fw-tool-chip"
                    data-tool-show-more=""
                    onClick={openPicker}
                  >
                    +{selectedRows.length - 4} more
                  </button>
                )}
                {tools?.length === 0 && (
                  <span className="fw-feature-selection-label">
                    No tools selected
                  </span>
                )}
              </div>
            </div>
            <span className="sr-only" data-feature-count="" role="status">
              {rows.filter(visible).length} tools
            </span>
            <div className="fw-feature-display-controls flex items-center justify-between">
              <fieldset
                className="fw-feature-display"
                aria-label="Comparison display"
              >
                {["overview", "matrix"].map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    data-feature-display={mode}
                    aria-pressed={display === mode}
                    onClick={() => change({ display: mode })}
                  >
                    {mode === "overview" ? "Overview" : "Matrix"}
                  </button>
                ))}
              </fieldset>
            </div>
            {display === "overview" && (
              <section
                className="fw-feature-overview"
                data-feature-overview=""
                aria-label="Capability coverage overview"
                hidden={display !== "overview"}
              >
                <p className="fw-feature-summary-note">
                  Bar length shows supported features. Select a bar for
                  evidence.
                </p>
                <div className="fw-coverage-key">
                  {SUPPORTED_STATES.map((status) => (
                    <span key={status}>
                      <i data-coverage={status} aria-hidden="true" />
                      {supportStates[status].label}
                    </span>
                  ))}
                </div>
                <table
                  className="fw-coverage-table"
                  aria-label="Capability coverage counts"
                >
                  <thead>
                    <tr className="fw-coverage-head">
                      <th scope="col" aria-sort={sortAria("tool")}>
                        {sortButton("tool", "Tool")}
                      </th>
                      <th scope="col" aria-sort={sortAria("support")}>
                        {sortButton("support", "Support breakdown")}
                      </th>
                      <th scope="col" aria-sort={sortAria("supported")}>
                        <span className="fw-coverage-heading">
                          {sortButton("supported", "Supported")}
                          <span className="fw-coverage-help">
                            <button
                              type="button"
                              aria-label="What counts as supported?"
                              aria-describedby="supported-definition"
                            >
                              ⓘ
                            </button>
                            <span role="tooltip" id="supported-definition">
                              Built-in + official packages + third-party
                              packages. Qualified and planned features are
                              excluded. The total follows the selected category.
                            </span>
                          </span>
                        </span>
                      </th>
                    </tr>
                  </thead>
                  <tbody data-feature-summary-rows="">
                    {sortCoverageRows(rows, group, sort, order).map((row) => {
                      const summary = summarizeCapabilities(row, group);
                      return (
                        <tr
                          key={row.id}
                          className="fw-coverage-row"
                          data-feature-summary-row={row.id}
                          hidden={!visible(row)}
                          style={colorStyle(row.color)}
                        >
                          <td>
                            <button
                              type="button"
                              className="fw-coverage-project"
                              data-feature-profile={row.id}
                              onClick={() => setSelection({ row: row.id })}
                            >
                              <Logo row={row} />
                              {row.label}
                            </button>
                          </td>
                          <td
                            className="fw-coverage-bar"
                            data-coverage-group={group}
                            data-feature-summary-bar={row.id}
                          >
                            <CoverageBar
                              row={row}
                              group={group}
                              onSelect={setSelection}
                            />
                          </td>
                          <td
                            className="fw-coverage-total"
                            data-feature-summary-total={row.id}
                          >
                            {required(summary).supported}
                            <small> / {summary.total}</small>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </section>
            )}
            {display === "matrix" && (
              <>
                {/* biome-ignore-start lint/a11y/noNoninteractiveTabindex: The scroll region needs keyboard focus so arrow keys can scroll the wide matrix. */}
                <section
                  ref={table}
                  className="fw-feature-table-scroll"
                  hidden={display !== "matrix"}
                  aria-label="Scrollable capability comparison"
                  tabIndex={0}
                >
                  <table className="fw-feature-table">
                    <caption className="sr-only">
                      Framework capability comparison. Cells open documentation
                      notes. No overall feature score is assigned.
                    </caption>
                    <thead>
                      <tr>
                        <th scope="col">Tool</th>
                        {features
                          .filter(
                            (feature) =>
                              group === "all" || feature.group === group,
                          )
                          .map((feature) => (
                            <th
                              key={feature.id}
                              scope="col"
                              data-feature-column={feature.id}
                              data-feature-category={feature.group}
                              hidden={
                                group !== "all" && feature.group !== group
                              }
                            >
                              <button
                                type="button"
                                data-feature-definition={feature.id}
                                onClick={() =>
                                  setSelection({
                                    feature: feature.id,
                                    definition: true,
                                  })
                                }
                              >
                                {feature.label}{" "}
                                <span aria-hidden="true">ⓘ</span>
                              </button>
                            </th>
                          ))}
                      </tr>
                    </thead>
                    <tbody>
                      {rows.filter(visible).map((row) => (
                        <tr
                          key={row.id}
                          data-feature-row={row.id}
                          data-feature-kind={row.kind}
                          data-feature-name={row.label.toLowerCase()}
                          hidden={!visible(row)}
                        >
                          <th scope="row">
                            <button
                              type="button"
                              className="fw-feature-project"
                              data-feature-profile={row.id}
                              aria-label={`${row.label}, ${row.kind}. View profile`}
                              onClick={() => setSelection({ row: row.id })}
                            >
                              <Logo row={row} />
                              <span>{row.label}</span>
                            </button>
                          </th>
                          {features
                            .filter(
                              (feature) =>
                                group === "all" || feature.group === group,
                            )
                            .map((feature) => {
                              const capability = row.capabilities[feature.id],
                                state = supportStates[capability.status];
                              return (
                                <td
                                  key={feature.id}
                                  data-feature-column={feature.id}
                                  data-feature-category={feature.group}
                                  hidden={
                                    group !== "all" && feature.group !== group
                                  }
                                >
                                  <button
                                    type="button"
                                    data-feature-cell={`${row.id}/${feature.id}`}
                                    data-support={capability.status}
                                    aria-label={`${row.label}: ${feature.label}, ${statusLabel(capability)}. View evidence`}
                                    onClick={() =>
                                      setSelection({
                                        row: row.id,
                                        feature: feature.id,
                                      })
                                    }
                                  >
                                    <span>
                                      <b aria-hidden="true">{state.symbol}</b>{" "}
                                      {statusLabel(capability)}
                                    </span>
                                    {capability.label &&
                                      capability.status !== "partial" && (
                                        <small>{capability.label}</small>
                                      )}
                                  </button>
                                </td>
                              );
                            })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </section>
                {/* biome-ignore-end lint/a11y/noNoninteractiveTabindex: End keyboard-scrollable matrix region. */}
              </>
            )}
            <p
              className="fw-feature-empty"
              data-feature-empty=""
              hidden={rows.some(visible)}
            >
              No tools selected. Open Tools to change the filters.
            </p>
            <div className="fw-feature-review-bar">
              <span>
                Updated{" "}
                <time dateTime={evidence.updatedOn}>{updatedDateLabel}</time>
              </span>
              <details className="fw-feature-key">
                <summary>Support key</summary>
                <section
                  className="fw-feature-legend"
                  aria-label="Support legend"
                >
                  {Object.entries(supportStates).map(([status, state]) => (
                    <div key={status} data-support={status}>
                      <span>
                        <b aria-hidden="true">{state.symbol}</b> {state.label}
                      </span>
                      <p>{state.description}</p>
                    </div>
                  ))}
                </section>
              </details>
              <a href="/data/features.json" download>
                Evidence JSON ↗
              </a>
            </div>
          </section>
        </div>
        <details className="fw-feature-method">
          <summary>How this comparison works</summary>
          <p>
            Evidence updated {updatedDateLabel}. Each finding names its API
            boundary and source; individual review dates and version scopes
            appear in the details. Feature reviews can use newer versions than
            the separately retained benchmark captures.
          </p>
          <p>
            Overview bars show supported capabilities, grouped by built-in,
            official package and third-party package. Each capability uses the
            same width; unfilled space is excluded from the count. Category and
            tool filters apply to both views. Qualified, planned, not
            established and outside-scope findings remain in the matrix and each
            tool’s profile. No weights or quality score are assigned.
          </p>
          <p>
            “Not established” means the reviewed sources do not establish the
            defined behavior; it is inconclusive and does not prove absence.
            “Outside scope” means the reviewed core delegates that
            responsibility. Built-in establishes ownership, not API quality:
            read the evidence for limitations and composition or override
            behavior.
          </p>
          <dl>
            {features
              .filter((feature) => group === "all" || feature.group === group)
              .map((feature) => (
                <div key={feature.id}>
                  <dt>{feature.label}</dt>
                  <dd>
                    <FeatureDefinition feature={feature} />
                  </dd>
                </div>
              ))}
          </dl>
          <a
            href="https://github.com/Proa-Labs/framework-benchmarks/issues/new"
            target="_blank"
            rel="noreferrer"
          >
            Propose a feature or correction ↗
          </a>
        </details>
        <FeatureDialog
          rows={rows}
          selection={selection}
          group={group}
          onClose={() => setSelection(null)}
        />
      </main>
      <Footer />
    </div>
  );
}
