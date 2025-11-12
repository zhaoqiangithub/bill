import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { loginUser, registerUser, getCurrentUser, signOut, updateUserProfile } from '@/db/supabase/auth';
import { User } from '@/db/supabase/schema';

interface AuthStore {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  initializeAuth: () => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  updateProfile: (updates: { name?: string; email?: string }) => Promise<void>;
}

export const useAuthStore = create<AuthStore>((set, get) => ({
  user: null,
  isLoading: true,
  isAuthenticated: false,

  initializeAuth: async () => {
    try {
      const user = await getCurrentUser();
      if (user) {
        set({ user, isAuthenticated: true });
      }
    } catch (error) {
      console.error('Failed to initialize auth:', error);
    } finally {
      set({ isLoading: false });
    }
  },

  login: async (email: string, password: string) => {
    try {
      const user = await loginUser(email, password);
      if (user) {
        set({ user, isAuthenticated: true });
      }
    } catch (error) {
      console.error('Login failed:', error);
      throw error;
    }
  },

  register: async (name: string, email: string, password: string) => {
    try {
      await registerUser({ name, email, password });
      const user = await loginUser(email, password);
      if (user) {
        set({ user, isAuthenticated: true });
      }
    } catch (error) {
      console.error('Registration failed:', error);
      throw error;
    }
  },

  logout: async () => {
    try {
      await signOut();
      set({ user: null, isAuthenticated: false });
    } catch (error) {
      console.error('Logout failed:', error);
      throw error;
    }
  },

  updateProfile: async (updates: { name?: string; email?: string }) => {
    try {
      const { user } = get();
      if (!user) {
        throw new Error('用户未登录');
      }

      await updateUserProfile(updates);
      set({ user: { ...user, ...updates } });
    } catch (error) {
      console.error('Failed to update profile:', error);
      throw error;
    }
  },
}));
