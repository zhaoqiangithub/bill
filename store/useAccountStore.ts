import { create } from 'zustand';
import { Account } from '../db/sqlite/schema';
import { addAccount, getAccounts, updateAccount, deleteAccount, getTotalBalance } from '../db/sqlite/database';

interface AccountState {
  accounts: Account[];
  totalBalance: number;
  loading: boolean;
  error: string | null;
  fetchAccounts: () => Promise<void>;
  addNewAccount: (account: Omit<Account, 'id' | 'created_at'>) => Promise<void>;
  updateExistingAccount: (id: number, updates: Partial<Account>) => Promise<void>;
  removeAccount: (id: number) => Promise<void>;
  fetchTotalBalance: () => Promise<void>;
}

export const useAccountStore = create<AccountState>((set, get) => ({
  accounts: [],
  totalBalance: 0,
  loading: false,
  error: null,

  fetchAccounts: async () => {
    set({ loading: true, error: null });
    try {
      const accounts = await getAccounts();
      set({ accounts, loading: false });
      await get().fetchTotalBalance();
    } catch (error) {
      set({ error: (error as Error).message, loading: false });
    }
  },

  addNewAccount: async (account) => {
    set({ loading: true, error: null });
    try {
      await addAccount(account);
      await get().fetchAccounts();
    } catch (error) {
      set({ error: (error as Error).message, loading: false });
    }
  },

  updateExistingAccount: async (id, updates) => {
    set({ loading: true, error: null });
    try {
      await updateAccount(id, updates);
      await get().fetchAccounts();
    } catch (error) {
      set({ error: (error as Error).message, loading: false });
    }
  },

  removeAccount: async (id) => {
    set({ loading: true, error: null });
    try {
      await deleteAccount(id);
      await get().fetchAccounts();
    } catch (error) {
      set({ error: (error as Error).message, loading: false });
    }
  },

  fetchTotalBalance: async () => {
    try {
      const total = await getTotalBalance();
      set({ totalBalance: total });
    } catch (error) {
      set({ error: (error as Error).message });
    }
  },
}));
