import React, { useMemo, useState } from 'react';
import { ScrollView, Text, StyleSheet, View, TouchableOpacity } from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';

import { useDiaryVM } from '../../viewmodels/useDiaryVM';
import { useCalculatorVM } from '../../viewmodels/useCalculatorVM';
import { ProgressBar } from '../../components/charts/ProgressBar';
import { ContextLink } from '../../components/education/ContextLink';
import { Button } from '../../components/ui/Button';
import { formatDate, formatDateHuman } from '../../utils/formatters';
import { confirmAction } from '../../utils/confirm';
import { theme } from '../../constants/theme';

const MEAL_ORDER: Array<{ key: string; label: string }> = [
  { key: 'breakfast', label: 'Завтрак' },
  { key: 'lunch', label: 'Обед' },
  { key: 'dinner', label: 'Ужин' },
  { key: 'snack', label: 'Перекус' },
];

const shiftDays = (date: Date, delta: number): Date => {
  const next = new Date(date);
  next.setDate(next.getDate() + delta);
  return next;
};

export const DiaryScreen = () => {
  const navigation = useNavigation<any>();
  const entries = useDiaryVM((s) => s.entries);
  const entryTitles = useDiaryVM((s) => s.entryTitles);
  const loadEntries = useDiaryVM((s) => s.loadEntries);
  const removeEntry = useDiaryVM((s) => s.removeEntry);
  const result = useCalculatorVM((s) => s.result);

  const [selectedDate, setSelectedDate] = useState<Date>(() => new Date());
  const todayIso = formatDate(new Date());
  const selectedIso = formatDate(selectedDate);
  const isToday = selectedIso === todayIso;

  useFocusEffect(
    React.useCallback(() => {
      void loadEntries(selectedIso);
    }, [selectedIso, loadEntries])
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

  const groups = useMemo(() => {
    const byMeal: Record<string, typeof entries> = {};
    entries.forEach((e) => {
      const key = e.mealType || 'snack';
      if (!byMeal[key]) byMeal[key] = [];
      byMeal[key].push(e);
    });
    return MEAL_ORDER.map((m) => ({
      key: m.key,
      label: m.label,
      items: byMeal[m.key] ?? [],
    })).filter((g) => g.items.length > 0);
  }, [entries]);

  const handleRemove = (id: string, title: string) => {
    confirmAction('Удалить запись?', title, 'Удалить', () => void removeEntry(id));
  };

  return (
    <ScrollView style={styles.container}>
      <ContextLink
        text="Как вести дневник без пропусков?"
        articleTitle="Советы: дневник без пропусков"
        variant="banner"
      />

      <View style={styles.dateRow}>
        <TouchableOpacity
          style={styles.dateArrow}
          onPress={() => setSelectedDate((d) => shiftDays(d, -1))}
          accessibilityLabel="Предыдущий день"
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Text style={styles.dateArrowText}>{'<'}</Text>
        </TouchableOpacity>
        <Text style={styles.dateText}>
          {isToday ? 'Сегодня, ' : ''}
          {formatDateHuman(selectedIso)}
        </Text>
        <TouchableOpacity
          style={[styles.dateArrow, isToday && styles.dateArrowDisabled]}
          onPress={() => setSelectedDate((d) => shiftDays(d, 1))}
          disabled={isToday}
          accessibilityLabel="Следующий день"
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Text style={[styles.dateArrowText, isToday && styles.dateArrowTextDisabled]}>{'>'}</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.card}>
        <ProgressBar
          label="Калории"
          current={totals.calories}
          target={result?.calories ?? 2000}
          unit="ккал"
        />
        {result ? (
          <>
            <ProgressBar
              label="Белки"
              current={totals.protein}
              target={result.protein}
              unit="г"
              color={theme.colors.protein}
            />
            <ProgressBar
              label="Жиры"
              current={totals.fat}
              target={result.fat}
              unit="г"
              color={theme.colors.fat}
            />
            <ProgressBar
              label="Углеводы"
              current={totals.carbs}
              target={result.carbs}
              unit="г"
              color={theme.colors.carbs}
            />
          </>
        ) : (
          <Text style={styles.normsHint}>
            Рассчитайте нормы в калькуляторе, чтобы видеть прогресс по БЖУ.
          </Text>
        )}
      </View>

      {entries.length === 0 ? (
        <View style={styles.card}>
          <Text style={styles.emptyText}>
            {isToday
              ? 'На сегодня записей ещё нет. Добавьте первый приём пищи.'
              : 'За этот день записей нет.'}
          </Text>
        </View>
      ) : (
        groups.map((group) => {
          const groupCalories = group.items.reduce((sum, e) => sum + e.calories, 0);
          return (
            <View key={group.key} style={styles.card}>
              <View style={styles.groupHeader}>
                <Text style={styles.sectionTitle}>{group.label}</Text>
                <Text style={styles.groupTotal}>{Math.round(groupCalories)} ккал</Text>
              </View>
              {group.items.map((e) => (
                <View key={e.id} style={styles.entryRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.entryMeal}>{entryTitles[e.id] ?? 'Запись'}</Text>
                    <Text style={styles.entryInfo}>
                      {e.weight} г · {Math.round(e.calories)} ккал · Б {Math.round(e.protein)} · Ж{' '}
                      {Math.round(e.fat)} · У {Math.round(e.carbs)}
                    </Text>
                  </View>
                  <TouchableOpacity
                    onPress={() => handleRemove(e.id, entryTitles[e.id] ?? 'Запись')}
                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                    accessibilityLabel="Удалить запись"
                  >
                    <Text style={styles.removeBtn}>×</Text>
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          );
        })
      )}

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
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.s,
  },
  dateArrow: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.card,
  },
  dateArrowDisabled: {
    opacity: 0.4,
  },
  dateArrowText: {
    fontSize: theme.fontSize.l,
    fontWeight: '700',
    color: theme.colors.primary,
  },
  dateArrowTextDisabled: {
    color: theme.colors.textLight,
  },
  dateText: {
    fontSize: theme.fontSize.m,
    fontWeight: '600',
    color: theme.colors.text,
  },
  card: {
    backgroundColor: theme.colors.card,
    padding: theme.spacing.m,
    borderRadius: theme.radius.m,
    marginBottom: theme.spacing.m,
  },
  normsHint: {
    fontSize: theme.fontSize.s,
    color: theme.colors.textLight,
  },
  groupHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.xs,
  },
  sectionTitle: {
    fontSize: theme.fontSize.l,
    fontWeight: '700',
    color: theme.colors.text,
  },
  groupTotal: {
    fontSize: theme.fontSize.m,
    color: theme.colors.primary,
    fontWeight: '600',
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
    fontSize: theme.fontSize.xxl,
    fontWeight: '700',
    paddingHorizontal: theme.spacing.s,
    lineHeight: 26,
  },
  emptyText: {
    fontSize: theme.fontSize.m,
    color: theme.colors.textMuted,
    textAlign: 'center',
  },
});
