import { StyleSheet, ScrollView, View } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';

export default function ChartsScreen() {
  const expenseData = [
    { label: '餐饮', amount: 1200, color: '#ff6b6b' },
    { label: '交通', amount: 450, color: '#4ecdc4' },
    { label: '购物', amount: 890, color: '#45b7d1' },
    { label: '娱乐', amount: 380, color: '#f9ca24' },
    { label: '其他', amount: 290, color: '#a29bfe' },
  ];

  const maxAmount = Math.max(...expenseData.map(item => item.amount));

  return (
    <ScrollView style={styles.container}>
      <ThemedView style={styles.header}>
        <ThemedText type="title">图表</ThemedText>
      </ThemedView>

      <ThemedView style={styles.chartContainer}>
        <ThemedText type="subtitle" style={styles.chartTitle}>本月支出分类</ThemedText>
        <ThemedView style={styles.barChart}>
          {expenseData.map((item, index) => (
            <ThemedView key={index} style={styles.barItem}>
              <ThemedText style={styles.barLabel}>{item.label}</ThemedText>
              <ThemedView style={styles.barContainer}>
                <ThemedView
                  style={[
                    styles.barFill,
                    {
                      width: `${(item.amount / maxAmount) * 100}%`,
                      backgroundColor: item.color,
                    },
                  ]}
                />
              </ThemedView>
              <ThemedText style={styles.barValue}>¥{item.amount}</ThemedText>
            </ThemedView>
          ))}
        </ThemedView>
      </ThemedView>

      <ThemedView style={styles.section}>
        <ThemedText type="subtitle" style={styles.sectionTitle}>趋势分析</ThemedText>
        <ThemedView style={styles.trendCard}>
          <ThemedText style={styles.trendTitle}>月支出趋势</ThemedText>
          <ThemedText style={styles.trendText}>
            本月支出较上月减少了 12.5%
          </ThemedText>
          <ThemedText style={styles.trendHighlight}>
            继续保持良好的理财习惯！
          </ThemedText>
        </ThemedView>
      </ThemedView>

      <ThemedView style={styles.section}>
        <ThemedText type="subtitle" style={styles.sectionTitle}>收入概览</ThemedText>
        <ThemedView style={styles.statsRow}>
          <ThemedView style={[styles.statCard, styles.halfCard]}>
            <ThemedText style={styles.statLabel}>总收入</ThemedText>
            <ThemedText type="title" style={[styles.statValue, { color: '#2ecc71' }]}>
              ¥24,000
            </ThemedText>
          </ThemedView>
          <ThemedView style={[styles.statCard, styles.halfCard]}>
            <ThemedText style={styles.statLabel}>总支出</ThemedText>
            <ThemedText type="title" style={[styles.statValue, { color: '#ff4757' }]}>
              ¥8,210
            </ThemedText>
          </ThemedView>
        </ThemedView>
        <ThemedView style={styles.balanceCard}>
          <ThemedText style={styles.balanceLabel}>结余</ThemedText>
          <ThemedText type="title" style={styles.balanceValue}>
            ¥15,790
          </ThemedText>
        </ThemedView>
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
  chartContainer: {
    padding: 20,
  },
  chartTitle: {
    marginBottom: 20,
  },
  barChart: {
    gap: 16,
  },
  barItem: {
    gap: 8,
  },
  barLabel: {
    fontSize: 14,
    fontWeight: '500',
  },
  barContainer: {
    height: 30,
    backgroundColor: '#f0f0f0',
    borderRadius: 15,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: 15,
  },
  barValue: {
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'right',
  },
  section: {
    padding: 20,
  },
  sectionTitle: {
    marginBottom: 16,
  },
  trendCard: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  trendTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
  },
  trendText: {
    fontSize: 16,
    marginBottom: 8,
  },
  trendHighlight: {
    fontSize: 14,
    color: '#2ecc71',
    fontWeight: '500',
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  statCard: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
    flex: 1,
  },
  halfCard: {
    flex: 1,
  },
  statLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  balanceCard: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  balanceLabel: {
    fontSize: 16,
    color: '#666',
    marginBottom: 8,
  },
  balanceValue: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#333',
  },
});
