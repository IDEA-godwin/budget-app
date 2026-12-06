// @ts-nocheck
import { loadTransactions, saveTransactions } from '#lib/storage.js';

export const categories = ['Food', 'Transport', 'Utilities', 'Shopping', 'Rent', 'Others'];

// How the form looks when it first opens.
export function emptyForm() {
  return {
    kind: 'expense', // 'expense' or 'income'
    description: '',
    amount: '',
    category: 'Food',
    date: new Date().toISOString().slice(0, 10) // today
  };
}

// Checks the form. Returns an object of error messages.
// An empty object {} means everything is fine.
export function validateTransaction(form) {
  const errors = {};
  if (!form.description.trim()) errors.description = 'Please say what this was for.';
  if (!form.amount || Number(form.amount) <= 0) errors.amount = 'Enter an amount greater than zero.';
  if (!form.date) errors.date = 'Please pick a date.';
  return errors;
}

// Turns the form into the same shape the list uses.
// Expenses are saved as negative numbers, income as positive.
export function toTransaction(form) {
  const value = Number(form.amount);
  return {
    id: Date.now(),
    date: form.date,
    description: form.description.trim(),
    category: form.category,
    amount: form.kind === 'expense' ? -value : value
  };
}

// Adds the new transaction to the top of the saved list.
export function saveNewTransaction(form) {
  const list = loadTransactions();
  saveTransactions([toTransaction(form), ...list]);
}