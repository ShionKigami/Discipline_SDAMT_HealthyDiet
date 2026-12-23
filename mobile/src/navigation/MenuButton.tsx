import React, { useState } from 'react';
import { TouchableOpacity, View, StyleSheet } from 'react-native';
import { theme } from '../constants/theme';
import { MenuModal } from './MenuModal';

export const MenuButton = () => {
  const [visible, setVisible] = useState(false);

  return (
    <>
      <TouchableOpacity
        onPress={() => setVisible(true)}
        style={styles.button}
        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        accessibilityRole="button"
        accessibilityLabel="Открыть меню"
      >
        <View style={styles.line} />
        <View style={styles.line} />
        <View style={styles.line} />
      </TouchableOpacity>
      <MenuModal visible={visible} onClose={() => setVisible(false)} />
    </>
  );
};

const styles = StyleSheet.create({
  button: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: theme.spacing.s,
  },
  line: {
    width: 22,
    height: 2,
    backgroundColor: theme.colors.primary,
    borderRadius: 1,
    marginVertical: 2.5,
  },
});
