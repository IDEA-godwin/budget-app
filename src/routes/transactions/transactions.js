// @ts-nocheck
export const PAGE_SIZE = 5; // change to 8 to match the design

export const categories = ['Food', 'Transport', 'Utilities', 'Shopping', 'Rent', 'Others'];

// Colours for the little dot beside each category.
export const dotColors = {
  Food: '#d97706',
  Others: '#6b7280',
  Transport: '#2563eb',
  Utilities: '#7c3aed',
  Shopping: '#e11d48',
  Rent: '#0b6b3a'
};

// 18400 becomes ₦18,400.00
export function naira(n) {
  return '₦' + Math.abs(n).toLocaleString('en-NG', { minimumFractionDigits: 2 });
}

// '2026-10-18' becomes 18 Oct 2026
export function prettyDate(iso) {
  return new Date(iso).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
}

// The numbers for the three cards.
export function getTotals(list) {
  const inflow = list.filter((t) => t.amount > 0);
  const outflow = list.filter((t) => t.amount < 0);
  const totalIn = inflow.reduce((sum, t) => sum + t.amount, 0);
  const totalOut = outflow.reduce((sum, t) => sum + t.amount, 0);

  return {
    totalIn,
    totalOut,
    net: totalIn + totalOut,
    inCount: inflow.length,
    outCount: outflow.length
  };
}

// Keeps only the transactions that match what the user chose.
export function filterTransactions(list, f) {
  const min = Number(f.min) || 0;
  const max = Number(f.max) || Infinity;

  return list.filter((t) => {
    const size = Math.abs(t.amount);
    const matchesType =
      f.type === 'all' || (f.type === 'income' ? t.amount > 0 : t.amount < 0);
    const matchesSearch = t.description.toLowerCase().includes(f.search.toLowerCase());
    const matchesCategory = f.category === 'all' || t.category === f.category;
    return matchesType && matchesSearch && matchesCategory && size >= min && size <= max;
  });
}

// Cuts the list into pages and returns the rows for the current page.
export function paginate(list, page, size) {
  const pages = Math.max(1, Math.ceil(list.length / size));
  const current = Math.min(Math.max(page, 1), pages); // never outside 1..pages
  const start = (current - 1) * size;
  return { visible: list.slice(start, start + size), pages, current, start };
}