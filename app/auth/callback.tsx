import { useEffect } from 'react';
import { ActivityIndicator, Alert, View } from 'react-native';
import { useRouter } from 'expo-router';
import * as Linking from 'expo-linking';
import { useTheme } from '@/src/theme/ThemeProvider';
import { completeAuthFromUrl } from '@/src/features/auth/completeAuthFromUrl';

export default function AuthCallbackScreen() {
  const router = useRouter();
  const { colors } = useTheme();

  useEffect(() => {
    const handleUrl = async (url: string) => {
      const result = await completeAuthFromUrl(url);
      if (!result.success) {
        Alert.alert('Sign-in failed', result.error ?? 'Could not complete sign-in.');
        router.replace('/auth/sign-in');
        return;
      }
      router.replace('/(tabs)');
    };

    Linking.getInitialURL().then((url) => {
      if (url) handleUrl(url);
      else router.replace('/(tabs)');
    });
  }, [router]);

  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.cream }}>
      <ActivityIndicator color={colors.clay} />
    </View>
  );
}
