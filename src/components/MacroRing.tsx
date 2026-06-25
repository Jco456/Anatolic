import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { useTheme } from '@/src/theme/ThemeProvider';

interface MacroRingProps {
  label: string;
  value: number;
  unit: string;
  size?: number;
}

export function MacroRing({ label, value, unit, size = 72 }: MacroRingProps) {
  const { typography, colors } = useTheme();
  const strokeWidth = 4;
  const radius = (size - strokeWidth) / 2;

  return (
    <View style={styles.wrapper}>
      <View style={[styles.ringBox, { width: size, height: size }]}>
        <Svg width={size} height={size}>
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={colors.creamDark}
            strokeWidth={strokeWidth}
            fill="none"
          />
        </Svg>
        <View style={styles.center}>
          <Text style={[typography.bodyBold, { color: colors.ink, fontSize: 14 }]}>{value}</Text>
          <Text style={[typography.caption, { color: colors.inkMuted, fontSize: 10 }]}>{unit}</Text>
        </View>
      </View>
      <Text style={[typography.caption, { color: colors.inkMuted, marginTop: 6, textAlign: 'center' }]}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    alignItems: 'center',
    maxWidth: 100,
  },
  ringBox: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  center: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
