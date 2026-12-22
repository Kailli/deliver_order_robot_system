import React from 'react';
import { ImageBackground, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { colors, serif, shared } from '../theme';

const tables = ['T1', 'T2', 'T3', 'T4'];

export default function TableSelectionScreen({ table, onSelectTable }) {
  return (
    <ScrollView contentContainerStyle={styles.page}>
      <ImageBackground
        source={require('./images/tea_leaf.jpg')}
        style={styles.hero}
        imageStyle={styles.heroImage}
      >
        <View style={styles.heroText}>
          <Text accessibilityRole="header" style={styles.title}>Choose your table</Text>
          <Text style={styles.description}>Select your table number to open the menu.</Text>
        </View>
      </ImageBackground>

      <View style={styles.grid}>
        {tables.map(value => (
          <Pressable
            key={value}
            accessibilityRole="button"
            accessibilityLabel={`Table ${value}`}
            accessibilityState={{ selected: table === value }}
            onPress={() => onSelectTable(value)}
            style={({ pressed }) => [styles.card, table === value && styles.active, pressed && styles.pressed]}
          >
            <View style={styles.icon}><Ionicons name="restaurant-outline" size={22} color={colors.forest} /></View>
            <Text style={styles.table}>{value}</Text>
            <Ionicons name="arrow-forward" size={18} color={colors.muted} />
          </Pressable>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { ...shared.page, width: '100%', maxWidth: 850, alignSelf: 'center' },
  hero: { minHeight: 215, justifyContent: 'flex-end', borderRadius: 20, overflow: 'hidden', backgroundColor: colors.forest },
  heroImage: { opacity: 0.52 },
  heroText: { padding: 20, backgroundColor: '#14291FDD' },
  title: { color: colors.paper, fontFamily: serif, fontSize: 32 },
  description: { color: '#F0E9D7', fontSize: 15, lineHeight: 22, marginTop: 4 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 12 },
  card: {
    width: '48%', minHeight: 82, padding: 12, gap: 9, alignItems: 'center', flexDirection: 'row',
    backgroundColor: colors.paper, borderRadius: 14, borderWidth: 1, borderColor: colors.line,
  },
  active: { borderColor: colors.forest },
  pressed: { backgroundColor: colors.soft },
  icon: { backgroundColor: colors.soft, padding: 8, borderRadius: 10 },
  table: { flex: 1, color: colors.ink, fontSize: 18, fontWeight: '700' },
});
