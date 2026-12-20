import React, { useState } from 'react';
import {
  ScrollView,
  Text,
  StyleSheet,
  View,
  TouchableOpacity,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';

import { usePlanVM } from '../../viewmodels/usePlanVM';
import { Button } from '../../components/ui/Button';
import { theme } from '../../constants/theme';

const PORTION_OPTIONS = [100, 150, 200, 250, 300, 400, 500, 600];

export const EditPlanScreen = () => {
  const navigation = useNavigation<any>();
  const plan = usePlanVM((s) => s.plan);
  const changePortion = usePlanVM((s) => s.changePortion);

  const [selected, setSelected] = useState<{ day: number; meal: number } | null>(null);

  return (
    <ScrollView style={styles.container}>
      {plan.length === 0 && (
        <Text style={styles.emptyText}>Сначала сгенерируйте план</Text>
      )}

      {plan.map((day, dIdx) => (
        <View key={day.day} style={styles.card}>
          <Text style={styles.dayTitle}>День {day.day}</Text>

          {day.meals.map((m, mIdx) => (
            <View key={mIdx} style={styles.mealRow}>
              <View style={styles.mealInfo}>
                <Text style={styles.mealName}>
                  {m.meal}: {m.recipeName}
                </Text>
                <Text style={styles.mealSub}>
                  {Math.round(m.calories * m.portionFactor)} ккал ·{' '}
                  {Math.round(m.portionFactor * 100)} г
                </Text>
              </View>
              <View style={styles.actions}>
                <TouchableOpacity
                  style={styles.actionBtn}
                  onPress={() =>
                    navigation.navigate('ReplaceMeal', { dayIndex: dIdx, mealIndex: mIdx })
                  }
                >
                  <Text style={styles.actionText}>Заменить</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.actionBtn}
                  onPress={() => setSelected({ day: dIdx, meal: mIdx })}
                >
                  <Text style={styles.actionText}>Порция</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </View>
      ))}

      {selected && (
        <View style={styles.portionPanel}>
          <Text style={styles.portionTitle}>
            Размер порции: {plan[selected.day]?.meals[selected.meal]?.recipeName}
          </Text>
          <View style={styles.portionRow}>
            {PORTION_OPTIONS.map((grams) => {
              const factor = grams / 100;
              const active =
                Math.abs(
                  (plan[selected.day]?.meals[selected.meal]?.portionFactor ?? 0) - factor
                ) < 0.06;
              return (
                <TouchableOpacity
                  key={grams}
                  style={[styles.portionBtn, active && styles.portionBtnActive]}
                  onPress={() => {
                    changePortion(selected.day, selected.meal, factor);
                    setSelected(null);
                  }}
                >
                  <Text style={styles.portionBtnText}>{grams} г</Text>
                </TouchableOpacity>
              );
            })}
          </View>
          <Button title="Отмена" variant="secondary" onPress={() => setSelected(null)} />
        </View>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: theme.spacing.m,
    backgroundColor: theme.colors.bg,
  },
  card: {
    backgroundColor: theme.colors.card,
    padding: theme.spacing.m,
    borderRadius: theme.radius.m,
    marginBottom: theme.spacing.m,
  },
  dayTitle: {
    fontSize: theme.fontSize.l,
    fontWeight: '700',
    color: theme.colors.text,
    marginBottom: theme.spacing.s,
  },
  mealRow: {
    paddingVertical: theme.spacing.s,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
  mealInfo: {
    marginBottom: theme.spacing.xs,
  },
  mealName: {
    fontSize: theme.fontSize.m,
    color: theme.colors.text,
    fontWeight: '500',
  },
  mealSub: {
    fontSize: theme.fontSize.s,
    color: theme.colors.textMuted,
    marginTop: 2,
  },
  actions: {
    flexDirection: 'row',
    marginTop: theme.spacing.xs,
  },
  actionBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: theme.radius.s,
    backgroundColor: theme.colors.primaryBg,
    marginRight: theme.spacing.s,
  },
  actionText: {
    fontSize: theme.fontSize.s,
    color: theme.colors.primary,
    fontWeight: '600',
  },
  portionPanel: {
    backgroundColor: theme.colors.card,
    padding: theme.spacing.m,
    borderRadius: theme.radius.m,
    marginBottom: theme.spacing.m,
  },
  portionTitle: {
    fontSize: theme.fontSize.m,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: theme.spacing.s,
  },
  portionRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: theme.spacing.s,
  },
  portionBtn: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: theme.radius.s,
    backgroundColor: theme.colors.border,
    marginRight: theme.spacing.s,
    marginBottom: theme.spacing.s,
  },
  portionBtnActive: {
    backgroundColor: theme.colors.primaryLight,
    borderWidth: 1,
    borderColor: theme.colors.primary,
  },
  portionBtnText: {
    fontSize: theme.fontSize.m,
    fontWeight: '600',
    color: theme.colors.text,
  },
  emptyText: {
    fontSize: theme.fontSize.m,
    color: theme.colors.textMuted,
    textAlign: 'center',
    marginTop: theme.spacing.xl,
  },
});
