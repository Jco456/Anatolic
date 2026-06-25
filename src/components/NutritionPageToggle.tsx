import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/src/theme/ThemeProvider';

export type NutritionPage = 'log' | 'chat';

interface NutritionPageToggleProps {
  value: NutritionPage;
  onChange: (page: NutritionPage) => void;
}

const OPTIONS: { id: NutritionPage; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { id: 'log', label: 'Today', icon: 'restaurant-outline' },
  { id: 'chat', label: 'Coach', icon: 'chatbubble-ellipses-outline' },
];

export function NutritionPageToggle({ value, onChange }: NutritionPageToggleProps) {
  const { colors, spacing, typography, radii } = useTheme();

  return (
    <View
      style={[
        styles.track,
        {
          marginHorizontal: spacing.lg,
          marginBottom: spacing.md,
          backgroundColor: colors.creamDark,
          borderRadius: radii.lg,
          borderColor: colors.glassBorder,
          padding: 4,
        },
      ]}
    >
      {OPTIONS.map((option) => {
        const active = value === option.id;
        return (
          <Pressable
            key={option.id}
            onPress={() => onChange(option.id)}
            style={[
              styles.segment,
              {
                borderRadius: radii.md,
                backgroundColor: active ? colors.white : 'transparent',
              },
            ]}
          >
            <Ionicons
              name={option.icon}
              size={16}
              color={active ? colors.clay : colors.inkMuted}
            />
            <Text
              style={[
                typography.bodyBold,
                {
                  color: active ? colors.ink : colors.inkMuted,
                  fontSize: 14,
                },
              ]}
            >
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    flexDirection: 'row',
    borderWidth: 1,
  },
  segment: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
  },
});
