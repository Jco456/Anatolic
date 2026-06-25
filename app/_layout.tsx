import { useEffect } from 'react';
import { useFonts, Fraunces_600SemiBold } from '@expo-google-fonts/fraunces';
import { HankenGrotesk_400Regular, HankenGrotesk_700Bold } from '@expo-google-fonts/hanken-grotesk';
import { Stack, useRouter, useSegments } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import 'react-native-reanimated';

import { AnatolicThemeProvider, useTheme } from '@/src/theme/ThemeProvider';
import { AuthProvider } from '@/src/features/auth/AuthContext';
import { RepositoriesProvider } from '@/src/storage/RepositoriesContext';
import { ProfileProvider, useProfile } from '@/src/features/profile/ProfileContext';
import { WorkoutSessionProvider } from '@/src/features/workouts/WorkoutSessionContext';

export { ErrorBoundary } from 'expo-router';

SplashScreen.preventAutoHideAsync();

function RootNavigator() {
  const { isLoading, onboardingComplete } = useProfile();
  const { colors, scheme } = useTheme();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (isLoading) return;

    const inOnboarding = segments[0] === 'onboarding';
    const inAuth = segments[0] === 'auth';

    if (!onboardingComplete && !inOnboarding && !inAuth) {
      router.replace('/onboarding');
    } else if (onboardingComplete && inOnboarding) {
      router.replace('/(tabs)');
    }
  }, [isLoading, onboardingComplete, segments, router]);

  return (
    <>
      <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.cream },
        }}
      >
        <Stack.Screen name="onboarding" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="auth/sign-in" options={{ presentation: 'modal' }} />
        <Stack.Screen name="auth/callback" />
        <Stack.Screen name="workout/session" options={{ presentation: 'modal' }} />
        <Stack.Screen name="workout/recovery" options={{ presentation: 'modal' }} />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  const [loaded, error] = useFonts({
    Fraunces_600SemiBold,
    HankenGrotesk_400Regular,
    HankenGrotesk_700Bold,
  });

  useEffect(() => {
    if (error) throw error;
  }, [error]);

  useEffect(() => {
    if (loaded) {
      SplashScreen.hideAsync();
    }
  }, [loaded]);

  if (!loaded) {
    return null;
  }

  return (
    <SafeAreaProvider>
      <AnatolicThemeProvider>
        <AuthProvider>
          <RepositoriesProvider>
            <ProfileProvider>
              <WorkoutSessionProvider>
                <RootNavigator />
              </WorkoutSessionProvider>
            </ProfileProvider>
          </RepositoriesProvider>
        </AuthProvider>
      </AnatolicThemeProvider>
    </SafeAreaProvider>
  );
}
