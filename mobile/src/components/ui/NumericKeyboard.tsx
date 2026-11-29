import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { theme } from '../../constants/theme';

interface NumericKeyboardProps {
  onPress: (key: string) => void;
}

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0', '⌫'];

export const NumericKeyboard: React.FC<NumericKeyboardProps> = ({ onPress }) => {
  return (
    <View style={styles.grid}>
      {KEYS.map((key) => (
        <TouchableOpacity
          key={key}
          style={styles.key}
          onPress={() => onPress(key)}
          activeOpacity={0.6}
        >
          <Text style={styles.keyText}>{key}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingHorizontal: theme.spacing.s,
  },
  key: {
    width: '30%',
    aspectRatio: 1.6,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: theme.colors.bg,
    marginVertical: theme.spacing.xs,
    borderRadius: theme.radius.s,
  },
  keyText: {
    fontSize: theme.fontSize.xxl,
    fontWeight: '600',
    color: theme.colors.text,
  },
});
