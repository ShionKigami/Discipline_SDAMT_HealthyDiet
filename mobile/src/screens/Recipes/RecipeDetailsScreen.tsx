import React from 'react';
import { ScrollView, Text, StyleSheet, View } from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';

import { Button } from '../../components/ui/Button';
import { theme } from '../../constants/theme';
import { RecipeIngredientRow } from '../../database/models/RecipeModel';

export const RecipeDetailsScreen = () => {
  const route = useRoute<any>();
  const navigation = useNavigation<any>();
  const recipe = route.params?.recipe;

  if (!recipe) {
    return (
      <View style={styles.center}>
        <Text>Рецепт не найден</Text>
      </View>
    );
  }

  const ingredients: RecipeIngredientRow[] = recipe.ingredients ?? [];

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>{recipe.name}</Text>

      <View style={styles.macrosRow}>
        <View style={styles.macroBox}>
          <Text style={styles.macroValue}>{Math.round(recipe.calories)}</Text>
          <Text style={styles.macroLabel}>ккал/100г</Text>
        </View>
        <View style={styles.macroBox}>
          <Text style={styles.macroValue}>{Math.round(recipe.protein)}</Text>
          <Text style={styles.macroLabel}>белки</Text>
        </View>
        <View style={styles.macroBox}>
          <Text style={styles.macroValue}>{Math.round(recipe.fat)}</Text>
          <Text style={styles.macroLabel}>жиры</Text>
        </View>
        <View style={styles.macroBox}>
          <Text style={styles.macroValue}>{Math.round(recipe.carbs)}</Text>
          <Text style={styles.macroLabel}>углеводы</Text>
        </View>
      </View>

      <Text style={styles.sectionLabel}>Ингредиенты</Text>
      {ingredients.map((ing, idx) => (
        <Text key={idx} style={styles.ingredient}>
          {ing.name} — {ing.weight} г
        </Text>
      ))}

      {recipe.steps ? (
        <>
          <Text style={styles.sectionLabel}>Приготовление</Text>
          <Text style={styles.steps}>{recipe.steps}</Text>
        </>
      ) : null}

      <Text style={styles.sectionLabel}>Выход</Text>
      <Text style={styles.ingredient}>{recipe.totalWeight} г</Text>

      <Button
        title="Добавить в дневник"
        onPress={() => navigation.navigate('AddToDiary', { recipe })}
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
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: theme.fontSize.xxl,
    fontWeight: '700',
    color: theme.colors.text,
    marginBottom: theme.spacing.m,
  },
  macrosRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.m,
  },
  macroBox: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: theme.colors.card,
    padding: theme.spacing.s,
    borderRadius: theme.radius.s,
    marginHorizontal: 2,
  },
  macroValue: {
    fontSize: theme.fontSize.l,
    fontWeight: '700',
    color: theme.colors.primary,
  },
  macroLabel: {
    fontSize: 10,
    color: theme.colors.textMuted,
    marginTop: 2,
  },
  sectionLabel: {
    fontSize: theme.fontSize.s,
    color: theme.colors.textLight,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginTop: theme.spacing.m,
    marginBottom: theme.spacing.s,
  },
  ingredient: {
    fontSize: theme.fontSize.m,
    color: theme.colors.text,
    paddingVertical: 4,
  },
  steps: {
    fontSize: theme.fontSize.m,
    lineHeight: 22,
    color: theme.colors.text,
  },
});
