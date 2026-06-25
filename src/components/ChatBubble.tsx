import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '@/src/theme/ThemeProvider';
import { ChatMessage } from '@/src/features/nutrition/types';

interface ChatBubbleProps {
  message: ChatMessage;
}

function renderMessageContent(
  content: string,
  baseStyle: object,
  boldStyle: object
): React.ReactNode {
  const parts = content.split(/(\*\*[^*]+\*\*)/g);
  return (
    <Text style={baseStyle}>
      {parts.map((part, index) => {
        if (part.startsWith('**') && part.endsWith('**')) {
          return (
            <Text key={index} style={boldStyle}>
              {part.slice(2, -2)}
            </Text>
          );
        }
        return part;
      })}
    </Text>
  );
}

export function ChatBubble({ message }: ChatBubbleProps) {
  const { colors, radii, spacing, typography, scheme, shadows } = useTheme();
  const isUser = message.role === 'user';
  const isError =
    !isUser &&
    (message.content.includes('free tier limit') ||
      message.content.includes('Groq rate limit') ||
      message.content.includes('Invalid Gemini API key') ||
      message.content.includes('Invalid Groq API key') ||
      message.content.includes('AI request failed') ||
      message.content.includes('AI model unavailable') ||
      message.content.includes('Gemini request failed') ||
      message.content.includes('Groq request failed') ||
      message.content.startsWith('⚠️'));

  const userBg = scheme === 'dark' ? colors.ink : colors.clay;
  const userText = scheme === 'dark' ? colors.white : colors.white;
  const assistantBg = colors.white;
  const textStyle = {
    color: isUser ? userText : colors.ink,
    lineHeight: 21,
    fontSize: 15,
  };

  if (isError) {
    return (
      <View style={[styles.row, styles.rowAssistant]}>
        <View
          style={[
            styles.errorBubble,
            {
              backgroundColor: colors.creamDark,
              borderRadius: radii.md,
              padding: spacing.sm,
              borderColor: colors.warning,
            },
          ]}
        >
          <Text style={[typography.caption, { color: colors.ink, lineHeight: 20 }]}>
            {message.content.replace(/^⚠️\s*/, '')}
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.row, isUser ? styles.rowUser : styles.rowAssistant]}>
      <View
        style={[
          styles.bubble,
          isUser ? null : scheme === 'light' ? shadows.sm : null,
          {
            backgroundColor: isUser ? userBg : assistantBg,
            borderRadius: isUser ? radii.xl : radii.lg,
            paddingHorizontal: spacing.sm + 2,
            paddingVertical: spacing.sm,
            maxWidth: isUser ? '82%' : '92%',
            borderWidth: isUser ? 0 : 1,
            borderColor: isUser ? 'transparent' : colors.glassBorder,
          },
        ]}
      >
        {renderMessageContent(
          message.content,
          [typography.body, textStyle],
          [typography.bodyBold, textStyle]
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    marginBottom: 8,
    alignItems: 'flex-end',
  },
  rowUser: {
    justifyContent: 'flex-end',
  },
  rowAssistant: {
    justifyContent: 'flex-start',
  },
  bubble: {},
  errorBubble: {
    maxWidth: '92%',
    borderWidth: 1,
  },
});
