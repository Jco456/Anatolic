import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Card } from '@/src/components/Card';
import { useTheme } from '@/src/theme/ThemeProvider';
import { UserProfile, MacroTargets } from '@/src/features/profile/types';
import { buildCoachRecommendation } from '@/src/features/nutrition/dailyNutrition';
import {
  DailyNutritionLog,
  MEAL_SLOT_LABELS,
  MealSlot,
} from '@/src/features/nutrition/mealLogTypes';
import { getSlotMeals } from '@/src/features/nutrition/dailyNutrition';

const SLOTS: MealSlot[] = ['breakfast', 'lunch', 'dinner', 'snack'];

interface MealLogPanelProps {
  profile: UserProfile | null;
  dailyLog: DailyNutritionLog;
  remaining: MacroTargets;
  onLogMeal: (slot: MealSlot) => void;
  onAskCoach?: (prompt?: string) => void;
}

export function MealLogPanel({
  profile,
  dailyLog,
  remaining,
  onLogMeal,
  onAskCoach,
}: MealLogPanelProps) {
  const { colors, spacing, typography, radii } = useTheme();
  const targets = profile?.macros ?? { calories: 2000, protein: 150, carbs: 200, fat: 65 };
  const calorieProgress = Math.min(1, dailyLog.totals.calories / Math.max(targets.calories, 1));
  const coachTip = buildCoachRecommendation(remaining, 'dinner');
  const mealsLogged = dailyLog.meals.length;

  return (
    <View style={{ paddingHorizontal: spacing.lg, gap: spacing.md, paddingBottom: spacing.xxl }}>
      <Card padding="lg">
        <View style={styles.summaryHeader}>
          <View>
            <Text style={[typography.label, { color: colors.clay }]}>TODAY</Text>
            <Text style={[typography.h2, { color: colors.ink, marginTop: 2 }]}>
              {dailyLog.totals.calories}
              <Text style={[typography.body, { color: colors.inkMuted }]}> / {targets.calories} kcal</Text>
            </Text>
          </View>
          <View style={[styles.mealBadge, { backgroundColor: colors.creamDark, borderRadius: radii.full }]}>
            <Text style={[typography.caption, { color: colors.inkMuted }]}>
              {mealsLogged} meal{mealsLogged === 1 ? '' : 's'}
            </Text>
          </View>
        </View>

        <View style={[styles.progressTrack, { backgroundColor: colors.creamDark, borderRadius: radii.full }]}>
          <View
            style={[
              styles.progressFill,
              {
                width: `${calorieProgress * 100}%`,
                backgroundColor: colors.clay,
                borderRadius: radii.full,
              },
            ]}
          />
        </View>

        <View style={[styles.macroRow, { marginTop: spacing.md }]}>
          <MacroStat
            label="Protein"
            logged={dailyLog.totals.protein}
            left={remaining.protein}
            emphasize
          />
          <View style={[styles.divider, { backgroundColor: colors.glassBorder }]} />
          <MacroStat label="Carbs" logged={dailyLog.totals.carbs} left={remaining.carbs} />
          <View style={[styles.divider, { backgroundColor: colors.glassBorder }]} />
          <MacroStat label="Fat" logged={dailyLog.totals.fat} left={remaining.fat} />
        </View>
      </Card>

      <View>
        <Text style={[typography.label, { color: colors.inkMuted, marginBottom: spacing.sm }]}>
          MEALS
        </Text>
        <Card padding="sm">
          {SLOTS.map((slot, index) => {
            const meals = getSlotMeals(dailyLog, slot);
            const isLast = index === SLOTS.length - 1;
            return (
              <View
                key={slot}
                style={[
                  styles.slotRow,
                  !isLast && { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.glassBorder },
                ]}
              >
                <View style={styles.slotIcon}>
                  <Ionicons
                    name={slotIcon(slot)}
                    size={18}
                    color={meals.length > 0 ? colors.clay : colors.inkLight}
                  />
                </View>
                <View style={styles.slotInfo}>
                  <Text style={[typography.bodyBold, { color: colors.ink }]}>{MEAL_SLOT_LABELS[slot]}</Text>
                  {meals.length > 0 ? (
                    meals.map((m) => (
                      <Text key={m.id} style={[typography.caption, { color: colors.inkMuted }]} numberOfLines={2}>
                        {m.description}
                        <Text style={{ color: colors.clay }}> · {m.protein}g protein</Text>
                      </Text>
                    ))
                  ) : (
                    <Text style={[typography.caption, { color: colors.inkLight }]}>Tap + to log</Text>
                  )}
                </View>
                <Pressable
                  onPress={() => onLogMeal(slot)}
                  hitSlop={8}
                  style={({ pressed }) => [
                    styles.addBtn,
                    {
                      backgroundColor: colors.creamDark,
                      borderRadius: radii.md,
                      opacity: pressed ? 0.7 : 1,
                    },
                  ]}
                >
                  <Ionicons name="add" size={20} color={colors.clay} />
                </Pressable>
              </View>
            );
          })}
        </Card>
      </View>

      {remaining.protein > 0 && coachTip ? (
        <Pressable
          onPress={() => onAskCoach?.('Dinner idea to hit protein')}
          style={({ pressed }) => [{ opacity: pressed ? 0.85 : 1 }]}
        >
          <Card padding="md">
            <View style={styles.coachRow}>
              <View style={[styles.coachIcon, { backgroundColor: colors.creamDark, borderRadius: radii.full }]}>
                <Ionicons name="sparkles" size={18} color={colors.clay} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[typography.bodyBold, { color: colors.ink }]}>
                  {remaining.protein}g protein left
                </Text>
                <Text style={[typography.caption, { color: colors.inkMuted, marginTop: 2 }]} numberOfLines={2}>
                  {coachTip}
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={colors.clay} />
            </View>
          </Card>
        </Pressable>
      ) : null}
    </View>
  );
}

function slotIcon(slot: MealSlot): keyof typeof Ionicons.glyphMap {
  switch (slot) {
    case 'breakfast':
      return 'sunny-outline';
    case 'lunch':
      return 'partly-sunny-outline';
    case 'dinner':
      return 'moon-outline';
    default:
      return 'cafe-outline';
  }
}

function MacroStat({
  label,
  logged,
  left,
  emphasize,
}: {
  label: string;
  logged: number;
  left: number;
  emphasize?: boolean;
}) {
  const { colors, typography } = useTheme();
  return (
    <View style={styles.stat}>
      <Text style={[typography.caption, { color: colors.inkMuted }]}>{label}</Text>
      <Text style={[emphasize ? typography.bodyBold : typography.body, { color: colors.ink, marginTop: 2 }]}>
        {logged}g
      </Text>
      <Text style={[typography.caption, { color: emphasize ? colors.clay : colors.inkLight, marginTop: 2 }]}>
        {left}g left
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  summaryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  mealBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  progressTrack: {
    height: 6,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
  },
  macroRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  stat: {
    flex: 1,
    alignItems: 'center',
  },
  divider: {
    width: StyleSheet.hairlineWidth,
    height: 36,
  },
  slotRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 4,
    gap: 10,
  },
  slotIcon: {
    width: 28,
    alignItems: 'center',
  },
  slotInfo: {
    flex: 1,
    gap: 2,
  },
  addBtn: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  coachRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  coachIcon: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
