import React, { useState } from 'react';
import { ScrollView, Text, StyleSheet, View, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';

import { usePlanVM } from '../../viewmodels/usePlanVM';
import { useCalculatorVM } from '../../viewmodels/useCalculatorVM';
import { Button } from '../../components/ui/Button';
import { ContextLink } from '../../components/education/ContextLink';
import {
  ALLERGY_OPTIONS,
  DIET_OPTIONS,
  restrictionsFromExtra,
} from '../../constants/dietaryRestrictions';
import { confirmAction } from '../../utils/confirm';
import { theme } from '../../constants/theme';

export const PlanScreen = () => {
  const navigation = useNavigation<any>();
  const plan = usePlanVM((s) => s.plan);
  const exclusions = usePlanVM((s) => s.exclusions);
  const generate = usePlanVM((s) => s.generate);
  const isGenerating = usePlanVM((s) => s.isGenerating);

  const result = useCalculatorVM((s) => s.result);
  const extra = useCalculatorVM((s) => s.extra);
  const loadFromProfile = useCalculatorVM((s) => s.loadFromProfile);

  const [expanded, setExpanded] = useState<Record<number, boolean>>({});

  React.useEffect(() => {
    if (!result) void loadFromProfile();
  }, [result, loadFromProfile]);

  const restrictionLabels = [
    ...DIET_OPTIONS.filter((o) => (extra.dietTypes ?? []).includes(o.key)).map((o) => o.label),
    ...ALLERGY_OPTIONS.filter((o) => (extra.allergies ?? []).includes(o.key)).map((o) => o.label),
    ...(extra.customExclusions ?? []),
    ...exclusions,
  ].filter(Boolean);

  const handleGenerate = () => {
    const target = result?.calories ?? 2000;
    void generate(target, exclusions, restrictionsFromExtra(extra));
    setExpanded({});
  };

  const handleGeneratePress = () => {
    if (plan.length > 0) {
      confirmAction(
        'Перегенерировать план?',
        'Текущий план на неделю будет заменён новым.',
        'Перегенерировать',
        handleGenerate
      );
      return;
    }
    handleGenerate();
  };

  const isDayOpen = (dayNumber: number) => expanded[dayNumber] ?? dayNumber === 1;

  const toggleDay = (dayNumber: number) => {
    setExpanded((prev) => ({ ...prev, [dayNumber]: !(prev[dayNumber] ?? dayNumber === 1) }));
  };

  const allOpen = plan.length > 0 && plan.every((d) => expanded[d.day] === true);

  const toggleAll = () => {
    const next: Record<number, boolean> = {};
    plan.forEach((d) => {
      next[d.day] = !allOpen;
    });
    setExpanded(next);
  };

  return (
    <ScrollView style={styles.container}>
      <ContextLink
        text="Зачем планировать меню заранее?"
        articleTitle="Советы: планирование меню"
        variant="banner"
      />

      {!result ? (
        <View style={styles.empty}>
          <Text style={styles.emptyText}>
            Сначала рассчитайте нормы, чтобы сгенерировать план
          </Text>
          <Button
            title="Открыть калькулятор"
            onPress={() => navigation.navigate('Calculator')}
          />
        </View>
      ) : (
        <>
          <Text style={styles.target}>
            Цель: {result.calories} ккал в день
          </Text>

          {restrictionLabels.length > 0 ? (
            <View style={styles.restrictionsCard}>
              <Text style={styles.restrictionsLabel}>Учитываются ограничения:</Text>
              <Text style={styles.restrictionsText}>{restrictionLabels.join(', ')}</Text>
            </View>
          ) : null}

          <Button
            title={isGenerating ? 'Генерация...' : 'Сгенерировать план на неделю'}
            onPress={handleGeneratePress}
            isLoading={isGenerating}
          />
          <Button
            title="Настройки генерации"
            variant="secondary"
            onPress={() => navigation.navigate('PlanSettings')}
          />
          {plan.length > 0 && (
            <Button
              title="Редактировать план"
              variant="secondary"
              onPress={() => navigation.navigate('EditPlan')}
            />
          )}

          {plan.length > 1 ? (
            <TouchableOpacity
              style={styles.toggleAll}
              onPress={toggleAll}
              accessibilityRole="button"
            >
              <Text style={styles.toggleAllText}>
                {allOpen ? 'Свернуть все дни' : 'Развернуть все дни'}
              </Text>
            </TouchableOpacity>
          ) : null}

          {plan.map((day) => {
            const open = isDayOpen(day.day);
            const dayCalories = day.meals.reduce(
              (sum, m) => sum + m.calories * m.portionFactor,
              0
            );
            return (
              <View key={day.day} style={styles.card}>
                <TouchableOpacity
                  style={styles.dayHeader}
                  onPress={() => toggleDay(day.day)}
                  activeOpacity={0.7}
                  accessibilityRole="button"
                  accessibilityLabel={'День ' + day.day}
                >
                  <Text style={styles.dayTitle}>День {day.day}</Text>
                  <Text style={styles.daySummary}>
                    {Math.round(dayCalories)} ккал{' '}
                    <Text style={styles.dayArrow}>{open ? '▾' : '▸'}</Text>
                  </Text>
                </TouchableOpacity>

                {open &&
                  day.meals.map((m, idx) => (
                    <View key={idx} style={styles.mealRow}>
                      <Text style={styles.mealName}>
                        {m.meal}: {m.recipeName}
                      </Text>
                      <Text style={styles.mealCals}>
                        {Math.round(m.calories * m.portionFactor)} ккал
                        {` · ${Math.round(m.portionFactor * 100)} г`}
                      </Text>
                    </View>
                  ))}
                {open && day.meals.length === 0 && (
                  <Text style={styles.emptyMeals}>
                    Нет подходящих блюд — добавьте рецепты или смягчите ограничения
                  </Text>
                )}
              </View>
            );
          })}
        </>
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
  target: {
    fontSize: theme.fontSize.m,
    color: theme.colors.textMuted,
    marginBottom: theme.spacing.s,
  },
  restrictionsCard: {
    backgroundColor: theme.colors.primaryBg,
    borderRadius: theme.radius.s,
    padding: theme.spacing.s + 2,
    marginBottom: theme.spacing.s,
  },
  restrictionsLabel: {
    fontSize: theme.fontSize.s,
    color: theme.colors.primary,
    fontWeight: '600',
  },
  restrictionsText: {
    fontSize: theme.fontSize.m,
    color: theme.colors.text,
    marginTop: 2,
  },
  empty: {
    alignItems: 'center',
    marginTop: theme.spacing.xl,
  },
  emptyText: {
    fontSize: theme.fontSize.m,
    color: theme.colors.textMuted,
    textAlign: 'center',
    marginBottom: theme.spacing.m,
  },
  toggleAll: {
    alignSelf: 'flex-end',
    paddingVertical: theme.spacing.s,
    paddingHorizontal: theme.spacing.xs,
  },
  toggleAllText: {
    fontSize: theme.fontSize.m,
    color: theme.colors.primary,
    fontWeight: '600',
  },
  card: {
    backgroundColor: theme.colors.card,
    padding: theme.spacing.m,
    borderRadius: theme.radius.m,
    marginTop: theme.spacing.s,
  },
  dayHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dayTitle: {
    fontSize: theme.fontSize.l,
    fontWeight: '700',
    color: theme.colors.text,
  },
  daySummary: {
    fontSize: theme.fontSize.m,
    color: theme.colors.textMuted,
  },
  dayArrow: {
    fontSize: theme.fontSize.m,
    color: theme.colors.textLight,
  },
  mealRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: theme.spacing.xs,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
    marginTop: theme.spacing.xs,
  },
  mealName: {
    flex: 1,
    fontSize: theme.fontSize.m,
    color: theme.colors.text,
    marginRight: theme.spacing.s,
  },
  mealCals: {
    fontSize: theme.fontSize.m,
    color: theme.colors.textMuted,
  },
  emptyMeals: {
    fontSize: theme.fontSize.s,
    color: theme.colors.textLight,
    fontStyle: 'italic',
    marginTop: theme.spacing.xs,
  },
});
