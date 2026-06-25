import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import {
  checkRateLimit,
  DIET_LABELS,
  UserProfileSnapshot,
} from '../_shared/prompts.ts';
import { callGroqChat, callGeminiChat, getAiProvider, getApiKey } from '../_shared/aiProviders.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const PARSE_DAILY_LIMIT = 30;

function buildMealParsePrompt(
  description: string,
  profile: UserProfileSnapshot | null,
  slot?: string
): string {
  const diet = profile
    ? DIET_LABELS[profile.dietaryPreference] ?? profile.dietaryPreference
    : 'No restrictions';
  const slotLine = slot ? `Meal slot: ${slot}.` : '';

  return `You estimate macros from plain-text meal descriptions. Return ONLY valid JSON (no markdown):
{"protein": number, "carbs": number, "fat": number, "calories": number, "summary": "short description", "confidence": "low"|"medium"|"high"}

Rules:
- Conservative estimates when portions are vague.
- Respect dietary context: ${diet}.
- ${slotLine}
- No medical claims.
- calories should roughly equal protein*4 + carbs*4 + fat*9.

Meal description: "${description}"`;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      { global: { headers: { Authorization: authHeader } } }
    );

    const { data: userData, error: userError } = await supabase.auth.getUser();
    if (userError || !userData.user) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const allowed = await checkRateLimit(
      supabase,
      userData.user.id,
      'nutrition_parse',
      PARSE_DAILY_LIMIT
    );
    if (!allowed) {
      return new Response(JSON.stringify({ error: 'Daily meal parse limit reached.' }), {
        status: 429,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const body = await req.json();
    const description = String(body.description ?? '').trim();
    if (!description) {
      return new Response(JSON.stringify({ error: 'Description required' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const profile = (body.profile ?? null) as UserProfileSnapshot | null;
    const slot = body.slot as string | undefined;
    const prompt = buildMealParsePrompt(description, profile, slot);

    const provider = getAiProvider();
    const apiKey = getApiKey(provider);
    if (!apiKey) {
      return new Response(JSON.stringify({ error: 'AI provider not configured' }), {
        status: 502,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    let raw: string;
    if (provider === 'gemini') {
      raw = await callGeminiChat(apiKey, 'You are a nutrition macro estimator.', prompt);
    } else {
      raw = await callGroqChat(apiKey, [
        { role: 'system', content: 'You are a nutrition macro estimator. Return JSON only.' },
        { role: 'user', content: prompt },
      ]);
    }

    const jsonMatch = raw.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      return new Response(JSON.stringify({ error: 'Could not parse meal estimate' }), {
        status: 502,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const parsed = JSON.parse(jsonMatch[0]) as {
      protein: number;
      carbs: number;
      fat: number;
      calories: number;
      summary: string;
      confidence: string;
    };

    return new Response(JSON.stringify(parsed), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Provider error';
    return new Response(JSON.stringify({ error: message }), {
      status: 502,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
