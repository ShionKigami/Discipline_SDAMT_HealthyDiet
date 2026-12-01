import React, { useEffect, useState } from 'react';
import {
  ScrollView,
  Text,
  StyleSheet,
  View,
  TouchableOpacity,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';

import { useRecipeVM } from '../../viewmodels/useRecipeVM';
import { database } from '../../database';
import { FoodModel } from '../../database/models/FoodModel';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { theme } from '../../constants/theme';
import { IRecipeIngredient } from '../../types';

export const CreateRecipeScreen = () => {
  const navigation = useNavigation<any>();
  const drafts = useRecipeVM((s) => s.drafts);
  const addIngredient = useRecipeVM((s) => s.addIngredient);
  const removeIngredient = useRecipeVM((s) => s.removeIngredient);
  const saveRecipe = useRecipeVM((s) => s.saveRecipe);
  const publishRecipe = useRecipeVM((s) => s.publishRecipe);
  const isSaving = useRecipeVM((s) => s.isSaving);
  const isPublishing = useRecipeVM((s) => s.isPublishing);

  const [name, setName] = useState('');
  const [steps, setSteps] = useState('');
  const [totalWeight, setTotalWeight] = useState('500');

  const [pickerOpen, setPickerOpen] = useState(false);
  const [products, setProducts] = useState<FoodModel[]>([]);
  const [pickerQuery, setPickerQuery] = useState('');
  const [selectedProduct, setSelectedProduct] = useState<FoodModel | null>(null);
  const [ingredientWeight, setIngredientWeight] = useState('100');

  useEffect(() => {
    const load = async () => {
      const collection = database.get<FoodModel>('products');
      const all = await collection.query().fetch();
      setProducts(all);
    };
    if (pickerOpen) void load();
  }, [pickerOpen]);

  const filteredProducts = products.filter((p) =>
    p.name.toLowerCase().includes(pickerQuery.toLowerCase())
  );

  const handlePickProduct = (product: FoodModel) => {
    setSelectedProduct(product);
    setIngredientWeight('100');
  };

  const handleAddIngredient = () => {
    if (!selectedProduct) return;
    const weight = Number(ingredientWeight);
    if (!weight || weight <= 0) return;

    const ing: IRecipeIngredient = {
      name: selectedProduct.name,
      weight,
      calories: selectedProduct.calories,
      protein: selectedProduct.protein,
      fat: selectedProduct.fat,
      carbs: selectedProduct.carbs,
    };
    addIngredient(ing);
    setSelectedProduct(null);
    setIngredientWeight('100');
    setPickerOpen(false);
  };

  const handleSave = async () => {
    const created = await saveRecipe(name, steps, Number(totalWeight));
    if (created) navigation.goBack();
  };

  const handlePublish = async () => {
    await publishRecipe(name, steps, Number(totalWeight));
    navigation.goBack();
  };

  return (
    <ScrollView style={styles.container}>
      <Input
        label="Название рецепта"
        value={name}
        onChangeText={setName}
        placeholder="например: Овсянка с бананом"
      />

      <Text style={styles.sectionLabel}>Ингредиенты ({drafts.length})</Text>
      {drafts.length === 0 ? (
        <Text style={styles.emptyText}>Пока нет ингредиентов</Text>
      ) : (
        drafts.map((d, idx) => (
          <View key={idx} style={styles.ingredientRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.ingredientName}>{d.name}</Text>
              <Text style={styles.ingredientInfo}>
                {d.weight} г · {Math.round(d.calories)} ккал / 100 г
              </Text>
            </View>
            <TouchableOpacity onPress={() => removeIngredient(idx)}>
              <Text style={styles.removeBtn}>x</Text>
            </TouchableOpacity>
          </View>
        ))
      )}

      {!pickerOpen ? (
        <Button
          title="+ Добавить ингредиент"
          variant="secondary"
          onPress={() => setPickerOpen(true)}
        />
      ) : (
        <View style={styles.picker}>
          <Text style={styles.pickerTitle}>Выберите продукт</Text>
          <Input
            label="Поиск"
            value={pickerQuery}
            onChangeText={setPickerQuery}
            placeholder="название..."
          />
          <ScrollView style={styles.pickerList}>
            {filteredProducts.map((p) => (
              <Card
                key={p.id}
                title={p.name}
                calories={p.calories}
                protein={p.protein}
                fat={p.fat}
                carbs={p.carbs}
                selected={selectedProduct?.id === p.id}
                onPress={() => handlePickProduct(p)}
              />
            ))}
          </ScrollView>

          {selectedProduct && (
            <View style={styles.weightRow}>
              <View style={{ flex: 1 }}>
                <Input
                  label={`Вес "${selectedProduct.name}", г`}
                  value={ingredientWeight}
                  onChangeText={setIngredientWeight}
                  keyboardType="numeric"
                />
              </View>
            </View>
          )}

          <Button
            title="Добавить в рецепт"
            onPress={handleAddIngredient}
            disabled={!selectedProduct}
          />
          <Button
            title="Отмена"
            variant="secondary"
            onPress={() => {
              setPickerOpen(false);
              setSelectedProduct(null);
            }}
          />
        </View>
      )}

      <Input
        label="Шаги приготовления (опционально)"
        value={steps}
        onChangeText={setSteps}
        multiline
        placeholder="1. Смешать ингредиенты..."
      />

      <Input
        label="Выход блюда после готовки, г"
        value={totalWeight}
        onChangeText={setTotalWeight}
        keyboardType="numeric"
      />

      <Button
        title={isSaving ? 'Сохранение...' : 'Сохранить в мои рецепты'}
        onPress={handleSave}
        isLoading={isSaving}
        disabled={!name.trim() || drafts.length === 0}
      />
      <Button
        title={isPublishing ? 'Публикация...' : 'Опубликовать в общую базу'}
        variant="secondary"
        onPress={handlePublish}
        isLoading={isPublishing}
        disabled={!name.trim() || drafts.length === 0}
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
  sectionLabel: {
    fontSize: theme.fontSize.s,
    color: theme.colors.textLight,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginTop: theme.spacing.m,
    marginBottom: theme.spacing.s,
  },
  emptyText: {
    fontSize: theme.fontSize.m,
    color: theme.colors.textLight,
    fontStyle: 'italic',
    marginBottom: theme.spacing.s,
  },
  ingredientRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.card,
    padding: theme.spacing.s + 4,
    borderRadius: theme.radius.s,
    marginBottom: theme.spacing.xs,
  },
  ingredientName: {
    fontSize: theme.fontSize.m,
    fontWeight: '500',
    color: theme.colors.text,
  },
  ingredientInfo: {
    fontSize: theme.fontSize.s,
    color: theme.colors.textMuted,
    marginTop: 2,
  },
  removeBtn: {
    color: theme.colors.error,
    fontSize: theme.fontSize.xl,
    fontWeight: '700',
    paddingHorizontal: theme.spacing.s,
  },
  picker: {
    backgroundColor: theme.colors.card,
    padding: theme.spacing.m,
    borderRadius: theme.radius.m,
    marginVertical: theme.spacing.s,
  },
  pickerTitle: {
    fontSize: theme.fontSize.l,
    fontWeight: '600',
    marginBottom: theme.spacing.s,
  },
  pickerList: {
    maxHeight: 300,
    marginBottom: theme.spacing.s,
  },
  weightRow: {
    marginTop: theme.spacing.s,
  },
});
