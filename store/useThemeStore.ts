import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type ThemeMode = 'system' | 'light' | 'dark';

interface ThemeStore {
  theme: ThemeMode;
  setTheme: (theme: ThemeMode) => Promise<void>;
  initializeTheme: () => Promise<void>;
}

export const useThemeStore = create<ThemeStore>((set) => ({
  theme: 'system',

  setTheme: async (theme: ThemeMode) => {
    try {
      await AsyncStorage.setItem('@theme_mode', theme);
      set({ theme });
    } catch (error) {
      console.error('Failed to save theme:', error);
    }
  },

  initializeTheme: async () => {
    try {
      const savedTheme = await AsyncStorage.getItem('@theme_mode');
      if (savedTheme && ['system', 'light', 'dark'].includes(savedTheme)) {
        set({ theme: savedTheme as ThemeMode });
      }
    } catch (error) {
      console.error('Failed to load theme:', error);
    }
  },
}));
