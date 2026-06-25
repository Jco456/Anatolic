import { NutritionistClient } from './NutritionistClient';
import { buildOpenAiMessages } from './buildChatMessages';
import { buildSystemPrompt } from './buildSystemPrompt';
import { UserProfile } from '@/src/features/profile/types';
import { ChatMessage } from '@/src/features/nutrition/types';

const GROQ_MODEL = 'llama-3.3-70b-versatile';
const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions';
const RETRY_DELAY_MS = 2000;

interface GroqResponse {
  choices?: Array<{
    message?: { content?: string };
  }>;
  error?: { message?: string };
}

function parseGroqError(status: number, data: GroqResponse): string {
  const apiMessage = data.error?.message ?? '';

  if (status === 429 || apiMessage.toLowerCase().includes('rate limit')) {
    return 'Groq rate limit hit. Wait a minute and send one message at a time.';
  }
  if (status === 401 || status === 403) {
    return 'Invalid Groq API key. Open Profile, select Groq, and paste a key from Groq Console.';
  }

  return apiMessage || `Groq request failed (${status}). Please try again.`;
}

async function callGroq(apiKey: string, body: object): Promise<GroqResponse> {
  const response = await fetch(GROQ_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify(body),
  });

  const data = (await response.json()) as GroqResponse;

  if (!response.ok) {
    const error = new Error(parseGroqError(response.status, data));
    (error as Error & { status?: number }).status = response.status;
    throw error;
  }

  return data;
}

export class GroqNutritionist implements NutritionistClient {
  constructor(private apiKey: string) {}

  async reply(messages: ChatMessage[], profile: UserProfile | null): Promise<string> {
    const latestUser = [...messages].reverse().find((m) => m.role === 'user')?.content;
    const openAiMessages = buildOpenAiMessages(buildSystemPrompt(profile, latestUser), messages);

    if (openAiMessages.length <= 1) {
      throw new Error('Send a message to start the conversation.');
    }

    const body = {
      model: GROQ_MODEL,
      messages: openAiMessages,
      temperature: 0.7,
      max_tokens: 768,
    };

    try {
      const data = await callGroq(this.apiKey, body);
      const text = data.choices?.[0]?.message?.content;
      if (!text) {
        throw new Error('No response from Groq. Please try again.');
      }
      return text.trim();
    } catch (error) {
      const status = (error as Error & { status?: number }).status;
      if (status === 429) {
        await new Promise((r) => setTimeout(r, RETRY_DELAY_MS));
        const data = await callGroq(this.apiKey, body);
        const text = data.choices?.[0]?.message?.content;
        if (text) return text.trim();
      }
      throw error;
    }
  }
}
