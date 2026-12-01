import React, { useEffect, useState } from 'react';
import { ScrollView, Text, StyleSheet, View, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';

import { useCalculatorVM } from '../../viewmodels/useCalculatorVM';
import { Button } from '../../components/ui/Button';
import { ProgressBar } from '../../components/charts/ProgressBar';
import { HowCalculatedModal } from './HowCalculatedModal';
import { theme } from '../../constants/theme';

export const NormsScreen = () => {
  const navigation = useNavigation<any>();
  const result = useCalculatorVM((s) => s.result);
  const formData = useCalculatorVM((s) => s.formData);
  const loadFromProfile = useCalculatorVM((s) => s.loadFromProfile);

  const [modalVisible, setModalVisible] = useState(false);

  useEffect(() => {
    if (!result) void loadFromProfile();
  }, [result, loadFromProfile]);

  if (!result) {
    return (
      <View style={styles.center}>
        <Text style={styles.emptyText}>Нормы ещё не рассчитаны</Text>
        <Button title="Открыть калькулятор" onPress={() => navigation.navigate('Calculator')} />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.macroTitle}>Калории в сутки</Text>
        <Text style={styles.macroValue}>{result.calories} ккал</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Макронутриенты</Text>
        <ProgressBar label="Белки" current={result.protein} target={result.protein} unit="г" color={theme.colors.protein} />
        <ProgressBar label="Жиры" current={result.fat} target={result.fat} unit="г" color={theme.colors.fat} />
        <ProgressBar label="Углеводы" current={result.carbs} target={result.carbs} unit="г" color={theme.colors.carbs} />
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Микронутриенты</Text>
        <ProgressBar label="Клетчатка" current={result.fiber} target={25} unit="г" />
        <ProgressBar label="Витамин A" current={result.vitamins.A} target={900} unit="мкг" />
        <ProgressBar label="Витамин C" current={result.vitamins.C} target={90} unit="мг" />
        <ProgressBar label="Витамин D" current={result.vitamins.D} target={15} unit="мкг" />
        <ProgressBar label="Витамин B12" current={result.vitamins.B12} target={2.4} unit="мкг" />
        <ProgressBar label="Железо" current={result.minerals.iron} target={18} unit="мг" />
        <ProgressBar label="Кальций" current={result.minerals.calcium} target={1000} unit="мг" />
        <ProgressBar label="Калий" current={result.minerals.potassium} target={3500} unit="мг" />
      </View>

      <Button
        title="Как рассчитано?"
        variant="secondary"
        onPress={() => setModalVisible(true)}
      />

      <TouchableOpacity
        style={styles.manualLink}
        onPress={() => navigation.navigate('ManualNorms')}
      >
        <Text style={styles.manualText}>Скорректировать нормы вручную</Text>
      </TouchableOpacity>

      <HowCalculatedModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        data={formData}
        result={result}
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
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: theme.spacing.l,
  },
  emptyText: {
    fontSize: theme.fontSize.l,
    color: theme.colors.textMuted,
    marginBottom: theme.spacing.m,
  },
  card: {
    backgroundColor: theme.colors.card,
    padding: theme.spacing.m,
    borderRadius: theme.radius.m,
    marginBottom: theme.spacing.m,
  },
  macroTitle: {
    fontSize: theme.fontSize.m,
    color: theme.colors.textMuted,
  },
  macroValue: {
    fontSize: theme.fontSize.huge,
    fontWeight: '700',
    color: theme.colors.primary,
    marginTop: theme.spacing.xs,
  },
  sectionTitle: {
    fontSize: theme.fontSize.l,
    fontWeight: '700',
    color: theme.colors.text,
    marginBottom: theme.spacing.m,
  },
  manualLink: {
    padding: theme.spacing.m,
    alignItems: 'center',
  },
  manualText: {
    color: theme.colors.primary,
    fontSize: theme.fontSize.m,
  },
});
