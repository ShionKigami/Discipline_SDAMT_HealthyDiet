import React, { useState } from 'react';
import { ScrollView, Text, StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';

import { productApi } from '../../services/api/productApi';
import { FoodModel } from '../../database/models/FoodModel';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { theme } from '../../constants/theme';

export const ScannerScreen = () => {
  const navigation = useNavigation<any>();
  const [barcode, setBarcode] = useState('');
  const [result, setResult] = useState<FoodModel | null>(null);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSearch = async () => {
    if (!barcode.trim()) return;
    setLoading(true);
    try {
      const found = await productApi.findByBarcode(barcode.trim());
      setResult(found);
      setSearched(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.banner}>
        <Text style={styles.bannerIcon}>📷</Text>
        <Text style={styles.bannerText}>
          Сканер камеры будет добавлен позже. Пока введите штрих-код вручную.
        </Text>
      </View>

      <Input
        label="Штрих-код"
        value={barcode}
        onChangeText={(t) => {
          setBarcode(t);
          setSearched(false);
          setResult(null);
        }}
        keyboardType="numeric"
        placeholder="например: 4600123456789"
      />

      <Button
        title={loading ? 'Поиск...' : 'Найти'}
        onPress={handleSearch}
        isLoading={loading}
      />

      {searched && result && (
        <View style={styles.resultBlock}>
          <Text style={styles.resultLabel}>Найдено:</Text>
          <Card
            title={result.name}
            subtitle={result.brand ?? undefined}
            calories={result.calories}
            protein={result.protein}
            fat={result.fat}
            carbs={result.carbs}
            onPress={() => navigation.navigate('AddToDiary', { product: result })}
          />
        </View>
      )}

      {searched && !result && (
        <View style={styles.resultBlock}>
          <Text style={styles.notFound}>
            Продукт с таким штрих-кодом не найден
          </Text>
          <Button
            title="Добавить новый продукт"
            variant="secondary"
            onPress={() => navigation.navigate('AddProduct')}
          />
        </View>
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
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.primaryBg,
    padding: theme.spacing.m,
    borderRadius: theme.radius.m,
    marginBottom: theme.spacing.m,
  },
  bannerIcon: {
    fontSize: 24,
    marginRight: theme.spacing.s,
  },
  bannerText: {
    flex: 1,
    fontSize: theme.fontSize.s,
    color: theme.colors.primary,
    lineHeight: 18,
  },
  resultBlock: {
    marginTop: theme.spacing.m,
  },
  resultLabel: {
    fontSize: theme.fontSize.m,
    color: theme.colors.textMuted,
    marginBottom: theme.spacing.s,
  },
  notFound: {
    fontSize: theme.fontSize.m,
    color: theme.colors.textMuted,
    textAlign: 'center',
    marginBottom: theme.spacing.s,
  },
});
