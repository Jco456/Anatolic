import { supabase, isSupabaseConfigured } from '@/src/lib/supabase';

export type BackendHealth = {
  configured: boolean;
  reachable: boolean;
  authenticated: boolean;
  message: string;
};

export async function checkBackendHealth(): Promise<BackendHealth> {
  if (!isSupabaseConfigured) {
    return {
      configured: false,
      reachable: false,
      authenticated: false,
      message: 'Add Supabase URL and anon key to .env.local',
    };
  }

  try {
    const { data, error } = await supabase.auth.getSession();
    if (error) {
      return {
        configured: true,
        reachable: false,
        authenticated: false,
        message: 'Could not reach Supabase. Check your connection.',
      };
    }

    return {
      configured: true,
      reachable: true,
      authenticated: Boolean(data.session),
      message: data.session
        ? 'Signed in — live AI is available when Edge Functions are deployed.'
        : 'Supabase is reachable. Sign in to use live AI.',
    };
  } catch {
    return {
      configured: true,
      reachable: false,
      authenticated: false,
      message: 'Could not reach Supabase. Check your connection.',
    };
  }
}
