// @ts-nocheck
/**
 * @typedef {Object} Transaction
 * @property {number} id
 * @property {string} date
 * @property {string} description
 * @property {string} category
 * @property {number} amount
 */
import { browser } from '$app/environment';

export const STORAGE_KEY = 'pennywise_transactions';

// Made-up starting data. Negative = money spent, positive = money received.
export const sampleTransactions = [
  { id: 1, date: '2026-10-18', description: 'Shoprite groceries',       category: 'Food',      amount: -18400 },
  { id: 2, date: '2026-10-16', description: 'Freelance design project', category: 'Others',    amount: 85000 },
  { id: 3, date: '2026-10-14', description: 'Uber Lagos ride',          category: 'Transport', amount: -4500 },
  { id: 4, date: '2026-10-12', description: 'Ikeja Electric token',     category: 'Utilities', amount: -12000 },
  { id: 5, date: '2026-10-05', description: 'Zara Palms Lekki',         category: 'Shopping',  amount: -15000 },
  { id: 6, date: '2026-10-02', description: 'Miscellaneous hardware',   category: 'Others',    amount: -6000 },
  { id: 7, date: '2026-10-01', description: 'Monthly Tech Salary',      category: 'Others',    amount: 450000 },
  { id: 8, date: '2026-10-01', description: 'Apartment service charge', category: 'Rent',      amount: -25000 }
];

// Gets the saved list. If nothing was saved yet, gives the sample list.
export function loadTransactions() {
  if (!browser) return sampleTransactions; // the server has no browser storage
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) return JSON.parse(saved);
  } catch (e) {
    // broken saved data: ignore it and use the sample
  }
  return sampleTransactions;
}

// Saves the whole list.
export function saveTransactions(list) {
  if (!browser) return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
}