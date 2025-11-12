import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { Link } from 'expo-router';
import { Plus, Wallet as WalletIcon, Trash2 } from 'lucide-react-native';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useAccountStore } from '@/store/useAccountStore';
import { Alert } from 'react-native';
import { formatCurrency } from '@/utils/format';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

export default function WalletScreen() {
  const colorScheme = useColorScheme();
  const { accounts, totalBalance, fetchAccounts, loading, removeAccount } = useAccountStore();

  useEffect(() => {
    fetchAccounts();
  }, []);

  const handleDeleteAccount = (accountId: number, accountName: string) => {
    Alert.alert(
      '删除账户',
      `确定要删除账户"${accountName}"吗？此操作不可撤销。`,
      [
        { text: '取消', style: 'cancel' },
        {
          text: '删除',
          style: 'destructive',
          onPress: async () => {
            try {
              await removeAccount(accountId);
              Alert.alert('成功', '账户已删除');
            } catch (error) {
              Alert.alert('错误', '删除账户失败');
            }
          },
        },
      ]
    );
  };

  return (
    <ThemedView style={styles.container}>
      <View style={styles.header}>
        <ThemedText style={styles.title}>钱包</ThemedText>
        <Link href="/(modals)/add-account" asChild>
          <TouchableOpacity style={styles.addButton}>
            <Plus size={24} color={Colors[colorScheme ?? 'light'].tint} />
          </TouchableOpacity>
        </Link>
      </View>

      <ScrollView
        style={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={loading}
            onRefresh={fetchAccounts}
            tintColor={Colors[colorScheme ?? 'light'].tint}
          />
        }
      >
        <View style={styles.balanceCard}>
          <View style={styles.balanceIcon}>
            <WalletIcon size={32} color="#fff" />
          </View>
          <ThemedText style={styles.balanceLabel}>总余额</ThemedText>
          <ThemedText style={styles.balanceAmount}>
            {formatCurrency(totalBalance)}
          </ThemedText>
        </View>

        <View style={styles.sectionHeader}>
          <ThemedText style={styles.sectionTitle}>我的账户</ThemedText>
        </View>

        {accounts.length === 0 ? (
          <View style={styles.emptyState}>
            <ThemedText style={styles.emptyText}>暂无账户</ThemedText>
            <ThemedText style={styles.emptySubtext}>点击右上角按钮添加账户</ThemedText>
          </View>
        ) : (
          <View style={styles.accountsList}>
            {accounts.map((account) => (
              <View key={account.id} style={styles.accountItem}>
                <View style={styles.accountIcon}>
                  <Text style={styles.iconText}>💰</Text>
                </View>
                <View style={styles.accountInfo}>
                  <ThemedText style={styles.accountName} numberOfLines={1}>
                    {account.name}
                  </ThemedText>
                  <ThemedText style={styles.accountDate} numberOfLines={1}>
                    创建于 {new Date(account.created_at || '').toLocaleDateString('zh-CN')}
                  </ThemedText>
                </View>
                <View style={styles.accountRight}>
                  <ThemedText style={styles.accountBalance} numberOfLines={1}>
                    {formatCurrency(account.balance)}
                  </ThemedText>
                  <TouchableOpacity
                    style={styles.deleteButton}
                    onPress={() => handleDeleteAccount(account.id || 0, account.name)}
                  >
                    <Trash2 size={20} color="#ff6b6b" />
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingTop: 60,
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
  },
  addButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#f1f3f5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    flex: 1,
  },
  balanceCard: {
    margin: 20,
    padding: 24,
    borderRadius: 16,
    backgroundColor: '#f8f9fa',
    alignItems: 'center',
    width: '100%',
  },
  balanceIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: Colors.light.tint,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  balanceLabel: {
    fontSize: 16,
    color: '#868e96',
  },
  balanceAmount: {
    fontSize: 32,
    fontWeight: '700',
    marginTop: 8,
    flexWrap: 'wrap',
    maxWidth: '100%',
    lineHeight: 38,
  },
  sectionHeader: {
    paddingHorizontal: 20,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  accountsList: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  accountItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    marginBottom: 8,
  },
  accountIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconText: {
    fontSize: 24,
  },
  accountInfo: {
    flex: 1,
    marginLeft: 12,
  },
  accountName: {
    fontSize: 16,
    fontWeight: '500',
  },
  accountDate: {
    fontSize: 12,
    color: '#868e96',
    marginTop: 2,
  },
  accountRight: {
    alignItems: 'flex-end',
    gap: 8,
  },
  accountBalance: {
    fontSize: 18,
    fontWeight: '600',
  },
  deleteButton: {
    padding: 8,
    borderRadius: 16,
    backgroundColor: '#fff5f5',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
    margin: 20,
    borderRadius: 16,
    backgroundColor: '#f8f9fa',
  },
  emptyText: {
    fontSize: 16,
    color: '#868e96',
  },
  emptySubtext: {
    fontSize: 14,
    color: '#adb5bd',
    marginTop: 8,
  },
});
