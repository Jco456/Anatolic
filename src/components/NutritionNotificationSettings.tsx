import { useEffect, useState } from 'react';
import { Switch, Text, View } from 'react-native';
import { Card } from '@/src/components/Card';
import { useTheme } from '@/src/theme/ThemeProvider';
import { useProfile } from '@/src/features/profile/ProfileContext';
import {
  DEFAULT_NUTRITION_NOTIFICATION_PREFS,
  getNutritionNotificationPrefs,
  NutritionNotificationPrefs,
  saveNutritionNotificationPrefs,
} from '@/src/features/nutrition/notificationSchedule';

export function NutritionNotificationSettings() {
  const { colors, spacing, typography } = useTheme();
  const { profile } = useProfile();
  const [prefs, setPrefs] = useState<NutritionNotificationPrefs>(DEFAULT_NUTRITION_NOTIFICATION_PREFS);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    getNutritionNotificationPrefs().then((p) => {
      setPrefs(p);
      setLoaded(true);
    });
  }, []);

  const update = async (patch: Partial<NutritionNotificationPrefs>) => {
    const next = { ...prefs, ...patch };
    setPrefs(next);
    await saveNutritionNotificationPrefs(next, profile);
  };

  if (!loaded) return null;

  return (
    <Card style={{ marginBottom: spacing.lg }}>
      <Text style={[typography.label, { color: colors.inkMuted, marginBottom: spacing.md }]}>
        Reminders & Schedule
      </Text>

      <SettingRow
        label="Enable notifications"
        subtitle="Meal and workout nutrition reminders"
        value={prefs.enabled}
        onChange={(v) => update({ enabled: v })}
      />
      <SettingRow
        label="Meal reminders"
        subtitle="Breakfast, lunch, and dinner prompts"
        value={prefs.mealReminders}
        onChange={(v) => update({ mealReminders: v })}
        disabled={!prefs.enabled}
      />
      <SettingRow
        label="Pre-workout fuel"
        subtitle="Snack reminder before training"
        value={prefs.preWorkoutReminder}
        onChange={(v) => update({ preWorkoutReminder: v })}
        disabled={!prefs.enabled}
      />
      <SettingRow
        label="Post-workout recovery"
        subtitle="Protein window reminder after sessions"
        value={prefs.postWorkoutReminder}
        onChange={(v) => update({ postWorkoutReminder: v })}
        disabled={!prefs.enabled}
      />

      <Text style={[typography.caption, { color: colors.inkMuted, marginTop: spacing.sm }]}>
        Default times: 8:00 breakfast · 12:30 lunch · 19:00 dinner
      </Text>
    </Card>
  );
}

function SettingRow({
  label,
  subtitle,
  value,
  onChange,
  disabled,
}: {
  label: string;
  subtitle: string;
  value: boolean;
  onChange: (v: boolean) => void;
  disabled?: boolean;
}) {
  const { colors, typography, spacing } = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: spacing.sm, opacity: disabled ? 0.5 : 1 }}>
      <View style={{ flex: 1 }}>
        <Text style={[typography.bodyMedium, { color: colors.ink }]}>{label}</Text>
        <Text style={[typography.caption, { color: colors.inkMuted }]}>{subtitle}</Text>
      </View>
      <Switch
        value={value}
        onValueChange={onChange}
        disabled={disabled}
        trackColor={{ true: colors.clay, false: colors.creamDark }}
      />
    </View>
  );
}
