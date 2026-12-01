import React from 'react';
import { ScrollView, Text, StyleSheet, View } from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';

import { useRecipeVM } from '../../viewmodels/useRecipeVM';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { theme } from '../../constants/theme';

export const MyRecipesScreen = () => {
  const navigation = useNavigation<any>();
  const myRecipes = useRecipeVM((s) => s.myRecipes);
  const loadMyRecipes = useRecipeVM((s) => s.loadMyRecipes);

  useFocusEffect(
    React.useCallback(() => {
      void loadMyRecipes();
    }, [loadMyRecipes])
  );

  return (
    <ScrollView style={styles.container}>
      <Button
        title="+ Создать рецепт"
        onPress={() => navigation.navigate('CreateRecipe')}
      />

      <Text style={styles.sectionLabel}>Мои рецепты ({myRecipes.length})</Text>

      {myRecipes.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyText}>Пока нет рецептов</Text>
          <Text style={styles.emptyHint}>
            Создайте первый рецепт по кнопке выше
          </Text>
        </View>
      ) : (
        myRecipes.map((r) => (
          <Card
            key={r.id}
            title={r.name}
            subtitle={r.isPublished ? 'Опубликован' : undefined}
            calories={r.calories}
            protein={r.protein}
            fat={r.fat}
            carbs={r.carbs}
            onPress={() => navigation.navigate('RecipeDetails', { recipe: r })}
          />
        ))
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: theme.spacing.m,
    backgroundColor: theme.colors.bg,
  },
  sectionLabel: {
    fontSize: theme.fontSize.s,
    color: theme.colors.textLight,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginTop: theme.spacing.m,
    marginBottom: theme.spacing.s,
  },
  empty: {
    alignItems: 'center',
    marginTop: theme.spacing.xl,
  },
  emptyText: {
    fontSize: theme.fontSize.m,
    color: theme.colors.textMuted,
    marginBottom: theme.spacing.s,
  },
  emptyHint: {
    fontSize: theme.fontSize.s,
    color: theme.colors.textLight,
    textAlign: 'center',
  },
});
