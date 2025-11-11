import { StyleSheet, ScrollView, View, TouchableOpacity } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';

export default function BillsScreen() {
  return (
    <ScrollView style={styles.container}>
      <ThemedView style={styles.header}>
        <ThemedText type="title">账单</ThemedText>
      </ThemedView>

      <ThemedView style={styles.filterContainer}>
        <TouchableOpacity style={styles.filterButton}>
          <ThemedText style={styles.filterButtonText}>全部</ThemedText>
        </TouchableOpacity>
        <TouchableOpacity style={styles.filterButton}>
          <ThemedText style={styles.filterButtonText}>收入</ThemedText>
        </TouchableOpacity>
        <TouchableOpacity style={styles.filterButton}>
          <ThemedText style={styles.filterButtonText}>支出</ThemedText>
        </TouchableOpacity>
        <TouchableOpacity style={styles.filterButton}>
          <ThemedText style={styles.filterButtonText}>转账</ThemedText>
        </TouchableOpacity>
      </ThemedView>

      <ThemedView style={styles.billsList}>
        <ThemedText type="subtitle" style={styles.sectionTitle}>今日</ThemedText>

        <ThemedView style={styles.billItem}>
          <View style={styles.billIconContainer}>
            <ThemedText style={styles.billIcon}>🛒</ThemedText>
          </View>
          <ThemedView style={styles.billInfo}>
            <ThemedText style={styles.billName}>超市购物</ThemedText>
            <ThemedText style={styles.billCategory}>餐饮</ThemedText>
            <ThemedText style={styles.billDate}>今天 14:30</ThemedText>
          </ThemedView>
          <ThemedText style={[styles.billAmount, { color: '#ff4757' }]}>-¥156.80</ThemedText>
        </ThemedView>

        <ThemedView style={styles.billItem}>
          <View style={styles.billIconContainer}>
            <ThemedText style={styles.billIcon}>🚇</ThemedText>
          </View>
          <ThemedView style={styles.billInfo}>
            <ThemedText style={styles.billName}>地铁出行</ThemedText>
            <ThemedText style={styles.billCategory}>交通</ThemedText>
            <ThemedText style={styles.billDate}>今天 08:20</ThemedText>
          </ThemedView>
          <ThemedText style={[styles.billAmount, { color: '#ff4757' }]}>-¥6.00</ThemedText>
        </ThemedView>

        <ThemedText type="subtitle" style={styles.sectionTitle}>12月10日</ThemedText>

        <ThemedView style={styles.billItem}>
          <View style={styles.billIconContainer}>
            <ThemedText style={styles.billIcon}>💰</ThemedText>
          </View>
          <ThemedView style={styles.billInfo}>
            <ThemedText style={styles.billName}>工资</ThemedText>
            <ThemedText style={styles.billCategory}>收入</ThemedText>
            <ThemedText style={styles.billDate}>12月10日 09:00</ThemedText>
          </ThemedView>
          <ThemedText style={[styles.billAmount, { color: '#2ecc71' }]}>+¥8,000.00</ThemedText>
        </ThemedView>

        <ThemedView style={styles.billItem}>
          <View style={styles.billIconContainer}>
            <ThemedText style={styles.billIcon}>☕</ThemedText>
          </View>
          <ThemedView style={styles.billInfo}>
            <ThemedText style={styles.billName}>咖啡</ThemedText>
            <ThemedText style={styles.billCategory}>餐饮</ThemedText>
            <ThemedText style={styles.billDate}>12月10日 11:30</ThemedText>
          </ThemedView>
          <ThemedText style={[styles.billAmount, { color: '#ff4757' }]}>-¥32.00</ThemedText>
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
  filterContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    gap: 10,
    marginBottom: 20,
  },
  filterButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#f0f0f0',
    borderRadius: 20,
  },
  filterButtonText: {
    fontSize: 14,
  },
  sectionTitle: {
    marginBottom: 16,
    paddingHorizontal: 20,
  },
  billsList: {
    paddingBottom: 20,
  },
  billItem: {
    backgroundColor: '#fff',
    padding: 16,
    marginHorizontal: 20,
    marginBottom: 12,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  billIconContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#f8f9fa',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  billIcon: {
    fontSize: 24,
  },
  billInfo: {
    flex: 1,
  },
  billName: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 2,
  },
  billCategory: {
    fontSize: 12,
    color: '#999',
    marginBottom: 2,
  },
  billDate: {
    fontSize: 12,
    color: '#ccc',
  },
  billAmount: {
    fontSize: 18,
    fontWeight: 'bold',
  },
});
