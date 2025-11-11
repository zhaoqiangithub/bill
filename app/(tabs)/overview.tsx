import { StyleSheet, ScrollView, View } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';

export default function OverviewScreen() {
  return (
    <ScrollView style={styles.container}>
      <ThemedView style={styles.header}>
        <ThemedText type="title">总览</ThemedText>
      </ThemedView>

      <ThemedView style={styles.statsContainer}>
        <ThemedView style={styles.statCard}>
          <ThemedText style={styles.statLabel}>总余额</ThemedText>
          <ThemedText type="title" style={styles.statValue}>¥12,345.67</ThemedText>
        </ThemedView>
      </ThemedView>

      <ThemedView style={styles.statsRow}>
        <ThemedView style={[styles.statCard, styles.halfCard]}>
          <ThemedText style={styles.statLabel}>本月支出</ThemedText>
          <ThemedText type="title" style={[styles.statValue, { color: '#ff4757' }]}>¥3,210.00</ThemedText>
        </ThemedView>
        <ThemedView style={[styles.statCard, styles.halfCard]}>
          <ThemedText style={styles.statLabel}>本月收入</ThemedText>
          <ThemedText type="title" style={[styles.statValue, { color: '#2ecc71' }]}>¥8,000.00</ThemedText>
        </ThemedView>
      </ThemedView>

      <ThemedView style={styles.section}>
        <ThemedText type="subtitle" style={styles.sectionTitle}>最近交易</ThemedText>
        <ThemedView style={styles.transactionItem}>
          <ThemedView style={styles.transactionInfo}>
            <ThemedText style={styles.transactionName}>超市购物</ThemedText>
            <ThemedText style={styles.transactionDate}>今天 14:30</ThemedText>
          </ThemedView>
          <ThemedText style={[styles.transactionAmount, { color: '#ff4757' }]}>-¥156.80</ThemedText>
        </ThemedView>
        <ThemedView style={styles.transactionItem}>
          <ThemedView style={styles.transactionInfo}>
            <ThemedText style={styles.transactionName}>工资</ThemedText>
            <ThemedText style={styles.transactionDate}>昨天 09:00</ThemedText>
          </ThemedView>
          <ThemedText style={[styles.transactionAmount, { color: '#2ecc71' }]}>+¥8,000.00</ThemedText>
        </ThemedView>
        <ThemedView style={styles.transactionItem}>
          <ThemedView style={styles.transactionInfo}>
            <ThemedText style={styles.transactionName}>地铁</ThemedText>
            <ThemedText style={styles.transactionDate}>12-10 18:45</ThemedText>
          </ThemedView>
          <ThemedText style={[styles.transactionAmount, { color: '#ff4757' }]}>-¥6.00</ThemedText>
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
  statsContainer: {
    padding: 20,
    paddingTop: 0,
  },
  statsRow: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    gap: 12,
  },
  statCard: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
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
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
  },
  section: {
    padding: 20,
  },
  sectionTitle: {
    marginBottom: 16,
  },
  transactionItem: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  transactionInfo: {
    flex: 1,
  },
  transactionName: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 4,
  },
  transactionDate: {
    fontSize: 12,
    color: '#999',
  },
  transactionAmount: {
    fontSize: 18,
    fontWeight: 'bold',
  },
});
