import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/src/theme/ThemeProvider';

interface ExerciseItem {
  id: string;
  name: string;
  completed: boolean;
}

interface ExerciseCompletionListProps {
  exercises: ExerciseItem[];
  compact?: boolean;
}

export function ExerciseCompletionList({ exercises, compact }: ExerciseCompletionListProps) {
  const { colors, spacing, typography, radii } = useTheme();

  if (exercises.length === 0) return null;

  return (
    <View style={{ gap: compact ? 6 : spacing.sm, marginTop: compact ? spacing.sm : spacing.md }}>
      {exercises.map((exercise) => (
        <View
          key={exercise.id}
          style={[
            styles.row,
            {
              backgroundColor: colors.white,
              borderRadius: radii.md,
              borderWidth: 1,
              borderColor: colors.glassBorder,
              paddingVertical: compact ? 8 : 10,
              paddingHorizontal: spacing.sm,
            },
          ]}
        >
          {exercise.completed ? (
            <Ionicons name="checkmark-circle" size={compact ? 16 : 18} color={colors.success} />
          ) : (
            <Ionicons name="ellipse-outline" size={compact ? 16 : 18} color={colors.inkLight} />
          )}
          <Text
            style={[
              compact ? typography.caption : typography.body,
              {
                color: exercise.completed ? colors.inkMuted : colors.ink,
                flex: 1,
                marginLeft: spacing.sm,
              },
            ]}
            numberOfLines={1}
          >
            {exercise.name}
          </Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
});
