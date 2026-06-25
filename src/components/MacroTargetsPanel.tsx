import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { MacroRing } from '@/src/components/MacroRing';
import { useTheme } from '@/src/theme/ThemeProvider';
import { MacroTargets } from '@/src/features/profile/types';

interface MacroTargetsPanelProps {
  macros: MacroTargets;
}

export function MacroTargetsPanel({ macros }: MacroTargetsPanelProps) {
  const { colors, spacing, typography } = useTheme();

  return (
    <View style={styles.wrapper}>
      <View style={styles.row}>
        <MacroRing label="protein" value={macros.protein} unit="g" size={80} />
        <MacroRing label="carbs" value={macros.carbs} unit="g" size={80} />
        <MacroRing label="fats" value={macros.fat} unit="g" size={80} />
      </View>
      <Text style={[typography.caption, { color: colors.inkMuted, textAlign: 'center', marginTop: spacing.sm }]}>
        Daily targets from your profile
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
    alignItems: 'center',
    paddingVertical: 4,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'flex-start',
    width: '100%',
    maxWidth: 300,
    gap: 8,
  },
});
