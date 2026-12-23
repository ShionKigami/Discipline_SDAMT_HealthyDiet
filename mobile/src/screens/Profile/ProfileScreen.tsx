import React from 'react';
import { ScrollView, Text, StyleSheet, View, TouchableOpacity } from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';

import { useAuthVM } from '../../viewmodels/useAuthVM';
import { useCalculatorVM } from '../../viewmodels/useCalculatorVM';
import { Button } from '../../components/ui/Button';
import { confirmAction } from '../../utils/confirm';
import { theme } from '../../constants/theme';

interface MenuItem {
  label: string;
  screen: string;
}

const SECTIONS: Array<{ title: string; items: MenuItem[] }> = [
  {
    title: 'Питание',
    items: [
      { label: 'Калькулятор КБЖУ', screen: 'Calculator' },
      { label: 'Мои нормы', screen: 'Norms' },
    ],
  },
  {
    title: 'Продукты и рецепты',
    items: [
      { label: 'Добавить продукт', screen: 'AddProduct' },
      { label: 'Сканер штрих-кода', screen: 'Scanner' },
      { label: 'Мои рецепты', screen: 'MyRecipes' },
      { label: 'Создать рецепт', screen: 'CreateRecipe' },
    ],
  },
  {
    title: 'Обучение',
    items: [{ label: 'Статьи и советы', screen: 'Education' }],
  },
  {
    title: 'Аккаунт',
    items: [{ label: 'Редактировать профиль', screen: 'EditProfile' }],
  },
];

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

  const handleLogout = () => {
    confirmAction(
      'Выйти из аккаунта?',
      'Потребуется снова войти с email и паролем.',
      'Выйти',
      () => void logout()
    );
  };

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

      {SECTIONS.map((section) => (
        <View key={section.title} style={styles.section}>
          <Text style={styles.sectionTitle}>{section.title}</Text>
          <View style={styles.sectionCard}>
            {section.items.map((item, idx) => (
              <TouchableOpacity
                key={item.screen}
                style={[styles.menuItem, idx > 0 && styles.menuItemBorder]}
                onPress={() => navigation.navigate(item.screen)}
                activeOpacity={0.7}
              >
                <Text style={styles.menuLabel}>{item.label}</Text>
                <Text style={styles.menuArrow}>{'>'}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      ))}

      <View style={styles.logoutWrap}>
        <Button title="Выйти" variant="secondary" onPress={handleLogout} />
      </View>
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
    marginBottom: theme.spacing.s,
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
  section: {
    marginTop: theme.spacing.s,
  },
  sectionTitle: {
    fontSize: theme.fontSize.s,
    color: theme.colors.textLight,
    textTransform: 'uppercase',
    marginBottom: theme.spacing.xs,
    marginLeft: theme.spacing.xs,
  },
  sectionCard: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.radius.m,
    overflow: 'hidden',
  },
  menuItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.m,
    paddingVertical: theme.spacing.m - 2,
  },
  menuItemBorder: {
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
  menuLabel: {
    fontSize: theme.fontSize.m,
    color: theme.colors.text,
  },
  menuArrow: {
    fontSize: theme.fontSize.l,
    color: theme.colors.textLight,
  },
  logoutWrap: {
    marginTop: theme.spacing.l,
    marginBottom: theme.spacing.l,
  },
});
