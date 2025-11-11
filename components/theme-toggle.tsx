import React from 'react';
import { TouchableOpacity, View, Text, StyleSheet } from 'react-native';
import { useThemeStore, ThemeMode } from '@/store/useThemeStore';
import { ThemedText } from './themed-text';
import { useAppTheme } from './theme-provider';

export function ThemeToggle() {
  const { theme, setTheme } = useThemeStore();
  const { effectiveTheme } = useAppTheme();

  const handleThemeChange = async (newTheme: ThemeMode) => {
    await setTheme(newTheme);
  };

  const themes: { value: ThemeMode; label: string }[] = [
    { value: 'system', label: '跟随系统' },
    { value: 'light', label: '浅色模式' },
    { value: 'dark', label: '深色模式' },
  ];

  return (
    <View style={styles.container}>
      <ThemedText style={styles.title}>主题设置</ThemedText>
      <View style={styles.themeGrid}>
        {themes.map((t) => (
          <TouchableOpacity
            key={t.value}
            style={[
              styles.themeButton,
              theme === t.value && styles.themeButtonActive,
            ]}
            onPress={() => handleThemeChange(t.value)}
          >
            <View style={styles.radioCircle}>
              {theme === t.value && <View style={styles.radioDot} />}
            </View>
            <ThemedText style={styles.themeLabel}>{t.label}</ThemedText>
          </TouchableOpacity>
        ))}
      </View>
      <View style={styles.currentTheme}>
        <ThemedText style={styles.currentThemeText}>
          当前主题：{themes.find(t => t.value === theme)?.label}
        </ThemedText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
  },
  themeGrid: {
    gap: 12,
  },
  themeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  themeButtonActive: {
    borderColor: '#4f46e5',
    backgroundColor: '#eef2ff',
  },
  radioCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#9ba1a6',
    marginRight: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#4f46e5',
  },
  themeLabel: {
    fontSize: 16,
  },
  currentTheme: {
    marginTop: 16,
    padding: 12,
    backgroundColor: '#f1f3f5',
    borderRadius: 8,
  },
  currentThemeText: {
    fontSize: 14,
    textAlign: 'center',
  },
});
