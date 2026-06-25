import { useState, useEffect } from 'react';
import { Alert, Pressable, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { ScreenContainer } from '@/src/components/ScreenContainer';
import { Card } from '@/src/components/Card';
import { Button } from '@/src/components/Button';
import { SectionHeader } from '@/src/components/SectionHeader';
import { useTheme } from '@/src/theme/ThemeProvider';
import { ThemeMode } from '@/src/theme/tokens';
import { MACRO_GUIDELINE_NOTE } from '@/src/features/profile/macroGuidelines';
import { useProfile } from '@/src/features/profile/ProfileContext';
import { useAuth } from '@/src/features/auth/AuthContext';
import {
  ACTIVITY_LABELS,
  ActivityLevel,
  DEFAULT_WORKOUT_PREFERENCES,
  DIET_LABELS,
  DietaryPreference,
  EQUIPMENT_LABELS,
  EXPERIENCE_LABELS,
  FitnessGoal,
  GOAL_LABELS,
  ProfileFormData,
  Sex,
  SPLIT_LABELS,
} from '@/src/features/profile/types';
import { calculateTDEE } from '@/src/features/profile/calculations';
import { NutritionNotificationSettings } from '@/src/components/NutritionNotificationSettings';
import { ProfileTimeline } from '@/src/components/ProfileTimeline';
import { checkBackendHealth } from '@/src/services/supabaseHealth';

export default function ProfileScreen() {
  const { colors, spacing, typography, radii, mode: themeMode, setMode: setThemeMode } = useTheme();
  const { profile, updateUserProfile } = useProfile();
  const { isGuest, isSignedIn, user, signOut, isConfigured } = useAuth();
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [backendHint, setBackendHint] = useState<string | null>(null);

  useEffect(() => {
    if (!profile || editing) return;
    setForm({
      name: profile.name,
      age: profile.age,
      sex: profile.sex,
      heightCm: profile.heightCm,
      weightKg: profile.weightKg,
      goal: profile.goal,
      activityLevel: profile.activityLevel,
      dietaryPreference: profile.dietaryPreference,
      workoutPreferences: profile.workoutPreferences,
    });
  }, [profile, editing]);

  useEffect(() => {
    if (!isSignedIn || !isConfigured) {
      setBackendHint(null);
      return;
    }
    checkBackendHealth().then((health) => setBackendHint(health.message));
  }, [isSignedIn, isConfigured]);

  const [form, setForm] = useState<ProfileFormData>({
    name: profile?.name ?? '',
    age: profile?.age ?? 25,
    sex: profile?.sex ?? 'male',
    heightCm: profile?.heightCm ?? 175,
    weightKg: profile?.weightKg ?? 75,
    goal: profile?.goal ?? 'maintain',
    activityLevel: profile?.activityLevel ?? 'moderate',
    dietaryPreference: profile?.dietaryPreference ?? 'none',
    workoutPreferences: profile?.workoutPreferences ?? DEFAULT_WORKOUT_PREFERENCES,
  });

  const startEditing = () => {
    if (profile) {
      setForm({
        name: profile.name,
        age: profile.age,
        sex: profile.sex,
        heightCm: profile.heightCm,
        weightKg: profile.weightKg,
        goal: profile.goal,
        activityLevel: profile.activityLevel,
        dietaryPreference: profile.dietaryPreference,
        workoutPreferences: profile.workoutPreferences,
      });
    }
    setEditing(true);
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      await updateUserProfile(form);
      setEditing(false);
      Alert.alert('Saved', 'Your profile and macro targets have been updated.');
    } finally {
      setLoading(false);
    }
  };

  const handleSignOut = () => {
    Alert.alert('Sign out?', 'Your local data stays on this device. Sign in again to sync.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign out',
        style: 'destructive',
        onPress: async () => {
          try {
            await signOut();
          } catch (error) {
            Alert.alert('Error', error instanceof Error ? error.message : 'Sign out failed');
          }
        },
      },
    ]);
  };

  if (!profile) {
    return (
      <ScreenContainer tabBarAware>
        <Text style={[typography.body, { color: colors.inkMuted }]}>No profile found.</Text>
      </ScreenContainer>
    );
  }

  const tdee = calculateTDEE(
    profile.weightKg,
    profile.heightCm,
    profile.age,
    profile.sex,
    profile.activityLevel
  );

  return (
    <ScreenContainer tabBarAware keyboardAvoiding={editing}>
      <SectionHeader
        title="Profile"
        subtitle="Your stats and nutrition targets"
        action={
          !editing ? (
            <Pressable onPress={startEditing}>
              <Text style={[typography.bodyBold, { color: colors.clay }]}>Edit</Text>
            </Pressable>
          ) : null
        }
      />

      <Card style={{ marginBottom: spacing.lg }}>
        <View style={styles.avatarRow}>
          <View style={[styles.avatar, { backgroundColor: colors.clay }]}>
            <Text style={[typography.h2, { color: colors.white }]}>
              {profile.name.charAt(0).toUpperCase()}
            </Text>
          </View>
          <View>
            <Text style={[typography.h2, { color: colors.ink }]}>{profile.name}</Text>
            <Text style={[typography.caption, { color: colors.inkMuted }]}>
              Member since {new Date(profile.createdAt).toLocaleDateString()}
            </Text>
          </View>
        </View>
      </Card>

      {editing ? (
        <Card style={{ marginBottom: spacing.lg, gap: spacing.md }}>
          <EditField label="Name" value={form.name} onChange={(v) => setForm({ ...form, name: v })} />
          <EditNumber label="Age" value={form.age} onChange={(v) => setForm({ ...form, age: v })} />
          <EditNumber label="Height (cm)" value={form.heightCm} onChange={(v) => setForm({ ...form, heightCm: v })} />
          <EditNumber label="Weight (kg)" value={form.weightKg} onChange={(v) => setForm({ ...form, weightKg: v })} />
          <OptionPicker
            label="Goal"
            value={form.goal}
            options={GOAL_LABELS}
            onChange={(v) => setForm({ ...form, goal: v as FitnessGoal })}
          />
          <OptionPicker
            label="Activity"
            value={form.activityLevel}
            options={ACTIVITY_LABELS}
            onChange={(v) => setForm({ ...form, activityLevel: v as ActivityLevel })}
          />
          <OptionPicker
            label="Diet"
            value={form.dietaryPreference}
            options={DIET_LABELS}
            onChange={(v) => setForm({ ...form, dietaryPreference: v as DietaryPreference })}
          />
          <View style={{ flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm }}>
            <Button title="Cancel" variant="outline" onPress={() => setEditing(false)} style={{ flex: 1 }} />
            <Button title="Save" onPress={handleSave} loading={loading} style={{ flex: 1 }} />
          </View>
        </Card>
      ) : (
        <>
          <Card style={{ marginBottom: spacing.lg }}>
            <Text style={[typography.label, { color: colors.inkMuted, marginBottom: spacing.md }]}>
              Body Stats
            </Text>
            <InfoRow label="Age" value={`${profile.age} years`} />
            <InfoRow label="Sex" value={profile.sex} />
            <InfoRow label="Height" value={`${profile.heightCm} cm`} />
            <InfoRow label="Weight" value={`${profile.weightKg} kg`} />
            {profile.targetWeightKg != null && (
              <InfoRow label="AI target" value={`${profile.targetWeightKg} kg`} />
            )}
            {profile.bodyComposition?.skeletalMuscleMassKg != null && (
              <InfoRow
                label="Muscle mass"
                value={`${profile.bodyComposition.skeletalMuscleMassKg} kg`}
              />
            )}
            <InfoRow label="Activity" value={ACTIVITY_LABELS[profile.activityLevel]} />
            <InfoRow label="Goal" value={GOAL_LABELS[profile.goal]} />
            {profile.aiTargetSummary ? (
              <Text style={[typography.caption, { color: colors.inkMuted, marginTop: spacing.sm, lineHeight: 18 }]}>
                {profile.aiTargetSummary}
              </Text>
            ) : null}
            <InfoRow label="Diet" value={DIET_LABELS[profile.dietaryPreference]} />
            <Text style={[typography.caption, { color: colors.inkLight, marginTop: spacing.sm }]}>
              Last updated {new Date(profile.updatedAt).toLocaleString()}
            </Text>
          </Card>

          <Card style={{ marginBottom: spacing.lg }}>
            <Text style={[typography.label, { color: colors.inkMuted, marginBottom: spacing.md }]}>
              Progress Timeline
            </Text>
            <ProfileTimeline refreshKey={profile.updatedAt} />
          </Card>

          <Card style={{ marginBottom: spacing.lg }}>
            <Text style={[typography.label, { color: colors.inkMuted, marginBottom: spacing.md }]}>
              Training Preferences
            </Text>
            <InfoRow
              label="Days/week"
              value={`${profile.workoutPreferences.daysPerWeek} days`}
            />
            <InfoRow
              label="Experience"
              value={EXPERIENCE_LABELS[profile.workoutPreferences.experienceLevel]}
            />
            <InfoRow
              label="Equipment"
              value={EQUIPMENT_LABELS[profile.workoutPreferences.equipment]}
            />
            <InfoRow label="Split" value={SPLIT_LABELS[profile.workoutPreferences.split]} />
          </Card>

          <Card style={{ marginBottom: spacing.lg }}>
            <Text style={[typography.label, { color: colors.inkMuted, marginBottom: spacing.md }]}>
              Nutrition Targets
            </Text>
            <View style={[styles.macroGrid, { marginBottom: spacing.md }]}>
              <MacroBox label="Calories" value={`${profile.macros.calories}`} unit="kcal" highlight />
              <MacroBox label="Protein" value={`${profile.macros.protein}`} unit="g" />
              <MacroBox label="Carbs" value={`${profile.macros.carbs}`} unit="g" />
              <MacroBox label="Fat" value={`${profile.macros.fat}`} unit="g" />
            </View>
            <Text style={[typography.caption, { color: colors.inkMuted }]}>
              TDEE estimate: {tdee} kcal · Adjusted for {profile.goal} goal
            </Text>
            <Text style={[typography.caption, { color: colors.inkMuted, marginTop: spacing.sm }]}>
              {MACRO_GUIDELINE_NOTE}
            </Text>
          </Card>

          <Card style={{ marginBottom: spacing.lg }}>
            <Text style={[typography.label, { color: colors.inkMuted, marginBottom: spacing.md }]}>
              Appearance
            </Text>
            <Text style={[typography.caption, { color: colors.inkMuted, marginBottom: spacing.sm }]}>
              Theme
            </Text>
            <View style={{ flexDirection: 'row', gap: spacing.sm }}>
              {([
                ['system', 'System'],
                ['light', 'Light'],
                ['dark', 'Dark'],
              ] as [ThemeMode, string][]).map(([key, label]) => {
                const active = themeMode === key;
                return (
                  <Pressable
                    key={key}
                    onPress={() => setThemeMode(key)}
                    style={{
                      flex: 1,
                      paddingVertical: spacing.sm,
                      borderRadius: radii.md,
                      backgroundColor: active ? colors.clay : colors.cream,
                      borderWidth: 1,
                      borderColor: active ? colors.clay : colors.glassBorder,
                      alignItems: 'center',
                    }}
                  >
                    <Text
                      style={[
                        typography.caption,
                        { color: active ? colors.white : colors.ink, fontWeight: '600' },
                      ]}
                    >
                      {label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </Card>

          <Card style={{ marginBottom: spacing.lg }}>
            <Text style={[typography.label, { color: colors.inkMuted, marginBottom: spacing.md }]}>
              Account
            </Text>

            {isSignedIn ? (
              <>
                <Text style={[typography.bodyMedium, { color: colors.ink, marginBottom: spacing.xs }]}>
                  Signed in
                </Text>
                <Text style={[typography.caption, { color: colors.inkMuted, marginBottom: spacing.md }]}>
                  {user?.email ?? 'Cloud sync and live AI enabled'}
                </Text>
                <View style={[styles.syncRow, { backgroundColor: colors.clayGlow, borderRadius: radii.md, padding: spacing.sm, marginBottom: spacing.md }]}>
                  <Text style={[typography.caption, { color: colors.clay }]}>
                    ✓ Profile, workouts, and chat sync to Supabase
                  </Text>
                </View>
                {backendHint && (
                  <Text style={[typography.caption, { color: colors.inkMuted, marginBottom: spacing.md }]}>
                    {backendHint}
                  </Text>
                )}
                <Button title="Sign out" variant="outline" onPress={handleSignOut} />
              </>
            ) : (
              <>
                <Text style={[typography.body, { color: colors.inkMuted, marginBottom: spacing.md }]}>
                  {isConfigured
                    ? 'Sign in for live AI nutrition, AI workout plans, and cloud backup across devices.'
                    : 'Running in guest mode with offline AI. Add Supabase keys to `.env.local` to enable cloud features.'}
                </Text>
                {isGuest && isConfigured && (
                  <Button title="Sign in or create account" onPress={() => router.push('/auth/sign-in')} />
                )}
                {isGuest && (
                  <Text style={[typography.caption, { color: colors.inkMuted, marginTop: spacing.sm }]}>
                    Guest mode uses smart offline responses and rule-based plans.
                  </Text>
                )}
              </>
            )}
          </Card>
        </>
      )}

      {!editing && (
        <>
          <SectionHeader title="Notifications" subtitle="Meal and workout nutrition reminders" />
          <NutritionNotificationSettings />
        </>
      )}

      <Card>
        <Text style={[typography.label, { color: colors.inkMuted, marginBottom: spacing.sm }]}>
          About Anatolic
        </Text>
        <Text style={[typography.body, { color: colors.inkMuted, lineHeight: 22 }]}>
          Anatolic combines intelligent workout planning with AI-powered nutrition guidance.
          {isSignedIn
            ? ' Your profile syncs securely to the cloud when signed in.'
            : ' Guest data is stored locally on this device.'}
        </Text>
      </Card>
    </ScreenContainer>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  const { colors, typography, spacing } = useTheme();
  return (
    <View style={[styles.infoRow, { marginBottom: spacing.sm }]}>
      <Text style={[typography.body, { color: colors.inkMuted }]}>{label}</Text>
      <Text style={[typography.bodyMedium, { color: colors.ink, textTransform: 'capitalize' }]}>
        {value}
      </Text>
    </View>
  );
}

function MacroBox({
  label,
  value,
  unit,
  highlight,
}: {
  label: string;
  value: string;
  unit: string;
  highlight?: boolean;
}) {
  const { colors, typography, radii, spacing } = useTheme();
  return (
    <View
      style={{
        flex: 1,
        minWidth: '45%',
        backgroundColor: highlight ? colors.clayGlow : colors.cream,
        borderRadius: radii.md,
        padding: spacing.md,
        alignItems: 'center',
      }}
    >
      <Text style={[typography.caption, { color: colors.inkMuted }]}>{label}</Text>
      <Text style={[typography.h3, { color: colors.ink }]}>{value}</Text>
      <Text style={[typography.caption, { color: colors.inkMuted }]}>{unit}</Text>
    </View>
  );
}

function EditField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  const { colors, typography, radii, spacing } = useTheme();
  return (
    <View>
      <Text style={[typography.label, { color: colors.inkMuted, marginBottom: spacing.xs }]}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChange}
        style={{
          ...typography.body,
          color: colors.ink,
          backgroundColor: colors.cream,
          borderRadius: radii.md,
          padding: spacing.md,
          borderWidth: 1,
          borderColor: colors.glassBorder,
        }}
      />
    </View>
  );
}

function EditNumber({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
}) {
  return (
    <EditField
      label={label}
      value={String(value)}
      onChange={(v) => {
        const parsed = parseInt(v.replace(/[^0-9]/g, ''), 10);
        if (!Number.isNaN(parsed) && parsed > 0) onChange(parsed);
      }}
    />
  );
}

function OptionPicker<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: Record<T, string>;
  onChange: (v: T) => void;
}) {
  const { colors, typography, spacing, radii } = useTheme();
  return (
    <View>
      <Text style={[typography.label, { color: colors.inkMuted, marginBottom: spacing.xs }]}>{label}</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
        {(Object.entries(options) as [T, string][]).map(([key, lbl]) => (
          <Pressable
            key={key}
            onPress={() => onChange(key)}
            style={{
              paddingHorizontal: spacing.md,
              paddingVertical: spacing.sm,
              borderRadius: radii.md,
              backgroundColor: value === key ? colors.clay : colors.cream,
            }}
          >
            <Text style={[typography.caption, { color: value === key ? colors.white : colors.ink }]}>
              {lbl}
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  avatarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  macroGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  syncRow: {
    alignItems: 'center',
  },
});
