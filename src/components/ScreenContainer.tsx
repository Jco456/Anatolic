import React from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  View,
  ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/src/theme/ThemeProvider';

interface ScreenContainerProps {
  children: React.ReactNode;
  scroll?: boolean;
  style?: ViewStyle;
  contentStyle?: ViewStyle;
  padded?: boolean;
  /** Omit bottom safe-area inset when content sits above the tab bar */
  tabBarAware?: boolean;
  /** Lift content when the keyboard opens (forms, chat) */
  keyboardAvoiding?: boolean;
}

export function ScreenContainer({
  children,
  scroll = true,
  style,
  contentStyle,
  padded = true,
  tabBarAware = false,
  keyboardAvoiding = false,
}: ScreenContainerProps) {
  const insets = useSafeAreaInsets();
  const { colors, spacing } = useTheme();

  const padding = {
    paddingTop: insets.top + spacing.sm,
    paddingBottom: tabBarAware ? spacing.md : insets.bottom + spacing.md,
    paddingHorizontal: padded ? spacing.lg : 0,
  };

  const body = scroll ? (
    <ScrollView
      style={styles.flex}
      contentContainerStyle={[padding, contentStyle]}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="interactive"
      automaticallyAdjustKeyboardInsets={keyboardAvoiding}
    >
      {children}
    </ScrollView>
  ) : (
    <View style={[styles.flex, padding, contentStyle]}>{children}</View>
  );

  if (!keyboardAvoiding) {
    return (
      <View style={[styles.flex, { backgroundColor: colors.cream }, style]}>
        {body}
      </View>
    );
  }

  return (
    <View style={[styles.flex, { backgroundColor: colors.cream }, style]}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? insets.top : 0}
      >
        {body}
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
});
