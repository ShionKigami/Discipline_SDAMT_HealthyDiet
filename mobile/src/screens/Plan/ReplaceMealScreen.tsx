import React, { useEffect, useState } from 'react';
import { ScrollView, Text, StyleSheet, View, Alert } from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';

import { database } from '../../database';
import { RecipeModel } from '../../database/models/RecipeModel';
import { usePlanVM } from '../../viewmodels/usePlanVM';
import { useCalculatorVM } from '../../viewmodels/useCalculatorVM';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import {
  recipeMatchesRestrictions,
  restrictionsFromExtra,
} from '../../constants/dietaryRestrictions';
import { theme } from '../../constants/theme';

export const ReplaceMealScreen = () => {
  const route = useRoute<any>();
  const navigation = useNavigation<any>();
  const dayIndex: number = route.params?.dayIndex;
  const mealIndex: number = route.params?.mealIndex;

  const replaceMeal = usePlanVM((s) => s.replaceMeal);
  const exclusions = usePlanVM((s) => s.exclusions);
  const extra = useCalculatorVM((s) => s.extra);

  const [recipes, setRecipes] = useState<RecipeModel[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      const collection = database.get<RecipeModel>('recipes');
      const all = await collection.query().fetch();
      const restrictions = restrictionsFromExtra(extra);
      const keywords = exclusions.map((e) => e.toLowerCase()).filter(Boolean);
      setRecipes(
        all.filter((r) => {
          if (!recipeMatchesRestrictions(r, restrictions)) return false;
          if (keywords.length === 0) return true;
          const haystack = (
            r.name +
            ' ' +
            (r.ingredients ?? []).map((i) => i.name).join(' ')
          ).toLowerCase();
          return !keywords.some((k) => haystack.includes(k));
        })
      );
    };
    void load();
  }, [extra, exclusions]);

  const handleReplace = () => {
    const chosen = recipes.find((r) => r.id === selectedId);
    if (!chosen) {
      Alert.alert('Внимание', 'Выберите блюдо');
      return;
    }
    replaceMeal(dayIndex, mealIndex, chosen);
    navigation.goBack();
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.hint}>Выберите альтернативное блюдо:</Text>

      {recipes.map((r) => (
        <Card
          key={r.id}
          title={r.name}
          calories={r.calories}
          protein={r.protein}
          fat={r.fat}
          carbs={r.carbs}
          selected={selectedId === r.id}
          onPress={() => setSelectedId(r.id)}
        />
      ))}

      {recipes.length === 0 && (
        <View style={styles.empty}>
          <Text style={styles.emptyText}>
            В базе нет рецептов. Создайте рецепт в профиле.
          </Text>
        </View>
      )}

      <Button title="Заменить" onPress={handleReplace} />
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
    marginBottom: theme.spacing.m,
  },
  empty: {
    padding: theme.spacing.l,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: theme.fontSize.m,
    color: theme.colors.textMuted,
    textAlign: 'center',
  },
});
