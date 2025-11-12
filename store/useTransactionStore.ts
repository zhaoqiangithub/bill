import { create } from 'zustand';
import { Transaction } from '../db/supabase/schema';
import {
  addTransaction,
  getTransactions,
  searchTransactions,
  getTransactionsByAccount,
  updateTransaction,
  deleteTransaction,
  getTotalIncome,
  getTotalExpenses,
} from '../db/supabase/database';
import { useAuthStore } from './useAuthStore';

interface TransactionState {
  transactions: Transaction[];
  totalIncome: number;
  totalExpenses: number;
  loading: boolean;
  error: string | null;
  searchQuery: string;
  fetchTransactions: (limit?: number) => Promise<void>;
  searchTransactions: (query: string, limit?: number) => Promise<void>;
  fetchTransactionsByAccount: (accountId: number) => Promise<void>;
  addNewTransaction: (transaction: Omit<Transaction, 'id' | 'user_id' | 'created_at'>) => Promise<void>;
  updateExistingTransaction: (id: number, updates: Partial<Transaction>) => Promise<void>;
  removeTransaction: (id: number) => Promise<void>;
  fetchTotals: () => Promise<void>;
  refreshData: () => Promise<void>;
  setSearchQuery: (query: string) => void;
}

export const useTransactionStore = create<TransactionState>((set, get) => ({
  transactions: [],
  totalIncome: 0,
  totalExpenses: 0,
  loading: false,
  error: null,
  searchQuery: '',

  fetchTransactions: async (limit) => {
    const { user } = useAuthStore.getState();
    if (!user?.id) return;

    set({ loading: true, error: null });
    try {
      const transactions = await getTransactions(user.id, limit);
      set({ transactions, loading: false });
    } catch (error) {
      set({ error: (error as Error).message, loading: false });
    }
  },

  searchTransactions: async (query, limit) => {
    const { user } = useAuthStore.getState();
    if (!user?.id) return;

    set({ loading: true, error: null, searchQuery: query });
    try {
      const transactions = await searchTransactions(user.id, query, limit);
      set({ transactions, loading: false });
    } catch (error) {
      set({ error: (error as Error).message, loading: false });
    }
  },

  fetchTransactionsByAccount: async (accountId) => {
    const { user } = useAuthStore.getState();
    if (!user?.id) return;

    set({ loading: true, error: null });
    try {
      const transactions = await getTransactionsByAccount(user.id, accountId);
      set({ transactions, loading: false });
    } catch (error) {
      set({ error: (error as Error).message, loading: false });
    }
  },

  addNewTransaction: async (transaction) => {
    const { user } = useAuthStore.getState();
    if (!user?.id) return;

    set({ loading: true, error: null });
    try {
      await addTransaction(user.id, transaction);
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
    const { user } = useAuthStore.getState();
    if (!user?.id) return;

    set({ loading: true, error: null });
    try {
      await deleteTransaction(user.id, id);
      await get().refreshData();
    } catch (error) {
      set({ error: (error as Error).message, loading: false });
    }
  },

  fetchTotals: async () => {
    const { user } = useAuthStore.getState();
    if (!user?.id) return;

    try {
      const [income, expenses] = await Promise.all([
        getTotalIncome(user.id),
        getTotalExpenses(user.id),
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

  setSearchQuery: (query) => {
    set({ searchQuery: query });
  },
}));
