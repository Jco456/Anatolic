import { makeRedirectUri } from 'expo-auth-session';
import type { EmailOtpType } from '@supabase/supabase-js';
import { supabase } from '@/src/lib/supabase';

export type AuthCallbackParams = {
  code?: string;
  error?: string;
  token_hash?: string;
  type?: string;
  access_token?: string;
  refresh_token?: string;
};

export function getAuthRedirectUri(): string {
  return makeRedirectUri({ scheme: 'anatolic', path: 'auth/callback' });
}

function readParams(url: string): URLSearchParams {
  try {
    const parsed = new URL(url);
    const merged = new URLSearchParams(parsed.searchParams);
    const hash = parsed.hash.startsWith('#') ? parsed.hash.slice(1) : parsed.hash;
    if (hash) {
      const fromHash = new URLSearchParams(hash);
      fromHash.forEach((value, key) => {
        if (!merged.has(key)) merged.set(key, value);
      });
    }
    return merged;
  } catch {
    return new URLSearchParams();
  }
}

export function parseAuthCallbackUrl(url: string): AuthCallbackParams {
  const params = readParams(url);
  const error = params.get('error_description') ?? params.get('error') ?? undefined;
  if (error) return { error };

  return {
    code: params.get('code') ?? undefined,
    token_hash: params.get('token_hash') ?? undefined,
    type: params.get('type') ?? undefined,
    access_token: params.get('access_token') ?? undefined,
    refresh_token: params.get('refresh_token') ?? undefined,
  };
}

export async function completeAuthFromUrl(
  url: string
): Promise<{ success: boolean; error?: string }> {
  const params = parseAuthCallbackUrl(url);

  if (params.error) {
    return { success: false, error: params.error };
  }

  if (params.token_hash && params.type) {
    const { error } = await supabase.auth.verifyOtp({
      token_hash: params.token_hash,
      type: params.type as EmailOtpType,
    });
    if (error) return { success: false, error: error.message };
    return { success: true };
  }

  if (params.code) {
    const { error } = await supabase.auth.exchangeCodeForSession(params.code);
    if (error) return { success: false, error: error.message };
    return { success: true };
  }

  if (params.access_token && params.refresh_token) {
    const { error } = await supabase.auth.setSession({
      access_token: params.access_token,
      refresh_token: params.refresh_token,
    });
    if (error) return { success: false, error: error.message };
    return { success: true };
  }

  return { success: false, error: 'No auth credentials found in link.' };
}
