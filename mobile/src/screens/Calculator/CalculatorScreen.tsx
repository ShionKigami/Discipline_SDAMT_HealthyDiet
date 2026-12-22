import React, { useState } from 'react';
import {
  ScrollView,
  Text,
  StyleSheet,
  View,
  TouchableOpacity,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';

import { useCalculatorVM } from '../../viewmodels/useCalculatorVM';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { theme } from '../../constants/theme';
import { ACTIVITY_LABELS, GOAL_LABELS } from '../../constants/labels';
import {
  ALLERGY_OPTIONS,
  DIET_OPTIONS,
  toggleKey,
} from '../../constants/dietaryRestrictions';
import { ActivityLevel, Gender, Goal } from '../../types';

const NUTRIENTS: Array<{ key: string; label: string }> = [
  { key: 'iron', label: 'Железо' },
  { key: 'calcium', label: 'Кальций' },
  { key: 'potassium', label: 'Калий' },
  { key: 'vitaminD', label: 'Витамин D' },
];

export const CalculatorScreen = () => {
  const navigation = useNavigation<any>();

  const formData = useCalculatorVM((s) => s.formData);
  const extra = useCalculatorVM((s) => s.extra);
  const setField = useCalculatorVM((s) => s.setField);
  const setExtra = useCalculatorVM((s) => s.setExtra);
  const calculate = useCalculatorVM((s) => s.calculate);
  const isSaving = useCalculatorVM((s) => s.isSaving);

  const handleCalculate = async () => {
    await calculate();
    navigation.navigate('Norms');
  };

  const togglePriority = (key: string) => {
    const current = extra.priorityNutrients ?? [];
    const next = current.includes(key)
      ? current.filter((x) => x !== key)
      : [...current, key];
    setExtra('priorityNutrients', next);
  };

  const [customText, setCustomText] = useState(
    (extra.customExclusions ?? []).join(', ')
  );

  const activityEntries = Object.entries(ActivityLevel).filter(([k]) =>
    isNaN(Number(k))
  );

  const dietTypes = extra.dietTypes ?? [];
  const allergies = extra.allergies ?? [];

  const toggleDiet = (key: string) =>
    setExtra('dietTypes', toggleKey(dietTypes, key));

  const toggleAllergy = (key: string) =>
    setExtra('allergies', toggleKey(allergies, key));

  const handleCustomText = (text: string) => {
    setCustomText(text);
    setExtra(
      'customExclusions',
      text
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
    );
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Калькулятор КБЖУ</Text>

      <Text style={styles.sectionLabel}>Пол</Text>
      <View style={styles.row}>
        <TouchableOpacity
          style={[styles.chip, formData.gender === Gender.MALE && styles.chipActive]}
          onPress={() => setField('gender', Gender.MALE)}
        >
          <Text>Мужской</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.chip, formData.gender === Gender.FEMALE && styles.chipActive]}
          onPress={() => setField('gender', Gender.FEMALE)}
        >
          <Text>Женский</Text>
        </TouchableOpacity>
      </View>

      <Input
        label="Возраст (лет)"
        value={String(formData.age)}
        keyboardType="numeric"
        onChangeText={(v) => setField('age', Number(v) || 0)}
      />
      <Input
        label="Рост (см)"
        value={String(formData.height)}
        keyboardType="numeric"
        onChangeText={(v) => setField('height', Number(v) || 0)}
      />
      <Input
        label="Вес (кг)"
        value={String(formData.weight)}
        keyboardType="numeric"
        onChangeText={(v) => setField('weight', Number(v) || 0)}
      />

      <Text style={styles.sectionLabel}>Уровень активности</Text>
      <View style={styles.row}>
        {activityEntries.map(([name, value]) => (
          <TouchableOpacity
            key={name}
            style={[styles.chip, formData.activityLevel === value && styles.chipActive]}
            onPress={() => setField('activityLevel', value as ActivityLevel)}
          >
            <Text style={{ fontSize: 12 }}>{ACTIVITY_LABELS[value as ActivityLevel] ?? name}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.sectionLabel}>Цель</Text>
      <View style={styles.row}>
        {Object.entries(Goal).map(([name, value]) => (
          <TouchableOpacity
            key={name}
            style={[styles.chip, formData.goal === value && styles.chipActive]}
            onPress={() => setField('goal', value)}
          >
            <Text style={{ fontSize: 12 }}>{GOAL_LABELS[value] ?? name}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.sectionLabel}>Тип диеты (можно несколько)</Text>
      <View style={styles.row}>
        {DIET_OPTIONS.map((d) => (
          <TouchableOpacity
            key={d.key}
            style={[styles.chip, dietTypes.includes(d.key) && styles.chipActive]}
            onPress={() => toggleDiet(d.key)}
          >
            <Text style={{ fontSize: 12 }}>{d.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.sectionLabel}>Аллергии и непереносимости</Text>
      <View style={styles.row}>
        {ALLERGY_OPTIONS.map((a) => (
          <TouchableOpacity
            key={a.key}
            style={[styles.chip, allergies.includes(a.key) && styles.chipActive]}
            onPress={() => toggleAllergy(a.key)}
          >
            <Text style={{ fontSize: 12 }}>{a.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <Input
        label="Другое (через запятую)"
        value={customText}
        onChangeText={handleCustomText}
        placeholder="например: киви, кунжут"
      />

      <Text style={styles.sectionLabel}>Приоритетные микронутриенты</Text>
      <View style={styles.row}>
        {NUTRIENTS.map((n) => (
          <TouchableOpacity
            key={n.key}
            style={[
              styles.chip,
              (extra.priorityNutrients ?? []).includes(n.key) && styles.chipActive,
            ]}
            onPress={() => togglePriority(n.key)}
          >
            <Text style={{ fontSize: 12 }}>{n.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <Button
        title="Рассчитать и сохранить"
        onPress={handleCalculate}
        isLoading={isSaving}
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
  title: {
    fontSize: theme.fontSize.xxl,
    fontWeight: '700',
    color: theme.colors.text,
    marginBottom: theme.spacing.m,
  },
  sectionLabel: {
    fontSize: theme.fontSize.m,
    color: theme.colors.textMuted,
    marginTop: theme.spacing.s,
    marginBottom: theme.spacing.s,
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: theme.spacing.m,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: theme.radius.l,
    backgroundColor: theme.colors.border,
    marginRight: theme.spacing.s,
    marginBottom: theme.spacing.s,
  },
  chipActive: {
    backgroundColor: theme.colors.primaryLight,
    borderWidth: 1,
    borderColor: theme.colors.primary,
  },
});
