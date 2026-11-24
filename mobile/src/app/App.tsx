import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export const App = () => (
  <View style={styles.container}>
    <Text style={styles.text}>Smart Nutrition — boot OK</Text>
  </View>
);

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#fff' },
  text: { fontSize: 18, color: '#2e7d32' },
});
