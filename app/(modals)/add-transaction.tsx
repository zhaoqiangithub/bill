import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Alert,
} from 'react-native';
import { router, Stack } from 'expo-router';
import { X, Calendar, DollarSign, UtensilsCrossed, Car, ShoppingBag, Gamepad2, HeartPulse, GraduationCap, Zap, Home, Plane, MoreHorizontal, Briefcase, Gift, TrendingUp, Laptop, Heart, Wallet } from 'lucide-react-native';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useAccountStore } from '@/store/useAccountStore';
import { useTransactionStore } from '@/store/useTransactionStore';
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '@/utils/categories';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

export default function AddTransactionModal() {
  const colorScheme = useColorScheme();
  const { accounts, fetchAccounts } = useAccountStore();
  const { addNewTransaction, loading } = useTransactionStore();

  const [type, setType] = useState<'income' | 'expense'>('expense');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');
  const [accountId, setAccountId] = useState<number | null>(null);
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [description, setDescription] = useState('');

  useEffect(() => {
    fetchAccounts();
  }, []);

  useEffect(() => {
    if (accounts.length > 0 && accountId === null) {
      setAccountId(accounts[0].id || 0);
    }
  }, [accounts]);

  const categories = type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  const getCategoryIcon = (iconName: string) => {
    const iconMap: { [key: string]: any } = {
      'UtensilsCrossed': UtensilsCrossed,
      'Car': Car,
      'ShoppingBag': ShoppingBag,
      'Gamepad2': Gamepad2,
      'HeartPulse': HeartPulse,
      'GraduationCap': GraduationCap,
      'Zap': Zap,
      'Home': Home,
      'Plane': Plane,
      'MoreHorizontal': MoreHorizontal,
      'Briefcase': Briefcase,
      'Gift': Gift,
      'TrendingUp': TrendingUp,
      'Laptop': Laptop,
      'Heart': Heart,
    };
    return iconMap[iconName] || MoreHorizontal;
  };

  const handleSubmit = async () => {
    if (!amount || !category || !accountId) {
      Alert.alert('错误', '请填写所有必填字段');
      return;
    }

    try {
      await addNewTransaction({
        type,
        amount: parseFloat(amount),
        category,
        account_id: accountId,
        date: new Date(date).toISOString(),
        description: description || undefined,
      });
      Alert.alert('成功', '账单添加成功', [
        { text: '确定', onPress: () => router.back() },
      ]);
    } catch (error) {
      Alert.alert('错误', '添加账单失败');
    }
  };

  return (
    <ThemedView style={styles.container}>
      <Stack.Screen
        options={{
          headerShown: true,
          header: () => (
            <View style={styles.header}>
              <TouchableOpacity onPress={() => router.back()}>
                <X size={24} color={Colors[colorScheme ?? 'light'].text} />
              </TouchableOpacity>
              <ThemedText style={styles.headerTitle}>添加账单</ThemedText>
              <View style={{ width: 24 }} />
            </View>
          ),
        }}
      />

      <ScrollView style={styles.content}>
        <View style={styles.section}>
          <ThemedText style={styles.label}>类型</ThemedText>
          <View style={styles.typeSelector}>
            <TouchableOpacity
              style={[
                styles.typeButton,
                type === 'expense' && styles.typeButtonActive,
              ]}
              onPress={() => setType('expense')}
            >
              <ThemedText
                style={[
                  styles.typeButtonText,
                  type === 'expense' && styles.typeButtonTextActive,
                ]}
              >
                支出
              </ThemedText>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.typeButton,
                type === 'income' && styles.typeButtonActive,
              ]}
              onPress={() => setType('income')}
            >
              <ThemedText
                style={[
                  styles.typeButtonText,
                  type === 'income' && styles.typeButtonTextActive,
                ]}
              >
                收入
              </ThemedText>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.section}>
          <ThemedText style={styles.label}>金额</ThemedText>
          <View style={styles.inputContainer}>
            <DollarSign
              size={20}
              color={Colors[colorScheme ?? 'light'].icon}
            />
            <TextInput
              style={styles.input}
              placeholder="0.00"
              placeholderTextColor="#adb5bd"
              value={amount}
              onChangeText={setAmount}
              keyboardType="numeric"
            />
          </View>
        </View>

        <View style={styles.section}>
          <ThemedText style={styles.label}>类别</ThemedText>
          <View style={styles.categoryGrid}>
            {categories.map((cat) => (
              <TouchableOpacity
                key={cat.id}
                style={[
                  styles.categoryButton,
                  category === cat.name && styles.categoryButtonActive,
                ]}
                onPress={() => setCategory(cat.name)}
              >
                {React.createElement(getCategoryIcon(cat.icon), {
                  size: 24,
                  color: category === cat.name ? '#fff' : cat.color,
                })}
                <ThemedText
                  style={[
                    styles.categoryText,
                    category === cat.name && styles.categoryTextActive,
                  ]}
                >
                  {cat.name}
                </ThemedText>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <ThemedText style={styles.label}>账户</ThemedText>
          <View style={styles.accountSelector}>
            {accounts.map((account) => (
              <TouchableOpacity
                key={account.id}
                style={[
                  styles.accountButton,
                  accountId === account.id && styles.accountButtonActive,
                ]}
                onPress={() => setAccountId(account.id || 0)}
              >
                <Wallet
                  size={24}
                  color={accountId === account.id ? '#fff' : Colors[colorScheme ?? 'light'].tint}
                />
                <ThemedText
                  style={[
                    styles.accountName,
                    accountId === account.id && styles.accountNameActive,
                  ]}
                >
                  {account.name}
                </ThemedText>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <ThemedText style={styles.label}>日期</ThemedText>
          <View style={styles.inputContainer}>
            <Calendar
              size={20}
              color={Colors[colorScheme ?? 'light'].icon}
            />
            <TextInput
              style={styles.input}
              placeholder="YYYY-MM-DD"
              placeholderTextColor="#adb5bd"
              value={date}
              onChangeText={setDate}
            />
          </View>
        </View>

        <View style={styles.section}>
          <ThemedText style={styles.label}>描述（可选）</ThemedText>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="添加备注..."
            placeholderTextColor="#adb5bd"
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={3}
          />
        </View>

        <TouchableOpacity
          style={[
            styles.submitButton,
            { backgroundColor: Colors[colorScheme ?? 'light'].tint },
          ]}
          onPress={handleSubmit}
          disabled={loading}
        >
          <ThemedText style={styles.submitButtonText}>
            {loading ? '提交中...' : '添加账单'}
          </ThemedText>
        </TouchableOpacity>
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
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 20,
    paddingTop: 60,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  section: {
    marginBottom: 24,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  typeSelector: {
    flexDirection: 'row',
    gap: 12,
  },
  typeButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    backgroundColor: '#f1f3f5',
    alignItems: 'center',
  },
  typeButtonActive: {
    backgroundColor: '#339af0',
  },
  typeButtonText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#868e96',
  },
  typeButtonTextActive: {
    color: '#fff',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#dee2e6',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 8,
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: '#212529',
  },
  textArea: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  categoryButton: {
    width: '30%',
    padding: 12,
    borderRadius: 8,
    backgroundColor: '#f1f3f5',
    alignItems: 'center',
  },
  categoryButtonActive: {
    backgroundColor: '#339af0',
  },
  categoryIcon: {
    fontSize: 24,
    marginBottom: 4,
  },
  categoryText: {
    fontSize: 14,
    color: '#495057',
  },
  categoryTextActive: {
    color: '#fff',
  },
  accountSelector: {
    gap: 8,
  },
  accountButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 8,
    backgroundColor: '#f1f3f5',
    gap: 12,
  },
  accountButtonActive: {
    backgroundColor: '#339af0',
  },
  accountIcon: {
    fontSize: 24,
  },
  accountName: {
    fontSize: 16,
    color: '#495057',
  },
  accountNameActive: {
    color: '#fff',
  },
  submitButton: {
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 20,
  },
  submitButtonText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
  },
});
