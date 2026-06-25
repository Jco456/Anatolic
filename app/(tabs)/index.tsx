import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { ScreenContainer } from '@/src/components/ScreenContainer';
import { GlowCard } from '@/src/components/GlowCard';
import { Card } from '@/src/components/Card';
import { MacroTargetsPanel } from '@/src/components/MacroTargetsPanel';
import { DailyMacroProgress } from '@/src/components/DailyMacroProgress';
import { SectionHeader } from '@/src/components/SectionHeader';
import { EmptyState } from '@/src/components/EmptyState';
import { FadeInView } from '@/src/components/FadeInView';
import { HomeSkeleton } from '@/src/components/Skeleton';
import { TransformationGoalCard } from '@/src/components/TransformationGoalCard';
import { GoalTargetsSheet } from '@/src/components/GoalTargetsSheet';
import { DeepPersonalizeSheet } from '@/src/components/DeepPersonalizeSheet';
import {
  WorkoutInsightCarousel,
  buildWorkoutInsights,
} from '@/src/components/WorkoutInsightCarousel';
import { Button } from '@/src/components/Button';
import { ExerciseCompletionList } from '@/src/components/ExerciseCompletionList';
import { useTheme } from '@/src/theme/ThemeProvider';
import { useProfile } from '@/src/features/profile/ProfileContext';
import { getGreeting } from '@/src/features/profile/calculations';
import { getGoalHeadline, getSessionsRemaining } from '@/src/features/profile/goalProgress';
import { isDayRestDay, isDayUnplanned, getDayDisplayTitle } from '@/src/features/workouts/dayUtils';
import { useWorkouts } from '@/src/features/workouts/useWorkouts';
import { useMealLog } from '@/src/features/nutrition/useMealLog';
import { getSessionStats } from '@/src/services/profileHistory';
import { PersonalizePlanInput } from '@/src/ai/buildWorkoutPlanPrompt';
import { buildPersonalizeProfileUpdate } from '@/src/features/profile/personalizeUpdate';
import * as Haptics from 'expo-haptics';

export default function HomeScreen() {
  const { colors, spacing, typography } = useTheme();
  const { profile, isLoading: profileLoading, updateUserProfile } = useProfile();
  const { todayWorkout, isLoading: workoutsLoading, personalizePlan } = useWorkouts(profile);
  const { dailyLog, remaining } = useMealLog(todayWorkout);
  const router = useRouter();

  const [sessionsRemaining, setSessionsRemaining] = useState(0);
  const [showGoalSheet, setShowGoalSheet] = useState(false);
  const [showDeepPersonalize, setShowDeepPersonalize] = useState(false);

  useEffect(() => {
    if (!profile) return;
    getSessionStats().then((stats) => {
      setSessionsRemaining(getSessionsRemaining(profile, stats.totalCompletedSessions));
    });
  }, [profile]);

  const isLoading = profileLoading || workoutsLoading;

  const name = profile?.name ?? 'Athlete';
  const macros = profile?.macros;
  const completedCount = todayWorkout?.exercises.filter((e) => e.completed).length ?? 0;
  const totalCount = todayWorkout?.exercises.length ?? 0;
  const workoutProgress = totalCount > 0 ? completedCount / totalCount : 0;
  const allComplete = totalCount > 0 && completedCount === totalCount;
  const isRestDay = isDayRestDay(todayWorkout);
  const isUnplanned = isDayUnplanned(todayWorkout);

  const insights = buildWorkoutInsights({
    exerciseCount: totalCount,
    completedCount,
    isRestDay,
    isUnplanned,
    dayTitle: todayWorkout?.title,
    goalLabel: profile ? getGoalHeadline(profile) : undefined,
    proteinTarget: macros?.protein,
  });

  const handleDeepPersonalize = async (input: PersonalizePlanInput) => {
    if (!profile) return null;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    const result = await personalizePlan(input);
    if (result) {
      await updateUserProfile(buildPersonalizeProfileUpdate(profile, input));
    }
    return result ? { summary: result.summary, usedAi: result.usedAi } : null;
  };

  const handleSaveGoals = async (data: Parameters<typeof updateUserProfile>[0]) => {
    await updateUserProfile(data);
    const stats = await getSessionStats();
    if (profile) {
      setSessionsRemaining(getSessionsRemaining({ ...profile, ...data } as typeof profile, stats.totalCompletedSessions));
    }
  };

  return (
    <ScreenContainer tabBarAware>
      {isLoading ? (
        <HomeSkeleton />
      ) : (
        <>
          <FadeInView delay={0}>
            <View style={{ marginBottom: spacing.lg }}>
              <Text style={[typography.label, { color: colors.clay }]}>ANATOLIC</Text>
              <Text style={[typography.display, { color: colors.ink, marginTop: spacing.xs }]}>
                {getGreeting(name)}
              </Text>
            </View>
          </FadeInView>

          {profile && (
            <FadeInView delay={40}>
              <TransformationGoalCard
                profile={profile}
                sessionsRemaining={sessionsRemaining}
                onEditGoals={() => setShowGoalSheet(true)}
                onPersonalize={() => setShowDeepPersonalize(true)}
              />
            </FadeInView>
          )}

          <FadeInView delay={80}>
            <GlowCard pulse={totalCount > 0 && workoutProgress < 1 && !allComplete} style={{ marginBottom: spacing.lg }}>
              <Text style={[typography.label, { color: colors.clay }]}>Today's Workout</Text>
              <Text style={[typography.h2, { color: colors.ink, marginTop: spacing.sm }]}>
                {getDayDisplayTitle(todayWorkout)}
              </Text>
              {todayWorkout?.focus ? (
                <Text style={[typography.caption, { color: colors.clay, marginTop: 2 }]}>
                  {todayWorkout.focus}
                </Text>
              ) : null}
              <Text style={[typography.caption, { color: colors.inkMuted, marginTop: 4 }]}>
                {todayWorkout?.dayName} · {totalCount} exercises
              </Text>

              {totalCount > 0 ? (
                <View style={{ marginTop: spacing.md }}>
                  <View style={[styles.progressBar, { backgroundColor: colors.creamDark, borderRadius: 4 }]}>
                    <View
                      style={[
                        styles.progressFill,
                        {
                          backgroundColor: colors.clay,
                          width: `${workoutProgress * 100}%`,
                          borderRadius: 4,
                        },
                      ]}
                    />
                  </View>
                  <Text style={[typography.caption, { color: colors.inkMuted, marginTop: 6 }]}>
                    {allComplete ? 'All done today' : `${completedCount}/${totalCount} completed`}
                  </Text>
                  {(allComplete || completedCount > 0) && todayWorkout?.exercises ? (
                    <ExerciseCompletionList
                      exercises={todayWorkout.exercises}
                      compact={!allComplete}
                    />
                  ) : null}
                </View>
              ) : isUnplanned ? (
                <Text style={[typography.body, { color: colors.inkMuted, marginTop: spacing.md }]}>
                  Your weekly plan lists {todayWorkout?.title ?? 'this session'} — open Planner to load exercises.
                </Text>
              ) : (
                <Text style={[typography.body, { color: colors.inkMuted, marginTop: spacing.md }]}>
                  Recovery day — light movement, hydration, and protein still matter.
                </Text>
              )}

              <WorkoutInsightCarousel insights={insights} />

              {allComplete ? (
                <View style={{ marginTop: spacing.md, gap: spacing.sm }}>
                  <Button
                    title="Recovery & what's next"
                    onPress={() =>
                      router.push({
                        pathname: '/workout/recovery',
                        params: {
                          dayTitle: todayWorkout?.title ?? '',
                          exerciseCount: String(totalCount),
                        },
                      })
                    }
                  />
                  <Pressable onPress={() => router.push('/(tabs)/planner')} style={styles.cta}>
                    <Text style={[typography.caption, { color: colors.inkMuted, textAlign: 'center' }]}>
                      Review today's plan in Planner
                    </Text>
                  </Pressable>
                </View>
              ) : (
                <Pressable
                  onPress={() => router.push('/(tabs)/planner')}
                  style={[styles.cta, { marginTop: spacing.md }]}
                >
                  <Text style={[typography.bodyBold, { color: colors.clay }]}>
                    {totalCount > 0 ? 'Continue Workout' : isUnplanned ? 'Open Planner' : 'Plan Workout'} →
                  </Text>
                </Pressable>
              )}
            </GlowCard>
          </FadeInView>

          {macros && (
            <FadeInView delay={160}>
              <Card style={{ marginBottom: spacing.lg, alignItems: 'center' }}>
                <Text style={[typography.h2, { color: colors.ink, textAlign: 'center' }]}>Daily Targets</Text>
                <Text style={[typography.caption, { color: colors.inkMuted, marginTop: 4, marginBottom: spacing.md, textAlign: 'center' }]}>
                  {dailyLog.meals.length > 0
                    ? `${dailyLog.totals.calories} kcal logged · ${remaining.protein}g protein left`
                    : `${macros.calories} kcal target`}
                </Text>
                {dailyLog.meals.length > 0 ? (
                  <DailyMacroProgress
                    targets={macros}
                    consumed={dailyLog.totals}
                    remaining={remaining}
                  />
                ) : (
                  <MacroTargetsPanel macros={macros} />
                )}
              </Card>
            </FadeInView>
          )}

          <FadeInView delay={240}>
            <Card style={{ marginBottom: spacing.lg }}>
              <SectionHeader title="AI Nutritionist" subtitle="Get personalized meal advice" />
              <Pressable
                onPress={() => router.push('/(tabs)/nutrition')}
                style={[
                  styles.aiPrompt,
                  {
                    backgroundColor: colors.cream,
                    borderRadius: 12,
                    padding: spacing.md,
                    borderWidth: 1,
                    borderColor: colors.glassBorder,
                  },
                ]}
              >
                <Ionicons name="sparkles" size={20} color={colors.clay} />
                <Text style={[typography.body, { color: colors.inkMuted, flex: 1, marginLeft: spacing.sm }]}>
                  "What should I eat today?"
                </Text>
                <Ionicons name="arrow-forward" size={18} color={colors.clay} />
              </Pressable>
            </Card>
          </FadeInView>

          <FadeInView delay={320}>
            <Card>
              <SectionHeader title="Quick Stats" />
              <View style={styles.statsGrid}>
                <StatBox label="Goal" value={profile?.goal?.toUpperCase() ?? '—'} />
                <StatBox label="Weight" value={profile ? `${profile.weightKg} kg` : '—'} />
                <StatBox label="Diet" value={profile?.dietaryPreference ?? '—'} />
              </View>
            </Card>
          </FadeInView>

          {!profile && (
            <EmptyState
              title="Complete your profile"
              subtitle="Set up your stats to unlock personalized plans"
            />
          )}

          <GoalTargetsSheet
            visible={showGoalSheet}
            profile={profile}
            onClose={() => setShowGoalSheet(false)}
            onSave={handleSaveGoals}
          />

          <DeepPersonalizeSheet
            visible={showDeepPersonalize}
            profile={profile}
            onClose={() => setShowDeepPersonalize(false)}
            onGenerate={handleDeepPersonalize}
          />
        </>
      )}
    </ScreenContainer>
  );
}

function StatBox({ label, value }: { label: string; value: string }) {
  const { colors, typography, spacing, radii } = useTheme();
  return (
    <View
      style={{
        flex: 1,
        backgroundColor: colors.cream,
        borderRadius: radii.md,
        padding: spacing.md,
        alignItems: 'center',
      }}
    >
      <Text style={[typography.caption, { color: colors.inkMuted }]}>{label}</Text>
      <Text style={[typography.bodyBold, { color: colors.ink, marginTop: 4, textTransform: 'capitalize' }]}>
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  progressBar: {
    height: 6,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
  },
  cta: {},
  aiPrompt: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 8,
  },
});
