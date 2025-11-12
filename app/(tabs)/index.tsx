import React, { useEffect, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  RefreshControl,
  TextInput,
} from 'react-native';
import { Link, useRouter } from 'expo-router';
import { Search, Plus, Bell, X, LogOut } from 'lucide-react-native';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useAccountStore } from '@/store/useAccountStore';
import { useTransactionStore } from '@/store/useTransactionStore';
import { useAuthStore } from '@/store/useAuthStore';
import { formatCurrency, formatDate } from '@/utils/format';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

export default function IndexScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const [refreshing, setRefreshing] = useState(false);
  const [searchVisible, setSearchVisible] = useState(false);

  const {
    user,
    isAuthenticated,
    needsEmailVerification,
    initializeAuth,
    logout,
    checkEmailVerification,
  } = useAuthStore();

  const {
    accounts,
    totalBalance,
    fetchAccounts,
    loading: accountsLoading,
  } = useAccountStore();

  const {
    transactions,
    totalIncome,
    totalExpenses,
    searchQuery,
    fetchTransactions,
    searchTransactions,
    fetchTotals,
    setSearchQuery,
    loading: transactionsLoading,
  } = useTransactionStore();

  useEffect(() => {
    initializeApp();
    return () => {
      // Cleanup will be handled by the store
    };
  }, []);

  const initializeApp = async () => {
    try {
      await initializeAuth();
      if (isAuthenticated && !needsEmailVerification) {
        await Promise.all([fetchAccounts(), fetchTransactions(10), fetchTotals()]);
      }
    } catch (error) {
      console.error('Failed to initialize app:', error);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      router.replace('/login');
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  const handleEmailVerificationCheck = async () => {
    const confirmed = await checkEmailVerification();
    if (confirmed && isAuthenticated) {
      await Promise.all([fetchAccounts(), fetchTransactions(10), fetchTotals()]);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    if (searchQuery) {
      await Promise.all([fetchAccounts(), searchTransactions(searchQuery, 10), fetchTotals()]);
    } else {
      await Promise.all([fetchAccounts(), fetchTransactions(10), fetchTotals()]);
    }
    setRefreshing(false);
  };

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    if (query.trim()) {
      searchTransactions(query.trim(), 10);
    } else {
      fetchTransactions(10);
    }
  };

  const toggleSearch = () => {
    setSearchVisible(!searchVisible);
    if (searchVisible) {
      setSearchQuery('');
      fetchTransactions(10);
    }
  };

  const userEmail = user?.email || 'user@example.com';
  const styles = getStyles(colorScheme);

  if (!isAuthenticated) {
    return (
      <ThemedView style={styles.container}>
        <View style={styles.header}>
          <ThemedText style={styles.greeting}>欢迎使用账单管家</ThemedText>
        </View>
        <View style={styles.emptyState}>
          <Text style={styles.emptyIcon}>💰</Text>
          <ThemedText style={styles.emptyText}>请先登录以查看账单记录</ThemedText>
          <TouchableOpacity
            style={styles.loginButton}
            onPress={() => router.push('/login')}
          >
            <Text style={styles.loginButtonText}>前往登录</Text>
          </TouchableOpacity>
        </View>
      </ThemedView>
    );
  }

  if (needsEmailVerification) {
    return (
      <ThemedView style={styles.container}>
        <View style={styles.header}>
          <ThemedText style={styles.greeting}>邮箱验证</ThemedText>
        </View>
        <View style={styles.emptyState}>
          <Text style={styles.emptyIcon}>📧</Text>
          <ThemedText style={styles.emptyText}>请先验证您的邮箱</ThemedText>
          <TouchableOpacity
            style={styles.loginButton}
            onPress={handleEmailVerificationCheck}
          >
            <Text style={styles.loginButtonText}>检查验证状态</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.linkButton}
            onPress={() => router.push('/login')}
          >
            <Text style={styles.linkButtonText}>前往登录页面</Text>
          </TouchableOpacity>
        </View>
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.container}>
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <ThemedText style={styles.greeting} numberOfLines={1}>你好，</ThemedText>
          <ThemedText style={styles.email} numberOfLines={1}>{userEmail}</ThemedText>
        </View>
        <View style={styles.headerActions}>
          <TouchableOpacity style={styles.searchButton} onPress={toggleSearch}>
            {searchVisible ? <X size={24} color={Colors[colorScheme ?? 'light'].icon} /> : <Search size={24} color={Colors[colorScheme ?? 'light'].icon} />}
          </TouchableOpacity>
          <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
            <LogOut size={24} color={Colors[colorScheme ?? 'light'].icon} />
          </TouchableOpacity>
        </View>
      </View>

      {searchVisible && (
        <View style={styles.searchContainer}>
          <View style={styles.searchInputContainer}>
            <Search size={20} color={Colors[colorScheme ?? 'light'].icon} />
            <TextInput
              style={styles.searchInput}
              placeholder="搜索分类或描述..."
              placeholderTextColor="#adb5bd"
              value={searchQuery}
              onChangeText={handleSearch}
            />
            {searchQuery ? (
              <TouchableOpacity onPress={() => handleSearch('')}>
                <X size={20} color={Colors[colorScheme ?? 'light'].icon} />
              </TouchableOpacity>
            ) : null}
          </View>
        </View>
      )}

      <ScrollView
        style={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={Colors[colorScheme ?? 'light'].tint}
          />
        }
      >
        <View style={styles.balanceCard}>
          <ThemedText style={styles.balanceLabel}>总余额</ThemedText>
          <ThemedText style={styles.balanceAmount}>
            {formatCurrency(totalBalance)}
          </ThemedText>
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <ThemedText style={styles.statLabel}>收入</ThemedText>
              <ThemedText style={[styles.statAmount, { color: '#51cf66' }]}>
                {formatCurrency(totalIncome)}
              </ThemedText>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <ThemedText style={styles.statLabel}>支出</ThemedText>
              <ThemedText style={[styles.statAmount, { color: '#ff6b6b' }]}>
                {formatCurrency(totalExpenses)}
              </ThemedText>
            </View>
          </View>
        </View>

        <View style={styles.sectionHeader}>
          <ThemedText style={styles.sectionTitle}>
            {searchQuery ? `搜索结果 (${transactions.length})` : '最近账单'}
          </ThemedText>
        </View>

        {transactions.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>{searchQuery ? '🔍' : (accounts.length === 0 ? '🏦' : '📝')}</Text>
            <ThemedText style={styles.emptyText}>
              {searchQuery ? '未找到匹配的账单记录' : accounts.length === 0 ? '欢迎使用账单管家！' : '暂无账单记录'}
            </ThemedText>
            <ThemedText style={styles.emptySubtext}>
              {searchQuery
                ? '尝试使用其他关键词搜索'
                : accounts.length === 0
                ? '请先添加您的第一个账户，然后开始记录账单'
                : '点击右下角按钮添加账单'}
            </ThemedText>
            {accounts.length === 0 && (
              <TouchableOpacity
                style={styles.primaryButton}
                onPress={() => router.push('/(modals)/add-account')}
              >
                <Text style={styles.primaryButtonText}>添加账户</Text>
              </TouchableOpacity>
            )}
          </View>
        ) : (
          <View style={styles.transactionsList}>
            {transactions.slice(0, 5).map((transaction) => (
              <View key={transaction.id} style={styles.transactionItem}>
                <View style={styles.transactionIcon}>
                  <Text style={[styles.iconText, { color: transaction.type === 'income' ? '#51cf66' : '#ff6b6b' }]}>
                    {transaction.type === 'income' ? '+' : '-'}
                  </Text>
                </View>
                <View style={styles.transactionInfo}>
                  <ThemedText style={styles.transactionCategory} numberOfLines={1}>
                    {transaction.category}
                  </ThemedText>
                  <ThemedText style={styles.transactionDate} numberOfLines={1}>
                    {formatDate(transaction.date)}
                  </ThemedText>
                </View>
                <ThemedText
                  style={[
                    styles.transactionAmount,
                    { color: transaction.type === 'income' ? '#51cf66' : '#ff6b6b' },
                  ]}
                  numberOfLines={1}
                >
                  {transaction.type === 'income' ? '+' : '-'}
                  {formatCurrency(transaction.amount)}
                </ThemedText>
              </View>
            ))}
          </View>
        )}
      </ScrollView>

      <Link href="/(modals)/add-transaction" asChild>
        <TouchableOpacity style={styles.fab}>
          <Plus size={32} color="#fff" />
        </TouchableOpacity>
      </Link>
    </ThemedView>
  );
}

const getStyles = (colorScheme: string | null | undefined) => StyleSheet.create({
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
  greeting: {
    fontSize: 24,
    fontWeight: '600',
  },
  email: {
    fontSize: 14,
    color: '#868e96',
    marginTop: 4,
  },
  headerActions: {
    flexDirection: 'row',
    gap: 12,
  },
  searchButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colorScheme === 'dark' ? '#2d3748' : '#f1f3f5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoutButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colorScheme === 'dark' ? '#2d3748' : '#f1f3f5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  searchContainer: {
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  searchInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colorScheme === 'dark' ? '#2d3748' : '#f1f3f5',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: Colors[(colorScheme ?? 'light') as 'light' | 'dark'].text,
  },
  content: {
    flex: 1,
  },
  balanceCard: {
    margin: 20,
    padding: 24,
    borderRadius: 16,
    backgroundColor: '#f8f9fa',
  },
  balanceLabel: {
    fontSize: 16,
    color: '#868e96',
  },
  balanceAmount: {
    fontSize: 28,
    fontWeight: '700',
    marginTop: 8,
    flexWrap: 'wrap',
  },
  statsRow: {
    flexDirection: 'row',
    marginTop: 20,
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: '#dee2e6',
  },
  statItem: {
    flex: 1,
  },
  statLabel: {
    fontSize: 14,
    color: '#868e96',
  },
  statAmount: {
    fontSize: 18,
    fontWeight: '600',
    marginTop: 4,
  },
  statDivider: {
    width: 1,
    backgroundColor: '#dee2e6',
    marginHorizontal: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  seeAll: {
    fontSize: 14,
    color: '#339af0',
  },
  transactionsList: {
    paddingHorizontal: 20,
  },
  transactionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    marginBottom: 8,
  },
  transactionIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconText: {
    fontSize: 20,
    fontWeight: '700',
  },
  transactionInfo: {
    flex: 1,
    marginLeft: 12,
  },
  transactionCategory: {
    fontSize: 16,
    fontWeight: '500',
  },
  transactionDate: {
    fontSize: 12,
    color: '#868e96',
    marginTop: 2,
  },
  transactionAmount: {
    fontSize: 16,
    fontWeight: '600',
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 16,
    color: '#868e96',
    marginBottom: 24,
    textAlign: 'center',
  },
  emptySubtext: {
    fontSize: 14,
    color: '#adb5bd',
    marginTop: 8,
    textAlign: 'center',
  },
  loginButton: {
    backgroundColor: Colors.light.tint,
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 12,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  loginButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  linkButton: {
    paddingVertical: 12,
    paddingHorizontal: 24,
  },
  linkButtonText: {
    fontSize: 14,
    color: Colors.light.tint,
    textDecorationLine: 'underline',
  },
  primaryButton: {
    backgroundColor: Colors.light.tint,
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 12,
    marginTop: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  primaryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 100,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.light.tint,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 8,
  },
});
