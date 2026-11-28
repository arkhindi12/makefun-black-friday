// app/format.js — pure formatting helpers. No DOM, no network, no dates
// from the clock: every time shown comes from the deal data itself.

const MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

// "$1,399.99" — always two decimals, US grouping.
export function formatUSD(n) {
  return "$" + n.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

// Discount percent from the two prices, one decimal: 68.0, 40.2, 19.2.
// A zero or negative usual price is bad data, not a 0% deal.
export function discountPct(sale, usual) {
  if (!(usual > 0)) return 0;
  return Math.round((1 - sale / usual) * 1000) / 10;
}

// "28 Nov 2026, 13:48 WIB" — parses the ISO +07:00 stamp by hand so the
// result never depends on the viewer's local timezone.
export function formatCheckedAt(iso) {
  const m = iso.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/);
  if (!m) return iso;
  const [, year, month, day, hour, minute] = m;
  return `${Number(day)} ${MONTHS[Number(month) - 1]} ${year}, ${hour}:${minute} WIB`;
}

// Total dollars saved across a list of deals.
export function totalSavings(deals) {
  return deals.reduce((sum, d) => sum + (d.usualPrice - d.salePrice), 0);
}

// The single biggest percentage discount in a list, with its deal.
export function biggestDiscount(deals) {
  let best = null;
  let bestPct = -1;
  for (const d of deals) {
    const p = discountPct(d.salePrice, d.usualPrice);
    if (p > bestPct) {
      bestPct = p;
      best = d;
    }
  }
  return { deal: best, pct: bestPct };
}
