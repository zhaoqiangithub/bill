import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { ThemedText } from './themed-text';
import { Account } from '@/db/supabase/schema';
import { formatCurrency } from '@/utils/format';

interface AccountItemProps {
  account: Account;
  onPress?: () => void;
}

const ICON_MAP: { [key: string]: string } = {
  '现金': '💰',
  '银行': '🏦',
  '信用卡': '💳',
  '支付宝': '📱',
  '钱包': '💼',
  '储蓄': '🏪',
};

export function AccountItem({ account, onPress }: AccountItemProps) {
  const getIcon = (iconName: string) => {
    return ICON_MAP[iconName] || '💰';
  };

  return (
    <TouchableOpacity style={styles.container} onPress={onPress}>
      <View style={styles.iconContainer}>
        <Text style={styles.iconEmoji}>{getIcon(account.icon)}</Text>
      </View>
      <View style={styles.info}>
        <ThemedText style={styles.name}>{account.name}</ThemedText>
        <ThemedText style={styles.date}>
          创建于 {new Date(account.created_at || '').toLocaleDateString('zh-CN')}
        </ThemedText>
      </View>
      <ThemedText style={styles.balance}>
        {formatCurrency(account.balance)}
      </ThemedText>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    marginBottom: 8,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconEmoji: {
    fontSize: 24,
  },
  info: {
    flex: 1,
    marginLeft: 12,
  },
  name: {
    fontSize: 16,
    fontWeight: '500',
  },
  date: {
    fontSize: 12,
    color: '#868e96',
    marginTop: 2,
  },
  balance: {
    fontSize: 18,
    fontWeight: '600',
  },
});
