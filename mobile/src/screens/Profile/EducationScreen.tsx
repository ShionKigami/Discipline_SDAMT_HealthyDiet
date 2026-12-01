import React, { useEffect, useState } from 'react';
import {
  ScrollView,
  Text,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { useRoute } from '@react-navigation/native';

import { ArticleCard } from '../../components/education/ArticleCard';
import { educationArticles, EducationArticle } from '../../constants/educationData';
import { theme } from '../../constants/theme';

export const EducationScreen = () => {
  const route = useRoute<any>();
  const highlight: string | undefined = route.params?.highlight;

  const [selected, setSelected] = useState<EducationArticle | null>(null);

  useEffect(() => {
    if (highlight) {
      const found = educationArticles.find((a) => a.title === highlight);
      if (found) setSelected(found);
    }
  }, [highlight]);

  if (selected) {
    return (
      <ScrollView style={styles.container}>
        <TouchableOpacity onPress={() => setSelected(null)}>
          <Text style={styles.back}>{'<'} Назад</Text>
        </TouchableOpacity>
        <Text style={styles.title}>{selected.title}</Text>
        <Text style={styles.body}>{selected.body}</Text>
      </ScrollView>
    );
  }

  const basics = educationArticles.filter((a) => a.section === 'basics');
  const tips = educationArticles.filter((a) => a.section === 'tips');

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.heading}>Обучение</Text>

      <Text style={styles.sectionLabel}>Основы питания</Text>
      {basics.map((a) => (
        <ArticleCard
          key={a.id}
          title={a.title}
          preview={a.body}
          onPress={() => setSelected(a)}
        />
      ))}

      <Text style={styles.sectionLabel}>Практические советы</Text>
      {tips.map((a) => (
        <ArticleCard
          key={a.id}
          title={a.title}
          preview={a.body}
          onPress={() => setSelected(a)}
        />
      ))}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: theme.spacing.m,
    backgroundColor: theme.colors.bg,
  },
  heading: {
    fontSize: theme.fontSize.xxl,
    fontWeight: '700',
    color: theme.colors.text,
    marginBottom: theme.spacing.m,
  },
  sectionLabel: {
    fontSize: theme.fontSize.s,
    color: theme.colors.textLight,
    textTransform: 'uppercase',
    marginTop: theme.spacing.m,
    marginBottom: theme.spacing.s,
    letterSpacing: 1,
  },
  back: {
    color: theme.colors.primary,
    fontSize: theme.fontSize.m,
    marginBottom: theme.spacing.m,
  },
  title: {
    fontSize: theme.fontSize.xxl,
    fontWeight: '700',
    color: theme.colors.text,
    marginBottom: theme.spacing.m,
  },
  body: {
    fontSize: theme.fontSize.l,
    lineHeight: 24,
    color: theme.colors.text,
  },
});
