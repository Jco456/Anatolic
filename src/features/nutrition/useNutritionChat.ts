import { useCallback, useEffect, useRef, useState } from 'react';
import { createNutritionistClient } from '@/src/ai/createNutritionistClient';
import { checkNutritionDomain } from '@/src/ai/nutritionDomainGuard';
import { useRepositories } from '@/src/storage/RepositoriesContext';
import { useProfile } from '@/src/features/profile/ProfileContext';
import { useAuth } from '@/src/features/auth/AuthContext';
import { buildCoachContext } from './coachContext';
import { getTodayDateKey } from './mealLogTypes';
import { ChatMessage, createMessage } from './types';
import { DayWorkout } from '@/src/features/workouts/types';

export function useNutritionChat(todayWorkout?: DayWorkout) {
  const { profile } = useProfile();
  const { isSignedIn } = useAuth();
  const repositories = useRepositories();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isTyping, setIsTyping] = useState(false);
  const [lastError, setLastError] = useState<string | null>(null);
  const sendingRef = useRef(false);
  const messagesRef = useRef<ChatMessage[]>([]);

  const mode = isSignedIn ? 'cloud' : 'mock';

  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  useEffect(() => {
    repositories.chat.getMessages().then((saved) => {
      if (saved.length === 0) {
        const welcome = [
          createMessage(
            'assistant',
            "Hello! I'm your Anatolic Nutritionist Coach. Ask about meals, macros, recovery fuel, or log what you've eaten."
          ),
        ];
        setMessages(welcome);
        messagesRef.current = welcome;
      } else {
        setMessages(saved);
        messagesRef.current = saved;
      }
      setIsLoading(false);
    });
  }, [repositories, isSignedIn]);

  const persist = useCallback(
    async (updated: ChatMessage[]) => {
      setMessages(updated);
      messagesRef.current = updated;
      await repositories.chat.saveMessages(updated);
    },
    [repositories]
  );

  const sendMessage = useCallback(
    async (content: string) => {
      if (!content.trim() || isTyping || sendingRef.current) return;

      sendingRef.current = true;
      const userMessage = createMessage('user', content.trim());
      const withUser = [...messagesRef.current, userMessage];

      await persist(withUser);
      setIsTyping(true);
      setLastError(null);

      try {
        const guard = checkNutritionDomain(content.trim());
        if (!guard.allowed) {
          const assistantMessage = createMessage('assistant', guard.redirect);
          await persist([...withUser, assistantMessage]);
          return;
        }

        const dateKey = getTodayDateKey();
        const dailyLog = await repositories.nutritionLog.getDailyLog(dateKey);
        const coachContext = buildCoachContext(profile, todayWorkout, dailyLog);

        const { client } = createNutritionistClient(isSignedIn);
        const reply = await client.reply(withUser, profile, { coachContext });
        const assistantMessage = createMessage('assistant', reply);
        await persist([...withUser, assistantMessage]);
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Something went wrong.';
        setLastError(message);
        const assistantMessage = createMessage('assistant', message);
        await persist([...withUser, assistantMessage]);
      } finally {
        setIsTyping(false);
        sendingRef.current = false;
      }
    },
    [profile, isTyping, persist, isSignedIn, repositories, todayWorkout]
  );

  const clearChat = useCallback(async () => {
    const welcome = [
      createMessage('assistant', "Chat cleared. Ask me about meals, macros, or what's left for today!"),
    ];
    await repositories.chat.clearMessages();
    await persist(welcome);
    setLastError(null);
  }, [persist, repositories]);

  return { messages, isLoading, isTyping, mode, lastError, sendMessage, clearChat };
}
