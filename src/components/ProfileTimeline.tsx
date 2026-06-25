import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/src/theme/ThemeProvider';
import { ProfileHistoryEntry } from '@/src/features/profile/bodyMetrics';
import { getProfileHistory } from '@/src/services/profileHistory';

const SOURCE_LABELS: Record<ProfileHistoryEntry['source'], string> = {
  onboarding: 'Started',
  profile_edit: 'Profile updated',
  deep_personalize: 'Deep personalize',
  manual: 'Logged',
};

const COLLAPSED_LIMIT = 1;

function TimelineEntry({
  entry,
  isLast,
  compact,
}: {
  entry: ProfileHistoryEntry;
  isLast: boolean;
  compact?: boolean;
}) {
  const { colors, spacing, typography } = useTheme();
  const date = new Date(entry.recordedAt);

  return (
    <View style={styles.row}>
      <View style={styles.rail}>
        <View style={[styles.dot, { backgroundColor: colors.clay, borderColor: colors.cream }]} />
        {!isLast ? <View style={[styles.line, { backgroundColor: colors.glassBorder }]} /> : null}
      </View>
      <View style={[styles.content, { marginBottom: isLast ? 0 : spacing.md }]}>
        <View style={styles.titleRow}>
          <Text style={[typography.bodyBold, { color: colors.ink }]}>{entry.weightKg} kg</Text>
          <Text style={[typography.caption, { color: colors.inkMuted }]}>
            {date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
          </Text>
        </View>
        <Text style={[typography.caption, { color: colors.clay }]}>
          {SOURCE_LABELS[entry.source]}
          {entry.note ? ` · ${entry.note}` : ''}
        </Text>
        {!compact && (entry.bodyFatPercent != null || entry.skeletalMuscleMassKg != null) && (
          <View style={[styles.metrics, { marginTop: 4 }]}>
            {entry.bodyFatPercent != null && (
              <View style={styles.metricChip}>
                <Ionicons name="body-outline" size={12} color={colors.inkMuted} />
                <Text style={[typography.caption, { color: colors.inkMuted }]}>
                  {entry.bodyFatPercent}% fat
                </Text>
              </View>
            )}
            {entry.skeletalMuscleMassKg != null && (
              <View style={styles.metricChip}>
                <Ionicons name="fitness-outline" size={12} color={colors.inkMuted} />
                <Text style={[typography.caption, { color: colors.inkMuted }]}>
                  {entry.skeletalMuscleMassKg} kg muscle
                </Text>
              </View>
            )}
          </View>
        )}
        {!compact && entry.heightCm != null && (
          <Text style={[typography.caption, { color: colors.inkLight, marginTop: 2 }]}>
            Height {entry.heightCm} cm
          </Text>
        )}
      </View>
    </View>
  );
}

export function ProfileTimeline({ refreshKey }: { refreshKey?: string }) {
  const { colors, spacing, typography } = useTheme();
  const [entries, setEntries] = useState<ProfileHistoryEntry[]>([]);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    getProfileHistory().then(setEntries);
  }, [refreshKey]);

  if (entries.length === 0) {
    return (
      <Text style={[typography.caption, { color: colors.inkMuted }]}>
        Your weight and body stats timeline will appear here after your first save.
      </Text>
    );
  }

  const visibleEntries = expanded ? entries : entries.slice(0, COLLAPSED_LIMIT);
  const hiddenCount = entries.length - COLLAPSED_LIMIT;
  const showMore = hiddenCount > 0;

  return (
    <View>
      {visibleEntries.map((entry, index) => (
        <TimelineEntry
          key={entry.id}
          entry={entry}
          isLast={index === visibleEntries.length - 1}
          compact={!expanded}
        />
      ))}

      {showMore ? (
        <Pressable
          onPress={() => setExpanded((prev) => !prev)}
          style={[styles.moreButton, { marginTop: spacing.sm }]}
          hitSlop={8}
        >
          <Text style={[typography.bodyMedium, { color: colors.clay }]}>
            {expanded ? 'Show less' : `More (${hiddenCount} older)`}
          </Text>
          <Ionicons
            name={expanded ? 'chevron-up' : 'chevron-down'}
            size={16}
            color={colors.clay}
          />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
  },
  rail: {
    width: 24,
    alignItems: 'center',
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    borderWidth: 2,
    marginTop: 4,
  },
  line: {
    flex: 1,
    width: 2,
    marginTop: 4,
    minHeight: 24,
  },
  content: {
    flex: 1,
    paddingLeft: 4,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  metrics: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  metricChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  moreButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    alignSelf: 'flex-start',
  },
});
