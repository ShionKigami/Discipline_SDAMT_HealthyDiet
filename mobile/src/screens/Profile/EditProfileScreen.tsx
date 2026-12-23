import React, { useEffect, useState } from 'react';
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
import { getErrorMessage } from '../../utils/errors';
import { theme } from '../../constants/theme';
import { ACTIVITY_LABELS, GOAL_LABELS } from '../../constants/labels';
import { ActivityLevel, Gender, Goal } from '../../types';

export const EditProfileScreen = () => {
  const navigation = useNavigation<any>();
  const formData = useCalculatorVM((s) => s.formData);
  const setField = useCalculatorVM((s) => s.setField);
  const calculate = useCalculatorVM((s) => s.calculate);
  const loadFromProfile = useCalculatorVM((s) => s.loadFromProfile);
  const isSaving = useCalculatorVM((s) => s.isSaving);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void loadFromProfile();
  }, [loadFromProfile]);

  const handleSave = async () => {
    setError(null);
    try {
      await calculate();
      navigation.goBack();
    } catch (e) {
      setError(getErrorMessage(e, 'Не удалось сохранить профиль'));
    }
  };

  const activityEntries = Object.entries(ActivityLevel).filter(([k]) =>
    isNaN(Number(k))
  );

  return (
    <ScrollView style={styles.container}>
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
        label="Возраст"
        value={String(formData.age)}
        onChangeText={(v) => setField('age', Number(v) || 0)}
        keyboardType="numeric"
      />
      <Input
        label="Рост (см)"
        value={String(formData.height)}
        onChangeText={(v) => setField('height', Number(v) || 0)}
        keyboardType="numeric"
      />
      <Input
        label="Вес (кг)"
        value={String(formData.weight)}
        onChangeText={(v) => setField('weight', Number(v) || 0)}
        keyboardType="numeric"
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

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <Button title="Сохранить и пересчитать" onPress={handleSave} isLoading={isSaving} />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: theme.spacing.m,
    backgroundColor: theme.colors.bg,
  },
  sectionLabel: {
    fontSize: theme.fontSize.m,
    color: theme.colors.textMuted,
    marginBottom: theme.spacing.s,
    marginTop: theme.spacing.s,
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
  error: {
    color: theme.colors.error,
    fontSize: theme.fontSize.m,
    textAlign: 'center',
    marginBottom: theme.spacing.s,
  },
});
