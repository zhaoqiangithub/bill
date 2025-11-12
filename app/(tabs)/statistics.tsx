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
import { useAuthStore } from '@/store/useAuthStore';
import { formatCurrency, formatDate } from '@/utils/format';
import { BarChart, PieChart } from 'react-native-gifted-charts';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react-native';

type TimeRange = 'week' | 'month' | 'year';

export default function StatisticsScreen() {
  const [timeRange, setTimeRange] = useState<TimeRange>('month');
  const { user } = useAuthStore();
  const { transactions, fetchTransactions, loading } = useTransactionStore();

  useEffect(() => {
    if (user?.id) {
      fetchTransactions();
    }
  }, [user]);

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
  const incomeTransactions = filteredTransactions.filter((t) => t.type === 'income');

  const getTotalExpenses = () => expenseTransactions.reduce((sum, t) => sum + t.amount, 0);
  const getTotalIncome = () => incomeTransactions.reduce((sum, t) => sum + t.amount, 0);
  const getBalance = () => getTotalIncome() - getTotalExpenses();

  const getMonthlyTrend = () => {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    const currentMonthTransactions = transactions.filter((t) => {
      const date = new Date(t.date);
      return date.getMonth() === currentMonth && date.getFullYear() === currentYear;
    });

    const lastMonth = currentMonth === 0 ? 11 : currentMonth - 1;
    const lastMonthYear = currentMonth === 0 ? currentYear - 1 : currentYear;

    const lastMonthTransactions = transactions.filter((t) => {
      const date = new Date(t.date);
      return date.getMonth() === lastMonth && date.getFullYear() === lastMonthYear;
    });

    const currentExpenses = currentMonthTransactions
      .filter((t) => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);

    const lastExpenses = lastMonthTransactions
      .filter((t) => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);

    if (lastExpenses === 0) return { percentage: 0, trend: 'stable' as const };

    const percentage = ((currentExpenses - lastExpenses) / lastExpenses) * 100;
    return {
      percentage: Math.abs(percentage),
      trend: percentage > 0 ? 'increase' : percentage < 0 ? 'decrease' : 'stable'
    };
  };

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

  const getPieData = () => {
    return chartData.map((item, index) => ({
      value: item.value,
      label: item.label,
      color: `hsl(${index * 45}, 70%, 60%)`,
    }));
  };

  const trend = getMonthlyTrend();
  const totalExpenses = getTotalExpenses();
  const totalIncome = getTotalIncome();
  const balance = getBalance();

  const getTrendIcon = () => {
    switch (trend.trend) {
      case 'increase': return <TrendingUp size={20} color="#ff6b6b" />;
      case 'decrease': return <TrendingDown size={20} color="#51cf66" />;
      default: return <Minus size={20} color="#868e96" />;
    }
  };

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
        {/* 概览卡片 */}
        <View style={styles.overviewContainer}>
          <View style={[styles.overviewCard, styles.incomeCard]}>
            <ThemedText style={styles.overviewLabel}>总收入</ThemedText>
            <ThemedText style={styles.overviewAmount}>
              {formatCurrency(totalIncome)}
            </ThemedText>
          </View>
          <View style={[styles.overviewCard, styles.expenseCard]}>
            <ThemedText style={styles.overviewLabel}>总支出</ThemedText>
            <ThemedText style={styles.overviewAmount}>
              {formatCurrency(totalExpenses)}
            </ThemedText>
          </View>
          <View style={[styles.overviewCard, styles.balanceCard]}>
            <ThemedText style={styles.overviewLabel}>结余</ThemedText>
            <ThemedText style={[
              styles.overviewAmount,
              { color: balance >= 0 ? '#51cf66' : '#ff6b6b' }
            ]}>
              {formatCurrency(balance)}
            </ThemedText>
          </View>
        </View>

        {/* 趋势分析 */}
        <View style={styles.trendContainer}>
          <ThemedText style={styles.trendTitle}>月度趋势</ThemedText>
          <View style={styles.trendCard}>
            <View style={styles.trendHeader}>
              {getTrendIcon()}
              <ThemedText style={styles.trendText}>
                支出较上月{trend.trend === 'increase' ? '增加' : trend.trend === 'decrease' ? '减少' : '持平'}
                {trend.percentage.toFixed(1)}%
              </ThemedText>
            </View>
            <ThemedText style={styles.trendSubtext}>
              {trend.trend === 'decrease' ? '继续保持良好的理财习惯！' :
               trend.trend === 'increase' ? '建议适当控制支出' : '支出保持稳定'}
            </ThemedText>
          </View>
        </View>

        {/* 图表容器 */}
        <View style={styles.chartsContainer}>
          <View style={styles.chartContainer}>
            <ThemedText style={styles.chartTitle}>支出分布 - 柱状图</ThemedText>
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

          {chartData.length > 0 && (
            <View style={styles.chartContainer}>
              <ThemedText style={styles.chartTitle}>支出分布 - 饼图</ThemedText>
              <View style={{ width: 320, height: 200 }}>
                <PieChart
                  data={getPieData()}
                  radius={80}
                  showText
                  textColor="#000"
                  textSize={12}
                />
              </View>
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
  overviewContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    gap: 10,
    marginBottom: 20,
  },
  overviewCard: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    minWidth: 0,
  },
  incomeCard: {
    backgroundColor: '#e7f5ff',
  },
  expenseCard: {
    backgroundColor: '#fff5f5',
  },
  balanceCard: {
    backgroundColor: '#f0fdf4',
  },
  overviewLabel: {
    fontSize: 12,
    color: '#868e96',
    marginBottom: 4,
  },
  overviewAmount: {
    fontSize: 14,
    fontWeight: '700',
    color: '#212529',
    flexWrap: 'wrap',
    textAlign: 'center',
  },
  trendContainer: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  trendTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 12,
  },
  trendCard: {
    padding: 16,
    borderRadius: 12,
    backgroundColor: '#f8f9fa',
    borderLeftWidth: 4,
    borderLeftColor: '#339af0',
  },
  trendHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  trendText: {
    fontSize: 16,
    fontWeight: '500',
  },
  trendSubtext: {
    fontSize: 14,
    color: '#868e96',
  },
  chartsContainer: {
    gap: 20,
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
    flexWrap: 'wrap',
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
