import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';

import { theme } from '../constants/theme';
import { MenuButton } from './MenuButton';

import { DiaryScreen } from '../screens/Diary/DiaryScreen';
import { AddToDiaryScreen } from '../screens/Diary/AddToDiaryScreen';
import { HistoryScreen } from '../screens/Diary/HistoryScreen';
import { SearchScreen } from '../screens/Search/SearchScreen';

import { PlanScreen } from '../screens/Plan/PlanScreen';
import { PlanSettingsScreen } from '../screens/Plan/PlanSettingsScreen';
import { EditPlanScreen } from '../screens/Plan/EditPlanScreen';
import { ReplaceMealScreen } from '../screens/Plan/ReplaceMealScreen';

import { CalculatorScreen } from '../screens/Calculator/CalculatorScreen';
import { NormsScreen } from '../screens/Calculator/NormsScreen';
import { ManualNormsEditScreen } from '../screens/Calculator/ManualNormsEditScreen';

import { ProfileScreen } from '../screens/Profile/ProfileScreen';
import { EditProfileScreen } from '../screens/Profile/EditProfileScreen';
import { EducationScreen } from '../screens/Profile/EducationScreen';

import { AddProductScreen } from '../screens/Products/AddProductScreen';
import { ScannerScreen } from '../screens/Products/ScannerScreen';

import { MyRecipesScreen } from '../screens/Recipes/MyRecipesScreen';
import { CreateRecipeScreen } from '../screens/Recipes/CreateRecipeScreen';
import { RecipeDetailsScreen } from '../screens/Recipes/RecipeDetailsScreen';

const Stack = createStackNavigator();

const rootHeaderOptions = {
  headerLeft: () => <MenuButton />,
};

export const MainStack = () => (
  <Stack.Navigator
    initialRouteName="Diary"
    screenOptions={{
      headerStyle: { backgroundColor: theme.colors.card },
      headerTintColor: theme.colors.primary,
      headerTitleStyle: { color: theme.colors.text, fontWeight: '600' },
    }}
  >
    <Stack.Screen name="Diary" component={DiaryScreen} options={{ title: 'Дневник', ...rootHeaderOptions }} />
    <Stack.Screen name="Plan" component={PlanScreen} options={{ title: 'План питания', ...rootHeaderOptions }} />
    <Stack.Screen name="Search" component={SearchScreen} options={{ title: 'Поиск', ...rootHeaderOptions }} />
    <Stack.Screen name="Calculator" component={CalculatorScreen} options={{ title: 'Калькулятор КБЖУ', ...rootHeaderOptions }} />
    <Stack.Screen name="Norms" component={NormsScreen} options={{ title: 'Мои нормы', ...rootHeaderOptions }} />
    <Stack.Screen name="Profile" component={ProfileScreen} options={{ title: 'Профиль', ...rootHeaderOptions }} />
    <Stack.Screen name="Education" component={EducationScreen} options={{ title: 'Обучение', ...rootHeaderOptions }} />
    <Stack.Screen name="MyRecipes" component={MyRecipesScreen} options={{ title: 'Мои рецепты', ...rootHeaderOptions }} />

    <Stack.Screen name="AddToDiary" component={AddToDiaryScreen} options={{ title: 'Добавить в дневник' }} />
    <Stack.Screen name="History" component={HistoryScreen} options={{ title: 'История' }} />
    <Stack.Screen name="PlanSettings" component={PlanSettingsScreen} options={{ title: 'Настройки' }} />
    <Stack.Screen name="EditPlan" component={EditPlanScreen} options={{ title: 'Редактировать план' }} />
    <Stack.Screen name="ReplaceMeal" component={ReplaceMealScreen} options={{ title: 'Заменить блюдо' }} />
    <Stack.Screen name="ManualNorms" component={ManualNormsEditScreen} options={{ title: 'Корректировка' }} />
    <Stack.Screen name="EditProfile" component={EditProfileScreen} options={{ title: 'Редактировать профиль' }} />
    <Stack.Screen name="AddProduct" component={AddProductScreen} options={{ title: 'Новый продукт' }} />
    <Stack.Screen name="Scanner" component={ScannerScreen} options={{ title: 'Сканер' }} />
    <Stack.Screen name="CreateRecipe" component={CreateRecipeScreen} options={{ title: 'Новый рецепт' }} />
    <Stack.Screen name="RecipeDetails" component={RecipeDetailsScreen} options={{ title: 'Рецепт' }} />
  </Stack.Navigator>
);
