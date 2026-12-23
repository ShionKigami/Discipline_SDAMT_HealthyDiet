import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';

import { useDiaryVM } from '../../viewmodels/useDiaryVM';
import { Button } from '../../components/ui/Button';
import { formatDate } from '../../utils/formatters';
import { sanitizeNumeric } from '../../utils/validators';
import { getErrorMessage } from '../../utils/errors';
import { theme } from '../../constants/theme';

const MEALS: Array<{ key: string; label: string }> = [
  { key: 'breakfast', label: 'Завтрак' },
  { key: 'lunch', label: 'Обед' },
  { key: 'dinner', label: 'Ужин' },
  { key: 'snack', label: 'Перекус' },
];

export const AddToDiaryScreen = () => {
  const route = useRoute<any>();
  const navigation = useNavigation<any>();
  const addProduct = useDiaryVM((s) => s.addProduct);
  const addRecipe = useDiaryVM((s) => s.addRecipe);

  const product = route.params?.product;
  const recipe = route.params?.recipe;
  const item = product ?? recipe;
  const isProduct = !!product;

  const [weight, setWeight] = useState('100');
  const [mealType, setMealType] = useState('snack');
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleWeightChange = (value: string) => {
    setError(null);
    setWeight(sanitizeNumeric(value.replace(',', '.')));
  };

  const handleAdd = async () => {
    const w = Number(weight);
    if (!weight.trim() || !isFinite(w) || w <= 0) {
      setError('Укажите вес больше 0');
      return;
    }
    setError(null);
    setIsSaving(true);
    try {
      const today = formatDate(new Date());
      if (isProduct) {
        await addProduct(product, w, today, mealType);
      } else {
        await addRecipe(recipe, w, today, mealType);
      }
      navigation.popToTop();
    } catch (e) {
      setError(getErrorMessage(e, 'Не удалось добавить запись в дневник'));
    } finally {
      setIsSaving(false);
    }
  };

  if (!item) {
    return (
      <View style={styles.center}>
        <Text>Продукт не передан</Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <Text style={styles.title}>{item.name}</Text>
      <Text style={styles.subtitle}>
        {Math.round(item.calories)} ккал / 100 г
      </Text>

      <Text style={styles.label}>Вес (г)</Text>
      <TextInput
        style={styles.weightInput}
        value={weight}
        onChangeText={handleWeightChange}
        keyboardType="decimal-pad"
        inputMode="decimal"
        placeholder="100"
        placeholderTextColor={theme.colors.textLight}
        maxLength={6}
        autoFocus
        selectTextOnFocus
        returnKeyType="done"
        onSubmitEditing={handleAdd}
        accessibilityLabel="Вес в граммах"
      />
      {error ? <Text style={styles.error}>{error}</Text> : null}

      <Text style={styles.label}>Приём пищи</Text>
      <View style={styles.chipsRow}>
        {MEALS.map((m) => (
          <TouchableOpacity
            key={m.key}
            style={[styles.chip, mealType === m.key && styles.chipActive]}
            onPress={() => setMealType(m.key)}
          >
            <Text style={{ fontSize: 13 }}>{m.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <Button
        title={isSaving ? 'Добавление...' : 'Добавить в дневник'}
        onPress={handleAdd}
        isLoading={isSaving}
      />
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: theme.colors.bg,
  },
  container: {
    padding: theme.spacing.m,
    backgroundColor: theme.colors.bg,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: theme.fontSize.xxl,
    fontWeight: '700',
    textAlign: 'center',
    color: theme.colors.text,
  },
  subtitle: {
    fontSize: theme.fontSize.m,
    textAlign: 'center',
    color: theme.colors.textMuted,
    marginBottom: theme.spacing.m,
  },
  label: {
    fontSize: theme.fontSize.m,
    color: theme.colors.textMuted,
    textAlign: 'center',
    marginTop: theme.spacing.s,
  },
  weightInput: {
    fontSize: 48,
    fontWeight: '700',
    textAlign: 'center',
    color: theme.colors.primary,
    marginVertical: theme.spacing.s,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.m,
    backgroundColor: theme.colors.card,
    paddingVertical: theme.spacing.s,
    paddingHorizontal: theme.spacing.m,
  },
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    marginBottom: theme.spacing.s,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: theme.radius.l,
    backgroundColor: theme.colors.border,
    margin: theme.spacing.xs,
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
