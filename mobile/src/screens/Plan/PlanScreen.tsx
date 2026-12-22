import React, { useEffect } from 'react';
import { ScrollView, Text, StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';

import { usePlanVM } from '../../viewmodels/usePlanVM';
import { useCalculatorVM } from '../../viewmodels/useCalculatorVM';
import { Button } from '../../components/ui/Button';
import { ContextLink } from '../../components/education/ContextLink';
import { restrictionsFromExtra } from '../../constants/dietaryRestrictions';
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

  useEffect(() => {
    if (!result) void loadFromProfile();
  }, [result, loadFromProfile]);

  const handleGenerate = () => {
    const target = result?.calories ?? 2000;
    void generate(target, exclusions, restrictionsFromExtra(extra));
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

          <Button
            title={isGenerating ? 'Генерация...' : 'Сгенерировать план на неделю'}
            onPress={handleGenerate}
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

          {plan.map((day) => (
            <View key={day.day} style={styles.card}>
              <Text style={styles.dayTitle}>День {day.day}</Text>
              {day.meals.map((m, idx) => (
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
              {day.meals.length === 0 && (
                <Text style={styles.emptyMeals}>Нет блюд — добавьте рецепты</Text>
              )}
            </View>
          ))}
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
  card: {
    backgroundColor: theme.colors.card,
    padding: theme.spacing.m,
    borderRadius: theme.radius.m,
    marginTop: theme.spacing.s,
  },
  dayTitle: {
    fontSize: theme.fontSize.l,
    fontWeight: '700',
    color: theme.colors.text,
    marginBottom: theme.spacing.s,
  },
  mealRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: theme.spacing.xs,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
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
