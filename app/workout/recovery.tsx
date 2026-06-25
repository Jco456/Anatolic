import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Button } from '@/src/components/Button';
import { Card } from '@/src/components/Card';
import { useTheme } from '@/src/theme/ThemeProvider';
import { useProfile } from '@/src/features/profile/ProfileContext';
import { useWorkouts } from '@/src/features/workouts/useWorkouts';
import {
  getSessionsRemaining,
  getSessionsTarget,
  getWeightProgress,
  getWeekCompletionCount,
} from '@/src/features/profile/goalProgress';
import { getSessionStats, recordWorkoutCompletion } from '@/src/services/profileHistory';
import { getCalendarWeekCompletionCount } from '@/src/services/workoutCompletions';

const RECOVERY_TIPS = [
  {
    icon: 'nutrition-outline' as const,
    title: 'Refuel within 2 hours',
    body: 'Combine protein and carbs — shake, chicken and rice, or Greek yogurt and fruit. This kickstarts muscle repair.',
  },
  {
    icon: 'water-outline' as const,
    title: 'Rehydrate',
    body: 'Replace fluids lost during training. Steady water intake for the next few hours supports recovery.',
  },
  {
    icon: 'moon-outline' as const,
    title: 'Prioritize sleep',
    body: '7–9 hours tonight. Growth hormone peaks during deep sleep — this is when your body adapts to today’s work.',
  },
  {
    icon: 'walk-outline' as const,
    title: 'Rest day plan',
    body: 'On off days: light walking, mobility, or stretching. Avoid heavy training the same muscles 48h in a row.',
  },
];

export default function WorkoutRecoveryScreen() {
  const { colors, spacing, typography, radii } = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { profile } = useProfile();
  const { schedule } = useWorkouts(profile);
  const params = useLocalSearchParams<{
    dayTitle?: string;
    exerciseCount?: string;
    countSession?: string;
    dayIndex?: string;
    durationMin?: string;
    mode?: string;
  }>();

  const [completedSessions, setCompletedSessions] = useState(0);
  const [weekDone, setWeekDone] = useState(0);

  useEffect(() => {
    const load = async () => {
      if (params.countSession === '1') {
        const stats = await recordWorkoutCompletion({
          dayIndex: Number(params.dayIndex ?? 0),
          title: params.dayTitle ?? '',
          durationMin: Number(params.durationMin ?? 0),
          mode: params.mode ?? 'standard',
        });
        setCompletedSessions(stats.totalCompletedSessions);
      } else {
        const stats = await getSessionStats();
        setCompletedSessions(stats.totalCompletedSessions);
      }

      const calendarWeek = await getCalendarWeekCompletionCount();
      setWeekDone(calendarWeek > 0 ? calendarWeek : getWeekCompletionCount(schedule));
    };
    load();
  }, [params.countSession, params.dayIndex, params.dayTitle, params.durationMin, params.mode, schedule]);

  const weightProgress = profile ? getWeightProgress(profile) : null;
  const sessionsTarget = profile ? getSessionsTarget(profile) : 0;
  const sessionsLeft = profile ? getSessionsRemaining(profile, completedSessions) : 0;

  const proteinTarget = profile?.macros.protein ?? 0;

  return (
    <View style={[styles.screen, { backgroundColor: colors.cream, paddingTop: insets.top }]}>
      <View style={[styles.topBar, { paddingHorizontal: spacing.lg, paddingVertical: spacing.sm }]}>
        <Pressable onPress={() => router.back()} hitSlop={8}>
          <Ionicons name="close" size={28} color={colors.ink} />
        </Pressable>
        <Text style={[typography.h3, { color: colors.ink }]}>Session Complete</Text>
        <View style={{ width: 28 }} />
      </View>

      <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingBottom: spacing.xxl }}>
        <View style={[styles.hero, { backgroundColor: colors.clayGlow, borderRadius: radii.lg, padding: spacing.lg }]}>
          <Ionicons name="trophy" size={36} color={colors.clay} />
          <Text style={[typography.h2, { color: colors.ink, marginTop: spacing.sm, textAlign: 'center' }]}>
            Great work today!
          </Text>
          <Text style={[typography.body, { color: colors.inkMuted, marginTop: spacing.xs, textAlign: 'center' }]}>
            {params.dayTitle ? `${params.dayTitle} · ` : ''}
            {params.exerciseCount ?? 'All'} exercises finished
          </Text>
        </View>

        <Card style={{ marginTop: spacing.lg }}>
          <Text style={[typography.label, { color: colors.clay, marginBottom: spacing.sm }]}>GOAL PROGRESS</Text>
          {weightProgress ? (
            <>
              <Text style={[typography.bodyBold, { color: colors.ink }]}>
                {weightProgress.current} kg → {weightProgress.target} kg goal
              </Text>
              <Text style={[typography.caption, { color: colors.inkMuted, marginTop: 4 }]}>
                {Math.round(weightProgress.percent)}% complete · {weightProgress.remainingKg.toFixed(1)} kg remaining
              </Text>
            </>
          ) : (
            <Text style={[typography.caption, { color: colors.inkMuted }]}>
              Set body targets on Home to track weight and composition progress.
            </Text>
          )}
          <View style={[styles.progressGrid, { marginTop: spacing.md }]}>
            <View style={[styles.stat, { backgroundColor: colors.cream, borderRadius: radii.md }]}>
              <Text style={[typography.caption, { color: colors.inkMuted }]}>Sessions done</Text>
              <Text style={[typography.h3, { color: colors.ink }]}>{completedSessions}</Text>
            </View>
            <View style={[styles.stat, { backgroundColor: colors.cream, borderRadius: radii.md }]}>
              <Text style={[typography.caption, { color: colors.inkMuted }]}>Sessions left</Text>
              <Text style={[typography.h3, { color: colors.clay }]}>{sessionsLeft}</Text>
            </View>
            <View style={[styles.stat, { backgroundColor: colors.cream, borderRadius: radii.md }]}>
              <Text style={[typography.caption, { color: colors.inkMuted }]}>This week</Text>
              <Text style={[typography.h3, { color: colors.ink }]}>{weekDone} days</Text>
            </View>
          </View>
          <Text style={[typography.caption, { color: colors.inkLight, marginTop: spacing.sm, textAlign: 'center' }]}>
            {sessionsTarget}-session program target ({profile?.programWeeks ?? 12} weeks)
          </Text>
        </Card>

        <Text style={[typography.label, { color: colors.inkMuted, marginTop: spacing.lg, marginBottom: spacing.sm }]}>
          RECOVERY PLAYBOOK
        </Text>

        {RECOVERY_TIPS.map((tip) => (
          <Card key={tip.title} style={{ marginBottom: spacing.sm }}>
            <View style={styles.tipRow}>
              <Ionicons name={tip.icon} size={22} color={colors.clay} />
              <View style={{ flex: 1 }}>
                <Text style={[typography.bodyBold, { color: colors.ink }]}>{tip.title}</Text>
                <Text style={[typography.caption, { color: colors.inkMuted, marginTop: 4, lineHeight: 18 }]}>
                  {tip.body}
                </Text>
              </View>
            </View>
          </Card>
        ))}

        {proteinTarget > 0 && (
          <Card style={{ marginTop: spacing.sm }}>
            <Text style={[typography.bodyBold, { color: colors.ink }]}>Tonight’s protein target</Text>
            <Text style={[typography.caption, { color: colors.inkMuted, marginTop: 4 }]}>
              Aim for ~{Math.round(proteinTarget * 0.3)}g protein at dinner to support recovery from today’s session.
            </Text>
          </Card>
        )}

        <Button
          title="Back to Home"
          onPress={() => router.replace('/(tabs)')}
          style={{ marginTop: spacing.lg }}
        />
        <Button
          title="Ask nutrition coach"
          variant="outline"
          onPress={() => router.push('/(tabs)/nutrition')}
          style={{ marginTop: spacing.sm }}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  hero: {
    alignItems: 'center',
  },
  progressGrid: {
    flexDirection: 'row',
    gap: 8,
  },
  stat: {
    flex: 1,
    padding: 12,
    alignItems: 'center',
  },
  tipRow: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'flex-start',
  },
});
