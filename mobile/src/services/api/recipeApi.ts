import { apiClient, OFFLINE_MODE } from './client';
import { database } from '../../database';
import { RecipeModel, RecipeIngredientRow } from '../../database/models/RecipeModel';

export interface PublishRecipePayload {
  name: string;
  ingredients: RecipeIngredientRow[];
  steps?: string;
  totalWeight: number;
  calories: number;
  protein: number;
  fat: number;
  carbs: number;
}

export const recipeApi = {
  async publishRecipe(payload: PublishRecipePayload): Promise<{ id: string }> {
    if (OFFLINE_MODE) {
      const collection = database.get<RecipeModel>('recipes');
      let createdId = '';
      await database.write(async () => {
        const created = await collection.create((r: any) => {
          r.name = payload.name;
          r.ingredientsRaw = JSON.stringify(payload.ingredients);
          r.steps = payload.steps ?? '';
          r.totalWeight = payload.totalWeight;
          r.calories = payload.calories;
          r.protein = payload.protein;
          r.fat = payload.fat;
          r.carbs = payload.carbs;
          r.isPublished = true;
          r.authorId = undefined;
          r.createdAt = Date.now();
        });
        createdId = created.id;
      });
      return { id: createdId };
    }
    const { data } = await apiClient.post('/recipes/publish', payload);
    return data;
  },

  async searchPublicRecipes(
    query: string,
    filters?: { minCalories?: number; maxCalories?: number }
  ): Promise<RecipeModel[]> {
    if (OFFLINE_MODE) {
      const collection = database.get<RecipeModel>('recipes');
      const all = await collection.query().fetch();
      const q = query.trim().toLowerCase();
      return all.filter((r) => {
        const matchesPublished = !!r.isPublished;
        const matchesName = q === '' || r.name.toLowerCase().includes(q);
        const matchesMin = filters?.minCalories == null || r.calories >= filters.minCalories;
        const matchesMax = filters?.maxCalories == null || r.calories <= filters.maxCalories;
        return matchesPublished && matchesName && matchesMin && matchesMax;
      });
    }
    const { data } = await apiClient.get('/recipes/public/search', {
      params: { q: query, ...filters },
    });
    return data;
  },
};
