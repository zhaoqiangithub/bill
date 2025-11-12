import { create } from 'zustand';
import { Account } from '../db/supabase/schema';
import { addAccount, getAccounts, updateAccount, deleteAccount, getTotalBalance } from '../db/supabase/database';
import { useAuthStore } from './useAuthStore';

interface AccountState {
  accounts: Account[];
  totalBalance: number;
  loading: boolean;
  error: string | null;
  fetchAccounts: () => Promise<void>;
  addNewAccount: (account: Omit<Account, 'id' | 'user_id' | 'created_at'>) => Promise<void>;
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
    const { user } = useAuthStore.getState();
    if (!user?.id) return;

    set({ loading: true, error: null });
    try {
      const accounts = await getAccounts(user.id);
      set({ accounts, loading: false });
      await get().fetchTotalBalance();
    } catch (error) {
      set({ error: (error as Error).message, loading: false });
    }
  },

  addNewAccount: async (account) => {
    const { user } = useAuthStore.getState();
    if (!user?.id) return;

    set({ loading: true, error: null });
    try {
      await addAccount(user.id, account);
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
    const { user } = useAuthStore.getState();
    if (!user?.id) return;

    set({ loading: true, error: null });
    try {
      await deleteAccount(user.id, id);
      await get().fetchAccounts();
    } catch (error) {
      set({ error: (error as Error).message, loading: false });
    }
  },

  fetchTotalBalance: async () => {
    const { user } = useAuthStore.getState();
    if (!user?.id) return;

    try {
      const total = await getTotalBalance(user.id);
      set({ totalBalance: total });
    } catch (error) {
      set({ error: (error as Error).message });
    }
  },
}));
