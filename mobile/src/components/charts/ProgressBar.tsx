import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { theme } from '../../constants/theme';

interface ProgressBarProps {
  label: string;
  current: number;
  target: number;
  unit: string;
  color?: string;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  label,
  current,
  target,
  unit,
  color = theme.colors.primary,
}) => {
  const safeTarget = target > 0 ? target : 1;
  const rawPercent = (current / safeTarget) * 100;
  const displayPercent = Math.min(Math.max(rawPercent, 0), 100);
  const exceeded = current > target;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.label}>{label}</Text>
        <Text style={styles.values}>
          {Math.round(current)} / {Math.round(target)} {unit}
        </Text>
      </View>
      <View style={styles.track}>
        <View
          style={[
            styles.fill,
            {
              width: `${displayPercent}%`,
              backgroundColor: exceeded ? theme.colors.error : color,
            },
          ]}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: theme.spacing.m,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.xs,
  },
  label: {
    fontSize: theme.fontSize.m,
    fontWeight: '500',
    color: theme.colors.text,
  },
  values: {
    fontSize: theme.fontSize.m,
    color: theme.colors.textMuted,
  },
  track: {
    height: 10,
    backgroundColor: theme.colors.bg,
    borderRadius: theme.radius.s,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: theme.radius.s,
  },
});
