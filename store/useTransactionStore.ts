import { create } from 'zustand';
import { Transaction } from '../db/sqlite/schema';
import {
  addTransaction,
  getTransactions,
  getTransactionsByAccount,
  updateTransaction,
  deleteTransaction,
  getTotalIncome,
  getTotalExpenses,
} from '../db/sqlite/database';

interface TransactionState {
  transactions: Transaction[];
  totalIncome: number;
  totalExpenses: number;
  loading: boolean;
  error: string | null;
  fetchTransactions: (limit?: number) => Promise<void>;
  fetchTransactionsByAccount: (accountId: number) => Promise<void>;
  addNewTransaction: (transaction: Omit<Transaction, 'id' | 'created_at'>) => Promise<void>;
  updateExistingTransaction: (id: number, updates: Partial<Transaction>) => Promise<void>;
  removeTransaction: (id: number) => Promise<void>;
  fetchTotals: () => Promise<void>;
  refreshData: () => Promise<void>;
}

export const useTransactionStore = create<TransactionState>((set, get) => ({
  transactions: [],
  totalIncome: 0,
  totalExpenses: 0,
  loading: false,
  error: null,

  fetchTransactions: async (limit) => {
    set({ loading: true, error: null });
    try {
      const transactions = await getTransactions(limit);
      set({ transactions, loading: false });
    } catch (error) {
      set({ error: (error as Error).message, loading: false });
    }
  },

  fetchTransactionsByAccount: async (accountId) => {
    set({ loading: true, error: null });
    try {
      const transactions = await getTransactionsByAccount(accountId);
      set({ transactions, loading: false });
    } catch (error) {
      set({ error: (error as Error).message, loading: false });
    }
  },

  addNewTransaction: async (transaction) => {
    set({ loading: true, error: null });
    try {
      await addTransaction(transaction);
      await get().refreshData();
    } catch (error) {
      set({ error: (error as Error).message, loading: false });
    }
  },

  updateExistingTransaction: async (id, updates) => {
    set({ loading: true, error: null });
    try {
      await updateTransaction(id, updates);
      await get().refreshData();
    } catch (error) {
      set({ error: (error as Error).message, loading: false });
    }
  },

  removeTransaction: async (id) => {
    set({ loading: true, error: null });
    try {
      await deleteTransaction(id);
      await get().refreshData();
    } catch (error) {
      set({ error: (error as Error).message, loading: false });
    }
  },

  fetchTotals: async () => {
    try {
      const [income, expenses] = await Promise.all([
        getTotalIncome(),
        getTotalExpenses(),
      ]);
      set({ totalIncome: income, totalExpenses: expenses });
    } catch (error) {
      set({ error: (error as Error).message });
    }
  },

  refreshData: async () => {
    await get().fetchTransactions();
    await get().fetchTotals();
  },
}));
