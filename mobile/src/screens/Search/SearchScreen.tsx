import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';

import { useSearchVM, SearchTab } from '../../viewmodels/useSearchVM';
import { Card } from '../../components/ui/Card';
import { FiltersModal } from './FiltersModal';
import { theme } from '../../constants/theme';

export const SearchScreen = () => {
  const navigation = useNavigation<any>();
  const query = useSearchVM((s) => s.query);
  const tab = useSearchVM((s) => s.tab);
  const productResults = useSearchVM((s) => s.productResults);
  const recipeResults = useSearchVM((s) => s.recipeResults);
  const isLoading = useSearchVM((s) => s.isLoading);
  const minCalories = useSearchVM((s) => s.minCalories);
  const maxCalories = useSearchVM((s) => s.maxCalories);
  const setQuery = useSearchVM((s) => s.setQuery);
  const setTab = useSearchVM((s) => s.setTab);
  const search = useSearchVM((s) => s.search);

  const [filtersVisible, setFiltersVisible] = useState(false);

  const handleQuery = async (text: string) => {
    setQuery(text);
    if (text.trim().length >= 2) {
      await search();
    }
  };

  const handleTab = async (next: SearchTab) => {
    setTab(next);
    if (query.trim().length >= 2) {
      await search();
    }
  };

  const results = tab === 'products' ? productResults : recipeResults;
  const hasFilters = minCalories !== null || maxCalories !== null;

  return (
    <View style={styles.container}>
      <TextInput
        style={styles.input}
        placeholder="Поиск по названию..."
        value={query}
        onChangeText={handleQuery}
        placeholderTextColor={theme.colors.textLight}
      />

      <View style={styles.tabsRow}>
        <TouchableOpacity
          style={[styles.tab, tab === 'products' && styles.tabActive]}
          onPress={() => handleTab('products')}
        >
          <Text style={tab === 'products' ? styles.tabTextActive : styles.tabText}>
            Продукты
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, tab === 'recipes' && styles.tabActive]}
          onPress={() => handleTab('recipes')}
        >
          <Text style={tab === 'recipes' ? styles.tabTextActive : styles.tabText}>
            Рецепты
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.filterBtn, hasFilters && styles.filterBtnActive]}
          onPress={() => setFiltersVisible(true)}
        >
          <Text style={styles.filterText}>Фильтры{hasFilters ? ' *' : ''}</Text>
        </TouchableOpacity>
      </View>

      {isLoading && <Text style={styles.infoText}>Поиск...</Text>}

      <ScrollView style={styles.results}>
        {results.map((item: any) => (
          <Card
            key={item.id}
            title={item.name}
            subtitle={item.brand || undefined}
            calories={item.calories}
            protein={item.protein}
            fat={item.fat}
            carbs={item.carbs}
            onPress={() => {
              if (tab === 'products') {
                navigation.navigate('AddToDiary', { product: item });
              } else {
                navigation.navigate('AddToDiary', { recipe: item });
              }
            }}
          />
        ))}

        {!isLoading && query.trim().length >= 2 && results.length === 0 && (
          <Text style={styles.emptyText}>Ничего не найдено</Text>
        )}
        {query.trim().length < 2 && (
          <Text style={styles.emptyText}>Введите минимум 2 символа</Text>
        )}
      </ScrollView>

      <FiltersModal
        visible={filtersVisible}
        onClose={() => setFiltersVisible(false)}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: theme.spacing.m,
    backgroundColor: theme.colors.bg,
  },
  input: {
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.s,
    paddingHorizontal: theme.spacing.m,
    paddingVertical: theme.spacing.s + 4,
    fontSize: theme.fontSize.l,
    color: theme.colors.text,
    backgroundColor: theme.colors.card,
    marginBottom: theme.spacing.s,
  },
  tabsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.m,
  },
  tab: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: theme.radius.l,
    backgroundColor: theme.colors.border,
    marginRight: theme.spacing.s,
  },
  tabActive: {
    backgroundColor: theme.colors.primaryLight,
  },
  tabText: {
    fontSize: theme.fontSize.m,
    color: theme.colors.text,
  },
  tabTextActive: {
    fontSize: theme.fontSize.m,
    color: theme.colors.primary,
    fontWeight: '600',
  },
  filterBtn: {
    marginLeft: 'auto',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: theme.radius.s,
    backgroundColor: theme.colors.border,
  },
  filterBtnActive: {
    backgroundColor: theme.colors.primaryBg,
  },
  filterText: {
    fontSize: theme.fontSize.m,
    color: theme.colors.primary,
    fontWeight: '600',
  },
  results: {
    flex: 1,
  },
  infoText: {
    fontSize: theme.fontSize.m,
    color: theme.colors.textMuted,
    marginBottom: theme.spacing.s,
  },
  emptyText: {
    fontSize: theme.fontSize.m,
    color: theme.colors.textMuted,
    textAlign: 'center',
    marginTop: theme.spacing.l,
  },
});
