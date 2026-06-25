import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, {
  Extrapolation,
  SharedValue,
  interpolate,
  useAnimatedStyle,
} from 'react-native-reanimated';
import { useTheme } from '@/src/theme/ThemeProvider';
import { DayWorkout, getTodayIndex } from '@/src/features/workouts/types';

const COLLAPSE_RANGE = 80;

export function getDateLabelForDay(dayIndex: number): string {
  const today = getTodayIndex();
  const d = new Date();
  d.setDate(d.getDate() + (dayIndex - today));
  return d.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
}

interface CollapsiblePlannerHeaderProps {
  scrollY: SharedValue<number>;
  schedule: DayWorkout[];
  selectedDay: number;
  onSelectDay: (index: number) => void;
  day: DayWorkout;
  onCustomize?: () => void;
}

export function CollapsiblePlannerHeader({
  scrollY,
  schedule,
  selectedDay,
  onSelectDay,
  day,
  onCustomize,
}: CollapsiblePlannerHeaderProps) {
  const { colors, spacing, typography, radii } = useTheme();
  const todayIndex = getTodayIndex();
  const dateLabel = getDateLabelForDay(selectedDay);

  const focusStyle = useAnimatedStyle(() => ({
    opacity: interpolate(scrollY.value, [0, COLLAPSE_RANGE * 0.5], [1, 0], Extrapolation.CLAMP),
    maxHeight: interpolate(scrollY.value, [0, COLLAPSE_RANGE], [120, 0], Extrapolation.CLAMP),
    marginTop: interpolate(scrollY.value, [0, COLLAPSE_RANGE], [2, 0], Extrapolation.CLAMP),
    overflow: 'hidden' as const,
  }));

  const metaStyle = useAnimatedStyle(() => ({
    opacity: interpolate(scrollY.value, [0, COLLAPSE_RANGE * 0.6], [1, 0.6], Extrapolation.CLAMP),
  }));

  const tabsStyle = useAnimatedStyle(() => ({
    transform: [
      {
        scale: interpolate(scrollY.value, [0, COLLAPSE_RANGE], [1, 0.92], Extrapolation.CLAMP),
      },
    ],
  }));

  return (
    <View style={styles.wrap}>
      <View style={styles.topRow}>
        <View style={{ flex: 1 }}>
          <Text style={[typography.label, { color: colors.clay }]}>GYM PLANNER</Text>
          <Text style={[typography.h2, { color: colors.ink, marginTop: 2 }]}>{day.title}</Text>
          <Text style={[typography.caption, { color: colors.inkMuted, marginTop: 2 }]}>{dateLabel}</Text>
        </View>
        {onCustomize ? (
          <Pressable onPress={onCustomize} hitSlop={8}>
            <Text style={[typography.bodyBold, { color: colors.clay }]}>Customize</Text>
          </Pressable>
        ) : null}
      </View>

      <Animated.View style={tabsStyle}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: spacing.sm, paddingVertical: spacing.sm }}
        >
          {schedule.map((d) => {
            const active = d.dayIndex === selectedDay;
            const isToday = d.dayIndex === todayIndex;
            const hasExercises = d.exercises.length > 0;
            const allDone = d.completed;
            return (
              <Pressable
                key={d.dayIndex}
                onPress={() => onSelectDay(d.dayIndex)}
                style={[
                  styles.dayTab,
                  {
                    backgroundColor: active ? colors.clay : colors.white,
                    borderRadius: radii.md,
                    borderColor: active ? colors.clay : isToday ? colors.clayLight : colors.glassBorder,
                    borderWidth: isToday && !active ? 2 : 1,
                    paddingVertical: spacing.sm,
                    paddingHorizontal: spacing.md,
                  },
                ]}
              >
                <Text
                  style={[
                    typography.caption,
                    { color: active ? colors.white : colors.inkMuted, fontWeight: '600' },
                  ]}
                >
                  {d.dayName.slice(0, 3)}
                </Text>
                {isToday && !active && (
                  <Text style={[typography.caption, { color: colors.clay, fontSize: 9, marginTop: 2 }]}>
                    Today
                  </Text>
                )}
                {hasExercises && (
                  <View
                    style={[
                      styles.dayDot,
                      {
                        backgroundColor: allDone
                          ? colors.success
                          : active
                            ? colors.white
                            : colors.clay,
                        marginTop: 4,
                      },
                    ]}
                  />
                )}
              </Pressable>
            );
          })}
        </ScrollView>
      </Animated.View>

      <Animated.View style={metaStyle}>
        <Text style={[typography.caption, { color: colors.inkMuted }]}>
          {day.exercises.length} exercise{day.exercises.length !== 1 ? 's' : ''}
          {day.sessionLocked ? ' · Session complete' : day.completed ? ' · All done' : ''}
        </Text>
      </Animated.View>

      {day.focus ? (
        <Animated.View style={focusStyle}>
          <Text style={[typography.caption, { color: colors.clay, marginTop: 4 }]}>{day.focus}</Text>
        </Animated.View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {},
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  dayTab: {
    alignItems: 'center',
    minWidth: 52,
  },
  dayDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
});
