import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { ThemedText } from './themed-text';
import { formatCurrency } from '@/utils/format';
import { Wallet } from 'lucide-react-native';

interface BalanceCardProps {
  totalBalance: number;
  totalIncome: number;
  totalExpenses: number;
}

export function BalanceCard({ totalBalance, totalIncome, totalExpenses }: BalanceCardProps) {
  return (
    <View style={styles.card}>
      <View style={styles.iconContainer}>
        <Wallet size={32} color="#fff" />
      </View>
      <ThemedText style={styles.label}>总余额</ThemedText>
      <ThemedText style={styles.amount}>{formatCurrency(totalBalance)}</ThemedText>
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
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#f8f9fa',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
  },
  iconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#f472b6',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  label: {
    fontSize: 16,
    color: '#868e96',
  },
  amount: {
    fontSize: 36,
    fontWeight: '700',
    marginTop: 8,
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
});
