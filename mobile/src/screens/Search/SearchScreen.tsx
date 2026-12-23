import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';

import { useSearchVM, SearchTab, hasActiveFilters } from '../../viewmodels/useSearchVM';
import { Card } from '../../components/ui/Card';
import { FiltersModal } from './FiltersModal';
import { countActiveFilters } from '../../utils/searchFilters';
import { theme } from '../../constants/theme';

export const SearchScreen = () => {
  const navigation = useNavigation<any>();
  const query = useSearchVM((s) => s.query);
  const tab = useSearchVM((s) => s.tab);
  const productResults = useSearchVM((s) => s.productResults);
  const recipeResults = useSearchVM((s) => s.recipeResults);
  const isLoading = useSearchVM((s) => s.isLoading);
  const error = useSearchVM((s) => s.error);
  const filters = useSearchVM((s) => s.filters);
  const setQuery = useSearchVM((s) => s.setQuery);
  const setTab = useSearchVM((s) => s.setTab);
  const search = useSearchVM((s) => s.search);

  const [filtersVisible, setFiltersVisible] = useState(false);

  useEffect(() => {
    const trimmed = query.trim();
    const delay = trimmed.length >= 2 ? 350 : 0;
    const timer = setTimeout(() => {
      void search();
    }, delay);
    return () => clearTimeout(timer);
  }, [query, search]);

  const handleQuery = (text: string) => {
    setQuery(text);
  };

  const handleTab = async (next: SearchTab) => {
    setTab(next);
    if (query.trim().length >= 2) {
      await search();
    }
  };

  const results = tab === 'products' ? productResults : recipeResults;
  const hasFilters = hasActiveFilters(filters);
  const filtersCount = countActiveFilters(filters);

  return (
    <View style={styles.container}>
      <TextInput
        style={styles.input}
        placeholder="Поиск по названию..."
        value={query}
        onChangeText={handleQuery}
        placeholderTextColor={theme.colors.textLight}
        onSubmitEditing={() => void search()}
        returnKeyType="search"
        accessibilityLabel="Поиск по названию"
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
          accessibilityLabel="Открыть фильтры"
        >
          <Text style={styles.filterText}>
            Фильтры{hasFilters ? ' (' + filtersCount + ')' : ''}
          </Text>
        </TouchableOpacity>
      </View>

      {isLoading && <Text style={styles.infoText}>Поиск...</Text>}

      {error && !isLoading ? (
        <View style={styles.errorCard}>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity onPress={() => void search()} accessibilityRole="button">
            <Text style={styles.retryText}>Повторить</Text>
          </TouchableOpacity>
        </View>
      ) : null}

      <ScrollView style={styles.results} keyboardShouldPersistTaps="handled">
        {!isLoading && !error && results.length > 0 ? (
          <Text style={styles.unitHint}>КБЖУ на 100 г</Text>
        ) : null}

        {results.map((item: any) => (
          <Card
            key={item.id}
            title={item.name}
            subtitle={item.brand || undefined}
            calories={item.calories}
            protein={item.protein}
            fat={item.fat}
            carbs={item.carbs}
            caloriesSuffix=" / 100 г"
            onPress={() => {
              if (tab === 'products') {
                navigation.navigate('AddToDiary', { product: item });
              } else {
                navigation.navigate('AddToDiary', { recipe: item });
              }
            }}
          />
        ))}

        {!isLoading && !error && query.trim().length >= 2 && results.length === 0 && (
          <Text style={styles.emptyText}>
            {hasFilters
              ? 'Ничего не найдено. Попробуйте изменить запрос или сбросить фильтры.'
              : 'Ничего не найдено'}
          </Text>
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
  errorCard: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.radius.s,
    padding: theme.spacing.m,
    marginBottom: theme.spacing.s,
  },
  errorText: {
    fontSize: theme.fontSize.m,
    color: theme.colors.error,
  },
  retryText: {
    marginTop: theme.spacing.s,
    fontSize: theme.fontSize.m,
    color: theme.colors.primary,
    fontWeight: '600',
  },
  unitHint: {
    fontSize: theme.fontSize.s,
    color: theme.colors.textLight,
    marginBottom: theme.spacing.xs,
  },
  emptyText: {
    fontSize: theme.fontSize.m,
    color: theme.colors.textMuted,
    textAlign: 'center',
    marginTop: theme.spacing.l,
  },
});
