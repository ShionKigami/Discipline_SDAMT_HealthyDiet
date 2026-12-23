import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { theme } from '../../constants/theme';
import { formatMacros } from '../../utils/formatters';

interface CardProps {
  title: string;
  subtitle?: string;
  calories: number;
  protein: number;
  fat: number;
  carbs: number;
  onPress?: () => void;
  selected?: boolean;
  caloriesSuffix?: string;
}

export const Card: React.FC<CardProps> = ({
  title,
  subtitle,
  calories,
  protein,
  fat,
  carbs,
  onPress,
  selected = false,
  caloriesSuffix = '',
}) => {
  const content = (
    <View style={[styles.card, selected && styles.selected]}>
      <Text style={styles.title} numberOfLines={2}>{title}</Text>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      <View style={styles.row}>
        <Text style={styles.calories}>
          {Math.round(calories)} ккал{caloriesSuffix}
        </Text>
        <Text style={styles.macros}>{formatMacros(protein, fat, carbs)}</Text>
      </View>
    </View>
  );

  if (onPress) {
    return (
      <TouchableOpacity onPress={onPress} activeOpacity={0.7}>
        {content}
      </TouchableOpacity>
    );
  }
  return content;
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.radius.m,
    padding: theme.spacing.m,
    marginBottom: theme.spacing.s,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  selected: {
    borderColor: theme.colors.primary,
    borderWidth: 2,
  },
  title: {
    fontSize: theme.fontSize.l,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: 2,
  },
  subtitle: {
    fontSize: theme.fontSize.s,
    color: theme.colors.textLight,
    marginBottom: theme.spacing.xs,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: theme.spacing.xs,
  },
  calories: {
    fontSize: theme.fontSize.m,
    fontWeight: '700',
    color: theme.colors.primary,
  },
  macros: {
    fontSize: theme.fontSize.s,
    color: theme.colors.textMuted,
  },
});
