import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/src/theme/ThemeProvider';

interface WeightStepperProps {
  label?: string;
  value: number;
  step?: number;
  onDecrement: () => void;
  onIncrement: () => void;
  hint?: string;
}

export function WeightStepper({
  label = 'Weight (kg)',
  value,
  step = 2.5,
  onDecrement,
  onIncrement,
  hint,
}: WeightStepperProps) {
  const { colors, radii, typography, spacing } = useTheme();
  const display = Number.isInteger(value) ? value : value.toFixed(1);

  return (
    <View style={{ marginTop: spacing.md }}>
      <Text style={[typography.label, { color: colors.inkMuted, marginBottom: spacing.xs }]}>
        {label}
      </Text>
      <View style={styles.row}>
        <Pressable
          onPress={onDecrement}
          style={[styles.btn, { borderRadius: radii.md, borderColor: colors.glassBorder, backgroundColor: colors.white }]}
        >
          <Ionicons name="remove" size={20} color={colors.ink} />
        </Pressable>
        <View style={[styles.valueBox, { backgroundColor: colors.white, borderRadius: radii.md, borderColor: colors.glassBorder }]}>
          <Text style={[typography.h2, { color: colors.clay }]}>{display}</Text>
          <Text style={[typography.caption, { color: colors.inkMuted }]}>kg</Text>
        </View>
        <Pressable
          onPress={onIncrement}
          style={[styles.btn, { borderRadius: radii.md, borderColor: colors.glassBorder, backgroundColor: colors.white }]}
        >
          <Ionicons name="add" size={20} color={colors.ink} />
        </Pressable>
      </View>
      {hint && (
        <Text style={[typography.caption, { color: colors.inkMuted, marginTop: spacing.xs }]}>{hint}</Text>
      )}
      <Text style={[typography.caption, { color: colors.inkLight, marginTop: 2 }]}>
        ±{step} kg per tap
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  btn: {
    width: 48,
    height: 48,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  valueBox: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
    borderWidth: 1,
  },
});
