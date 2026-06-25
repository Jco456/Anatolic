import { ChatMessage } from '@/src/features/nutrition/types';

const MAX_CONTEXT_MESSAGES = 8;

export function buildChatMessages(messages: ChatMessage[]) {
  const conversational = messages.filter(
    (m) => !(m.role === 'assistant' && isErrorContent(m.content))
  );

  let start = 0;
  while (start < conversational.length && conversational[start].role !== 'user') {
    start += 1;
  }

  return conversational.slice(start).slice(-MAX_CONTEXT_MESSAGES);
}

function isErrorContent(content: string): boolean {
  return (
    content.includes('free tier limit') ||
    content.includes('Invalid API key') ||
    content.includes('AI request failed') ||
    content.includes('rate limit') ||
    content.startsWith('⚠️')
  );
}

export function buildOpenAiMessages(
  systemPrompt: string,
  messages: ChatMessage[]
): Array<{ role: 'system' | 'user' | 'assistant'; content: string }> {
  const recent = buildChatMessages(messages);
  return [
    { role: 'system', content: systemPrompt },
    ...recent.map((m) => ({
      role: m.role === 'assistant' ? ('assistant' as const) : ('user' as const),
      content: m.content,
    })),
  ];
}

export function buildGeminiContents(messages: ChatMessage[]) {
  return buildChatMessages(messages).map((m) => ({
    role: m.role === 'assistant' ? ('model' as const) : ('user' as const),
    parts: [{ text: m.content }],
  }));
}
