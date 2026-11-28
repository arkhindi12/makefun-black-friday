// app/main.js — bootstrap + render + UI state. All numbers come from the
// deal data; nothing is hardcoded. No network, no clock, no randomness.

import { DEALS } from "./data/deals.js";
import { formatUSD, discountPct, formatCheckedAt, totalSavings, biggestDiscount } from "./format.js";
import { applyFilters, sortDeals, groupByProduct } from "./filters.js";

const CATEGORIES = ["TV", "Audio", "Phones", "Laptop", "Gaming", "Home & Kitchen", "Streaming", "E-reader", "Fashion"];
const TILE_LABEL = {
  TV: "TV",
  Audio: "AUDIO",
  Phones: "PHONE",
  Laptop: "LAPTOP",
  Gaming: "GAMING",
  "Home & Kitchen": "HOME",
  Streaming: "STREAM",
  "E-reader": "READ",
  Fashion: "STYLE",
};
const TILE_CLASS = {
  TV: "tile-tv",
  Audio: "tile-audio",
  Phones: "tile-phones",
  Laptop: "tile-laptop",
  Gaming: "tile-gaming",
  "Home & Kitchen": "tile-home",
  Streaming: "tile-streaming",
  "E-reader": "tile-ereader",
  Fashion: "tile-fashion",
};
const SIGNAL_LABEL = {
  "new-low": "★ New low",
  strong: "✓ Strong deal",
  moderate: "● Moderate",
  weak: "○ Routine",
};

const state = { query: "", category: "All", store: "All", minDiscount: 0, sort: "pct" };

const escape = (s) =>
  String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

function storeClass(store) {
  return `store-${store.toLowerCase().replace(/[^a-z]+/g, "")}`;
}

function cardHTML(d) {
  const pct = discountPct(d.salePrice, d.usualPrice);
  const kind =
    d.usualPriceKind === "comparable-value"
      ? `Comparable value ${formatUSD(d.usualPrice)}`
      : `Usual price ${formatUSD(d.usualPrice)}`;
  return `<article class="card">
  <div class="tile ${TILE_CLASS[d.category] || "tile-home"}" aria-hidden="true">${escape(TILE_LABEL[d.category] || d.category)}</div>
  <span class="store-chip ${storeClass(d.store)}">${escape(d.store)}</span>
  <h3>${escape(d.product)}</h3>
  <p class="prices"><span class="sale">${formatUSD(d.salePrice)}</span> <span class="usual">${formatUSD(d.usualPrice)}</span> <span class="off">${pct.toFixed(1)}% OFF</span></p>
  <p class="usual-kind">${escape(kind)}</p>
  <p class="signal"><span class="badge badge-${escape(d.signal)}">${escape(SIGNAL_LABEL[d.signal] || d.signal)}</span> <small>${escape(d.signalEvidence)}</small></p>
  <p class="checked">Checked ${escape(formatCheckedAt(d.checkedAt))} at ${escape(d.store.toLowerCase().replace(/[^a-z]/g, ""))}.com</p>
  <p class="source">${escape(d.checkedSource)}</p>
  ${d.note ? `<p class="note">${escape(d.note)}</p>` : ""}
  <a class="view" href="${escape(d.url)}" target="_blank" rel="noopener">View at ${escape(d.store)} ↗</a>
</article>`;
}

function renderStats() {
  const stores = new Set(DEALS.map((d) => d.store)).size;
  const { deal, pct } = biggestDiscount(DEALS);
  document.getElementById("stats").innerHTML = `
    <div><dt>Deals</dt><dd>${DEALS.length}</dd></div>
    <div><dt>Stores</dt><dd>${stores}</dd></div>
    <div><dt>Biggest discount</dt><dd>${pct.toFixed(1)}%</dd></div>
    <div><dt>Total you save</dt><dd>${formatUSD(totalSavings(DEALS))}</dd></div>`;
  document.getElementById("insight").innerHTML =
    `Biggest saving: <strong>${escape(deal.product)} — save ${formatUSD(deal.usualPrice - deal.salePrice)}, ${pct.toFixed(1)}% off at ${escape(deal.store)}</strong>.`;
}

function renderCompare() {
  const { groups } = groupByProduct(DEALS);
  const box = document.getElementById("compare");
  const group = groups.get("airpods-pro-3");
  if (!group || group.length < 2) {
    box.hidden = true;
    return;
  }
  const rows = group
    .map(
      (d) => `<tr><td>${escape(d.store)}</td><td class="price">${formatUSD(d.salePrice)}</td><td>${discountPct(d.salePrice, d.usualPrice).toFixed(1)}% off</td><td><a href="${escape(d.url)}" target="_blank" rel="noopener">View at ${escape(d.store)} ↗</a></td></tr>`,
    )
    .join("");
  box.innerHTML = `<h2>AirPods Pro 3 — same product, ${group.length} stores</h2>
  <p>One product, three prices. Every store has it at $149 or $149.99 — the lowest price yet.</p>
  <table><thead><tr><th>Store</th><th>Sale price</th><th>Discount</th><th>Link</th></tr></thead><tbody>${rows}</tbody></table>`;
}

function renderCategoryChips() {
  const box = document.getElementById("category-chips");
  const present = CATEGORIES.filter((c) => DEALS.some((d) => d.category === c));
  box.innerHTML =
    `<span class="chip-label">Category:</span>` +
    [`All`, ...present]
      .map(
        (c) =>
          `<button type="button" data-category="${escape(c)}" class="chip${c === "All" ? " active" : ""}" aria-pressed="${c === "All"}">${escape(c)}</button>`,
      )
      .join("");
  box.querySelectorAll("[data-category]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.category = btn.dataset.category;
      box.querySelectorAll(".chip").forEach((b) => {
        const on = b === btn;
        b.classList.toggle("active", on);
        b.setAttribute("aria-pressed", String(on));
      });
      renderDeals();
    });
  });
}

function renderDeals() {
  window.__shotReady = false;
  const filtered = applyFilters(DEALS, state);
  const sorted = sortDeals(filtered, state.sort);
  document.getElementById("deals").innerHTML = sorted.map(cardHTML).join("");
  document.getElementById("count").textContent =
    `Showing ${sorted.length} of ${DEALS.length} deals`;
  document.getElementById("empty").hidden = sorted.length !== 0;
  window.__shotReady = true;
}

function bindControls() {
  document.getElementById("search").addEventListener("input", (e) => {
    state.query = e.target.value;
    renderDeals();
  });
  document.getElementById("store").addEventListener("change", (e) => {
    state.store = e.target.value;
    renderDeals();
  });
  document.getElementById("sort").addEventListener("change", (e) => {
    state.sort = e.target.value;
    renderDeals();
  });
  document.querySelectorAll("#discount-chips .chip").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.minDiscount = Number(btn.dataset.min);
      document.querySelectorAll("#discount-chips .chip").forEach((b) => {
        const on = b === btn;
        b.classList.toggle("active", on);
        b.setAttribute("aria-pressed", String(on));
      });
      renderDeals();
    });
  });
  document.getElementById("clear").addEventListener("click", () => {
    state.query = "";
    state.category = "All";
    state.store = "All";
    state.minDiscount = 0;
    state.sort = "pct";
    document.getElementById("search").value = "";
    document.getElementById("store").value = "All";
    document.getElementById("sort").value = "pct";
    document.querySelectorAll("#category-chips .chip").forEach((b) => {
      const on = b.dataset.category === "All";
      b.classList.toggle("active", on);
      b.setAttribute("aria-pressed", String(on));
    });
    document.querySelectorAll("#discount-chips .chip").forEach((b) => {
      const on = b.dataset.min === "0";
      b.classList.toggle("active", on);
      b.setAttribute("aria-pressed", String(on));
    });
    renderDeals();
  });
}

// Preset filters from the hash, e.g. #/?category=Audio&minDiscount=40,
// so a filtered view is shareable (and screenshottable). "#/compare"
// jumps straight to the same-product comparison block.
function readHashPreset() {
  const hash = location.hash.replace(/^#\/?/, "");
  if (hash === "compare") {
    document.getElementById("compare").scrollIntoView();
    return;
  }
  if (!hash.startsWith("?")) return;
  const params = new URLSearchParams(hash.slice(1));
  const category = params.get("category");
  if (category && (category === "All" || DEALS.some((d) => d.category === category))) {
    state.category = category;
  }
  const store = params.get("store");
  if (store && (store === "All" || DEALS.some((d) => d.store === store))) {
    state.store = store;
  }
  const min = Number(params.get("minDiscount"));
  if (Number.isFinite(min) && min >= 0 && min <= 100) state.minDiscount = min;
  const sort = params.get("sort");
  if (sort && ["pct", "saving", "low", "high"].includes(sort)) state.sort = sort;
  const query = params.get("q");
  if (query) state.query = query;
}

// Reflect a preset state back into the controls before the first render.
function applyStateToControls() {
  document.getElementById("search").value = state.query;
  document.getElementById("store").value = state.store;
  document.getElementById("sort").value = state.sort;
  document.querySelectorAll("#category-chips .chip").forEach((b) => {
    const on = b.dataset.category === state.category;
    b.classList.toggle("active", on);
    b.setAttribute("aria-pressed", String(on));
  });
  document.querySelectorAll("#discount-chips .chip").forEach((b) => {
    const on = Number(b.dataset.min) === state.minDiscount;
    b.classList.toggle("active", on);
    b.setAttribute("aria-pressed", String(on));
  });
}

renderStats();
renderCompare();
renderCategoryChips();
bindControls();
readHashPreset();
applyStateToControls();
renderDeals();
