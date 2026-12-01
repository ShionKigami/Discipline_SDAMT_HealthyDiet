import React, { useEffect } from 'react';
import { ScrollView, Text, StyleSheet, View, TouchableOpacity } from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';

import { useAuthVM } from '../../viewmodels/useAuthVM';
import { useCalculatorVM } from '../../viewmodels/useCalculatorVM';
import { Button } from '../../components/ui/Button';
import { theme } from '../../constants/theme';

export const ProfileScreen = () => {
  const navigation = useNavigation<any>();
  const user = useAuthVM((s) => s.user);
  const logout = useAuthVM((s) => s.logout);
  const result = useCalculatorVM((s) => s.result);
  const loadFromProfile = useCalculatorVM((s) => s.loadFromProfile);

  useFocusEffect(
    React.useCallback(() => {
      if (!result) void loadFromProfile();
    }, [result, loadFromProfile])
  );

  const menu = [
    { label: 'Редактировать профиль', screen: 'EditProfile' },
    { label: 'Обучение', screen: 'Education' },
    { label: 'Калькулятор КБЖУ', screen: 'Calculator' },
    { label: 'Мои нормы', screen: 'Norms' },
    { label: 'Добавить продукт', screen: 'AddProduct' },
    { label: 'Сканер штрих-кода', screen: 'Scanner' },
    { label: 'Мои рецепты', screen: 'MyRecipes' },
    { label: 'Создать рецепт', screen: 'CreateRecipe' },
  ];

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.email}>{user?.email ?? 'Гость'}</Text>
        {result ? (
          <Text style={styles.norms}>
            Норма: {result.calories} ккал | Б {result.protein} | Ж {result.fat} | У {result.carbs}
          </Text>
        ) : (
          <Text style={styles.normsMuted}>Нормы ещё не рассчитаны</Text>
        )}
      </View>

      {menu.map((item) => (
        <TouchableOpacity
          key={item.screen}
          style={styles.menuItem}
          onPress={() => navigation.navigate(item.screen)}
        >
          <Text style={styles.menuLabel}>{item.label}</Text>
          <Text style={styles.menuArrow}>{'>'}</Text>
        </TouchableOpacity>
      ))}

      <Button title="Выйти" variant="secondary" onPress={() => void logout()} />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: theme.spacing.m,
    backgroundColor: theme.colors.bg,
  },
  header: {
    backgroundColor: theme.colors.card,
    padding: theme.spacing.m,
    borderRadius: theme.radius.m,
    marginBottom: theme.spacing.m,
  },
  email: {
    fontSize: theme.fontSize.l,
    fontWeight: '700',
    color: theme.colors.text,
  },
  norms: {
    fontSize: theme.fontSize.m,
    color: theme.colors.primary,
    marginTop: theme.spacing.xs,
  },
  normsMuted: {
    fontSize: theme.fontSize.m,
    color: theme.colors.textMuted,
    marginTop: theme.spacing.xs,
  },
  menuItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: theme.colors.card,
    padding: theme.spacing.m,
    borderRadius: theme.radius.s,
    marginBottom: theme.spacing.s,
  },
  menuLabel: {
    fontSize: theme.fontSize.m,
    color: theme.colors.text,
  },
  menuArrow: {
    fontSize: theme.fontSize.l,
    color: theme.colors.textLight,
  },
});
