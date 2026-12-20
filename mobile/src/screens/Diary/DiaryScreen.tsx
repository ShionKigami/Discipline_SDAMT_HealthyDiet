import React, { useEffect } from 'react';
import {
  ScrollView,
  Text,
  StyleSheet,
  View,
  TouchableOpacity,
} from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';

import { useDiaryVM } from '../../viewmodels/useDiaryVM';
import { useCalculatorVM } from '../../viewmodels/useCalculatorVM';
import { ProgressBar } from '../../components/charts/ProgressBar';
import { MacroChart } from '../../components/charts/MacroChart';
import { ContextLink } from '../../components/education/ContextLink';
import { Button } from '../../components/ui/Button';
import { formatDate } from '../../utils/formatters';
import { theme } from '../../constants/theme';
import { MEAL_LABELS } from '../../constants/labels';

export const DiaryScreen = () => {
  const navigation = useNavigation<any>();
  const entries = useDiaryVM((s) => s.entries);
  const entryTitles = useDiaryVM((s) => s.entryTitles);
  const loadEntries = useDiaryVM((s) => s.loadEntries);
  const removeEntry = useDiaryVM((s) => s.removeEntry);
  const result = useCalculatorVM((s) => s.result);

  const today = formatDate(new Date());

  useFocusEffect(
    React.useCallback(() => {
      void loadEntries(today);
    }, [today, loadEntries])
  );

  const totals = entries.reduce(
    (acc, e) => ({
      calories: acc.calories + e.calories,
      protein: acc.protein + e.protein,
      fat: acc.fat + e.fat,
      carbs: acc.carbs + e.carbs,
    }),
    { calories: 0, protein: 0, fat: 0, carbs: 0 }
  );

  return (
    <ScrollView style={styles.container}>
      <ContextLink
        text="Как вести дневник без пропусков?"
        articleTitle="Советы: дневник без пропусков"
        variant="banner"
      />

      <View style={styles.card}>
        <ProgressBar
          label="Калории"
          current={totals.calories}
          target={result?.calories ?? 2000}
          unit="ккал"
        />
        <MacroChart protein={totals.protein} fat={totals.fat} carbs={totals.carbs} />
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Съедено сегодня</Text>
        {entries.length === 0 ? (
          <Text style={styles.emptyText}>Записей нет</Text>
        ) : (
          entries.map((e) => (
            <View key={e.id} style={styles.entryRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.entryMeal}>{entryTitles[e.id] ?? 'Запись'}</Text>
                <Text style={styles.entryInfo}>
                  {MEAL_LABELS[e.mealType ?? ''] ?? 'Приём пищи'} · {e.weight} г ·{' '}
                  {Math.round(e.calories)} ккал
                </Text>
              </View>
              <TouchableOpacity onPress={() => void removeEntry(e.id)}>
                <Text style={styles.removeBtn}>x</Text>
              </TouchableOpacity>
            </View>
          ))
        )}
      </View>

      <Button title="Добавить еду" onPress={() => navigation.navigate('Search')} />
      <Button
        title="История за все дни"
        variant="secondary"
        onPress={() => navigation.navigate('History')}
      />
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
  sectionTitle: {
    fontSize: theme.fontSize.l,
    fontWeight: '700',
    color: theme.colors.text,
    marginBottom: theme.spacing.s,
  },
  entryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: theme.spacing.s,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
  entryMeal: {
    fontSize: theme.fontSize.m,
    fontWeight: '500',
    color: theme.colors.text,
  },
  entryInfo: {
    fontSize: theme.fontSize.s,
    color: theme.colors.textMuted,
    marginTop: 2,
  },
  removeBtn: {
    color: theme.colors.error,
    fontSize: theme.fontSize.xl,
    fontWeight: '700',
    paddingHorizontal: theme.spacing.s,
  },
  emptyText: {
    fontSize: theme.fontSize.m,
    color: theme.colors.textLight,
    fontStyle: 'italic',
  },
});
