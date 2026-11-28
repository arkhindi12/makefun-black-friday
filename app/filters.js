// app/filters.js — pure search / filter / sort / group logic. No DOM,
// no network. Every function takes deals in and returns deals out.

import { discountPct } from "./format.js";

// Substring search (case-insensitive) over product, store and category,
// plus category, store and minimum-discount filters. All filters combine.
export function applyFilters(deals, { query = "", category = "All", store = "All", minDiscount = 0 } = {}) {
  const q = query.trim().toLowerCase();
  const min = Math.min(100, Math.max(0, Number(minDiscount) || 0));
  return deals.filter((d) => {
    if (q !== "") {
      const hay = `${d.product} ${d.store} ${d.category}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    if (category !== "All" && d.category !== category) return false;
    if (store !== "All" && d.store !== store) return false;
    if (min > 0 && discountPct(d.salePrice, d.usualPrice) < min) return false;
    return true;
  });
}

// Sort keys: "pct" (biggest % off, default), "saving" (biggest $ saving),
// "low" (lowest sale price), "high" (highest sale price).
export function sortDeals(deals, sortKey = "pct") {
  const list = [...deals];
  switch (sortKey) {
    case "saving":
      return list.sort((a, b) => (b.usualPrice - b.salePrice) - (a.usualPrice - a.salePrice));
    case "low":
      return list.sort((a, b) => a.salePrice - b.salePrice);
    case "high":
      return list.sort((a, b) => b.salePrice - a.salePrice);
    case "pct":
    default:
      return list.sort((a, b) => discountPct(b.salePrice, b.usualPrice) - discountPct(a.salePrice, a.usualPrice));
  }
}

// Group deals that share a groupId (same product at several stores) so the
// page can show one "same product, N stores" block instead of stray cards.
export function groupByProduct(deals) {
  const groups = new Map();
  const singles = [];
  for (const d of deals) {
    if (!d.groupId) {
      singles.push(d);
      continue;
    }
    if (!groups.has(d.groupId)) groups.set(d.groupId, []);
    groups.get(d.groupId).push(d);
  }
  return { groups, singles };
}
