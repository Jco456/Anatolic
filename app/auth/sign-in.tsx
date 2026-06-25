import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { ScreenContainer } from '@/src/components/ScreenContainer';
import { Button } from '@/src/components/Button';
import { Card } from '@/src/components/Card';
import { useTheme } from '@/src/theme/ThemeProvider';
import { useAuth } from '@/src/features/auth/AuthContext';

export default function SignInScreen() {
  const { colors, spacing, typography, radii } = useTheme();
  const router = useRouter();
  const { signInWithEmail, signUpWithEmail, signInWithOAuth, isConfigured } = useAuth();

  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [oauthLoading, setOauthLoading] = useState<'google' | 'apple' | null>(null);

  const handleEmailAuth = async () => {
    if (!email.trim() || !password) {
      Alert.alert('Missing fields', 'Enter your email and password.');
      return;
    }
    setLoading(true);
    try {
      if (mode === 'signin') {
        await signInWithEmail(email.trim(), password);
      } else {
        await signUpWithEmail(email.trim(), password);
        Alert.alert(
          'Account created',
          'Open the confirmation email on this phone and tap the link — it will open Anatolic. If the link goes to localhost, update Supabase Auth URL settings (see README), then sign up again or confirm your user in the Supabase Dashboard.'
        );
      }
      router.back();
    } catch (error) {
      const authCode = (error as { code?: string }).code;
      if (authCode === 'email_not_confirmed') {
        Alert.alert(
          'Confirm your email',
          'Open the confirmation email on this phone and tap the link. After confirming, sign in again. You can also confirm your account in Supabase Dashboard → Authentication → Users.'
        );
        return;
      }
      Alert.alert('Error', error instanceof Error ? error.message : 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  const handleOAuth = async (provider: 'google' | 'apple') => {
    setOauthLoading(provider);
    try {
      await signInWithOAuth(provider);
      router.back();
    } catch (error) {
      Alert.alert('Error', error instanceof Error ? error.message : 'Sign-in cancelled');
    } finally {
      setOauthLoading(null);
    }
  };

  const busy = loading || oauthLoading !== null;

  if (!isConfigured) {
    return (
      <ScreenContainer>
        <Card>
          <Text style={[typography.h2, { color: colors.ink, marginBottom: spacing.sm }]}>
            Supabase not configured
          </Text>
          <Text style={[typography.body, { color: colors.inkMuted }]}>
            Add your real EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY to `.env.local`, save the file,
            then restart Metro with `npm run start:dev -- --clear`.
          </Text>
          <Button title="Go back" onPress={() => router.back()} style={{ marginTop: spacing.lg }} />
        </Card>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <Pressable onPress={() => router.back()} style={{ marginBottom: spacing.lg }}>
          <Ionicons name="arrow-back" size={24} color={colors.ink} />
        </Pressable>

        <Text style={[typography.label, { color: colors.clay }]}>ACCOUNT</Text>
        <Text style={[typography.h1, { color: colors.ink, marginBottom: spacing.xs }]}>
          {mode === 'signin' ? 'Sign in' : 'Create account'}
        </Text>
        <Text style={[typography.body, { color: colors.inkMuted, marginBottom: spacing.xl }]}>
          Unlock live AI nutrition and cloud backup across devices.
        </Text>

        <Button
          title="Continue with Google"
          variant="outline"
          onPress={() => handleOAuth('google')}
          loading={oauthLoading === 'google'}
          disabled={busy}
          style={{ marginBottom: spacing.md }}
        />
        <Button
          title="Continue with Apple"
          variant="outline"
          onPress={() => handleOAuth('apple')}
          loading={oauthLoading === 'apple'}
          disabled={busy}
          style={{ marginBottom: spacing.lg }}
        />

        <Text style={[typography.caption, { color: colors.inkMuted, textAlign: 'center', marginBottom: spacing.md }]}>
          or sign in with email
        </Text>

        <Card style={{ marginBottom: spacing.lg }}>
          <Text style={[typography.label, { color: colors.inkMuted, marginBottom: spacing.xs }]}>
            Email
          </Text>
          <TextInput
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
            autoCorrect={false}
            placeholder="you@example.com"
            placeholderTextColor={colors.inkLight}
            style={[styles.input, typography.body, { color: colors.ink, borderColor: colors.glassBorder, borderRadius: radii.md, marginBottom: spacing.md }]}
          />
          <Text style={[typography.label, { color: colors.inkMuted, marginBottom: spacing.xs }]}>
            Password
          </Text>
          <TextInput
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            placeholder="••••••••"
            placeholderTextColor={colors.inkLight}
            style={[styles.input, typography.body, { color: colors.ink, borderColor: colors.glassBorder, borderRadius: radii.md }]}
          />
          <Button
            title={mode === 'signin' ? 'Sign in' : 'Create account'}
            onPress={handleEmailAuth}
            loading={loading}
            disabled={busy}
            style={{ marginTop: spacing.lg }}
          />
          <Pressable onPress={() => setMode(mode === 'signin' ? 'signup' : 'signin')} style={{ marginTop: spacing.md, alignItems: 'center' }}>
            <Text style={[typography.body, { color: colors.clay }]}>
              {mode === 'signin' ? 'Need an account? Sign up' : 'Already have an account? Sign in'}
            </Text>
          </Pressable>
        </Card>

        {busy && oauthLoading === null && (
          <ActivityIndicator color={colors.clay} style={{ marginTop: spacing.lg }} />
        )}
      </KeyboardAvoidingView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  input: {
    borderWidth: 1,
    padding: 14,
    backgroundColor: 'transparent',
  },
});
