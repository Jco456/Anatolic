import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { buildWorkoutPlanPrompt, checkRateLimit, UserProfileSnapshot } from '../_shared/prompts.ts';
import { callGroqJson, callGeminiJson, getAiProvider, getApiKey } from '../_shared/aiProviders.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const PLAN_DAILY_LIMIT = 10;

// Minimal exercise catalog for edge function (IDs must match app library)
const EXERCISE_CATALOG = `ex_bench | Barbell Bench Press | chest | barbell | intermediate
ex_squat | Barbell Back Squat | legs | barbell | intermediate
ex_deadlift | Conventional Deadlift | back | barbell | intermediate
ex_ohp | Overhead Press | shoulders | barbell | intermediate
ex_row | Barbell Row | back | barbell | intermediate
ex_pullup | Pull-Up | back | bodyweight | intermediate
ex_dip | Tricep Dip | arms | bodyweight | intermediate
ex_lunge | Walking Lunge | legs | dumbbell | beginner
ex_rdl | Romanian Deadlift | legs | barbell | intermediate
ex_incline_db | Incline Dumbbell Press | chest | dumbbell | intermediate
ex_lat_pulldown | Lat Pulldown | back | cable | beginner
ex_leg_press | Leg Press | legs | machine | beginner
ex_cable_fly | Cable Fly | chest | cable | beginner
ex_face_pull | Face Pull | shoulders | cable | beginner
ex_plank | Plank | core | bodyweight | beginner
ex_burpee | Burpee | cardio | bodyweight | beginner
ex_kb_swing | Kettlebell Swing | cardio | kettlebell | intermediate
ex_curl | Dumbbell Curl | arms | dumbbell | beginner
ex_tricep_pushdown | Tricep Pushdown | arms | cable | beginner
ex_leg_curl | Leg Curl | legs | machine | beginner
ex_leg_ext | Leg Extension | legs | machine | beginner
ex_calf_raise | Calf Raise | legs | machine | beginner
ex_shoulder_press_db | Dumbbell Shoulder Press | shoulders | dumbbell | beginner
ex_lateral_raise | Lateral Raise | shoulders | dumbbell | beginner
ex_hip_thrust | Hip Thrust | legs | barbell | intermediate`;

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
      'workout_plan',
      PLAN_DAILY_LIMIT
    );
    if (!allowed) {
      return new Response(JSON.stringify({ error: 'Daily workout plan limit reached.' }), {
        status: 429,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const body = await req.json();
    const profile = body.profile as UserProfileSnapshot & {
      age: number;
      sex: string;
      activityLevel: string;
    };
    const input = body.input as {
      bodyGoals: string[];
      daysPerWeek: number;
      goal: string;
      split: string;
      focusAreas: string[];
      notes?: string;
    };

    const catalog = (body.exerciseCatalog as string | undefined) || EXERCISE_CATALOG;
    const prompt = buildWorkoutPlanPrompt(profile, input, catalog);

    const provider = getAiProvider();
    const apiKey = getApiKey(provider);
    if (!apiKey) {
      return new Response(JSON.stringify({ error: 'AI provider not configured' }), {
        status: 502,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const raw = provider === 'gemini' ? await callGeminiJson(apiKey, prompt) : await callGroqJson(apiKey, prompt);
    const jsonMatch = raw.trim().match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      return new Response(JSON.stringify({ error: 'AI did not return valid JSON' }), {
        status: 502,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const plan = JSON.parse(jsonMatch[0]);
    return new Response(JSON.stringify(plan), {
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
