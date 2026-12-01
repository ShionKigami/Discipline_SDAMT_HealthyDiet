import { database } from './index';
import { FoodModel } from './models/FoodModel';

const SEED_PRODUCTS = [
  { name: 'Яблоко', calories: 52, protein: 0.3, fat: 0.2, carbs: 14, fiber: 2.4 },
  { name: 'Банан', calories: 89, protein: 1.1, fat: 0.3, carbs: 23, fiber: 2.6 },
  { name: 'Куриная грудка', calories: 165, protein: 31, fat: 3.6, carbs: 0, fiber: 0 },
  { name: 'Гречка варёная', calories: 110, protein: 4, fat: 1.1, carbs: 20, fiber: 2.7 },
  { name: 'Овсянка варёная', calories: 88, protein: 3, fat: 1.7, carbs: 15, fiber: 1.7 },
  { name: 'Яйцо куриное', calories: 155, protein: 13, fat: 11, carbs: 1.1, fiber: 0 },
  { name: 'Творог 5%', calories: 121, protein: 17, fat: 5, carbs: 3, fiber: 0 },
  { name: 'Молоко 2.5%', calories: 52, protein: 2.8, fat: 2.5, carbs: 4.7, fiber: 0 },
  { name: 'Хлеб ржаной', calories: 210, protein: 6, fat: 1.5, carbs: 40, fiber: 6 },
  { name: 'Лосось', calories: 208, protein: 20, fat: 13, carbs: 0, fiber: 0 },
  { name: 'Картофель варёный', calories: 87, protein: 2, fat: 0.1, carbs: 20, fiber: 1.8 },
  { name: 'Помидор', calories: 20, protein: 0.9, fat: 0.2, carbs: 3.9, fiber: 1.2 },
  { name: 'Огурец', calories: 15, protein: 0.7, fat: 0.1, carbs: 3.6, fiber: 0.5 },
  { name: 'Масло оливковое', calories: 884, protein: 0, fat: 100, carbs: 0, fiber: 0 },
  { name: 'Миндаль', calories: 579, protein: 21, fat: 50, carbs: 22, fiber: 12 },
  { name: 'Киноа варёная', calories: 120, protein: 4.4, fat: 1.9, carbs: 21, fiber: 2.8 },
  { name: 'Сыр твёрдый', calories: 350, protein: 25, fat: 27, carbs: 2, fiber: 0 },
  { name: 'Брокколи', calories: 34, protein: 2.8, fat: 0.4, carbs: 7, fiber: 2.6 },
  { name: 'Кефир 1%', calories: 40, protein: 3, fat: 1, carbs: 4, fiber: 0 },
  { name: 'Мёд', calories: 304, protein: 0.3, fat: 0, carbs: 82, fiber: 0 },
];

export const seedDatabase = async (): Promise<void> => {
  try {
    const collection = database.get<FoodModel>('products');
    const existing = await collection.query().fetch();
    if (existing.length > 0) return;

    await database.write(async () => {
      for (const p of SEED_PRODUCTS) {
        await collection.create((rec: any) => {
          rec.name = p.name;
          rec.calories = p.calories;
          rec.protein = p.protein;
          rec.fat = p.fat;
          rec.carbs = p.carbs;
          rec.fiber = p.fiber;
          rec.isGlobal = true;
          rec.createdAt = Date.now();
        });
      }
    });
    console.log('[seed] inserted ' + SEED_PRODUCTS.length + ' products');
  } catch (e) {
    console.warn('[seed] failed:', e);
  }
};
