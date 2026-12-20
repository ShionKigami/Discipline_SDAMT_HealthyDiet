import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';

import { useAuthVM } from '../../viewmodels/useAuthVM';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { isValidEmail, isValidPassword } from '../../utils/validators';
import { theme } from '../../constants/theme';
import { ACTIVITY_LABELS, GOAL_LABELS } from '../../constants/labels';
import { ActivityLevel, Gender, Goal } from '../../types';

export const RegisterScreen = () => {
  const navigation = useNavigation<any>();
  const register = useAuthVM((s) => s.register);
  const isLoading = useAuthVM((s) => s.isLoading);
  const error = useAuthVM((s) => s.error);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [gender, setGender] = useState<Gender>(Gender.MALE);
  const [age, setAge] = useState('25');
  const [height, setHeight] = useState('175');
  const [weight, setWeight] = useState('70');
  const [activity, setActivity] = useState<ActivityLevel>(ActivityLevel.MODERATE);
  const [goal, setGoal] = useState<Goal>(Goal.MAINTAIN);
  const [localError, setLocalError] = useState<string | null>(null);

  const handleRegister = async () => {
    setLocalError(null);
    if (!isValidEmail(email)) {
      setLocalError('Некорректный email');
      return;
    }
    if (!isValidPassword(password)) {
      setLocalError('Пароль минимум 6 символов');
      return;
    }
    await register(email.trim(), password, {
      gender,
      age: Number(age),
      height: Number(height),
      weight: Number(weight),
      activityLevel: activity,
      goal,
    });
  };

  const activityEntries = Object.entries(ActivityLevel).filter(([k]) =>
    isNaN(Number(k))
  );

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>Регистрация</Text>

        <Input label="Email" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
        <Input label="Пароль" value={password} onChangeText={setPassword} secureTextEntry />

        <Text style={styles.sectionLabel}>Пол</Text>
        <View style={styles.chipsRow}>
          <TouchableOpacity
            style={[styles.chip, gender === Gender.MALE && styles.chipActive]}
            onPress={() => setGender(Gender.MALE)}
          >
            <Text>Мужской</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.chip, gender === Gender.FEMALE && styles.chipActive]}
            onPress={() => setGender(Gender.FEMALE)}
          >
            <Text>Женский</Text>
          </TouchableOpacity>
        </View>

        <Input label="Возраст" value={age} onChangeText={setAge} keyboardType="numeric" />
        <Input label="Рост (см)" value={height} onChangeText={setHeight} keyboardType="numeric" />
        <Input label="Вес (кг)" value={weight} onChangeText={setWeight} keyboardType="numeric" />

        <Text style={styles.sectionLabel}>Уровень активности</Text>
        <View style={styles.chipsRow}>
          {activityEntries.map(([name, value]) => (
            <TouchableOpacity
              key={name}
              style={[styles.chip, activity === value && styles.chipActive]}
              onPress={() => setActivity(value as ActivityLevel)}
            >
              <Text style={{ fontSize: 12 }}>{ACTIVITY_LABELS[value as ActivityLevel] ?? name}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.sectionLabel}>Цель</Text>
        <View style={styles.chipsRow}>
          {Object.entries(Goal).map(([name, value]) => (
            <TouchableOpacity
              key={name}
              style={[styles.chip, goal === value && styles.chipActive]}
              onPress={() => setGoal(value)}
            >
              <Text style={{ fontSize: 12 }}>{GOAL_LABELS[value] ?? name}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {localError || error ? <Text style={styles.error}>{localError || error}</Text> : null}

        <Button title="Создать аккаунт" onPress={handleRegister} isLoading={isLoading} />

        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.link}>Уже есть аккаунт? Войти</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: theme.spacing.l,
    backgroundColor: theme.colors.bg,
  },
  title: {
    fontSize: theme.fontSize.xxl,
    fontWeight: '700',
    color: theme.colors.primary,
    textAlign: 'center',
    marginBottom: theme.spacing.l,
  },
  sectionLabel: {
    fontSize: theme.fontSize.m,
    color: theme.colors.textMuted,
    marginBottom: theme.spacing.s,
    marginTop: theme.spacing.s,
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
  error: {
    color: theme.colors.error,
    textAlign: 'center',
    marginVertical: theme.spacing.s,
  },
  link: {
    color: theme.colors.primary,
    textAlign: 'center',
    marginTop: theme.spacing.m,
  },
});
