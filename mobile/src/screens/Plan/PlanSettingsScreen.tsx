import React, { useState } from 'react';
import { ScrollView, Text, StyleSheet, View, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';

import { usePlanVM } from '../../viewmodels/usePlanVM';
import { useCalculatorVM } from '../../viewmodels/useCalculatorVM';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { restrictionsFromExtra } from '../../constants/dietaryRestrictions';
import { theme } from '../../constants/theme';

const QUICK_EXCLUSIONS = [
  'глютен',
  'лактоза',
  'мясо',
  'рыба',
  'орехи',
  'мёд',
];

export const PlanSettingsScreen = () => {
  const navigation = useNavigation<any>();
  const exclusions = usePlanVM((s) => s.exclusions);
  const generate = usePlanVM((s) => s.generate);
  const isGenerating = usePlanVM((s) => s.isGenerating);
  const result = useCalculatorVM((s) => s.result);
  const extra = useCalculatorVM((s) => s.extra);

  const [inputValue, setInputValue] = useState('');
  const [items, setItems] = useState<string[]>(exclusions);

  const addItem = (value: string) => {
    const trimmed = value.trim().toLowerCase();
    if (!trimmed || items.includes(trimmed)) return;
    setItems([...items, trimmed]);
    setInputValue('');
  };

  const removeItem = (value: string) => {
    setItems(items.filter((i) => i !== value));
  };

  const handleApply = async () => {
    const target = result?.calories ?? 2000;
    await generate(target, items, restrictionsFromExtra(extra));
    navigation.goBack();
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.hint}>
        Укажите продукты, которые нужно исключить из плана. Это могут быть
        аллергены, нелюбимые продукты или диетические ограничения.
      </Text>

      <View style={styles.inputRow}>
        <View style={{ flex: 1 }}>
          <Input
            label="Добавить исключение"
            value={inputValue}
            onChangeText={setInputValue}
            placeholder="например: глютен"
            onSubmitEditing={() => addItem(inputValue)}
          />
        </View>
      </View>

      <Button
        title="Добавить"
        variant="secondary"
        onPress={() => addItem(inputValue)}
      />

      <Text style={styles.sectionLabel}>Быстрые исключения</Text>
      <View style={styles.chipsRow}>
        {QUICK_EXCLUSIONS.map((q) => (
          <TouchableOpacity
            key={q}
            style={styles.chip}
            onPress={() => addItem(q)}
          >
            <Text style={styles.chipText}>+ {q}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.sectionLabel}>Исключено ({items.length})</Text>
      {items.length === 0 ? (
        <Text style={styles.emptyText}>Ничего не исключено</Text>
      ) : (
        <View style={styles.chipsRow}>
          {items.map((item) => (
            <TouchableOpacity
              key={item}
              style={[styles.chip, styles.chipActive]}
              onPress={() => removeItem(item)}
            >
              <Text style={styles.chipText}>{item} x</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      <Button
        title={isGenerating ? 'Генерация...' : 'Применить и перегенерировать'}
        onPress={handleApply}
        isLoading={isGenerating}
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
  hint: {
    fontSize: theme.fontSize.m,
    color: theme.colors.textMuted,
    lineHeight: 22,
    marginBottom: theme.spacing.m,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
  },
  sectionLabel: {
    fontSize: theme.fontSize.s,
    color: theme.colors.textLight,
    textTransform: 'uppercase',
    marginTop: theme.spacing.m,
    marginBottom: theme.spacing.s,
    letterSpacing: 1,
  },
  chipsRow: {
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
  chipText: {
    fontSize: theme.fontSize.s,
    color: theme.colors.text,
  },
  emptyText: {
    fontSize: theme.fontSize.m,
    color: theme.colors.textLight,
    fontStyle: 'italic',
    marginBottom: theme.spacing.m,
  },
});
