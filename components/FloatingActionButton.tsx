import React, { useState } from 'react';
import { View, TouchableOpacity, StyleSheet, Animated } from 'react-native';
import { Plus, FileText, Mic, Camera } from 'lucide-react-native';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

interface SubAction {
  icon: React.ReactNode;
  label: string;
  onPress: () => void;
}

interface FloatingActionButtonProps {
  mainAction?: {
    icon: React.ReactNode;
    onPress: () => void;
  };
  subActions?: SubAction[];
}

export function FloatingActionButton({ mainAction, subActions = [] }: FloatingActionButtonProps) {
  const colorScheme = useColorScheme();
  const [isExpanded, setIsExpanded] = useState(false);
  const [animation] = useState(new Animated.Value(0));

  const toggleExpansion = () => {
    setIsExpanded(!isExpanded);
    Animated.spring(animation, {
      toValue: isExpanded ? 0 : 1,
      useNativeDriver: true,
    }).start();
  };

  const scale = animation;
  const opacity = animation;

  return (
    <View style={styles.container}>
      {subActions.map((action, index) => {
        const translateY = scale.interpolate({
          inputRange: [0, 1],
          outputRange: [0, -60 * (index + 1)],
        });

        const scaleValue = opacity.interpolate({
          inputRange: [0, 0.5, 1],
          outputRange: [0, 0.5, 1],
        });

        return (
          <Animated.View
            key={index}
            style={[
              styles.subActionContainer,
              {
                transform: [{ translateY }],
                opacity: scaleValue,
              },
            ]}
          >
            <TouchableOpacity
              style={[styles.subActionButton, { backgroundColor: Colors[colorScheme ?? 'light'].tint }]}
              onPress={action.onPress}
            >
              {action.icon}
            </TouchableOpacity>
            <View style={styles.subActionLabel}>
              {action.label}
            </View>
          </Animated.View>
        );
      })}

      <TouchableOpacity
        style={[styles.mainButton, { backgroundColor: Colors[colorScheme ?? 'light'].tint }]}
        onPress={mainAction?.onPress || toggleExpansion}
      >
        {mainAction?.icon || <Plus size={32} color="#fff" />}
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    right: 20,
    bottom: 90,
    alignItems: 'flex-end',
  },
  subActionContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  subActionButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  subActionLabel: {
    backgroundColor: '#495057',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  mainButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 8,
  },
});
