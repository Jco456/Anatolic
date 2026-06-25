import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import {
  buildOpenAiMessages,
  buildSystemPrompt,
  checkRateLimit,
  CoachContextSnapshot,
  UserProfileSnapshot,
} from '../_shared/prompts.ts';
import { callGroqChat, callGeminiChat, getAiProvider, getApiKey } from '../_shared/aiProviders.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const NUTRITION_DAILY_LIMIT = 50;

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
      'nutrition_chat',
      NUTRITION_DAILY_LIMIT
    );
    if (!allowed) {
      return new Response(JSON.stringify({ error: 'Daily nutrition chat limit reached.' }), {
        status: 429,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const body = await req.json();
    const messages = body.messages as Array<{ role: string; content: string }>;
    const profile = (body.profile ?? null) as UserProfileSnapshot | null;
    const coachContext = (body.coachContext ?? null) as CoachContextSnapshot | null;

    const latestUser = [...messages].reverse().find((m) => m.role === 'user')?.content;
    const openAiMessages = buildOpenAiMessages(
      buildSystemPrompt(profile, latestUser, coachContext),
      messages
    );

    const provider = getAiProvider();
    const apiKey = getApiKey(provider);
    if (!apiKey) {
      return new Response(JSON.stringify({ error: 'AI provider not configured' }), {
        status: 502,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    let reply: string;
    if (provider === 'gemini') {
      const system = openAiMessages.find((m) => m.role === 'system')?.content ?? '';
      const conversation = openAiMessages
        .filter((m) => m.role !== 'system')
        .map((m) => `${m.role}: ${m.content}`)
        .join('\n');
      reply = await callGeminiChat(apiKey, system, conversation);
    } else {
      reply = await callGroqChat(apiKey, openAiMessages);
    }

    return new Response(JSON.stringify({ reply }), {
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
