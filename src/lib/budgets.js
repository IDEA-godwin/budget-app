// @ts-nocheck
import { writable } from 'svelte/store';
import { browser } from '$app/environment';

export const categories = ['Food and groceries', 'Transportation', 'Entertainment', 'Bills and utilities'];
export const periods = ['weekly', 'monthly', 'yearly'];

const starter = [
  { id: 1, name: 'Groceries', category: 'Food and groceries', limit: 500, spent: 256, period: 'monthly' },
  { id: 2, name: 'Bus and fuel', category: 'Transportation', limit: 150, spent: 84, period: 'monthly' },
  { id: 3, name: 'Movies', category: 'Entertainment', limit: 180, spent: 154, period: 'monthly' }
];

const STORAGE_KEY = 'pennywise_budgets';

// Load saved budgets so a page refresh doesn't lose them
let saved = null;
if (browser) {
  try {
    saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
  } catch {
    saved = null;
  }
}

export const budgets = writable(saved ?? starter);

// Save every change
if (browser) {
  budgets.subscribe((list) => localStorage.setItem(STORAGE_KEY, JSON.stringify(list)));
}

export function addBudget(data) {
  budgets.update((list) => [...list, { ...data, id: Date.now(), spent: 0 }]);
}

export function updateBudget(id, changes) {
  budgets.update((list) => list.map((b) => (b.id === id ? { ...b, ...changes } : b)));
}

export function deleteBudget(id) {
  budgets.update((list) => list.filter((b) => b.id !== id));
}