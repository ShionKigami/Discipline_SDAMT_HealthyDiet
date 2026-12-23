import React, { useState } from 'react';
import { ScrollView, Text, StyleSheet, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';

import { useProductVM } from '../../viewmodels/useProductVM';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { confirmAction } from '../../utils/confirm';
import { getErrorMessage } from '../../utils/errors';
import { theme } from '../../constants/theme';

export const AddProductScreen = () => {
  const navigation = useNavigation<any>();
  const addProduct = useProductVM((s) => s.addProduct);
  const checkDuplicate = useProductVM((s) => s.checkDuplicate);
  const isSaving = useProductVM((s) => s.isSaving);

  const [form, setForm] = useState({
    name: '',
    brand: '',
    barcode: '',
    calories: '',
    protein: '',
    fat: '',
    carbs: '',
    fiber: '',
  });
  const [error, setError] = useState<string | null>(null);

  const update = (key: keyof typeof form, value: string) => {
    setError(null);
    setForm({ ...form, [key]: value });
  };

  const doSave = async () => {
    setError(null);
    try {
      const created = await addProduct({
        name: form.name.trim(),
        brand: form.brand.trim() || undefined,
        barcode: form.barcode.trim() || undefined,
        calories: Number(form.calories) || 0,
        protein: Number(form.protein) || 0,
        fat: Number(form.fat) || 0,
        carbs: Number(form.carbs) || 0,
        fiber: Number(form.fiber) || 0,
      });
      if (!created) {
        setError('Проверьте название и калорийность продукта');
        return;
      }
      navigation.goBack();
    } catch (e) {
      setError(getErrorMessage(e, 'Не удалось сохранить продукт'));
    }
  };

  const handleSave = async () => {
    setError(null);
    if (!form.name.trim() || !form.calories) {
      Alert.alert('Ошибка', 'Укажите название и калорийность');
      return;
    }

    let duplicate = { exists: false, candidates: [] as Array<{ id: string; name: string; brand?: string }> };
    try {
      duplicate = await checkDuplicate(form.name);
    } catch {
      duplicate = { exists: false, candidates: [] };
    }

    if (duplicate.exists && duplicate.candidates.length > 0) {
      confirmAction(
        'Похожий продукт уже есть',
        'В базе уже есть: ' + duplicate.candidates[0].name + '. Всё равно добавить?',
        'Добавить',
        () => void doSave()
      );
      return;
    }

    await doSave();
  };

  return (
    <ScrollView style={styles.container} keyboardShouldPersistTaps="handled">
      <Input label="Название" value={form.name} onChangeText={(v) => update('name', v)} />
      <Input label="Бренд (опционально)" value={form.brand} onChangeText={(v) => update('brand', v)} />
      <Input
        label="Штрих-код (опционально)"
        value={form.barcode}
        onChangeText={(v) => update('barcode', v)}
        keyboardType="numeric"
      />

      <Text style={styles.sectionLabel}>Пищевая ценность на 100 г</Text>
      <Input
        label="Калории, ккал"
        value={form.calories}
        onChangeText={(v) => update('calories', v)}
        keyboardType="numeric"
      />
      <Input
        label="Белки, г"
        value={form.protein}
        onChangeText={(v) => update('protein', v)}
        keyboardType="numeric"
      />
      <Input
        label="Жиры, г"
        value={form.fat}
        onChangeText={(v) => update('fat', v)}
        keyboardType="numeric"
      />
      <Input
        label="Углеводы, г"
        value={form.carbs}
        onChangeText={(v) => update('carbs', v)}
        keyboardType="numeric"
      />
      <Input
        label="Клетчатка, г (опционально)"
        value={form.fiber}
        onChangeText={(v) => update('fiber', v)}
        keyboardType="numeric"
      />

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <Button
        title={isSaving ? 'Сохранение...' : 'Добавить продукт'}
        onPress={handleSave}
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
  sectionLabel: {
    fontSize: theme.fontSize.s,
    color: theme.colors.textLight,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginTop: theme.spacing.m,
    marginBottom: theme.spacing.s,
  },
  error: {
    color: theme.colors.error,
    fontSize: theme.fontSize.m,
    textAlign: 'center',
    marginBottom: theme.spacing.s,
  },
});
