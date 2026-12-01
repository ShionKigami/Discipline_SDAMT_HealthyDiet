import React from 'react';
import { Modal, View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';

import { Button } from '../../components/ui/Button';
import { getCalculationSteps } from '../../services/calculations/MifflinSanJeor';
import { theme } from '../../constants/theme';
import { Gender, Goal, ICalcResult, IProfileData } from '../../types';

interface Props {
  visible: boolean;
  onClose: () => void;
  data: IProfileData;
  result: ICalcResult;
}

const GOAL_LABELS: Record<string, string> = {
  [Goal.LOSE]: 'Похудение (дефицит 20%)',
  [Goal.MAINTAIN]: 'Поддержание веса',
  [Goal.GAIN]: 'Набор массы (профицит 15%)',
};

export const HowCalculatedModal: React.FC<Props> = ({ visible, onClose, data, result }) => {
  const steps = getCalculationSteps(data);

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.modal}>
          <ScrollView contentContainerStyle={styles.scroll}>
            <Text style={styles.title}>Как рассчитано?</Text>

            <Text style={styles.heading}>1. Исходные данные</Text>
            <Text style={styles.text}>
              Пол: {data.gender === Gender.MALE ? 'мужской' : 'женский'}
              {'\n'}Возраст: {data.age} лет
              {'\n'}Рост: {data.height} см
              {'\n'}Вес: {data.weight} кг
              {'\n'}Активность: коэффициент {data.activityLevel}
            </Text>

            <Text style={styles.heading}>2. Формула Миффлина-Сан-Жеора</Text>
            <Text style={styles.text}>
              Сначала считаем базовый обмен — сколько калорий тело тратит в покое:
            </Text>
            <Text style={styles.formula}>
              10 x {data.weight} + 6.25 x {data.height} - 5 x {data.age}{' '}
              {data.gender === Gender.MALE ? '+ 5' : '- 161'} = {Math.round(steps.bmr)} ккал
            </Text>

            <Text style={styles.heading}>3. Учет активности</Text>
            <Text style={styles.text}>
              Умножаем базовый обмен на коэффициент активности ({data.activityLevel}):
            </Text>
            <Text style={styles.formula}>
              {Math.round(steps.bmr)} x {data.activityLevel} = {Math.round(steps.tdee)} ккал
            </Text>

            <Text style={styles.heading}>4. Корректировка под цель</Text>
            <Text style={styles.text}>
              Ваша цель: {GOAL_LABELS[data.goal] ?? data.goal}
            </Text>
            <Text style={styles.formula}>
              {Math.round(steps.tdee)} x {steps.goalMultiplier} = {result.calories} ккал/сутки
            </Text>

            <Text style={styles.heading}>5. Распределение БЖУ</Text>
            <Text style={styles.text}>
              Белки: {result.protein} г{'\n'}
              Жиры: {result.fat} г{'\n'}
              Углеводы: {result.carbs} г
            </Text>

            <Text style={styles.heading}>6. Микронутриенты</Text>
            <Text style={styles.text}>
              Нормы клетчатки, витаминов (A, C, D, B12) и минералов (железо, кальций, калий)
              взяты из справочных значений для взрослого человека.
            </Text>

            <Button title="Понятно" onPress={onClose} />
            <TouchableOpacity onPress={onClose} style={styles.close}>
              <Text style={styles.closeText}>Закрыть</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modal: {
    backgroundColor: theme.colors.card,
    borderTopLeftRadius: theme.radius.l,
    borderTopRightRadius: theme.radius.l,
    maxHeight: '90%',
  },
  scroll: {
    padding: theme.spacing.l,
  },
  title: {
    fontSize: theme.fontSize.xxl,
    fontWeight: '700',
    color: theme.colors.text,
    marginBottom: theme.spacing.m,
  },
  heading: {
    fontSize: theme.fontSize.l,
    fontWeight: '700',
    color: theme.colors.primary,
    marginTop: theme.spacing.m,
    marginBottom: theme.spacing.xs,
  },
  text: {
    fontSize: theme.fontSize.m,
    lineHeight: 22,
    color: theme.colors.text,
  },
  formula: {
    fontSize: theme.fontSize.m,
    fontFamily: 'monospace',
    backgroundColor: theme.colors.bg,
    padding: theme.spacing.s,
    borderRadius: theme.radius.s,
    marginVertical: theme.spacing.xs,
    color: theme.colors.text,
  },
  close: {
    alignItems: 'center',
    marginTop: theme.spacing.s,
    paddingVertical: theme.spacing.s,
  },
  closeText: {
    color: theme.colors.textMuted,
    fontSize: theme.fontSize.m,
  },
});
