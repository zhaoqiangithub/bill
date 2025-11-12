import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { ThemedText } from './themed-text';
import { Transaction } from '@/db/supabase/schema';
import { formatCurrency, formatDate } from '@/utils/format';

interface TransactionItemProps {
  transaction: Transaction;
  onPress?: () => void;
}

export function TransactionItem({ transaction, onPress }: TransactionItemProps) {
  return (
    <TouchableOpacity style={styles.container} onPress={onPress}>
      <View style={styles.iconContainer}>
        <Text style={styles.iconText}>
          {transaction.type === 'income' ? '+' : '-'}
        </Text>
      </View>
      <View style={styles.info}>
        <ThemedText style={styles.category}>{transaction.category}</ThemedText>
        <ThemedText style={styles.date}>{formatDate(transaction.date)}</ThemedText>
        {transaction.description && (
          <ThemedText style={styles.description}>{transaction.description}</ThemedText>
        )}
      </View>
      <ThemedText
        style={[
          styles.amount,
          { color: transaction.type === 'income' ? '#51cf66' : '#ff6b6b' },
        ]}
      >
        {transaction.type === 'income' ? '+' : '-'}
        {formatCurrency(transaction.amount)}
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
  info: {
    flex: 1,
    marginLeft: 12,
  },
  category: {
    fontSize: 16,
    fontWeight: '500',
  },
  date: {
    fontSize: 12,
    color: '#868e96',
    marginTop: 2,
  },
  description: {
    fontSize: 12,
    color: '#adb5bd',
    marginTop: 2,
  },
  amount: {
    fontSize: 16,
    fontWeight: '600',
  },
});
