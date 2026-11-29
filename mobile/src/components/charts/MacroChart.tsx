import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { theme } from '../../constants/theme';

interface MacroChartProps {
  protein: number;
  fat: number;
  carbs: number;
}

export const MacroChart: React.FC<MacroChartProps> = ({ protein, fat, carbs }) => {
  const total = protein + fat + carbs;
  const safeTotal = total > 0 ? total : 1;

  const pPct = (protein / safeTotal) * 100;
  const fPct = (fat / safeTotal) * 100;
  const cPct = (carbs / safeTotal) * 100;

  return (
    <View style={styles.container}>
      <View style={styles.bar}>
        <View style={[styles.segment, { width: `${pPct}%`, backgroundColor: theme.colors.protein }]} />
        <View style={[styles.segment, { width: `${fPct}%`, backgroundColor: theme.colors.fat }]} />
        <View style={[styles.segment, { width: `${cPct}%`, backgroundColor: theme.colors.carbs }]} />
      </View>
      <View style={styles.legend}>
        <Text style={[styles.legendText, { color: theme.colors.protein }]}>
          Б {Math.round(pPct)}%
        </Text>
        <Text style={[styles.legendText, { color: theme.colors.fat }]}>
          Ж {Math.round(fPct)}%
        </Text>
        <Text style={[styles.legendText, { color: theme.colors.carbs }]}>
          У {Math.round(cPct)}%
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: theme.spacing.s,
  },
  bar: {
    height: 20,
    flexDirection: 'row',
    borderRadius: theme.radius.m,
    overflow: 'hidden',
    backgroundColor: theme.colors.bg,
  },
  segment: {
    height: '100%',
  },
  legend: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: theme.spacing.xs,
  },
  legendText: {
    fontSize: theme.fontSize.s,
    fontWeight: '600',
  },
});
