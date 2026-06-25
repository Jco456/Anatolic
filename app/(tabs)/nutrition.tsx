import { useRef, useState } from 'react';
import {
  FlatList,
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { ChatBubble } from '@/src/components/ChatBubble';
import { TypingIndicator } from '@/src/components/TypingIndicator';
import { MealLogPanel } from '@/src/components/MealLogPanel';
import { LogMealSheet } from '@/src/components/LogMealSheet';
import { NutritionPageToggle, NutritionPage } from '@/src/components/NutritionPageToggle';
import { useTheme } from '@/src/theme/ThemeProvider';
import { useNutritionChat } from '@/src/features/nutrition/useNutritionChat';
import { useMealLog } from '@/src/features/nutrition/useMealLog';
import { useAuth } from '@/src/features/auth/AuthContext';
import { useProfile } from '@/src/features/profile/ProfileContext';
import { useWorkouts } from '@/src/features/workouts/useWorkouts';
import { QUICK_PROMPTS } from '@/src/features/nutrition/types';
import { MealSlot } from '@/src/features/nutrition/mealLogTypes';
import { NutritionNotificationSettings } from '@/src/components/NutritionNotificationSettings';

export default function NutritionScreen() {
  const { colors, spacing, typography, radii, scheme, shadows } = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { profile } = useProfile();
  const { todayWorkout } = useWorkouts(profile);
  const { dailyLog, remaining, isParsing, parseMeal, logMeal } = useMealLog(todayWorkout);
  const { messages, isTyping, mode, sendMessage, clearChat } = useNutritionChat(todayWorkout);
  const { isGuest } = useAuth();
  const [page, setPage] = useState<NutritionPage>('log');
  const [input, setInput] = useState('');
  const [showReminderSettings, setShowReminderSettings] = useState(false);
  const [logSlot, setLogSlot] = useState<MealSlot | null>(null);
  const listRef = useRef<FlatList>(null);

  const chatKeyboardOffset = insets.top + 118;

  const scrollToEnd = () => {
    requestAnimationFrame(() => listRef.current?.scrollToEnd({ animated: true }));
  };

  const handleSend = async () => {
    const text = input.trim();
    if (!text || isTyping) return;
    setInput('');
    Keyboard.dismiss();
    await sendMessage(text);
    scrollToEnd();
  };

  const handleQuickPrompt = async (prompt: string) => {
    if (isTyping) return;
    if (prompt === 'Log my lunch') {
      setPage('log');
      setLogSlot('lunch');
      return;
    }
    await sendMessage(prompt);
    scrollToEnd();
  };

  const handleAskCoach = async (prompt?: string) => {
    setPage('chat');
    if (prompt) {
      await sendMessage(prompt);
      scrollToEnd();
    }
  };

  return (
    <View style={[styles.screen, { backgroundColor: colors.cream, paddingTop: insets.top + spacing.sm }]}>
      <View style={[styles.header, { paddingHorizontal: spacing.lg }]}>
        <View>
          <Text style={[typography.label, { color: colors.clay }]}>AI NUTRITIONIST</Text>
          <Text style={[typography.h1, { color: colors.ink }]}>Nutrition Coach</Text>
        </View>
        <View style={styles.headerActions}>
          <Pressable onPress={() => setShowReminderSettings(true)} hitSlop={8} style={styles.iconBtn}>
            <Ionicons name="notifications-outline" size={22} color={colors.inkMuted} />
          </Pressable>
          {page === 'chat' ? (
            <Pressable onPress={clearChat} hitSlop={8} style={styles.iconBtn}>
              <Ionicons name="refresh-outline" size={22} color={colors.inkMuted} />
            </Pressable>
          ) : null}
        </View>
      </View>

      <NutritionPageToggle value={page} onChange={setPage} />

      <Modal
        visible={showReminderSettings}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowReminderSettings(false)}
      >
        <View style={[styles.settingsModal, { backgroundColor: colors.cream }]}>
          <View style={[styles.settingsHeader, { padding: spacing.lg }]}>
            <Text style={[typography.h2, { color: colors.ink }]}>Reminder Schedule</Text>
            <Pressable onPress={() => setShowReminderSettings(false)} hitSlop={8}>
              <Ionicons name="close" size={28} color={colors.ink} />
            </Pressable>
          </View>
          <ScrollView contentContainerStyle={{ paddingHorizontal: spacing.lg, paddingBottom: spacing.xxl }}>
            <NutritionNotificationSettings />
          </ScrollView>
        </View>
      </Modal>

      <LogMealSheet
        visible={logSlot !== null}
        slot={logSlot ?? 'lunch'}
        isParsing={isParsing}
        onClose={() => setLogSlot(null)}
        onParse={(description) => parseMeal(description, logSlot ?? 'lunch')}
        onConfirm={async (description, estimate) => {
          await logMeal(logSlot ?? 'lunch', description, estimate);
        }}
      />

      {page === 'log' ? (
        <ScrollView
          style={styles.flex}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ flexGrow: 1 }}
          keyboardShouldPersistTaps="handled"
        >
          <MealLogPanel
            profile={profile}
            dailyLog={dailyLog}
            remaining={remaining}
            onLogMeal={(slot) => setLogSlot(slot)}
            onAskCoach={handleAskCoach}
          />
        </ScrollView>
      ) : (
        <>
          {mode === 'mock' && isGuest && (
            <Pressable
              onPress={() => router.push('/auth/sign-in')}
              style={[
                styles.mockBanner,
                {
                  marginHorizontal: spacing.lg,
                  marginBottom: spacing.sm,
                  backgroundColor: colors.creamDark,
                  borderRadius: radii.md,
                  borderColor: colors.glassBorder,
                },
              ]}
            >
              <Ionicons name="cloud-outline" size={14} color={colors.clay} />
              <Text style={[typography.caption, { color: colors.inkMuted, flex: 1, marginLeft: 8 }]}>
                Sign in for live AI and cloud backup
              </Text>
              <Ionicons name="chevron-forward" size={14} color={colors.clay} />
            </Pressable>
          )}

          <KeyboardAvoidingView
            style={styles.flex}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            keyboardVerticalOffset={Platform.OS === 'ios' ? chatKeyboardOffset : 0}
          >
            <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
              <FlatList
                ref={listRef}
                style={styles.flex}
                data={messages}
                keyExtractor={(item) => item.id}
                contentContainerStyle={{
                  flexGrow: 1,
                  justifyContent: 'flex-end',
                  paddingHorizontal: spacing.lg,
                  paddingTop: spacing.sm,
                  paddingBottom: spacing.sm,
                }}
                renderItem={({ item }) => <ChatBubble message={item} />}
                ListFooterComponent={isTyping ? <TypingIndicator /> : null}
                onContentSizeChange={scrollToEnd}
                keyboardShouldPersistTaps="handled"
                keyboardDismissMode="interactive"
                automaticallyAdjustKeyboardInsets
              />
            </TouchableWithoutFeedback>

            <View
              style={[
                styles.footer,
                scheme === 'light' ? shadows.md : null,
                {
                  backgroundColor: colors.white,
                  borderTopColor: colors.glassBorder,
                  paddingBottom: Math.max(spacing.sm, insets.bottom > 0 ? 0 : spacing.sm),
                },
              ]}
            >
              <FlatList
                horizontal
                data={QUICK_PROMPTS}
                keyExtractor={(item) => item}
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{
                  paddingHorizontal: spacing.lg,
                  paddingTop: spacing.sm,
                  paddingBottom: spacing.sm,
                  gap: spacing.sm,
                }}
                keyboardShouldPersistTaps="handled"
                renderItem={({ item }) => (
                  <Pressable
                    onPress={() => handleQuickPrompt(item)}
                    disabled={isTyping}
                    style={({ pressed }) => [
                      styles.chip,
                      scheme === 'light' ? shadows.sm : null,
                      {
                        borderRadius: radii.full,
                        borderColor: colors.glassBorder,
                        backgroundColor: colors.white,
                        opacity: isTyping ? 0.5 : pressed ? 0.7 : 1,
                      },
                    ]}
                  >
                    <Text style={[typography.caption, { color: colors.ink }]} numberOfLines={1}>
                      {item}
                    </Text>
                  </Pressable>
                )}
              />

              <View
                style={[
                  styles.inputRow,
                  {
                    paddingHorizontal: spacing.lg,
                    paddingBottom: spacing.xs,
                  },
                ]}
              >
            <TextInput
              value={input}
              onChangeText={setInput}
              placeholder="Ask about meals, macros, supplements..."
              placeholderTextColor={colors.inkLight}
              multiline
              maxLength={500}
              onFocus={scrollToEnd}
              style={[
                    styles.input,
                    typography.body,
                    scheme === 'light' ? shadows.sm : null,
                    {
                      color: colors.ink,
                      backgroundColor: colors.creamDark,
                      borderRadius: radii.xl,
                      borderColor: colors.glassBorder,
                    },
                  ]}
                  onSubmitEditing={handleSend}
                  blurOnSubmit={false}
                />
                <Pressable
                  onPress={handleSend}
                  disabled={!input.trim() || isTyping}
                  style={[
                    styles.sendBtn,
                    {
                      backgroundColor: input.trim() && !isTyping ? colors.clay : colors.creamDark,
                      borderRadius: radii.full,
                    },
                  ]}
                >
                  <Ionicons
                    name="arrow-up"
                    size={20}
                    color={input.trim() && !isTyping ? colors.white : colors.inkLight}
                  />
                </Pressable>
              </View>
            </View>
          </KeyboardAvoidingView>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 4,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  iconBtn: {
    padding: 4,
  },
  settingsModal: {
    flex: 1,
  },
  settingsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  mockBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderWidth: 1,
  },
  footer: {
    borderTopWidth: 1,
    flexShrink: 0,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
  },
  input: {
    flex: 1,
    maxHeight: 88,
    minHeight: 40,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderWidth: 1,
  },
  sendBtn: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
