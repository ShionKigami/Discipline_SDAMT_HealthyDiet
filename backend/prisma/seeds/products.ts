export interface FoodSeed {
  name: string;
  calories: number;
  protein: number;
  fat: number;
  carbs: number;
  fiber?: number;
  brand?: string;
}

export const SEED_PRODUCTS: FoodSeed[] = [
  // Крупы и злаки (10)
  { name: 'Гречка варёная', calories: 110, protein: 4, fat: 1.1, carbs: 20, fiber: 2.7 },
  { name: 'Рис белый варёный', calories: 116, protein: 2.2, fat: 0.5, carbs: 25, fiber: 0.4 },
  { name: 'Овсянка варёная', calories: 88, protein: 3, fat: 1.7, carbs: 15, fiber: 1.7 },
  { name: 'Киноа варёная', calories: 120, protein: 4.4, fat: 1.9, carbs: 21, fiber: 2.8 },
  { name: 'Булгур варёный', calories: 83, protein: 3.1, fat: 0.2, carbs: 19, fiber: 4.5 },
  { name: 'Перловка варёная', calories: 123, protein: 2.3, fat: 0.4, carbs: 28, fiber: 3.8 },
  { name: 'Кукуруза варёная', calories: 96, protein: 3.4, fat: 1.5, carbs: 21, fiber: 2.4 },
  { name: 'Пшено варёное', calories: 90, protein: 3, fat: 0.7, carbs: 17, fiber: 1.3 },
  { name: 'Макароны варёные', calories: 131, protein: 5, fat: 1.1, carbs: 25, fiber: 1.8 },
  { name: 'Манка варёная', calories: 80, protein: 2.5, fat: 0.2, carbs: 16, fiber: 0.5 },

  // Мясо и птица (10)
  { name: 'Куриная грудка', calories: 165, protein: 31, fat: 3.6, carbs: 0, fiber: 0 },
  { name: 'Куриное бедро', calories: 209, protein: 19, fat: 14, carbs: 0, fiber: 0 },
  { name: 'Индейка филе', calories: 104, protein: 17.3, fat: 1.5, carbs: 0, fiber: 0 },
  { name: 'Говядина', calories: 187, protein: 18.6, fat: 12.4, carbs: 0, fiber: 0 },
  { name: 'Свинина', calories: 263, protein: 17, fat: 21, carbs: 0, fiber: 0 },
  { name: 'Баранина', calories: 203, protein: 16, fat: 15, carbs: 0, fiber: 0 },
  { name: 'Кролик', calories: 173, protein: 21, fat: 9, carbs: 0, fiber: 0 },
  { name: 'Печень куриная', calories: 140, protein: 19, fat: 6, carbs: 0, fiber: 0 },
  { name: 'Фарш говяжий', calories: 254, protein: 17, fat: 20, carbs: 0, fiber: 0 },
  { name: 'Бекон', calories: 541, protein: 37, fat: 42, carbs: 0, fiber: 0 },

  // Рыба и морепродукты (10)
  { name: 'Лосось', calories: 208, protein: 20, fat: 13, carbs: 0, fiber: 0 },
  { name: 'Тунец', calories: 96, protein: 23, fat: 1, carbs: 0, fiber: 0 },
  { name: 'Треска', calories: 82, protein: 17.8, fat: 0.7, carbs: 0, fiber: 0 },
  { name: 'Минтай', calories: 72, protein: 16, fat: 0.9, carbs: 0, fiber: 0 },
  { name: 'Скумбрия', calories: 191, protein: 18, fat: 13, carbs: 0, fiber: 0 },
  { name: 'Сельдь', calories: 217, protein: 17, fat: 15.5, carbs: 0, fiber: 0 },
  { name: 'Креветки', calories: 99, protein: 24, fat: 0.3, carbs: 0.2, fiber: 0 },
  { name: 'Кальмар', calories: 92, protein: 15.6, fat: 1.4, carbs: 2, fiber: 0 },
  { name: 'Мидии', calories: 77, protein: 11.5, fat: 2, carbs: 3, fiber: 0 },
  { name: 'Икра красная', calories: 250, protein: 32, fat: 15, carbs: 0, fiber: 0 },

  // Овощи (15)
  { name: 'Помидор', calories: 20, protein: 0.9, fat: 0.2, carbs: 3.9, fiber: 1.2 },
  { name: 'Огурец', calories: 15, protein: 0.7, fat: 0.1, carbs: 3.6, fiber: 0.5 },
  { name: 'Перец болгарский', calories: 27, protein: 1.3, fat: 0.1, carbs: 5.3, fiber: 1.4 },
  { name: 'Капуста белокочанная', calories: 25, protein: 1.8, fat: 0.1, carbs: 4.7, fiber: 2 },
  { name: 'Брокколи', calories: 34, protein: 2.8, fat: 0.4, carbs: 7, fiber: 2.6 },
  { name: 'Цветная капуста', calories: 25, protein: 1.9, fat: 0.3, carbs: 5, fiber: 1.8 },
  { name: 'Морковь', calories: 41, protein: 0.9, fat: 0.2, carbs: 9.6, fiber: 2.8 },
  { name: 'Лук репчатый', calories: 40, protein: 1.1, fat: 0.1, carbs: 9.3, fiber: 1.7 },
  { name: 'Чеснок', calories: 149, protein: 6.5, fat: 0.5, carbs: 33, fiber: 1.5 },
  { name: 'Кабачок', calories: 17, protein: 1.2, fat: 0.3, carbs: 3.1, fiber: 1 },
  { name: 'Баклажан', calories: 25, protein: 1, fat: 0.2, carbs: 5.8, fiber: 3 },
  { name: 'Тыква', calories: 26, protein: 1, fat: 0.1, carbs: 6.5, fiber: 0.5 },
  { name: 'Свёкла', calories: 43, protein: 1.6, fat: 0.2, carbs: 9.6, fiber: 2.8 },
  { name: 'Редис', calories: 16, protein: 0.7, fat: 0.1, carbs: 3.4, fiber: 1.6 },
  { name: 'Шпинат', calories: 23, protein: 2.9, fat: 0.4, carbs: 2, fiber: 2.2 },

  // Фрукты и ягоды (12)
  { name: 'Яблоко', calories: 52, protein: 0.3, fat: 0.2, carbs: 14, fiber: 2.4 },
  { name: 'Банан', calories: 89, protein: 1.1, fat: 0.3, carbs: 23, fiber: 2.6 },
  { name: 'Апельсин', calories: 47, protein: 0.9, fat: 0.1, carbs: 12, fiber: 2.4 },
  { name: 'Груша', calories: 57, protein: 0.4, fat: 0.1, carbs: 15, fiber: 3.1 },
  { name: 'Киви', calories: 61, protein: 1.1, fat: 0.5, carbs: 15, fiber: 3 },
  { name: 'Виноград', calories: 69, protein: 0.6, fat: 0.2, carbs: 18, fiber: 0.9 },
  { name: 'Клубника', calories: 33, protein: 0.7, fat: 0.3, carbs: 8, fiber: 2 },
  { name: 'Малина', calories: 52, protein: 1.2, fat: 0.7, carbs: 12, fiber: 6.5 },
  { name: 'Черника', calories: 57, protein: 0.7, fat: 0.3, carbs: 14, fiber: 2.4 },
  { name: 'Арбуз', calories: 30, protein: 0.6, fat: 0.2, carbs: 8, fiber: 0.4 },
  { name: 'Дыня', calories: 34, protein: 0.8, fat: 0.2, carbs: 8, fiber: 0.9 },
  { name: 'Лимон', calories: 29, protein: 1.1, fat: 0.3, carbs: 9, fiber: 2.8 },

  // Молочные продукты (10)
  { name: 'Молоко 2.5%', calories: 52, protein: 2.8, fat: 2.5, carbs: 4.7, fiber: 0 },
  { name: 'Кефир 1%', calories: 40, protein: 3, fat: 1, carbs: 4, fiber: 0 },
  { name: 'Творог 5%', calories: 121, protein: 17, fat: 5, carbs: 3, fiber: 0 },
  { name: 'Творог 0%', calories: 78, protein: 18, fat: 0.3, carbs: 1.5, fiber: 0 },
  { name: 'Йогурт натуральный', calories: 60, protein: 4, fat: 3, carbs: 5, fiber: 0 },
  { name: 'Сметана 15%', calories: 158, protein: 2.6, fat: 15, carbs: 3.6, fiber: 0 },
  { name: 'Сыр твёрдый', calories: 364, protein: 24, fat: 30, carbs: 0, fiber: 0 },
  { name: 'Сыр моцарелла', calories: 280, protein: 18, fat: 22, carbs: 2, fiber: 0 },
  { name: 'Масло сливочное', calories: 717, protein: 0.8, fat: 82, carbs: 0.8, fiber: 0 },
  { name: 'Сливки 20%', calories: 205, protein: 2.5, fat: 20, carbs: 3.5, fiber: 0 },

  // Яйца (2)
  { name: 'Яйцо куриное', calories: 155, protein: 13, fat: 11, carbs: 1.1, fiber: 0 },
  { name: 'Яйцо перепелиное', calories: 168, protein: 13, fat: 12, carbs: 0.5, fiber: 0 },

  // Орехи и семена (8)
  { name: 'Миндаль', calories: 579, protein: 21, fat: 50, carbs: 22, fiber: 12 },
  { name: 'Грецкий орех', calories: 654, protein: 15, fat: 65, carbs: 14, fiber: 6.7 },
  { name: 'Кешью', calories: 553, protein: 18, fat: 44, carbs: 30, fiber: 3.3 },
  { name: 'Фундук', calories: 628, protein: 15, fat: 61, carbs: 17, fiber: 9.7 },
  { name: 'Арахис', calories: 567, protein: 26, fat: 49, carbs: 16, fiber: 8.5 },
  { name: 'Семечки подсолнечника', calories: 584, protein: 21, fat: 51, carbs: 20, fiber: 8.6 },
  { name: 'Семечки тыквенные', calories: 559, protein: 30, fat: 49, carbs: 11, fiber: 6 },
  { name: 'Кунжут', calories: 573, protein: 17, fat: 50, carbs: 23, fiber: 11.8 },

  // Масла и жиры (5)
  { name: 'Масло оливковое', calories: 884, protein: 0, fat: 100, carbs: 0, fiber: 0 },
  { name: 'Масло подсолнечное', calories: 884, protein: 0, fat: 100, carbs: 0, fiber: 0 },
  { name: 'Масло кокосовое', calories: 862, protein: 0, fat: 100, carbs: 0, fiber: 0 },
  { name: 'Масло льняное', calories: 884, protein: 0, fat: 100, carbs: 0, fiber: 0 },
  { name: 'Авокадо', calories: 160, protein: 2, fat: 15, carbs: 9, fiber: 6.7 },

  // Бобовые (5)
  { name: 'Фасоль', calories: 127, protein: 8.7, fat: 0.5, carbs: 23, fiber: 6.4 },
  { name: 'Горох', calories: 81, protein: 5.4, fat: 0.2, carbs: 14, fiber: 5 },
  { name: 'Чечевица', calories: 116, protein: 9, fat: 0.4, carbs: 20, fiber: 8 },
  { name: 'Нут', calories: 164, protein: 8.9, fat: 2.6, carbs: 27, fiber: 7.6 },
  { name: 'Соя', calories: 147, protein: 12.9, fat: 6.8, carbs: 11.5, fiber: 5 },

  // Хлеб и выпечка (5)
  { name: 'Хлеб ржаной', calories: 210, protein: 6, fat: 1.5, carbs: 40, fiber: 6 },
  { name: 'Хлеб белый', calories: 265, protein: 8, fat: 3.2, carbs: 49, fiber: 2.7 },
  { name: 'Батон', calories: 262, protein: 7.5, fat: 2.9, carbs: 51, fiber: 2.5 },
  { name: 'Лаваш', calories: 275, protein: 9, fat: 1, carbs: 57, fiber: 2.3 },
  { name: 'Крекеры', calories: 439, protein: 9, fat: 14, carbs: 67, fiber: 2.5 },

  // Сладости (5)
  { name: 'Мёд', calories: 304, protein: 0.3, fat: 0, carbs: 82, fiber: 0 },
  { name: 'Сахар', calories: 387, protein: 0, fat: 0, carbs: 100, fiber: 0 },
  { name: 'Шоколад тёмный 70%', calories: 598, protein: 7.8, fat: 43, carbs: 46, fiber: 10 },
  { name: 'Шоколад молочный', calories: 535, protein: 7.7, fat: 30, carbs: 59, fiber: 3.4 },
  { name: 'Варенье', calories: 250, protein: 0.3, fat: 0, carbs: 63, fiber: 0.5 },

  // Напитки (3)
  { name: 'Кофе чёрный', calories: 1, protein: 0.2, fat: 0, carbs: 0, fiber: 0 },
  { name: 'Чай чёрный', calories: 1, protein: 0, fat: 0, carbs: 0.3, fiber: 0 },
  { name: 'Сок апельсиновый', calories: 45, protein: 0.7, fat: 0.2, carbs: 10, fiber: 0.2 },
];
