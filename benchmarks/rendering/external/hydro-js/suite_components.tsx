import { h } from "hydro-js";
import {
  formatCurrency,
  formatDate,
  formatDateTime,
  formatPercent,
  formatPrice,
  formatRating,
  formatTotal,
  rowClass,
  starClasses,
  starPath,
  statusClass,
} from "./helpers.mjs";

interface Card {
  dataCardId: string;
  title: string;
  features: string[];
}
interface Section {
  dataSection: string;
  title: string;
  cards: Card[];
}
interface Row {
  id: number;
  name: string;
  email: string;
  status: string;
  amountCents: number;
  taxCents: number;
  createdUnix: number;
  updatedUnix: number;
  scoreBps: number;
  country: string;
  tags: string[];
}
interface Product {
  id: number;
  name: string;
  category: string;
  ratingTenths: number;
  reviewCount: number;
  priceCents: number;
}

function CardView({ card }: { card: Card }) {
  return (
    <article class="card" data-card-id={card.dataCardId}>
      <div class="card-header">
        <img src="/images/benchmark.png" alt="Benchmark chart" class="card-image" />
      </div>
      <div class="card-body">
        <h3 class="card-title">{card.title}</h3>
        <p class="card-description">
          Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.
        </p>
        <ul class="feature-list">
          {card.features.map((feature) => (
            <li class="feature-item">{feature}</li>
          ))}
        </ul>
        <button class="btn-primary" type="button">View Details</button>
      </div>
    </article>
  );
}

export function renderCards(sections: Section[]) {
  return (
    <html lang="en">
      <head>
        <title>SSR Benchmark Page</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </head>
      <body>
        <header class="hero-section">
          <h1 class="title">SSR Framework Benchmark</h1>
          <p class="subtitle">Comparing Proa, Leptos, Dioxus, and Yew</p>
        </header>
        <main class="main-content">
          {sections.map((section) => (
            <section class="card-section" data-section={section.dataSection}>
              <h2 class="section-title">{section.title}</h2>
              <div class="card-grid">
                {section.cards.map((card) => (
                  <CardView card={card} />
                ))}
              </div>
            </section>
          ))}
        </main>
        <footer class="footer">
          <p>Rendered by the SSR benchmark fixture</p>
        </footer>
      </body>
    </html>
  );
}

function TableRow({ row, index }: { row: Row; index: number }) {
  return (
    <tr class={rowClass(index)} data-row-id={row.id}>
      <td class="px-3 py-2 font-mono text-gray-500">{row.id}</td>
      <td class="px-3 py-2">{row.name}</td>
      <td class="px-3 py-2 text-blue-700">{row.email}</td>
      <td class="px-3 py-2">
        <span class={statusClass(row.status)}>{row.status}</span>
      </td>
      <td class="px-3 py-2 text-right font-mono">{formatCurrency(row.amountCents)}</td>
      <td class="px-3 py-2 text-right font-mono text-gray-500">{formatCurrency(row.taxCents)}</td>
      <td class="px-3 py-2 text-right font-mono font-semibold">{formatTotal(row)}</td>
      <td class="px-3 py-2 text-gray-600">{formatDate(row.createdUnix)}</td>
      <td class="px-3 py-2 text-gray-600">{formatDateTime(row.updatedUnix)}</td>
      <td class="px-3 py-2 text-right font-mono">{formatPercent(row.scoreBps)}</td>
      <td class="px-3 py-2">{row.country}</td>
      <td class="px-3 py-2">
        {row.tags.map((tag) => (
          <span class="inline-block px-2 py-0.5 mr-1 rounded text-xs bg-blue-50 text-blue-700 border border-blue-200">
            {tag}
          </span>
        ))}
      </td>
    </tr>
  );
}

export function renderTable(rows: Row[]) {
  return (
    <html lang="en">
      <head>
        <title>Customer Data Table</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </head>
      <body class="bg-gray-50 text-gray-900">
        <header class="px-6 py-4 border-b">
          <h1 class="text-xl font-semibold">Customer Accounts</h1>
          <p class="text-sm text-gray-600">Live revenue and account status across all regions.</p>
        </header>
        <main class="p-6">
          <table class="min-w-full text-sm border-collapse">
            <thead class="bg-gray-100">
              <tr>
                <th class="px-3 py-2 text-left">ID</th>
                <th class="px-3 py-2 text-left">Name</th>
                <th class="px-3 py-2 text-left">Email</th>
                <th class="px-3 py-2 text-left">Status</th>
                <th class="px-3 py-2 text-right">Amount</th>
                <th class="px-3 py-2 text-right">Tax</th>
                <th class="px-3 py-2 text-right">Total</th>
                <th class="px-3 py-2 text-left">Created</th>
                <th class="px-3 py-2 text-left">Updated</th>
                <th class="px-3 py-2 text-right">Score</th>
                <th class="px-3 py-2 text-left">Country</th>
                <th class="px-3 py-2 text-left">Tags</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row, index) => (
                <TableRow row={row} index={index} />
              ))}
            </tbody>
          </table>
        </main>
      </body>
    </html>
  );
}

function RatingStars({ ratingTenths }: { ratingTenths: number }) {
  return (
    <div class="flex">
      {starClasses(ratingTenths).map((starClass) => (
        <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true" class={starClass}>
          <path d={starPath()} />
        </svg>
      ))}
    </div>
  );
}

function ProductCard({ product }: { product: Product }) {
  return (
    <a
      href={`/products/${product.id}`}
      class="group flex flex-col rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:shadow-md"
    >
      <div class="mb-4 flex h-32 items-center justify-center rounded-lg bg-slate-100 text-3xl font-bold text-slate-300">
        {product.category}
      </div>
      <p class="text-xs font-medium uppercase tracking-wide text-slate-400">{product.category}</p>
      <h3 class="mt-1 text-sm font-semibold text-slate-900 group-hover:text-indigo-600">{product.name}</h3>
      <div class="mt-2 flex items-center gap-1">
        <RatingStars ratingTenths={product.ratingTenths} />
        <span class="text-xs text-slate-500">
          {`${formatRating(product.ratingTenths)} (${product.reviewCount})`}
        </span>
      </div>
      <p class="mt-3 text-lg font-bold">{formatPrice(product.priceCents)}</p>
    </a>
  );
}

export function renderProducts(products: Product[]) {
  return (
    <main class="mx-auto w-full max-w-6xl px-4 py-10">
      <h1 class="text-2xl font-bold tracking-tight">All products</h1>
      <div class="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
        {products.map((product) => (
          <ProductCard product={product} />
        ))}
      </div>
    </main>
  );
}
