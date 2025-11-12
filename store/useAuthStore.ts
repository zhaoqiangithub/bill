import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  loginUser,
  registerUser,
  getCurrentUser,
  signOut,
  updateUserProfile,
  resetPassword,
  resendConfirmationEmail,
  onAuthStateChange,
  isEmailConfirmed,
} from '@/db/supabase/auth';
import { User } from '@/db/supabase/schema';

interface AuthStore {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  needsEmailVerification: boolean;
  emailConfirmationSent: boolean;
  passwordResetSent: boolean;
  authSubscription: any;
  initializeAuth: () => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<{ needsVerification?: boolean }>;
  logout: () => Promise<void>;
  updateProfile: (updates: { name?: string; email?: string }) => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  resendVerification: (email: string) => Promise<void>;
  checkEmailVerification: () => Promise<boolean>;
  cleanup: () => void;
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set, get) => ({
      user: null,
      isLoading: true,
      isAuthenticated: false,
      needsEmailVerification: false,
      emailConfirmationSent: false,
      passwordResetSent: false,
      authSubscription: null,

      initializeAuth: async () => {
        try {
          const user = await getCurrentUser();
          if (user) {
            const confirmed = await isEmailConfirmed();
            set({
              user,
              isAuthenticated: true,
              needsEmailVerification: !confirmed,
            });
          }
        } catch (error) {
          console.error('Failed to initialize auth:', error);
        } finally {
          set({ isLoading: false });
        }

        // Set up auth state listener
        const subscription = onAuthStateChange(async (user) => {
          if (user) {
            const confirmed = await isEmailConfirmed();
            set({
              user,
              isAuthenticated: true,
              needsEmailVerification: !confirmed,
            });
          } else {
            set({
              user: null,
              isAuthenticated: false,
              needsEmailVerification: false,
            });
          }
        });

        set({ authSubscription: subscription });
      },

      login: async (email: string, password: string) => {
        try {
          set({ isLoading: true });
          const user = await loginUser(email, password);
          if (user) {
            const confirmed = await isEmailConfirmed();
            set({
              user,
              isAuthenticated: true,
              needsEmailVerification: !confirmed,
              isLoading: false,
            });
          }
        } catch (error) {
          set({ isLoading: false });
          console.error('Login failed:', error);
          throw error;
        }
      },

      register: async (name: string, email: string, password: string) => {
        try {
          set({ isLoading: true });
          const result = await registerUser({ name, email, password });

          if (result.needsVerification) {
            set({
              isLoading: false,
              needsEmailVerification: true,
              emailConfirmationSent: true,
            });
            return { needsVerification: true };
          }

          // Auto login if no verification required
          const user = await loginUser(email, password);
          if (user) {
            set({
              user,
              isAuthenticated: true,
              needsEmailVerification: false,
              isLoading: false,
            });
            return { needsVerification: false };
          }

          set({ isLoading: false });
          return { needsVerification: false };
        } catch (error) {
          set({ isLoading: false });
          console.error('Registration failed:', error);
          throw error;
        }
      },

      logout: async () => {
        try {
          set({ isLoading: true });
          await signOut();
          set({
            user: null,
            isAuthenticated: false,
            needsEmailVerification: false,
            isLoading: false,
          });
        } catch (error) {
          set({ isLoading: false });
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

      resetPassword: async (email: string) => {
        try {
          set({ isLoading: true });
          await resetPassword(email);
          set({ passwordResetSent: true, isLoading: false });
        } catch (error) {
          set({ isLoading: false });
          console.error('Failed to reset password:', error);
          throw error;
        }
      },

      resendVerification: async (email: string) => {
        try {
          set({ isLoading: true });
          await resendConfirmationEmail(email);
          set({ emailConfirmationSent: true, isLoading: false });
        } catch (error) {
          set({ isLoading: false });
          console.error('Failed to resend verification:', error);
          throw error;
        }
      },

      checkEmailVerification: async () => {
        try {
          const confirmed = await isEmailConfirmed();
          if (confirmed && get().needsEmailVerification) {
            set({ needsEmailVerification: false });
          }
          return confirmed;
        } catch (error) {
          console.error('Failed to check email verification:', error);
          return false;
        }
      },

      cleanup: () => {
        const { authSubscription } = get();
        if (authSubscription) {
          authSubscription.unsubscribe();
        }
      },
    }),
    {
      name: 'auth-storage',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
        needsEmailVerification: state.needsEmailVerification,
      }),
    }
  )
);
