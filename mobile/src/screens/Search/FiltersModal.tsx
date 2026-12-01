import React, { useState } from 'react';
import { Modal, View, Text, StyleSheet, TouchableOpacity } from 'react-native';

import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { useSearchVM } from '../../viewmodels/useSearchVM';
import { theme } from '../../constants/theme';

interface Props {
  visible: boolean;
  onClose: () => void;
}

export const FiltersModal: React.FC<Props> = ({ visible, onClose }) => {
  const minCalories = useSearchVM((s) => s.minCalories);
  const maxCalories = useSearchVM((s) => s.maxCalories);
  const setFilters = useSearchVM((s) => s.setFilters);
  const search = useSearchVM((s) => s.search);

  const [min, setMin] = useState(minCalories ? String(minCalories) : '');
  const [max, setMax] = useState(maxCalories ? String(maxCalories) : '');

  const handleApply = async () => {
    setFilters(
      min ? Number(min) : null,
      max ? Number(max) : null
    );
    onClose();
    await search();
  };

  const handleReset = async () => {
    setMin('');
    setMax('');
    setFilters(null, null);
    onClose();
    await search();
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <TouchableOpacity style={styles.overlay} activeOpacity={1} onPress={onClose}>
        <TouchableOpacity style={styles.panel} activeOpacity={1}>
          <Text style={styles.title}>Фильтры</Text>

          <Input
            label="Мин. калорий на 100 г"
            value={min}
            onChangeText={setMin}
            keyboardType="numeric"
            placeholder="например: 50"
          />
          <Input
            label="Макс. калорий на 100 г"
            value={max}
            onChangeText={setMax}
            keyboardType="numeric"
            placeholder="например: 300"
          />

          <Button title="Применить" onPress={handleApply} />
          <Button title="Сбросить" variant="secondary" onPress={handleReset} />
        </TouchableOpacity>
      </TouchableOpacity>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  panel: {
    backgroundColor: theme.colors.card,
    borderTopLeftRadius: theme.radius.l,
    borderTopRightRadius: theme.radius.l,
    padding: theme.spacing.l,
  },
  title: {
    fontSize: theme.fontSize.xl,
    fontWeight: '700',
    color: theme.colors.text,
    marginBottom: theme.spacing.m,
  },
});
