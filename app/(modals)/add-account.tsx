import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Alert,
} from 'react-native';
import { router, Stack } from 'expo-router';
import { X, Wallet, DollarSign } from 'lucide-react-native';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useAccountStore } from '@/store/useAccountStore';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

const ACCOUNT_ICONS = [
  { icon: '💰', name: '现金' },
  { icon: '🏦', name: '银行' },
  { icon: '💳', name: '信用卡' },
  { icon: '📱', name: '支付宝' },
  { icon: '💼', name: '钱包' },
  { icon: '🏪', name: '储蓄' },
];

export default function AddAccountModal() {
  const colorScheme = useColorScheme();
  const { addNewAccount, loading } = useAccountStore();

  const [name, setName] = useState('');
  const [balance, setBalance] = useState('');
  const [selectedIcon, setSelectedIcon] = useState(ACCOUNT_ICONS[0]);

  const handleSubmit = async () => {
    if (!name || !balance) {
      Alert.alert('错误', '请填写所有必填字段');
      return;
    }

    try {
      await addNewAccount({
        name,
        balance: parseFloat(balance),
        icon: selectedIcon.name,
      });
      Alert.alert('成功', '账户添加成功', [
        { text: '确定', onPress: () => router.back() },
      ]);
    } catch (error) {
      Alert.alert('错误', '添加账户失败');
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
              <ThemedText style={styles.headerTitle}>添加账户</ThemedText>
              <View style={{ width: 24 }} />
            </View>
          ),
        }}
      />

      <View style={styles.content}>
        <View style={styles.section}>
          <ThemedText style={styles.label}>账户名称</ThemedText>
          <View style={styles.inputContainer}>
            <Wallet
              size={20}
              color={Colors[colorScheme ?? 'light'].icon}
            />
            <TextInput
              style={styles.input}
              placeholder="如：招商银行储蓄卡"
              placeholderTextColor="#adb5bd"
              value={name}
              onChangeText={setName}
            />
          </View>
        </View>

        <View style={styles.section}>
          <ThemedText style={styles.label}>初始余额</ThemedText>
          <View style={styles.inputContainer}>
            <DollarSign
              size={20}
              color={Colors[colorScheme ?? 'light'].icon}
            />
            <TextInput
              style={styles.input}
              placeholder="0.00"
              placeholderTextColor="#adb5bd"
              value={balance}
              onChangeText={setBalance}
              keyboardType="numeric"
            />
          </View>
        </View>

        <View style={styles.section}>
          <ThemedText style={styles.label}>选择图标</ThemedText>
          <View style={styles.iconGrid}>
            {ACCOUNT_ICONS.map((item) => (
              <TouchableOpacity
                key={item.icon}
                style={[
                  styles.iconButton,
                  selectedIcon.icon === item.icon && styles.iconButtonActive,
                ]}
                onPress={() => setSelectedIcon(item)}
              >
                <Text style={styles.iconEmoji}>{item.icon}</Text>
                <ThemedText
                  style={[
                    styles.iconName,
                    selectedIcon.icon === item.icon && styles.iconNameActive,
                  ]}
                >
                  {item.name}
                </ThemedText>
              </TouchableOpacity>
            ))}
          </View>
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
            {loading ? '提交中...' : '添加账户'}
          </ThemedText>
        </TouchableOpacity>
      </View>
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
  iconGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  iconButton: {
    width: '30%',
    padding: 16,
    borderRadius: 12,
    backgroundColor: '#f1f3f5',
    alignItems: 'center',
  },
  iconButtonActive: {
    backgroundColor: '#339af0',
  },
  iconEmoji: {
    fontSize: 32,
    marginBottom: 8,
  },
  iconName: {
    fontSize: 14,
    color: '#495057',
  },
  iconNameActive: {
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
