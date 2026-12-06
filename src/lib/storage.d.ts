export interface Transaction {
  id: number;
  date: string;
  description: string;
  category: string;
  amount: number;
}

export const STORAGE_KEY: string;

export const sampleTransactions: Transaction[];

export function loadTransactions(): Transaction[];

export function saveTransactions(list: Transaction[]): void;