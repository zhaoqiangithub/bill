import { Tabs } from 'expo-router';
import React from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { Link } from 'expo-router';
import type { ColorSchemeName } from 'react-native';
import { ProtectedRoute } from '@/components/protected-route';

import { HapticTab } from '@/components/haptic-tab';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

function FloatingActionButton({ colorScheme }: { colorScheme: ColorSchemeName }) {
  const styles = getStyles(colorScheme);
  return (
    <Link href="/(modals)/add-transaction" asChild>
      <TouchableOpacity style={styles.fab}>
        <ThemedText style={styles.fabText}>+</ThemedText>
      </TouchableOpacity>
    </Link>
  );
}

export default function TabLayout() {
  const colorScheme = useColorScheme();
  const styles = getStyles(colorScheme);

  return (
    <ProtectedRoute>
      <View style={{ flex: 1 }}>
        <Tabs
          screenOptions={{
            tabBarActiveTintColor: Colors[colorScheme ?? 'light'].tint,
            headerShown: false,
            tabBarButton: HapticTab,
          }}>
          <Tabs.Screen
            name="index"
            options={{
              title: '首页',
              tabBarIcon: ({ color }) => <IconSymbol size={28} name="house.fill" color={color} />,
            }}
          />
          <Tabs.Screen
            name="statistics"
            options={{
              title: '统计',
              tabBarIcon: ({ color }) => <IconSymbol size={28} name="chart.bar" color={color} />,
            }}
          />
          <Tabs.Screen
            name="wallet"
            options={{
              title: '钱包',
              tabBarIcon: ({ color }) => <IconSymbol size={28} name="creditcard" color={color} />,
            }}
          />
          <Tabs.Screen
            name="profile"
            options={{
              title: '个人资料',
              tabBarIcon: ({ color }) => <IconSymbol size={28} name="person.fill" color={color} />,
            }}
          />
        </Tabs>
        <FloatingActionButton colorScheme={colorScheme} />
      </View>
    </ProtectedRoute>
  );
}

const getStyles = (colorScheme: ColorSchemeName) => StyleSheet.create({
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 100,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors[colorScheme ?? 'light'].tint,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 8,
  },
  fabText: {
    fontSize: 32,
    color: '#fff',
    fontWeight: '300',
    lineHeight: 32,
  },
});
