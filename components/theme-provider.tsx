import React, { createContext, useContext, useEffect, ReactNode } from 'react';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useThemeStore, ThemeMode } from '@/store/useThemeStore';

type ThemeContextType = {
  effectiveTheme: 'light' | 'dark';
};

const ThemeContext = createContext<ThemeContextType>({ effectiveTheme: 'light' });

export function useAppTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useAppTheme must be used within ThemeProvider');
  }
  return context;
}

interface ThemeProviderProps {
  children: ReactNode;
}

export function ThemeProvider({ children }: ThemeProviderProps) {
  const systemColorScheme = useColorScheme();
  const { theme, initializeTheme } = useThemeStore();

  useEffect(() => {
    initializeTheme();
  }, [initializeTheme]);

  const effectiveTheme: 'light' | 'dark' =
    theme === 'system' ? (systemColorScheme ?? 'light') : theme;

  return (
    <ThemeContext.Provider value={{ effectiveTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}
