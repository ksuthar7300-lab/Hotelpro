const DAY = 86400000;

export const money = (n) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n || 0);

// Dates are stored as UTC midnight, so always display in UTC to avoid off-by-one shifts.
export const fmtDate = (d) =>
  d ? new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }) : '—';

export const isoDay = (offset = 0) => new Date(Date.now() + offset * DAY).toISOString().slice(0, 10);

export const nightsBetween = (a, b) => {
  if (!a || !b) return 0;
  const n = Math.ceil((new Date(b) - new Date(a)) / DAY);
  return n > 0 ? n : 0;
};
