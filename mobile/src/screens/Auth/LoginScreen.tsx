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

export const LoginScreen = () => {
  const navigation = useNavigation<any>();
  const login = useAuthVM((s) => s.login);
  const isLoading = useAuthVM((s) => s.isLoading);
  const error = useAuthVM((s) => s.error);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [localError, setLocalError] = useState<string | null>(null);

  const handleLogin = async () => {
    setLocalError(null);
    if (!isValidEmail(email)) {
      setLocalError('Некорректный email');
      return;
    }
    if (!isValidPassword(password)) {
      setLocalError('Пароль должен быть минимум 6 символов');
      return;
    }
    await login(email.trim(), password);
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.logo}>Smart Nutrition</Text>
        <Text style={styles.subtitle}>Вход в аккаунт</Text>

        <Input
          label="Email"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
          placeholder="you@example.com"
        />
        <Input
          label="Пароль"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          placeholder="Минимум 6 символов"
        />

        {(localError || error) ? (
          <Text style={styles.error}>{localError || error}</Text>
        ) : null}

        <Button title="Войти" onPress={handleLogin} isLoading={isLoading} />

        <TouchableOpacity onPress={() => navigation.navigate('Register')}>
          <Text style={styles.link}>Нет аккаунта? Зарегистрироваться</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: theme.spacing.l,
    justifyContent: 'center',
    backgroundColor: theme.colors.bg,
  },
  logo: {
    fontSize: theme.fontSize.huge,
    fontWeight: '700',
    color: theme.colors.primary,
    textAlign: 'center',
    marginBottom: theme.spacing.xs,
  },
  subtitle: {
    fontSize: theme.fontSize.l,
    color: theme.colors.textMuted,
    textAlign: 'center',
    marginBottom: theme.spacing.xl,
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
    fontSize: theme.fontSize.m,
  },
});
