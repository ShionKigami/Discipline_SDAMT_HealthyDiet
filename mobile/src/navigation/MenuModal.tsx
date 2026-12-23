import React from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Pressable,
  ScrollView,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { theme } from '../constants/theme';
import { useAuthVM } from '../viewmodels/useAuthVM';
import { OFFLINE_MODE } from '../services/api/client';

interface MenuItem {
  label: string;
  route: string;
  hint?: string;
}

const SECTIONS: Array<{ title: string; items: MenuItem[] }> = [
  {
    title: 'Основное',
    items: [
      { label: 'Дневник', route: 'Diary', hint: 'Калории и приёмы пищи' },
      { label: 'План питания', route: 'Plan', hint: 'Меню на неделю' },
      { label: 'Поиск', route: 'Search', hint: 'Продукты и рецепты' },
    ],
  },
  {
    title: 'Расчёты',
    items: [
      { label: 'Калькулятор КБЖУ', route: 'Calculator' },
      { label: 'Мои нормы', route: 'Norms' },
    ],
  },
  {
    title: 'Продукты и рецепты',
    items: [
      { label: 'Мои рецепты', route: 'MyRecipes' },
      { label: 'Создать рецепт', route: 'CreateRecipe' },
      { label: 'Добавить продукт', route: 'AddProduct' },
      { label: 'Сканер штрих-кода', route: 'Scanner' },
    ],
  },
  {
    title: 'Прочее',
    items: [
      { label: 'Обучение', route: 'Education' },
      { label: 'Профиль', route: 'Profile' },
    ],
  },
];

interface Props {
  visible: boolean;
  onClose: () => void;
}

export const MenuModal: React.FC<Props> = ({ visible, onClose }) => {
  const navigation = useNavigation<any>();
  const insets = useSafeAreaInsets();
  const user = useAuthVM((s) => s.user);

  const go = (route: string) => {
    onClose();
    navigation.reset({ index: 0, routes: [{ name: route }] });
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <Pressable style={styles.backdrop} onPress={onClose} accessibilityLabel="Закрыть меню" />
        <View
          style={[
            styles.panel,
            { paddingTop: insets.top + theme.spacing.m, paddingBottom: insets.bottom + theme.spacing.m },
          ]}
        >
          <View style={styles.header}>
            <Text style={styles.brand}>Smart Nutrition</Text>
            <Text style={styles.email} numberOfLines={1}>
              {user?.email ?? 'Гость'}
            </Text>
          </View>

          <ScrollView contentContainerStyle={styles.scroll}>
            {SECTIONS.map((section) => (
              <View key={section.title} style={styles.section}>
                <Text style={styles.sectionTitle}>{section.title}</Text>
                {section.items.map((item) => (
                  <TouchableOpacity
                    key={item.route}
                    style={styles.item}
                    onPress={() => go(item.route)}
                    activeOpacity={0.7}
                    accessibilityRole="button"
                    accessibilityLabel={item.label}
                  >
                    <View style={styles.itemText}>
                      <Text style={styles.itemLabel}>{item.label}</Text>
                      {item.hint ? <Text style={styles.itemHint}>{item.hint}</Text> : null}
                    </View>
                    <Text style={styles.arrow}>{'>'}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            ))}
          </ScrollView>

          <Text style={styles.mode}>{OFFLINE_MODE ? 'Офлайн-режим' : 'Онлайн-режим'}</Text>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    flexDirection: 'row',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.45)',
  },
  panel: {
    width: 290,
    maxWidth: '82%',
    backgroundColor: theme.colors.card,
    paddingHorizontal: theme.spacing.m,
  },
  header: {
    paddingBottom: theme.spacing.m,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
    marginBottom: theme.spacing.s,
  },
  brand: {
    fontSize: theme.fontSize.xl,
    fontWeight: '700',
    color: theme.colors.primary,
  },
  email: {
    fontSize: theme.fontSize.s,
    color: theme.colors.textMuted,
    marginTop: 2,
  },
  scroll: {
    paddingBottom: theme.spacing.m,
  },
  section: {
    marginTop: theme.spacing.s,
  },
  sectionTitle: {
    fontSize: theme.fontSize.s,
    color: theme.colors.textLight,
    textTransform: 'uppercase',
    marginBottom: theme.spacing.xs,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: theme.spacing.s + 2,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  itemText: {
    flex: 1,
  },
  itemLabel: {
    fontSize: theme.fontSize.m,
    fontWeight: '500',
    color: theme.colors.text,
  },
  itemHint: {
    fontSize: theme.fontSize.s,
    color: theme.colors.textLight,
    marginTop: 1,
  },
  arrow: {
    fontSize: theme.fontSize.l,
    color: theme.colors.textLight,
    marginLeft: theme.spacing.s,
  },
  mode: {
    fontSize: theme.fontSize.s,
    color: theme.colors.textLight,
    textAlign: 'center',
    paddingTop: theme.spacing.s,
  },
});
