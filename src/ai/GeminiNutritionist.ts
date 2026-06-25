import { NutritionistClient } from './NutritionistClient';
import { buildSystemPrompt } from './buildSystemPrompt';
import { buildGeminiContents } from './buildChatMessages';
import { UserProfile } from '@/src/features/profile/types';
import { ChatMessage } from '@/src/features/nutrition/types';

const GEMINI_MODEL = 'gemini-2.0-flash-lite';
const RETRY_DELAY_MS = 2000;

interface GeminiResponse {
  candidates?: Array<{
    content?: {
      parts?: Array<{ text?: string }>;
    };
  }>;
  error?: { message?: string; status?: string; code?: number };
}

function parseGeminiError(status: number, data: GeminiResponse): string {
  const apiMessage = data.error?.message ?? '';

  if (status === 429 || apiMessage.toLowerCase().includes('quota')) {
    return (
      'Gemini free tier limit hit for now. Wait about a minute, then try one message at a time.'
    );
  }
  if (status === 400 || status === 403) {
    return 'Invalid Gemini API key. Open Profile and paste a fresh key from Google AI Studio.';
  }
  if (status === 404 || apiMessage.toLowerCase().includes('not found')) {
    return 'Gemini model unavailable. Try switching to Groq in Profile.';
  }

  return apiMessage || `Gemini request failed (${status}). Please try again.`;
}

async function callGemini(apiKey: string, body: object): Promise<GeminiResponse> {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${apiKey}`;

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  const data = (await response.json()) as GeminiResponse;

  if (!response.ok) {
    const error = new Error(parseGeminiError(response.status, data));
    (error as Error & { status?: number }).status = response.status;
    throw error;
  }

  return data;
}

export class GeminiNutritionist implements NutritionistClient {
  constructor(private apiKey: string) {}

  async reply(messages: ChatMessage[], profile: UserProfile | null): Promise<string> {
    const contents = buildGeminiContents(messages);
    const latestUser = [...messages].reverse().find((m) => m.role === 'user')?.content;

    if (contents.length === 0) {
      throw new Error('Send a message to start the conversation.');
    }

    const body = {
      systemInstruction: {
        parts: [{ text: buildSystemPrompt(profile, latestUser) }],
      },
      contents,
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: 768,
      },
    };

    try {
      const data = await callGemini(this.apiKey, body);
      const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!text) {
        throw new Error('No response from Gemini. Please try again.');
      }
      return text.trim();
    } catch (error) {
      const status = (error as Error & { status?: number }).status;
      if (status === 429) {
        await new Promise((r) => setTimeout(r, RETRY_DELAY_MS));
        const data = await callGemini(this.apiKey, body);
        const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
        if (text) return text.trim();
      }
      throw error;
    }
  }
}
