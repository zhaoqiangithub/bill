import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { ThemedText } from './themed-text';
import { getCategoriesByType } from '@/utils/categories';

interface CategoryPickerProps {
  type: 'income' | 'expense';
  selectedCategory: string;
  onSelect: (category: string) => void;
}

export function CategoryPicker({ type, selectedCategory, onSelect }: CategoryPickerProps) {
  const categories = getCategoriesByType(type);

  return (
    <View style={styles.container}>
      <View style={styles.grid}>
        {categories.map((category) => (
          <TouchableOpacity
            key={category.id}
            style={[
              styles.categoryButton,
              selectedCategory === category.name && styles.categoryButtonActive,
            ]}
            onPress={() => onSelect(category.name)}
          >
            <Text style={styles.categoryIcon}>💰</Text>
            <ThemedText
              style={[
                styles.categoryText,
                selectedCategory === category.name && styles.categoryTextActive,
              ]}
            >
              {category.name}
            </ThemedText>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginVertical: 12,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  categoryButton: {
    width: '30%',
    padding: 12,
    borderRadius: 8,
    backgroundColor: '#f1f3f5',
    alignItems: 'center',
  },
  categoryButtonActive: {
    backgroundColor: '#339af0',
  },
  categoryIcon: {
    fontSize: 24,
    marginBottom: 4,
  },
  categoryText: {
    fontSize: 14,
    color: '#495057',
  },
  categoryTextActive: {
    color: '#fff',
  },
});
