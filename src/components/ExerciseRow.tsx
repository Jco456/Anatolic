import React, { useState } from 'react';
import { LayoutAnimation, Platform, Pressable, StyleSheet, Text, UIManager, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as WebBrowser from 'expo-web-browser';
import * as Haptics from 'expo-haptics';
import { useTheme } from '@/src/theme/ThemeProvider';
import { getExerciseById } from '@/src/data/exercises';
import { EQUIPMENT_LABELS } from '@/src/data/exercises';
import { formatExerciseDoneLine, getExerciseDisplayConfig } from '@/src/data/exerciseDisplay';
import { WorkoutExercise } from '@/src/features/workouts/types';
import { MUSCLE_LABELS } from '@/src/features/workouts/types';
import { ExercisePoseImage } from '@/src/components/ExercisePoseImage';
import { MuscleDiagram } from '@/src/components/MuscleDiagram';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

interface ExerciseRowProps {
  exercise: WorkoutExercise;
  onToggleComplete: () => void;
  onRemove: () => void;
  onUpdateSets: (sets: number) => void;
  onUpdateReps: (reps: number) => void;
  onUpdateWeight: (weight: number) => void;
  isLast?: boolean;
  sessionLocked?: boolean;
}

export function ExerciseRow({
  exercise,
  onToggleComplete,
  onRemove,
  onUpdateSets,
  onUpdateReps,
  onUpdateWeight,
  isLast = false,
  sessionLocked = false,
}: ExerciseRowProps) {
  const { colors, spacing, typography, radii } = useTheme();
  const [expanded, setExpanded] = useState(false);
  const template = getExerciseById(exercise.exerciseId);
  const display = getExerciseDisplayConfig(template);

  const isDone = sessionLocked && exercise.completed;
  const canToggle = !isDone;

  const handleToggleComplete = () => {
    if (!canToggle) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onToggleComplete();
  };

  const toggleExpanded = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setExpanded((v) => !v);
  };

  const openTutorial = async () => {
    if (!template) return;
    const url = `https://www.youtube.com/results?search_query=${encodeURIComponent(template.tutorialQuery)}`;
    await WebBrowser.openBrowserAsync(url);
  };

  return (
    <View
      style={[
        styles.row,
        {
          marginBottom: isLast ? 0 : spacing.sm,
          padding: spacing.md,
          borderRadius: radii.lg,
          borderWidth: 1,
          borderColor: colors.glassBorder,
          borderLeftWidth: isDone ? 3 : 1,
          borderLeftColor: isDone ? colors.success : colors.glassBorder,
          backgroundColor: colors.white,
        },
      ]}
    >
      <View style={styles.header}>
        {template && (
          <View style={{ opacity: isDone ? 0.55 : 1 }}>
            <Pressable onPress={toggleExpanded} disabled={isDone}>
              <ExercisePoseImage
                exerciseId={exercise.exerciseId}
                size={44}
                primaryMuscles={template.primaryMuscles}
                secondaryMuscles={template.secondaryMuscles}
              />
            </Pressable>
          </View>
        )}

        <View style={[styles.main, { marginLeft: template ? spacing.sm : 0 }]}>
          <View style={styles.titleRow}>
            <Ionicons
              name={exercise.completed ? 'checkmark-circle' : 'ellipse-outline'}
              size={18}
              color={exercise.completed ? colors.success : colors.inkLight}
              style={styles.statusIcon}
            />

            <Pressable
              onPress={canToggle ? handleToggleComplete : undefined}
              style={styles.nameBlock}
              disabled={!canToggle}
            >
              <Text
                style={[
                  typography.bodyMedium,
                  {
                    color: isDone ? colors.inkMuted : colors.ink,
                  },
                ]}
                numberOfLines={1}
              >
                {exercise.name}
              </Text>
              <Text style={[typography.caption, { color: colors.inkLight, marginTop: 2 }]}>
                {MUSCLE_LABELS[exercise.muscleGroup]}
                {template ? ` · ${EQUIPMENT_LABELS[template.equipment]}` : ''}
              </Text>
            </Pressable>

            {!isDone && (
              <View style={styles.headerActions}>
                <Pressable onPress={toggleExpanded} hitSlop={8}>
                  <Ionicons name={expanded ? 'chevron-up' : 'chevron-down'} size={18} color={colors.inkLight} />
                </Pressable>
                <Pressable onPress={onRemove} hitSlop={8}>
                  <Ionicons name="close" size={18} color={colors.inkLight} />
                </Pressable>
              </View>
            )}
          </View>
        </View>
      </View>

      {expanded && template && !isDone && (
        <View style={[styles.detail, { marginTop: spacing.sm }]}>
          <View style={styles.visualRow}>
            <View style={styles.visualHalf}>
              <ExercisePoseImage
                exerciseId={exercise.exerciseId}
                size={110}
                style={styles.visualFill}
                primaryMuscles={template.primaryMuscles}
                secondaryMuscles={template.secondaryMuscles}
              />
            </View>
            <View style={styles.visualHalf}>
              <MuscleDiagram
                primaryMuscles={template.primaryMuscles}
                secondaryMuscles={template.secondaryMuscles}
                height={110}
              />
            </View>
          </View>

          <View style={[styles.chipRow, { marginTop: spacing.sm }]}>
            {template.primaryMuscles.map((m) => (
              <MuscleChip key={m} label={m} primary />
            ))}
            {template.secondaryMuscles?.map((m) => (
              <MuscleChip key={m} label={m} />
            ))}
          </View>

          <Text style={[typography.label, { color: colors.inkMuted, marginTop: spacing.sm }]}>HOW TO</Text>
          <Text style={[typography.caption, { color: colors.inkMuted, marginTop: 4, lineHeight: 18 }]}>
            {template.description}
          </Text>
          <Text style={[typography.label, { color: colors.inkMuted, marginTop: spacing.sm }]}>BENEFITS</Text>
          <Text style={[typography.caption, { color: colors.inkMuted, marginTop: 4, lineHeight: 18 }]}>
            {template.benefits}
          </Text>
          <Pressable onPress={openTutorial} style={[styles.tutorialBtn, { marginTop: spacing.sm }]}>
            <Ionicons name="play-circle-outline" size={16} color={colors.clay} />
            <Text style={[typography.caption, { color: colors.clay, marginLeft: 4, fontWeight: '600' }]}>
              Watch tutorial
            </Text>
          </Pressable>
        </View>
      )}

      {isDone ? (
        <View style={[styles.doneStats, { marginTop: spacing.sm, backgroundColor: colors.cream }]}>
          <Text style={[typography.caption, { color: colors.inkMuted }]}>
            {formatExerciseDoneLine(exercise, template)}
          </Text>
        </View>
      ) : (
        <View style={[styles.stats, { marginTop: spacing.sm }]}>
          <StatControl
            label="Sets"
            value={exercise.sets}
            onDecrement={() => onUpdateSets(Math.max(1, exercise.sets - 1))}
            onIncrement={() => onUpdateSets(exercise.sets + 1)}
          />
          <StatControl
            label={display.repLabel === 'minutes' ? 'Minutes' : 'Reps'}
            value={exercise.reps}
            onDecrement={() => onUpdateReps(Math.max(1, exercise.reps - display.repStep))}
            onIncrement={() => onUpdateReps(exercise.reps + display.repStep)}
          />
          {display.showWeight && (
            <StatControl
              label="kg"
              value={exercise.weightKg}
              onDecrement={() => onUpdateWeight(Math.max(0, exercise.weightKg - 2.5))}
              onIncrement={() => onUpdateWeight(exercise.weightKg + 2.5)}
            />
          )}
        </View>
      )}
    </View>
  );
}

function MuscleChip({ label, primary }: { label: string; primary?: boolean }) {
  const { colors, radii, typography, spacing } = useTheme();
  return (
    <View
      style={{
        backgroundColor: primary ? colors.clayGlow : colors.creamDark,
        borderRadius: radii.full,
        paddingHorizontal: spacing.sm,
        paddingVertical: 2,
        marginRight: spacing.xs,
        marginBottom: spacing.xs,
      }}
    >
      <Text
        style={[
          typography.caption,
          { color: primary ? colors.clay : colors.inkMuted, fontSize: 10, fontWeight: primary ? '700' : '400' },
        ]}
      >
        {label.toUpperCase()}
      </Text>
    </View>
  );
}

function StatControl({
  label,
  value,
  onDecrement,
  onIncrement,
}: {
  label: string;
  value: number;
  onDecrement: () => void;
  onIncrement: () => void;
}) {
  const { colors, radii, typography } = useTheme();
  const display = Number.isInteger(value) ? value : value.toFixed(1);

  return (
    <View style={styles.statControl}>
      <Text style={[typography.caption, { color: colors.inkLight, fontSize: 11 }]}>{label}</Text>
      <View style={styles.statRow}>
        <Pressable
          onPress={onDecrement}
          style={[styles.statBtn, { borderRadius: radii.sm, borderColor: colors.glassBorder }]}
        >
          <Ionicons name="remove" size={12} color={colors.inkMuted} />
        </Pressable>
        <Text style={[typography.bodyBold, { color: colors.ink, minWidth: 28, textAlign: 'center', fontSize: 14 }]}>
          {display}
        </Text>
        <Pressable
          onPress={onIncrement}
          style={[styles.statBtn, { borderRadius: radii.sm, borderColor: colors.glassBorder }]}
        >
          <Ionicons name="add" size={12} color={colors.inkMuted} />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {},
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  main: {
    flex: 1,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusIcon: {
    marginRight: 8,
  },
  nameBlock: {
    flex: 1,
    minWidth: 0,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginLeft: 4,
  },
  detail: {},
  visualRow: {
    flexDirection: 'row',
    gap: 8,
  },
  visualHalf: {
    flex: 1,
  },
  visualFill: {
    width: '100%',
    height: 110,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  tutorialBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
  },
  stats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  doneStats: {
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 12,
    alignItems: 'center',
  },
  statControl: {
    alignItems: 'center',
  },
  statRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    marginTop: 2,
  },
  statBtn: {
    width: 24,
    height: 24,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
