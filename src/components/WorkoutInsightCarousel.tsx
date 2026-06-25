import React, { useRef, useState } from 'react';
import {
  LayoutChangeEvent,
  NativeScrollEvent,
  NativeSyntheticEvent,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/src/theme/ThemeProvider';

export interface WorkoutInsight {
  id: string;
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  body: string;
  accent?: string;
}

interface WorkoutInsightCarouselProps {
  insights: WorkoutInsight[];
}

export function WorkoutInsightCarousel({ insights }: WorkoutInsightCarouselProps) {
  const { colors, spacing, typography, radii, scheme, shadows } = useTheme();
  const [activeIndex, setActiveIndex] = useState(0);
  const [containerWidth, setContainerWidth] = useState(0);
  const scrollRef = useRef<ScrollView>(null);

  const cardWidth = Math.max(containerWidth, 0);

  const onLayout = (e: LayoutChangeEvent) => {
    setContainerWidth(e.nativeEvent.layout.width);
  };

  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    if (cardWidth <= 0) return;
    const x = e.nativeEvent.contentOffset.x;
    const index = Math.round(x / cardWidth);
    setActiveIndex(Math.min(Math.max(index, 0), insights.length - 1));
  };

  if (insights.length === 0) return null;

  return (
    <View style={{ marginTop: spacing.md }} onLayout={onLayout}>
      {cardWidth > 0 && (
        <ScrollView
          ref={scrollRef}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onScroll={onScroll}
          scrollEventThrottle={16}
          decelerationRate="fast"
          snapToInterval={cardWidth}
          snapToAlignment="start"
          contentContainerStyle={undefined}
        >
          {insights.map((item) => (
            <View
              key={item.id}
              style={[
                styles.card,
                scheme === 'light' ? shadows.sm : null,
                {
                  width: cardWidth,
                  backgroundColor: colors.white,
                  borderRadius: radii.lg,
                  borderColor: colors.glassBorder,
                  padding: spacing.md,
                },
              ]}
            >
              <View style={styles.cardHeader}>
                <View
                  style={[
                    styles.iconWrap,
                    { backgroundColor: item.accent ?? colors.creamDark, borderRadius: radii.full },
                  ]}
                >
                  <Ionicons name={item.icon} size={18} color={colors.inkMuted} />
                </View>
                <Text style={[typography.bodyBold, { color: colors.ink, flex: 1 }]}>{item.title}</Text>
              </View>
              <Text style={[typography.caption, { color: colors.inkMuted, marginTop: spacing.sm, lineHeight: 18 }]}>
                {item.body}
              </Text>
            </View>
          ))}
        </ScrollView>
      )}

      <View style={styles.dots}>
        {insights.map((item, i) => (
          <View
            key={item.id}
            style={[
              styles.dot,
              {
                backgroundColor: i === activeIndex ? colors.inkMuted : colors.creamDark,
                width: i === activeIndex ? 16 : 6,
              },
            ]}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  iconWrap: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 4,
    marginTop: 10,
  },
  dot: {
    height: 6,
    borderRadius: 3,
  },
});

export function buildWorkoutInsights(opts: {
  exerciseCount: number;
  completedCount: number;
  isRestDay: boolean;
  isUnplanned?: boolean;
  dayTitle?: string;
  goalLabel?: string;
  proteinTarget?: number;
}): WorkoutInsight[] {
  const { exerciseCount, completedCount, isRestDay, isUnplanned, dayTitle, goalLabel, proteinTarget } = opts;

  if (isUnplanned) {
    return [
      {
        id: 'plan-missing',
        icon: 'calendar-outline',
        title: 'Load today’s session',
        body: `${dayTitle ?? 'Today’s workout'} is on your schedule but has no exercises yet. Open Planner to generate or customize your plan.`,
      },
      {
        id: 'plan-macros',
        icon: 'nutrition-outline',
        title: 'Fuel for training',
        body: proteinTarget
          ? `When you train, aim for ~${Math.round(proteinTarget * 0.25)}g protein post-session and steady carbs beforehand.`
          : 'Hit your protein target today so you are ready when you train.',
      },
    ];
  }

  if (isRestDay) {
    return [
      {
        id: 'rest-recover',
        icon: 'bed-outline',
        title: 'Rest day wins',
        body: 'Muscles grow during recovery. Walk, stretch, and hit your protein target — no gym required today.',
      },
      {
        id: 'rest-hydrate',
        icon: 'water-outline',
        title: 'Hydrate & sleep',
        body: 'Aim for 7–9 hours of sleep and steady water intake. Tomorrow’s session starts with tonight’s recovery.',
      },
      {
        id: 'rest-plan',
        icon: 'calendar-outline',
        title: 'Preview tomorrow',
        body: 'Check the Planner tab to see your next session and pre-plan weights while you’re fresh.',
      },
    ];
  }

  const remaining = exerciseCount - completedCount;
  const items: WorkoutInsight[] = [
    {
      id: 'warmup',
      icon: 'flame-outline',
      title: 'Warm up first',
      body: '5–8 min of light cardio plus dynamic stretches for today’s muscle groups reduces injury risk and boosts performance.',
    },
    {
      id: 'progression',
      icon: 'trending-up-outline',
      title: 'Progressive overload',
      body: 'Try +2.5 kg or +1 rep when the last set felt controlled. Your logged weights carry into the next plan.',
    },
  ];

  if (goalLabel) {
    items.push({
      id: 'goal',
      icon: 'flag-outline',
      title: 'Training focus',
      body: `Today's session supports: ${goalLabel}. Quality reps beat rushing through the list.`,
    });
  }

  if (remaining > 0 && remaining < exerciseCount) {
    items.push({
      id: 'finish',
      icon: 'checkmark-circle-outline',
      title: `${remaining} left — stay sharp`,
      body: 'Keep rest periods honest (60–90s compounds, 45–60s isolation). Finish strong for better recovery.',
    });
  }

  if (proteinTarget) {
    items.push({
      id: 'fuel',
      icon: 'nutrition-outline',
      title: 'Post-session fuel',
      body: `After training, aim for ~${Math.round(proteinTarget * 0.25)}g protein within 2 hours plus carbs to refill glycogen.`,
    });
  }

  return items;
}
