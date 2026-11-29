import React from 'react';
import { Text, StyleSheet, TouchableOpacity, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { theme } from '../../constants/theme';

interface ContextLinkProps {
  text?: string;
  articleTitle?: string;
  variant?: 'icon' | 'banner';
}

export const ContextLink: React.FC<ContextLinkProps> = ({
  text = 'Как это работает?',
  articleTitle,
  variant = 'banner',
}) => {
  const navigation = useNavigation<any>();

  const handlePress = () => {
    navigation.navigate('Education', { highlight: articleTitle });
  };

  if (variant === 'icon') {
    return (
      <TouchableOpacity
        style={styles.icon}
        onPress={handlePress}
        accessibilityLabel="Открыть справку"
      >
        <Text style={styles.iconText}>?</Text>
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity style={styles.banner} onPress={handlePress} activeOpacity={0.7}>
      <Text style={styles.bannerIcon}>💡</Text>
      <Text style={styles.bannerText}>{text}</Text>
      <Text style={styles.bannerArrow}>→</Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  icon: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: theme.colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconText: {
    color: theme.colors.primary,
    fontWeight: '700',
    fontSize: theme.fontSize.l,
  },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.primaryBg,
    paddingHorizontal: theme.spacing.m - 4,
    paddingVertical: theme.spacing.s + 2,
    borderRadius: theme.radius.s,
    marginVertical: theme.spacing.s,
  },
  bannerIcon: {
    fontSize: theme.fontSize.l,
    marginRight: theme.spacing.s,
  },
  bannerText: {
    flex: 1,
    color: theme.colors.primary,
    fontSize: theme.fontSize.m,
  },
  bannerArrow: {
    color: theme.colors.primary,
    fontSize: theme.fontSize.l,
    fontWeight: '700',
  },
});
