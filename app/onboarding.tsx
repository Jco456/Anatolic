import { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  Pressable,
} from 'react-native';
import { useRouter } from 'expo-router';
import { ScreenContainer } from '@/src/components/ScreenContainer';
import { Button } from '@/src/components/Button';
import { Card } from '@/src/components/Card';
import { useTheme } from '@/src/theme/ThemeProvider';
import { useProfile } from '@/src/features/profile/ProfileContext';
import { useAuth } from '@/src/features/auth/AuthContext';
import {
  ACTIVITY_LABELS,
  ActivityLevel,
  DAYS_PER_WEEK_OPTIONS,
  RECOMMENDED_DAYS_PER_WEEK,
  DEFAULT_WORKOUT_PREFERENCES,
  DIET_LABELS,
  DietaryPreference,
  EQUIPMENT_LABELS,
  EquipmentAccess,
  EXPERIENCE_LABELS,
  ExperienceLevel,
  FitnessGoal,
  GOAL_LABELS,
  ProfileFormData,
  Sex,
  SPLIT_LABELS,
  WorkoutSplit,
} from '@/src/features/profile/types';

const STEPS = ['Welcome', 'Stats', 'Goals', 'Training', 'Diet', 'Account'];

export default function OnboardingScreen() {
  const { colors, spacing, typography, radii } = useTheme();
  const { completeOnboarding } = useProfile();
  const { isSignedIn, isConfigured, signInWithOAuth } = useAuth();
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState<ProfileFormData>({
    name: '',
    age: 0,
    sex: 'male',
    heightCm: 0,
    weightKg: 0,
    goal: 'maintain',
    activityLevel: 'moderate',
    dietaryPreference: 'none',
    workoutPreferences: DEFAULT_WORKOUT_PREFERENCES,
  });

  const update = <K extends keyof ProfileFormData>(key: K, value: ProfileFormData[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const [oauthLoading, setOauthLoading] = useState(false);

  const canProceed = () => {
    if (step === 1) {
      return (
        form.name.trim().length > 0 &&
        form.age > 0 &&
        form.heightCm > 0 &&
        form.weightKg > 0
      );
    }
    return true;
  };

  const handleGoogleSignIn = async () => {
    setOauthLoading(true);
    try {
      await signInWithOAuth('google');
    } catch (error) {
      Alert.alert('Error', error instanceof Error ? error.message : 'Google sign-in failed');
    } finally {
      setOauthLoading(false);
    }
  };

  const handleNext = async () => {
    if (step < STEPS.length - 1) {
      setStep(step + 1);
      return;
    }

    setLoading(true);
    try {
      await completeOnboarding(form);
      router.replace('/(tabs)');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScreenContainer scroll={false}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.flex}
      >
        <ScrollView
          contentContainerStyle={{ flexGrow: 1, paddingBottom: spacing.xl }}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={{ marginTop: spacing.lg }}>
            <Text style={[typography.label, { color: colors.clay }]}>
              Step {step + 1} of {STEPS.length}
            </Text>
            <Text style={[typography.display, { color: colors.ink, marginTop: spacing.sm }]}>
              {step === 0 && 'Welcome to Anatolic'}
              {step === 1 && 'Your Stats'}
              {step === 2 && 'Your Goals'}
              {step === 3 && 'Training Preferences'}
              {step === 4 && 'Diet Preferences'}
              {step === 5 && 'Your Account'}
            </Text>
          </View>

          <View style={[styles.progress, { marginVertical: spacing.lg }]}>
            {STEPS.map((_, i) => (
              <View
                key={i}
                style={[
                  styles.progressDot,
                  {
                    backgroundColor: i <= step ? colors.clay : colors.creamDark,
                    flex: 1,
                    marginHorizontal: 2,
                    borderRadius: radii.full,
                    height: 4,
                  },
                ]}
              />
            ))}
          </View>

          <Card style={{ marginBottom: spacing.lg }}>
            {step === 0 && (
              <View>
                <Text style={[typography.body, { color: colors.inkMuted, lineHeight: 26 }]}>
                  Your personal gym planner and AI nutritionist. We'll tailor workouts and meal
                  guidance to your body, goals, and lifestyle.
                </Text>
                <View style={[styles.featureList, { marginTop: spacing.lg }]}>
                  {['Smart workout scheduling', 'AI-powered nutrition advice', 'Macro tracking'].map(
                    (f) => (
                      <Text
                        key={f}
                        style={[typography.bodyMedium, { color: colors.ink, marginBottom: spacing.sm }]}
                      >
                        ◆ {f}
                      </Text>
                    )
                  )}
                </View>
              </View>
            )}

            {step === 1 && (
              <View style={{ gap: spacing.md }}>
                <FormField label="Name">
                  <TextInput
                    value={form.name}
                    onChangeText={(v) => update('name', v)}
                    placeholder="Your name"
                    placeholderTextColor={colors.inkLight}
                    style={[inputStyle(colors, typography), { borderRadius: radii.md }]}
                  />
                </FormField>
                <FormField label="Age">
                  <NumberInput
                    value={form.age}
                    onChange={(v) => update('age', v)}
                    placeholder="e.g. 28"
                  />
                </FormField>
                <FormField label="Sex">
                  <OptionRow
                    options={[
                      { value: 'male', label: 'Male' },
                      { value: 'female', label: 'Female' },
                    ]}
                    selected={form.sex}
                    onSelect={(v) => update('sex', v as Sex)}
                  />
                </FormField>
                <FormField label="Height (cm)">
                  <NumberInput
                    value={form.heightCm}
                    onChange={(v) => update('heightCm', v)}
                    placeholder="e.g. 175"
                  />
                </FormField>
                <FormField label="Weight (kg)">
                  <NumberInput
                    value={form.weightKg}
                    onChange={(v) => update('weightKg', v)}
                    placeholder="e.g. 75"
                  />
                </FormField>
              </View>
            )}

            {step === 2 && (
              <View style={{ gap: spacing.md }}>
                <FormField label="Fitness Goal">
                  <OptionRow
                    options={Object.entries(GOAL_LABELS).map(([value, label]) => ({ value, label }))}
                    selected={form.goal}
                    onSelect={(v) => update('goal', v as FitnessGoal)}
                  />
                </FormField>
                <FormField label="Activity Level">
                  <OptionRow
                    options={Object.entries(ACTIVITY_LABELS).map(([value, label]) => ({
                      value,
                      label,
                    }))}
                    selected={form.activityLevel}
                    onSelect={(v) => update('activityLevel', v as ActivityLevel)}
                    vertical
                  />
                </FormField>
              </View>
            )}

            {step === 3 && (
              <View style={{ gap: spacing.md }}>
                <FormField label="Days Per Week">
                  <OptionRow
                    options={DAYS_PER_WEEK_OPTIONS.map((d) => ({
                      value: String(d),
                      label: RECOMMENDED_DAYS_PER_WEEK.includes(d) ? `${d} days · Recommended` : `${d} days`,
                    }))}
                    selected={String(form.workoutPreferences.daysPerWeek)}
                    onSelect={(v) =>
                      setForm((prev) => ({
                        ...prev,
                        workoutPreferences: {
                          ...prev.workoutPreferences,
                          daysPerWeek: Number(v) as ProfileFormData['workoutPreferences']['daysPerWeek'],
                        },
                      }))
                    }
                  />
                </FormField>
                <FormField label="Experience Level">
                  <OptionRow
                    options={Object.entries(EXPERIENCE_LABELS).map(([value, label]) => ({
                      value,
                      label,
                    }))}
                    selected={form.workoutPreferences.experienceLevel}
                    onSelect={(v) =>
                      setForm((prev) => ({
                        ...prev,
                        workoutPreferences: {
                          ...prev.workoutPreferences,
                          experienceLevel: v as ExperienceLevel,
                        },
                      }))
                    }
                    vertical
                  />
                </FormField>
                <FormField label="Equipment Access">
                  <OptionRow
                    options={Object.entries(EQUIPMENT_LABELS).map(([value, label]) => ({
                      value,
                      label,
                    }))}
                    selected={form.workoutPreferences.equipment}
                    onSelect={(v) =>
                      setForm((prev) => ({
                        ...prev,
                        workoutPreferences: {
                          ...prev.workoutPreferences,
                          equipment: v as EquipmentAccess,
                        },
                      }))
                    }
                    vertical
                  />
                </FormField>
                <FormField label="Workout Split">
                  <OptionRow
                    options={Object.entries(SPLIT_LABELS).map(([value, label]) => ({
                      value,
                      label,
                    }))}
                    selected={form.workoutPreferences.split}
                    onSelect={(v) =>
                      setForm((prev) => ({
                        ...prev,
                        workoutPreferences: {
                          ...prev.workoutPreferences,
                          split: v as WorkoutSplit,
                        },
                      }))
                    }
                    vertical
                  />
                </FormField>
              </View>
            )}

            {step === 4 && (
              <View style={{ gap: spacing.md }}>
                <FormField label="Dietary Preference">
                  <OptionRow
                    options={Object.entries(DIET_LABELS).map(([value, label]) => ({ value, label }))}
                    selected={form.dietaryPreference}
                    onSelect={(v) => update('dietaryPreference', v as DietaryPreference)}
                    vertical
                  />
                </FormField>
              </View>
            )}

            {step === 5 && (
              <View style={{ gap: spacing.md }}>
                <Text style={[typography.body, { color: colors.inkMuted, lineHeight: 22 }]}>
                  {isSignedIn
                    ? 'You are signed in. Your profile, workouts, and nutrition chat will sync to the cloud.'
                    : 'Create an account for live AI nutrition, AI workout plans, and backup across devices. Or continue as a guest with offline features.'}
                </Text>
                {!isSignedIn && isConfigured && (
                  <View style={{ gap: spacing.md }}>
                    <Button
                      title="Continue with Google"
                      variant="outline"
                      onPress={handleGoogleSignIn}
                      loading={oauthLoading}
                    />
                    <Button
                      title="Sign in with email"
                      variant="outline"
                      onPress={() => router.push('/auth/sign-in')}
                    />
                  </View>
                )}
              </View>
            )}
          </Card>

          <View style={styles.actions}>
            {step > 0 && (
              <Button title="Back" variant="outline" onPress={() => setStep(step - 1)} style={{ flex: 1 }} />
            )}
            <Button
              title={step === STEPS.length - 1 ? (isSignedIn ? 'Get started' : 'Continue as guest') : 'Continue'}
              onPress={handleNext}
              disabled={!canProceed()}
              loading={loading}
              style={{ flex: step > 0 ? 1 : undefined, flexGrow: 1 }}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </ScreenContainer>
  );
}

function FormField({ label, children }: { label: string; children: React.ReactNode }) {
  const { colors, typography, spacing } = useTheme();
  return (
    <View>
      <Text style={[typography.label, { color: colors.inkMuted, marginBottom: spacing.sm }]}>
        {label}
      </Text>
      {children}
    </View>
  );
}

function NumberInput({
  value,
  onChange,
  placeholder,
}: {
  value: number;
  onChange: (v: number) => void;
  placeholder?: string;
}) {
  const { colors, typography, radii } = useTheme();
  const displayValue = value > 0 ? String(value) : '';

  return (
    <TextInput
      value={displayValue}
      onChangeText={(t) => {
        const digits = t.replace(/\D/g, '');
        onChange(digits === '' ? 0 : parseInt(digits, 10));
      }}
      keyboardType="numeric"
      placeholder={placeholder}
      placeholderTextColor={colors.inkLight}
      style={[inputStyle(colors, typography), { borderRadius: radii.md }]}
    />
  );
}

function OptionRow<T extends string>({
  options,
  selected,
  onSelect,
  vertical = false,
}: {
  options: { value: T; label: string }[];
  selected: T;
  onSelect: (v: T) => void;
  vertical?: boolean;
}) {
  const { colors, typography, radii, spacing } = useTheme();

  return (
    <View style={vertical ? { gap: spacing.sm } : { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
      {options.map((opt) => {
        const active = selected === opt.value;
        return (
          <Pressable
            key={opt.value}
            onPress={() => onSelect(opt.value)}
            style={{
              paddingVertical: spacing.sm,
              paddingHorizontal: spacing.md,
              borderRadius: radii.md,
              backgroundColor: active ? colors.clay : colors.cream,
              borderWidth: 1,
              borderColor: active ? colors.clay : colors.glassBorder,
            }}
          >
            <Text
              style={[
                typography.bodyMedium,
                { color: active ? colors.white : colors.ink, fontSize: vertical ? 14 : 13 },
              ]}
            >
              {opt.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

function inputStyle(colors: ReturnType<typeof useTheme>['colors'], typography: ReturnType<typeof useTheme>['typography']) {
  return {
    ...typography.body,
    color: colors.ink,
    backgroundColor: colors.cream,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    paddingHorizontal: 16,
    paddingVertical: 12,
  };
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  progress: { flexDirection: 'row' },
  progressDot: {},
  featureList: {},
  actions: { flexDirection: 'row', gap: 12 },
});
