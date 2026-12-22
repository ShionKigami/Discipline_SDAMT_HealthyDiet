import React, { useEffect, useState } from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from 'react-native';

import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { useSearchVM } from '../../viewmodels/useSearchVM';
import {
  DEFAULT_SEARCH_FILTERS,
  SORT_OPTIONS,
  SearchFilterState,
} from '../../utils/searchFilters';
import { sanitizeNumeric } from '../../utils/validators';
import {
  ALLERGY_OPTIONS,
  DIET_OPTIONS,
  toggleKey,
} from '../../constants/dietaryRestrictions';
import { SearchSort } from '../../types';
import { theme } from '../../constants/theme';

interface Props {
  visible: boolean;
  onClose: () => void;
}

const toText = (value: number | null): string => (value === null ? '' : String(value));

const toNumber = (value: string): number | null => {
  const cleaned = value.replace(',', '.').trim();
  if (!cleaned) return null;
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : null;
};

export const FiltersModal: React.FC<Props> = ({ visible, onClose }) => {
  const filters = useSearchVM((s) => s.filters);
  const setFilters = useSearchVM((s) => s.setFilters);
  const search = useSearchVM((s) => s.search);

  const [minCal, setMinCal] = useState('');
  const [maxCal, setMaxCal] = useState('');
  const [minProt, setMinProt] = useState('');
  const [maxProt, setMaxProt] = useState('');
  const [minFat, setMinFat] = useState('');
  const [maxFat, setMaxFat] = useState('');
  const [minCarbs, setMinCarbs] = useState('');
  const [maxCarbs, setMaxCarbs] = useState('');
  const [brand, setBrand] = useState('');
  const [sort, setSort] = useState<SearchSort>('default');
  const [dietTypes, setDietTypes] = useState<string[]>([]);
  const [allergies, setAllergies] = useState<string[]>([]);

  useEffect(() => {
    if (!visible) return;
    setMinCal(toText(filters.minCalories));
    setMaxCal(toText(filters.maxCalories));
    setMinProt(toText(filters.minProtein));
    setMaxProt(toText(filters.maxProtein));
    setMinFat(toText(filters.minFat));
    setMaxFat(toText(filters.maxFat));
    setMinCarbs(toText(filters.minCarbs));
    setMaxCarbs(toText(filters.maxCarbs));
    setBrand(filters.brand);
    setSort(filters.sort);
    setDietTypes(filters.dietTypes);
    setAllergies(filters.allergies);
  }, [visible, filters]);

  const numericSetter =
    (setter: (v: string) => void) =>
    (value: string) =>
      setter(sanitizeNumeric(value.replace(',', '.')));

  const handleApply = async () => {
    const next: SearchFilterState = {
      minCalories: toNumber(minCal),
      maxCalories: toNumber(maxCal),
      minProtein: toNumber(minProt),
      maxProtein: toNumber(maxProt),
      minFat: toNumber(minFat),
      maxFat: toNumber(maxFat),
      minCarbs: toNumber(minCarbs),
      maxCarbs: toNumber(maxCarbs),
      brand: brand.trim(),
      sort,
      dietTypes,
      allergies,
    };
    setFilters(next);
    onClose();
    await search();
  };

  const handleReset = async () => {
    setFilters({ ...DEFAULT_SEARCH_FILTERS });
    onClose();
    await search();
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <TouchableOpacity style={styles.backdrop} activeOpacity={1} onPress={onClose} />
        <View style={styles.panel}>
          <Text style={styles.title}>Фильтры</Text>
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.scroll}>
            <Text style={styles.sectionLabel}>Калории, ккал на 100 г</Text>
            <View style={styles.pair}>
              <View style={styles.pairItem}>
                <Input
                  label="Мин."
                  value={minCal}
                  onChangeText={numericSetter(setMinCal)}
                  keyboardType="numeric"
                  placeholder="от"
                />
              </View>
              <View style={styles.pairItem}>
                <Input
                  label="Макс."
                  value={maxCal}
                  onChangeText={numericSetter(setMaxCal)}
                  keyboardType="numeric"
                  placeholder="до"
                />
              </View>
            </View>

            <Text style={styles.sectionLabel}>Белки, г на 100 г</Text>
            <View style={styles.pair}>
              <View style={styles.pairItem}>
                <Input
                  label="Мин."
                  value={minProt}
                  onChangeText={numericSetter(setMinProt)}
                  keyboardType="numeric"
                  placeholder="от"
                />
              </View>
              <View style={styles.pairItem}>
                <Input
                  label="Макс."
                  value={maxProt}
                  onChangeText={numericSetter(setMaxProt)}
                  keyboardType="numeric"
                  placeholder="до"
                />
              </View>
            </View>

            <Text style={styles.sectionLabel}>Жиры, г на 100 г</Text>
            <View style={styles.pair}>
              <View style={styles.pairItem}>
                <Input
                  label="Мин."
                  value={minFat}
                  onChangeText={numericSetter(setMinFat)}
                  keyboardType="numeric"
                  placeholder="от"
                />
              </View>
              <View style={styles.pairItem}>
                <Input
                  label="Макс."
                  value={maxFat}
                  onChangeText={numericSetter(setMaxFat)}
                  keyboardType="numeric"
                  placeholder="до"
                />
              </View>
            </View>

            <Text style={styles.sectionLabel}>Углеводы, г на 100 г</Text>
            <View style={styles.pair}>
              <View style={styles.pairItem}>
                <Input
                  label="Мин."
                  value={minCarbs}
                  onChangeText={numericSetter(setMinCarbs)}
                  keyboardType="numeric"
                  placeholder="от"
                />
              </View>
              <View style={styles.pairItem}>
                <Input
                  label="Макс."
                  value={maxCarbs}
                  onChangeText={numericSetter(setMaxCarbs)}
                  keyboardType="numeric"
                  placeholder="до"
                />
              </View>
            </View>

            <Input
              label="Бренд (для продуктов)"
              value={brand}
              onChangeText={setBrand}
              placeholder="например: Своя еда"
            />

            <Text style={styles.sectionLabel}>Диета</Text>
            <View style={styles.chips}>
              {DIET_OPTIONS.map((option) => (
                <TouchableOpacity
                  key={option.key}
                  style={[styles.chip, dietTypes.includes(option.key) && styles.chipActive]}
                  onPress={() => setDietTypes((prev) => toggleKey(prev, option.key))}
                >
                  <Text style={styles.chipText}>{option.label}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.sectionLabel}>Исключить аллергены</Text>
            <View style={styles.chips}>
              {ALLERGY_OPTIONS.map((option) => (
                <TouchableOpacity
                  key={option.key}
                  style={[styles.chip, allergies.includes(option.key) && styles.chipActive]}
                  onPress={() => setAllergies((prev) => toggleKey(prev, option.key))}
                >
                  <Text style={styles.chipText}>{option.label}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.sectionLabel}>Сортировка</Text>
            <View style={styles.chips}>
              {SORT_OPTIONS.map((option) => (
                <TouchableOpacity
                  key={option.key}
                  style={[styles.chip, sort === option.key && styles.chipActive]}
                  onPress={() => setSort(option.key)}
                >
                  <Text style={styles.chipText}>{option.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>

          <Button title="Применить" onPress={handleApply} />
          <Button title="Сбросить" variant="secondary" onPress={handleReset} />
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
  },
  panel: {
    backgroundColor: theme.colors.card,
    borderTopLeftRadius: theme.radius.l,
    borderTopRightRadius: theme.radius.l,
    padding: theme.spacing.l,
    maxHeight: '92%',
  },
  scroll: {
    paddingBottom: theme.spacing.s,
  },
  title: {
    fontSize: theme.fontSize.xl,
    fontWeight: '700',
    color: theme.colors.text,
    marginBottom: theme.spacing.s,
  },
  sectionLabel: {
    fontSize: theme.fontSize.s,
    color: theme.colors.textLight,
    textTransform: 'uppercase',
    marginBottom: theme.spacing.xs,
    marginTop: theme.spacing.s,
  },
  pair: {
    flexDirection: 'row',
  },
  pairItem: {
    flex: 1,
    marginRight: theme.spacing.s,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: theme.spacing.s,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: theme.radius.l,
    backgroundColor: theme.colors.border,
    marginRight: theme.spacing.s,
    marginBottom: theme.spacing.s,
  },
  chipActive: {
    backgroundColor: theme.colors.primaryLight,
    borderWidth: 1,
    borderColor: theme.colors.primary,
  },
  chipText: {
    fontSize: theme.fontSize.s,
    color: theme.colors.text,
  },
});
