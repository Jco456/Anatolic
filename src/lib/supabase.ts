import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';
import Constants from 'expo-constants';

const envUrl = process.env.EXPO_PUBLIC_SUPABASE_URL ?? '';
const extraUrl = (Constants.expoConfig?.extra?.supabaseUrl as string | undefined) ?? '';
const envKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? '';
const extraKey = (Constants.expoConfig?.extra?.supabaseAnonKey as string | undefined) ?? '';

const supabaseUrl = envUrl || extraUrl || '';
const supabaseAnonKey = envKey || extraKey || '';

function isPlaceholderConfig(url: string, key: string): boolean {
  return (
    url.includes('your-project') ||
    url.includes('placeholder') ||
    key === 'your-anon-key' ||
    key === 'placeholder' ||
    url.includes('${') ||
    key.includes('${')
  );
}

const hasCredentials = Boolean(supabaseUrl && supabaseAnonKey);
const usingPlaceholders = hasCredentials && isPlaceholderConfig(supabaseUrl, supabaseAnonKey);

export const isSupabaseConfigured = hasCredentials && !usingPlaceholders;

export const supabase = createClient(supabaseUrl || 'https://placeholder.supabase.co', supabaseAnonKey || 'placeholder', {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});
