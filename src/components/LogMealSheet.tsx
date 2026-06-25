import React, { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button } from '@/src/components/Button';
import { useTheme } from '@/src/theme/ThemeProvider';
import { MEAL_SLOT_LABELS, MealSlot, ParsedMealEstimate } from '@/src/features/nutrition/mealLogTypes';

interface LogMealSheetProps {
  visible: boolean;
  slot: MealSlot;
  isParsing: boolean;
  onClose: () => void;
  onParse: (description: string) => Promise<ParsedMealEstimate>;
  onConfirm: (description: string, estimate: ParsedMealEstimate) => Promise<void>;
}

export function LogMealSheet({
  visible,
  slot,
  isParsing,
  onClose,
  onParse,
  onConfirm,
}: LogMealSheetProps) {
  const { colors, spacing, typography, radii } = useTheme();
  const insets = useSafeAreaInsets();
  const [description, setDescription] = useState('');
  const [estimate, setEstimate] = useState<ParsedMealEstimate | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!visible) {
      setDescription('');
      setEstimate(null);
      setError(null);
      setSaving(false);
    }
  }, [visible, slot]);

  const handleEstimate = async () => {
    const text = description.trim();
    if (!text) return;
    setError(null);
    try {
      const result = await onParse(text);
      setEstimate(result);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not estimate macros.');
    }
  };

  const handleConfirm = async () => {
    if (!estimate || !description.trim()) return;
    setSaving(true);
    try {
      await onConfirm(description.trim(), estimate);
      onClose();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not save meal.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <KeyboardAvoidingView
        style={[styles.sheet, { backgroundColor: colors.cream }]}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? insets.top : 0}
      >
        <View style={[styles.header, { padding: spacing.lg, paddingTop: spacing.lg }]}>
          <Text style={[typography.h2, { color: colors.ink }]}>Log {MEAL_SLOT_LABELS[slot]}</Text>
          <Pressable onPress={onClose} hitSlop={8}>
            <Ionicons name="close" size={28} color={colors.ink} />
          </Pressable>
        </View>

        <ScrollView
          contentContainerStyle={{
            paddingHorizontal: spacing.lg,
            gap: spacing.md,
            paddingBottom: insets.bottom + spacing.xl,
          }}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="interactive"
          automaticallyAdjustKeyboardInsets
        >
          <Text style={[typography.body, { color: colors.inkMuted }]}>
            Describe what you ate — AI will estimate macros.
          </Text>
          <TextInput
            value={description}
            onChangeText={setDescription}
            placeholder='e.g. "2 eggs and toast with avocado"'
            placeholderTextColor={colors.inkLight}
            multiline
            autoFocus
            style={[
              styles.input,
              typography.body,
              {
                color: colors.ink,
                backgroundColor: colors.white,
                borderColor: colors.glassBorder,
                borderRadius: radii.lg,
              },
            ]}
          />

          {estimate ? (
            <View
              style={[
                styles.estimateBox,
                { backgroundColor: colors.white, borderRadius: radii.lg, borderColor: colors.glassBorder },
              ]}
            >
              <Text style={[typography.bodyBold, { color: colors.ink, marginBottom: 4 }]}>{estimate.summary}</Text>
              <Text style={[typography.caption, { color: colors.inkMuted }]}>
                {estimate.calories} kcal · {estimate.protein}g P · {estimate.carbs}g C · {estimate.fat}g F
              </Text>
              <Text style={[typography.caption, { color: colors.inkLight, marginTop: 4 }]}>
                Confidence: {estimate.confidence}
              </Text>
            </View>
          ) : null}

          {error ? (
            <Text style={[typography.caption, { color: colors.error ?? '#c0392b' }]}>{error}</Text>
          ) : null}

          {!estimate ? (
            <Button
              title={isParsing ? 'Estimating…' : 'Estimate macros'}
              onPress={handleEstimate}
              disabled={!description.trim() || isParsing}
              loading={isParsing}
            />
          ) : (
            <View style={{ gap: spacing.sm }}>
              <Button title="Save meal" onPress={handleConfirm} loading={saving} disabled={saving} />
              <Button title="Re-estimate" variant="secondary" onPress={() => setEstimate(null)} disabled={saving} />
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  sheet: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  input: {
    minHeight: 120,
    padding: 14,
    borderWidth: 1,
    textAlignVertical: 'top',
  },
  estimateBox: {
    padding: 14,
    borderWidth: 1,
  },
});
