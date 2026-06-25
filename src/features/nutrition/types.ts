export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export const QUICK_PROMPTS = [
  'What should I eat today?',
  'How much protein left?',
  'Dinner idea to hit protein',
  'Log my lunch',
  'Pre-workout snack ideas',
  'Post-workout recovery meals',
] as const;

export function createMessage(role: ChatMessage['role'], content: string): ChatMessage {
  return {
    id: `msg_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    role,
    content,
    timestamp: new Date().toISOString(),
  };
}
