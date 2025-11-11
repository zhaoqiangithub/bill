import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useTransactionStore } from '@/store/useTransactionStore';
import { formatCurrency, formatDate } from '@/utils/format';
import { BarChart } from 'react-native-gifted-charts';

type TimeRange = 'week' | 'month' | 'year';

export default function StatisticsScreen() {
  const [timeRange, setTimeRange] = useState<TimeRange>('month');
  const { transactions, fetchTransactions, loading } = useTransactionStore();

  useEffect(() => {
    fetchTransactions();
  }, []);

  const getFilteredTransactions = () => {
    const now = new Date();
    const filterDate = new Date();

    switch (timeRange) {
      case 'week':
        filterDate.setDate(now.getDate() - 7);
        break;
      case 'month':
        filterDate.setMonth(now.getMonth() - 1);
        break;
      case 'year':
        filterDate.setFullYear(now.getFullYear() - 1);
        break;
    }

    return transactions.filter((t) => new Date(t.date) >= filterDate);
  };

  const filteredTransactions = getFilteredTransactions();

  const expenseTransactions = filteredTransactions.filter((t) => t.type === 'expense');

  const getChartData = () => {
    const groupedData: { [key: string]: number } = {};

    expenseTransactions.forEach((transaction) => {
      const category = transaction.category;
      if (!groupedData[category]) {
        groupedData[category] = 0;
      }
      groupedData[category] += transaction.amount;
    });

    return Object.entries(groupedData)
      .map(([category, amount], index) => ({
        value: amount,
        label: category,
        frontColor: `hsl(${index * 45}, 70%, 60%)`,
      }))
      .sort((a, b) => b.value - a.value);
  };

  const chartData = getChartData();

  const timeRangeOptions = [
    { key: 'week', label: '每周' },
    { key: 'month', label: '每月' },
    { key: 'year', label: '每年' },
  ] as const;

  return (
    <ThemedView style={styles.container}>
      <View style={styles.header}>
        <ThemedText style={styles.title}>统计</ThemedText>
      </View>

      <View style={styles.timeRangeContainer}>
        {timeRangeOptions.map((option) => (
          <TouchableOpacity
            key={option.key}
            style={[
              styles.timeRangeButton,
              timeRange === option.key && styles.timeRangeButtonActive,
            ]}
            onPress={() => setTimeRange(option.key)}
          >
            <ThemedText
              style={[
                styles.timeRangeText,
                timeRange === option.key && styles.timeRangeTextActive,
              ]}
            >
              {option.label}
            </ThemedText>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView style={styles.content}>
        <View style={styles.chartContainer}>
          <ThemedText style={styles.chartTitle}>支出分布</ThemedText>
          {chartData.length > 0 ? (
            <BarChart
              data={chartData}
              width={320}
              height={200}
              barWidth={40}
              spacing={20}
              roundedTop
              hideRules
              yAxisThickness={0}
              xAxisThickness={0}
              labelWidth={40}
            />
          ) : (
            <View style={styles.emptyChart}>
              <ThemedText style={styles.emptyText}>暂无数据</ThemedText>
            </View>
          )}
        </View>

        <View style={styles.sectionHeader}>
          <ThemedText style={styles.sectionTitle}>账单列表</ThemedText>
        </View>

        {filteredTransactions.length === 0 ? (
          <View style={styles.emptyState}>
            <ThemedText style={styles.emptyText}>暂无账单记录</ThemedText>
          </View>
        ) : (
          <View style={styles.transactionsList}>
            {filteredTransactions.map((transaction) => (
              <View key={transaction.id} style={styles.transactionItem}>
                <View style={styles.transactionIcon}>
                  <Text style={[styles.iconText, { color: transaction.type === 'income' ? '#51cf66' : '#ff6b6b' }]}>
                    {transaction.type === 'income' ? '+' : '-'}
                  </Text>
                </View>
                <View style={styles.transactionInfo}>
                  <ThemedText style={styles.transactionCategory}>
                    {transaction.category}
                  </ThemedText>
                  <ThemedText style={styles.transactionDate}>
                    {formatDate(transaction.date)}
                  </ThemedText>
                  {transaction.description && (
                    <ThemedText style={styles.transactionDescription}>
                      {transaction.description}
                    </ThemedText>
                  )}
                </View>
                <ThemedText
                  style={[
                    styles.transactionAmount,
                    { color: transaction.type === 'income' ? '#51cf66' : '#ff6b6b' },
                  ]}
                >
                  {transaction.type === 'income' ? '+' : '-'}
                  {formatCurrency(transaction.amount)}
                </ThemedText>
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
    padding: 20,
    paddingTop: 60,
    paddingBottom: 10,
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
  },
  timeRangeContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    gap: 10,
  },
  timeRangeButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: '#f1f3f5',
    alignItems: 'center',
  },
  timeRangeButtonActive: {
    backgroundColor: '#339af0',
  },
  timeRangeText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#868e96',
  },
  timeRangeTextActive: {
    color: '#fff',
  },
  content: {
    flex: 1,
  },
  chartContainer: {
    margin: 20,
    padding: 20,
    borderRadius: 16,
    backgroundColor: '#f8f9fa',
  },
  chartTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 20,
  },
  emptyChart: {
    height: 200,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sectionHeader: {
    paddingHorizontal: 20,
    marginTop: 20,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  transactionsList: {
    paddingHorizontal: 20,
    paddingBottom: 20,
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
  transactionDescription: {
    fontSize: 12,
    color: '#adb5bd',
    marginTop: 2,
  },
  transactionAmount: {
    fontSize: 16,
    fontWeight: '600',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
  },
  emptyText: {
    fontSize: 16,
    color: '#868e96',
  },
});
