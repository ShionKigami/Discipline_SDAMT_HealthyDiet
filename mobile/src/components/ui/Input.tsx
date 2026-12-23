import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TextInputProps,
  TouchableOpacity,
} from 'react-native';
import { theme } from '../../constants/theme';

interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
}

export const Input: React.FC<InputProps> = ({
  label,
  error,
  style,
  secureTextEntry,
  ...props
}) => {
  const [hidden, setHidden] = useState(true);
  const isPassword = Boolean(secureTextEntry);

  return (
    <View style={styles.container}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <View style={styles.wrapper}>
        <TextInput
          style={[
            styles.input,
            isPassword ? styles.inputWithToggle : null,
            error ? styles.inputError : null,
            style,
          ]}
          placeholderTextColor={theme.colors.textLight}
          secureTextEntry={isPassword ? hidden : false}
          {...props}
        />
        {isPassword ? (
          <TouchableOpacity
            style={styles.toggle}
            onPress={() => setHidden((v) => !v)}
            accessibilityRole="button"
            accessibilityLabel={hidden ? 'Показать пароль' : 'Скрыть пароль'}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Text style={styles.toggleText}>{hidden ? 'Показать' : 'Скрыть'}</Text>
          </TouchableOpacity>
        ) : null}
      </View>
      {error ? <Text style={styles.errorText}>{error}</Text> : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: theme.spacing.m,
  },
  label: {
    fontSize: theme.fontSize.m,
    color: theme.colors.textMuted,
    marginBottom: theme.spacing.xs,
  },
  wrapper: {
    position: 'relative',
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
  },
  inputWithToggle: {
    paddingRight: 92,
  },
  inputError: {
    borderColor: theme.colors.error,
  },
  toggle: {
    position: 'absolute',
    right: theme.spacing.m,
    top: 0,
    bottom: 0,
    justifyContent: 'center',
  },
  toggleText: {
    fontSize: theme.fontSize.s,
    color: theme.colors.primary,
    fontWeight: '600',
  },
  errorText: {
    color: theme.colors.error,
    fontSize: theme.fontSize.s,
    marginTop: theme.spacing.xs,
  },
});
