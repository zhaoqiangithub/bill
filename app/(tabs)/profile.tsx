import React, { useState } from 'react';
import { StyleSheet, ScrollView, View, TouchableOpacity, Alert } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { ThemeToggle } from '@/components/theme-toggle';
import { useAuthStore } from '@/store/useAuthStore';
import { useRouter } from 'expo-router';
import { Colors } from '@/constants/theme';

export default function ProfileScreen() {
  const { user, logout } = useAuthStore();
  const router = useRouter();
  const [showThemeSettings, setShowThemeSettings] = useState(false);

  const handleLogout = async () => {
    Alert.alert(
      '确认登出',
      '您确定要登出吗？',
      [
        { text: '取消', style: 'cancel' },
        {
          text: '登出',
          style: 'destructive',
          onPress: async () => {
            await logout();
            router.replace('/login');
          },
        },
      ]
    );
  };

  return (
    <ScrollView style={styles.container}>
      <ThemedView style={styles.header}>
        <ThemedText type="title">我的</ThemedText>
      </ThemedView>

      <ThemedView style={styles.profileCard}>
        <View style={styles.avatarContainer}>
          <ThemedText style={styles.avatar}>👤</ThemedText>
        </View>
        <ThemedText type="subtitle" style={styles.userName}>
          {user?.name || '用户'}
        </ThemedText>
        <ThemedText style={styles.userEmail}>{user?.email}</ThemedText>
      </ThemedView>

      <ThemedView style={styles.menuContainer}>
        <TouchableOpacity style={styles.menuItem}>
          <ThemedText style={styles.menuItemText}>编辑资料</ThemedText>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.menuItem}
          onPress={() => setShowThemeSettings(!showThemeSettings)}
        >
          <ThemedText style={styles.menuItemText}>界面设置</ThemedText>
        </TouchableOpacity>

        {showThemeSettings && (
          <ThemedView style={styles.themeSettings}>
            <ThemeToggle />
          </ThemedView>
        )}

        <TouchableOpacity style={styles.menuItem}>
          <ThemedText style={styles.menuItemText}>隐私政策</ThemedText>
        </TouchableOpacity>

        <TouchableOpacity style={styles.menuItem}>
          <ThemedText style={styles.menuItemText}>帮助与反馈</ThemedText>
        </TouchableOpacity>

        <TouchableOpacity style={styles.menuItem}>
          <ThemedText style={styles.menuItemText}>关于</ThemedText>
        </TouchableOpacity>

        <TouchableOpacity style={[styles.menuItem, styles.logoutItem]} onPress={handleLogout}>
          <ThemedText style={[styles.menuItemText, { color: '#ff6b6b' }]}>登出</ThemedText>
        </TouchableOpacity>
      </ThemedView>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    padding: 20,
    paddingTop: 60,
  },
  profileCard: {
    backgroundColor: '#f8f9fa',
    margin: 20,
    padding: 30,
    borderRadius: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  avatarContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    borderWidth: 2,
    borderColor: Colors.light.tint,
  },
  avatar: {
    fontSize: 40,
  },
  userName: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  userEmail: {
    fontSize: 14,
    color: '#868e96',
  },
  menuContainer: {
    padding: 20,
    paddingTop: 0,
    gap: 8,
  },
  menuItem: {
    backgroundColor: '#f8f9fa',
    padding: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  menuItemText: {
    fontSize: 16,
  },
  themeSettings: {
    backgroundColor: '#f1f3f5',
    borderRadius: 12,
    marginHorizontal: 10,
  },
  logoutItem: {
    marginTop: 20,
  },
});
