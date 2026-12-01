import React, { useEffect, useState } from 'react';
import { ScrollView, Text, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';

import { useCalculatorVM } from '../../viewmodels/useCalculatorVM';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { theme } from '../../constants/theme';

export const ManualNormsEditScreen = () => {
  const navigation = useNavigation<any>();
  const result = useCalculatorVM((s) => s.result);
  const updateManual = useCalculatorVM((s) => s.updateManual);

  const [calories, setCalories] = useState(String(result?.calories ?? 2000));
  const [protein, setProtein] = useState(String(result?.protein ?? 100));
  const [fat, setFat] = useState(String(result?.fat ?? 70));
  const [carbs, setCarbs] = useState(String(result?.carbs ?? 250));

  useEffect(() => {
    if (result) {
      setCalories(String(result.calories));
      setProtein(String(result.protein));
      setFat(String(result.fat));
      setCarbs(String(result.carbs));
    }
  }, [result]);

  const handleSave = async () => {
    await updateManual({
      calories: Number(calories) || 0,
      protein: Number(protein) || 0,
      fat: Number(fat) || 0,
      carbs: Number(carbs) || 0,
    });
    navigation.goBack();
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.hint}>
        Изменяйте значения, если у вас есть рекомендации врача или тренера.
        После сохранения эти нормы будут использоваться в плане и дневнике.
      </Text>

      <Input
        label="Калории (ккал)"
        value={calories}
        onChangeText={setCalories}
        keyboardType="numeric"
      />
      <Input
        label="Белки (г)"
        value={protein}
        onChangeText={setProtein}
        keyboardType="numeric"
      />
      <Input
        label="Жиры (г)"
        value={fat}
        onChangeText={setFat}
        keyboardType="numeric"
      />
      <Input
        label="Углеводы (г)"
        value={carbs}
        onChangeText={setCarbs}
        keyboardType="numeric"
      />

      <Button title="Сохранить" onPress={handleSave} />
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
    marginBottom: theme.spacing.l,
    lineHeight: 22,
  },
});
