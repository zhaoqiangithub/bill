import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { loginUser, registerUser, getUserById } from '@/db/sqlite/auth';
import { User } from '@/db/sqlite/schema';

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
      const userIdStr = await AsyncStorage.getItem('@user_id');
      if (userIdStr) {
        const userId = parseInt(userIdStr, 10);
        const user = await getUserById(userId);
        if (user) {
          set({ user, isAuthenticated: true });
        }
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
      await AsyncStorage.setItem('@user_id', user.id!.toString());
      set({ user, isAuthenticated: true });
    } catch (error) {
      console.error('Login failed:', error);
      throw error;
    }
  },

  register: async (name: string, email: string, password: string) => {
    try {
      const userId = await registerUser({ name, email, password });
      const user = await getUserById(userId);
      if (user) {
        await AsyncStorage.setItem('@user_id', user.id!.toString());
        set({ user, isAuthenticated: true });
      }
    } catch (error) {
      console.error('Registration failed:', error);
      throw error;
    }
  },

  logout: async () => {
    try {
      await AsyncStorage.removeItem('@user_id');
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

      // This would need to be implemented in auth.ts
      // For now, just update local state
      set({ user: { ...user, ...updates } });
    } catch (error) {
      console.error('Failed to update profile:', error);
      throw error;
    }
  },
}));
