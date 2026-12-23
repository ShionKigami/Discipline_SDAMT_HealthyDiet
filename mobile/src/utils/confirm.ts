import { Alert, Platform } from 'react-native';

export const confirmAction = (
  title: string,
  message: string,
  confirmLabel: string,
  onConfirm: () => void
): void => {
  if (Platform.OS === 'web') {
    const ok =
      typeof window !== 'undefined' &&
      typeof window.confirm === 'function' &&
      window.confirm(title + '\n\n' + message);
    if (ok) onConfirm();
    return;
  }

  Alert.alert(title, message, [
    { text: 'Отмена', style: 'cancel' },
    { text: confirmLabel, style: 'destructive', onPress: onConfirm },
  ]);
};
