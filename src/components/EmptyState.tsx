import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '@/src/theme/ThemeProvider';

interface EmptyStateProps {
  icon?: string;
  title: string;
  subtitle?: string;
}

export function EmptyState({ icon = '◌', title, subtitle }: EmptyStateProps) {
  const { colors, spacing, typography } = useTheme();

  return (
    <View style={[styles.container, { padding: spacing.xl }]}>
      <Text style={[styles.icon, { color: colors.clay }]}>{icon}</Text>
      <Text style={[typography.h3, { color: colors.ink, textAlign: 'center', marginTop: spacing.md }]}>
        {title}
      </Text>
      {subtitle && (
        <Text
          style={[
            typography.body,
            { color: colors.inkMuted, textAlign: 'center', marginTop: spacing.sm },
          ]}
        >
          {subtitle}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: {
    fontSize: 48,
  },
});
