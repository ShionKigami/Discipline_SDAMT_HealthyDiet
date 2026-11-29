import React from 'react';
import { Text, StyleSheet, TouchableOpacity } from 'react-native';
import { theme } from '../../constants/theme';

interface ArticleCardProps {
  title: string;
  preview: string;
  onPress: () => void;
}

export const ArticleCard: React.FC<ArticleCardProps> = ({ title, preview, onPress }) => {
  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.7}>
      <Text style={styles.title} numberOfLines={2}>{title}</Text>
      <Text style={styles.preview} numberOfLines={3}>{preview}</Text>
      <Text style={styles.readMore}>Читать →</Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.colors.card,
    padding: theme.spacing.m,
    borderRadius: theme.radius.m,
    marginBottom: theme.spacing.s,
  },
  title: {
    fontSize: theme.fontSize.l,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
  },
  preview: {
    fontSize: theme.fontSize.m,
    color: theme.colors.textMuted,
    lineHeight: 20,
  },
  readMore: {
    fontSize: theme.fontSize.s,
    color: theme.colors.primary,
    fontWeight: '600',
    marginTop: theme.spacing.s,
  },
});
