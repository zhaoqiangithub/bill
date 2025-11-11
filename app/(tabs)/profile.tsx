import { StyleSheet, ScrollView, View, TouchableOpacity } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';

export default function ProfileScreen() {
  return (
    <ScrollView style={styles.container}>
      <ThemedView style={styles.header}>
        <ThemedText type="title">我的</ThemedText>
      </ThemedView>

      <ThemedView style={styles.profileCard}>
        <View style={styles.avatarContainer}>
          <ThemedText style={styles.avatar}>👤</ThemedText>
        </View>
        <ThemedText type="subtitle" style={styles.userName}>张三</ThemedText>
        <ThemedText style={styles.userEmail}>zhangsan@example.com</ThemedText>
      </ThemedView>

      <ThemedView style={styles.menuContainer}>
        <TouchableOpacity style={styles.menuItem}>
          <ThemedText style={styles.menuItemText}>编辑资料</ThemedText>
        </TouchableOpacity>
        <TouchableOpacity style={styles.menuItem}>
          <ThemedText style={styles.menuItemText}>界面设置</ThemedText>
        </TouchableOpacity>
        <TouchableOpacity style={styles.menuItem}>
          <ThemedText style={styles.menuItemText}>隐私政策</ThemedText>
        </TouchableOpacity>
        <TouchableOpacity style={styles.menuItem}>
          <ThemedText style={styles.menuItemText}>帮助与反馈</ThemedText>
        </TouchableOpacity>
        <TouchableOpacity style={styles.menuItem}>
          <ThemedText style={styles.menuItemText}>关于</ThemedText>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.menuItem, styles.logoutItem]}>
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
    backgroundColor: '#fff',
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
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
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
    color: '#999',
  },
  menuContainer: {
    padding: 20,
    paddingTop: 0,
    gap: 8,
  },
  menuItem: {
    backgroundColor: '#fff',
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
  logoutItem: {
    marginTop: 20,
  },
});
