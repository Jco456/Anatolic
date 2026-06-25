import React from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/src/theme/ThemeProvider';
import { WorkoutTemplateId, WORKOUT_TEMPLATE_LABELS, WORKOUT_TEMPLATE_IDS } from '@/src/features/workouts/types';

interface PlanCustomizeSheetProps {
  visible: boolean;
  onClose: () => void;
  onRefreshWeek: () => void;
  onApplyTemplate: (templateId: WorkoutTemplateId) => void;
  onDeepPersonalize: () => void;
  onBuildPersonalized: () => void;
}

export function PlanCustomizeSheet({
  visible,
  onClose,
  onRefreshWeek,
  onApplyTemplate,
  onDeepPersonalize,
  onBuildPersonalized,
}: PlanCustomizeSheetProps) {
  const { colors, spacing, typography, radii } = useTheme();
  const [showTemplates, setShowTemplates] = React.useState(false);

  React.useEffect(() => {
    if (!visible) setShowTemplates(false);
  }, [visible]);

  const closeAll = () => {
    setShowTemplates(false);
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={closeAll}>
      <View style={styles.backdrop}>
        <Pressable style={StyleSheet.absoluteFill} onPress={closeAll} accessibilityRole="button" accessibilityLabel="Close" />
        <View
          style={[
            styles.sheet,
            { backgroundColor: colors.white, borderTopLeftRadius: radii.xl, borderTopRightRadius: radii.xl },
          ]}
        >
          <View style={[styles.handle, { backgroundColor: colors.glassBorder }]} />
          <Text style={[typography.h2, { color: colors.ink, paddingHorizontal: spacing.lg }]}>
            Customize Plan
          </Text>
          <Text style={[typography.caption, { color: colors.inkMuted, paddingHorizontal: spacing.lg, marginTop: 4 }]}>
            Refresh your week or build a personalized day
          </Text>

          {!showTemplates ? (
            <View style={{ padding: spacing.lg, gap: spacing.sm }}>
              <SheetOption
                icon="refresh-outline"
                title="Refresh week"
                subtitle="Generate a new plan from your profile preferences"
                onPress={() => {
                  closeAll();
                  onRefreshWeek();
                }}
              />
              <SheetOption
                icon="grid-outline"
                title="Apply workout template"
                subtitle="Full Body, Cardio, HIIT, Push/Pull/Legs, and more"
                onPress={() => setShowTemplates(true)}
              />
              <SheetOption
                icon="sparkles-outline"
                title="Deep personalize plan"
                subtitle="Set training days, goals, and AI-build your week"
                onPress={() => {
                  closeAll();
                  requestAnimationFrame(() => onDeepPersonalize());
                }}
              />
              <SheetOption
                icon="add-circle-outline"
                title="Pick exercises manually"
                subtitle="Add moves one by one from the library"
                onPress={() => {
                  closeAll();
                  requestAnimationFrame(() => onBuildPersonalized());
                }}
              />
            </View>
          ) : (
            <ScrollView
              style={{ maxHeight: 360 }}
              contentContainerStyle={{ padding: spacing.lg, gap: spacing.sm }}
              keyboardShouldPersistTaps="handled"
            >
              <Pressable onPress={() => setShowTemplates(false)} style={{ marginBottom: spacing.sm }}>
                <Text style={[typography.bodyBold, { color: colors.clay }]}>← Back</Text>
              </Pressable>
              {WORKOUT_TEMPLATE_IDS.map((id) => (
                <Pressable
                  key={id}
                  onPress={() => {
                    closeAll();
                    requestAnimationFrame(() => onApplyTemplate(id));
                  }}
                  style={[
                    styles.templateRow,
                    {
                      borderColor: colors.glassBorder,
                      borderRadius: radii.md,
                      padding: spacing.md,
                    },
                  ]}
                >
                  <Text style={[typography.bodyMedium, { color: colors.ink }]}>
                    {WORKOUT_TEMPLATE_LABELS[id]}
                  </Text>
                  <Ionicons name="chevron-forward" size={18} color={colors.inkLight} />
                </Pressable>
              ))}
            </ScrollView>
          )}
        </View>
      </View>
    </Modal>
  );
}

function SheetOption({
  icon,
  title,
  subtitle,
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  subtitle: string;
  onPress: () => void;
}) {
  const { colors, spacing, typography, radii } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.option,
        {
          borderColor: colors.glassBorder,
          borderRadius: radii.md,
          padding: spacing.md,
          backgroundColor: pressed ? colors.creamDark : colors.cream,
        },
      ]}
    >
      <Ionicons name={icon} size={22} color={colors.clay} />
      <View style={{ flex: 1, marginLeft: spacing.sm }}>
        <Text style={[typography.bodyMedium, { color: colors.ink }]}>{title}</Text>
        <Text style={[typography.caption, { color: colors.inkMuted, marginTop: 2 }]}>{subtitle}</Text>
      </View>
      <Ionicons name="chevron-forward" size={18} color={colors.inkLight} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  sheet: {
    maxHeight: '75%',
    paddingTop: 8,
    paddingBottom: 24,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 12,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
  },
  templateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
  },
});
