import React, { useEffect, useState } from 'react';
import { ScrollView, Text, StyleSheet, View } from 'react-native';

import { database } from '../../database';
import { DiaryEntryModel } from '../../database/models/DiaryEntryModel';
import { formatDateHuman } from '../../utils/formatters';
import { theme } from '../../constants/theme';

interface DaySummary {
  date: string;
  count: number;
  calories: number;
  protein: number;
  fat: number;
  carbs: number;
}

export const HistoryScreen = () => {
  const [days, setDays] = useState<DaySummary[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const collection = database.get<DiaryEntryModel>('diary_entries');
        const all = await collection.query().fetch();
        const grouped: Record<string, DaySummary> = {};
        all.forEach((e) => {
          if (!grouped[e.date]) {
            grouped[e.date] = {
              date: e.date,
              count: 0,
              calories: 0,
              protein: 0,
              fat: 0,
              carbs: 0,
            };
          }
          grouped[e.date].count += 1;
          grouped[e.date].calories += e.calories;
          grouped[e.date].protein += e.protein;
          grouped[e.date].fat += e.fat;
          grouped[e.date].carbs += e.carbs;
        });
        const sorted = Object.values(grouped).sort((a, b) => b.date.localeCompare(a.date));
        setDays(sorted);
      } finally {
        setLoading(false);
      }
    };
    void load();
  }, []);

  return (
    <ScrollView style={styles.container}>
      {loading && <Text style={styles.info}>Загрузка...</Text>}

      {!loading && days.length === 0 && (
        <Text style={styles.empty}>Записей пока нет</Text>
      )}

      {days.map((d) => (
        <View key={d.date} style={styles.card}>
          <View style={styles.rowBetween}>
            <Text style={styles.date}>{formatDateHuman(d.date)}</Text>
            <Text style={styles.count}>{d.count} зап.</Text>
          </View>
          <Text style={styles.macros}>
            {Math.round(d.calories)} ккал · Б {Math.round(d.protein)} · Ж{' '}
            {Math.round(d.fat)} · У {Math.round(d.carbs)}
          </Text>
        </View>
      ))}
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
    marginBottom: theme.spacing.s,
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.xs,
  },
  date: {
    fontSize: theme.fontSize.l,
    fontWeight: '600',
    color: theme.colors.text,
  },
  count: {
    fontSize: theme.fontSize.s,
    color: theme.colors.textLight,
  },
  macros: {
    fontSize: theme.fontSize.m,
    color: theme.colors.textMuted,
  },
  info: {
    fontSize: theme.fontSize.m,
    color: theme.colors.textMuted,
    textAlign: 'center',
    marginTop: theme.spacing.l,
  },
  empty: {
    fontSize: theme.fontSize.m,
    color: theme.colors.textMuted,
    textAlign: 'center',
    marginTop: theme.spacing.xl,
  },
});
