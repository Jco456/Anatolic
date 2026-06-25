import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { MacroRing } from '@/src/components/MacroRing';
import { useTheme } from '@/src/theme/ThemeProvider';
import { MacroTargets } from '@/src/features/profile/types';

interface DailyMacroProgressProps {
  targets: MacroTargets;
  consumed: MacroTargets;
  remaining: MacroTargets;
}

export function DailyMacroProgress({ targets, consumed, remaining }: DailyMacroProgressProps) {
  const { colors, spacing, typography } = useTheme();

  return (
    <View style={styles.wrapper}>
      <View style={styles.row}>
        <MacroRing label="protein left" value={remaining.protein} unit="g" size={72} />
        <MacroRing label="carbs left" value={remaining.carbs} unit="g" size={72} />
        <MacroRing label="fats left" value={remaining.fat} unit="g" size={72} />
      </View>
      <Text style={[typography.caption, { color: colors.inkMuted, textAlign: 'center', marginTop: spacing.sm }]}>
        {consumed.protein}g / {targets.protein}g protein logged today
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
